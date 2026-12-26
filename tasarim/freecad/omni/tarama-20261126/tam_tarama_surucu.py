# Tam carpisma taramasi surucusu (26.11.2026, omni sonrasi). carpisma_kos.py'nin yontemini aynen kullanir: her bolum ayri
# freecadcmd surecinde carpisma.py ile (FC_SCRIPT / CARPISMA_BOLUM / CARPISMA_KOSU), sonunda carpisma_kos.birlestir().
# Farklar: (1) sabit kosu kimligi durum.json'da tutulur -> kapanirsa yeniden calistirinca bitmis bolumler atlanir (ayni kosu,
# ayni kaynak ozeti), birlestirme yine "tek kosu" sayar; (2) iki zincir paralel (omuz tek basina ~3,5 sa; kalan 8 bolum ikinci
# zincirde sirayla); (3) ilerleme ve islemci olcumu ilerleme.json / islemci.csv'ye yazilir; (4) surecler BELOW_NORMAL onceliginde.
# Kullanim: python tam_tarama_surucu.py   (sistem Python'u; ayni komut kaldigi yerden surdurur)
import os, sys, json, time, datetime, subprocess, threading, ctypes
from ctypes import wintypes

BURASI = os.path.dirname(os.path.abspath(__file__))
FCDIR = os.path.abspath(os.path.join(BURASI, "..", ".."))          # tasarim/freecad
sys.path.insert(0, FCDIR)
import carpisma_kos as CK

LOG = os.path.join(BURASI, "log")
DURUM = os.path.join(BURASI, "durum.json")
ILERLEME = os.path.join(BURASI, "ilerleme.json")
ISLEMCI = os.path.join(BURASI, "islemci.csv")
ZINCIRLER = [["omuz"], ["statik", "kol_sag", "kol_sol", "kolkol", "kafa_sabit", "kafa_sag", "kafa_sol", "taban"]]
CPU_SINIR = 75.0           # toplam islemci % ust siniri (asilirsa yeni bolum baslatilmaz, bekler)
BELOW_NORMAL = 0x00004000
NCPU = os.cpu_count() or 1
kilit = threading.Lock()


def simdi():
    return datetime.datetime.now().isoformat(timespec="seconds")


def durum_oku():
    if os.path.exists(DURUM):
        return json.load(open(DURUM, encoding="utf-8"))
    d = dict(kosu=datetime.datetime.now().strftime("%Y%m%d-%H%M%S"), olusturma=simdi(), kaynak=CK.kaynak_ozeti())
    json.dump(d, open(DURUM, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return d


D = durum_oku()
KOSU = D["kosu"]
if D["kaynak"] != CK.kaynak_ozeti():
    raise SystemExit("Kaynak dosyalar durum.json'daki kosu kaydindan sonra degisti: kaldigi yerden surdurulemez. "
                     "durum.json'u yeniden adlandirip bastan kosun.")
P = dict(kosu=KOSU, surucu_baslangic=simdi(), bolumler={}, tepe_toplam_cpu=0.0, tepe_surec_cpu={}, tepe_ws_mb={}, bitti=False)
if os.path.exists(ILERLEME):
    eski = json.load(open(ILERLEME, encoding="utf-8"))
    if eski.get("kosu") == KOSU:
        P["onceki_surucu"] = eski.get("surucu_baslangic")
        P["tepe_toplam_cpu"] = eski.get("tepe_toplam_cpu", 0.0)
        P["bolumler"] = {b: v for b, v in eski.get("bolumler", {}).items() if v.get("durum") == "tamam"}


def yaz():
    with kilit:
        tmp = ILERLEME + ".tmp"
        json.dump(P, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        os.replace(tmp, ILERLEME)


def bitmis(b):
    v = CK._oku(b)
    return v is not None and v.get("kosu") == KOSU and v.get("kaynak") == CK.kaynak_ozeti()


# --------------------------------------------------------------- islemci olcumu (ctypes; psutil yok)
k32 = ctypes.windll.kernel32
FT = wintypes.FILETIME


def ft(f):
    return (f.dwHighDateTime << 32) | f.dwLowDateTime


def sistem_zaman():
    i, k, u = FT(), FT(), FT()
    k32.GetSystemTimes(ctypes.byref(i), ctypes.byref(k), ctypes.byref(u))
    return ft(i), ft(k), ft(u)          # kernel idle'i icerir


def surec_zaman(h):
    c, e, k, u = FT(), FT(), FT(), FT()
    if not k32.GetProcessTimes(wintypes.HANDLE(h), ctypes.byref(c), ctypes.byref(e), ctypes.byref(k), ctypes.byref(u)):
        return None
    return ft(k) + ft(u)


class PMC(ctypes.Structure):
    _fields_ = [("cb", wintypes.DWORD), ("PageFaultCount", wintypes.DWORD)] + [(n, ctypes.c_size_t) for n in (
        "PeakWorkingSetSize", "WorkingSetSize", "QuotaPeakPagedPoolUsage", "QuotaPagedPoolUsage",
        "QuotaPeakNonPagedPoolUsage", "QuotaNonPagedPoolUsage", "PagefileUsage", "PeakPagefileUsage")]


def surec_ws(h):
    c = PMC()
    c.cb = ctypes.sizeof(c)
    ctypes.windll.psapi.GetProcessMemoryInfo(wintypes.HANDLE(h), ctypes.byref(c), c.cb)
    return round(c.WorkingSetSize / 2 ** 20)


class MEMST(ctypes.Structure):
    _fields_ = [("dwLength", wintypes.DWORD), ("dwMemoryLoad", wintypes.DWORD)] + [(n, ctypes.c_ulonglong) for n in (
        "ullTotalPhys", "ullAvailPhys", "ullTotalPageFile", "ullAvailPageFile", "ullTotalVirtual", "ullAvailVirtual",
        "ullAvailExtendedVirtual")]


def bos_bellek_mb():
    m = MEMST()
    m.dwLength = ctypes.sizeof(m)
    k32.GlobalMemoryStatusEx(ctypes.byref(m))
    return round(m.ullAvailPhys / 2 ** 20), round(m.ullAvailPageFile / 2 ** 20)


CALISAN = {}         # bolum -> Popen
son_toplam = [0.0]


def izle():
    yeni = not os.path.exists(ISLEMCI)
    f = open(ISLEMCI, "a", encoding="utf-8")
    if yeni:
        f.write("zaman,toplam_cpu_yuzde,surecler(bolum:cpu_yuzde_toplam_kapasite:ws_mb),bos_ram_mb,bos_commit_mb\n")
    i0, k0, u0 = sistem_zaman()
    pz = {}
    while not P["bitti"]:
        time.sleep(5)
        i1, k1, u1 = sistem_zaman()
        top = (k1 - k0) + (u1 - u0)
        tc = 100.0 * (top - (i1 - i0)) / top if top else 0.0
        i0, k0, u0 = i1, k1, u1
        son_toplam[0] = tc
        parca = []
        for b, pr in list(CALISAN.items()):
            h = int(pr._handle)
            z = surec_zaman(h)
            if z is None:
                continue
            onceki = pz.get(b)
            pz[b] = (z, time.time())
            if onceki:
                c = 100.0 * (z - onceki[0]) / 1e7 / (time.time() - onceki[1]) / NCPU
                ws = surec_ws(h)
                parca.append("%s:%.1f:%d" % (b, c, ws))
                with kilit:
                    P["tepe_surec_cpu"][b] = round(max(P["tepe_surec_cpu"].get(b, 0.0), c), 1)
                    P["tepe_ws_mb"][b] = max(P["tepe_ws_mb"].get(b, 0), ws)
        bm = bos_bellek_mb()
        with kilit:
            P["tepe_toplam_cpu"] = round(max(P["tepe_toplam_cpu"], tc), 1)
            P["son_olcum"] = dict(zaman=simdi(), toplam_cpu=round(tc, 1), surecler=parca, bos_ram_mb=bm[0], bos_commit_mb=bm[1])
        f.write("%s,%.1f,%s,%d,%d\n" % (simdi(), tc, " ".join(parca), bm[0], bm[1]))
        f.flush()
        yaz()


def zincir(bolumler):
    FC = CK.FC
    for b in bolumler:
        if bitmis(b):
            P["bolumler"].setdefault(b, dict(durum="tamam", not_="onceki surucu kosusunda bitti"))
            yaz()
            continue
        while son_toplam[0] > CPU_SINIR:
            time.sleep(10)
        env = dict(os.environ, FC_SCRIPT=os.path.join(FCDIR, "carpisma.py"), CARPISMA_BOLUM=b, CARPISMA_KOSU=KOSU)
        env.pop("CARPISMA_KISA", None)
        lg = os.path.join(LOG, "carpisma-%s.log" % b)
        t = time.time()
        with kilit:
            P["bolumler"][b] = dict(durum="kosuyor", baslangic=simdi(), gunluk=os.path.relpath(lg, BURASI))
        yaz()
        print("[%s] %s basladi" % (simdi(), b), flush=True)
        with open(lg, "w", encoding="utf-8", errors="replace") as f:
            pr = subprocess.Popen([FC, CK.BASLATICI], env=env, stdout=f, stderr=subprocess.STDOUT, cwd=FCDIR,
                                  creationflags=BELOW_NORMAL)
            CALISAN[b] = pr
            rc = pr.wait()
            CALISAN.pop(b, None)
        ok = bitmis(b)
        v = CK._oku(b) or {}
        with kilit:
            P["bolumler"][b].update(durum="tamam" if ok else "HATA", bitis=simdi(), rc=rc, duvar_s=round(time.time() - t),
                                    tepe_bellek_mb=v.get("tepe_bellek_mb") if ok else None)
        yaz()
        print("[%s] %s bitti rc=%s ok=%s %ds" % (simdi(), b, rc, ok, time.time() - t), flush=True)
        if not ok:
            return


os.makedirs(LOG, exist_ok=True)
yaz()
th_izle = threading.Thread(target=izle, daemon=True)
th_izle.start()
ths = [threading.Thread(target=zincir, args=(z,)) for z in ZINCIRLER]
for i, th in enumerate(ths):
    th.start()
    time.sleep(90 if i == 0 else 0)     # yukleme tepeleri ust uste binmesin
for th in ths:
    th.join()
eksik = [b for b in CK.BOLUMLER if not bitmis(b)]
P["eksik"] = eksik
if not eksik:
    out = CK.birlestir()
    P["birlestirme"] = dict(tek_kosu=out["tek_kosu"], toplam=out["toplam"], notu=out["birlestirme_notu"])
    P["kontrol"] = CK.eskime_metni() or "guncel"
P["surucu_bitis"] = simdi()
P["bitti"] = True
yaz()
print("SURUCU BITTI eksik=%s" % eksik, flush=True)
