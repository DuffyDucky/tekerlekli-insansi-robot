# -*- coding: utf-8 -*-
# Omuz bolumunu kucuk parcalar halinde, isiya duyarli kosturan surucu (27.11.2026). Sistem Python'u; yalniz standart kutuphane +
# ctypes. Her parca ayri bir freecadcmd sureci (omuz_parca.py, FC_SCRIPT ile), ciktisi omuz-parca\<modul>-<bas>-<son>.json.
# Gecerli parca (kosu, kaynak, modul, bas, son tutuyor) atlanir: ayni komut kaldigi yerden surdurur.
#   python omuz_parca_surucu.py                                   -> tam kosu (omuz_sag 0..875, sonra omuz_sol)
#   python omuz_parca_surucu.py --kuru                            -> plani yazdir, surec baslatma
#   python omuz_parca_surucu.py --deneme omuz_sag 0 5 [--cikti-dizini <d>]   -> tek kucuk aralik, varsayilan omuz-parca-deneme\
#     (<d> yalniz bu dizinin dogrudan alt dizini ve adi omuz-parca-deneme ile baslar; ornek omuz-parca-deneme-2)
#   durdurmak: <cikti dizini>\DUR dosyasi olustur (calisan parca bitince cikar; ayarda dur_hemen=true ise ya da parca askidaysa hemen)
#   ACIL durdurmak: <cikti dizini>\DUR-HEMEN dosyasi olustur (her yoklamada bakilir: cocuk askidaysa surdurulur, sonlandirilir,
#     surucu temiz cikar, cikis 4). Iki dosyanin tam yolu surucu baslarken loga yazilir; ikisinden biri varken surucu baslamaz.
# Isi: izleyicinin durum.json'undaki sicaklik_bolge_c[<sicaklik_bolgesi>] (varsayilan tsz0) okunur; o bolge yoksa / sayi degilse
# "olcum yok" sayilir (izleyici bayat mantigi: askidaki surec surdurulmez). Aski en az aski_en_az_sn surer (histerezis).
# "Sicak" karari (askiya al) tek okumayla verilir; "serin" kararlari (devam, mola hedefi, ek bekleme sonu) son serin_pencere_sn
# icindeki okumalarin EN BUYUGUNE bakar (tsz0 5 sn'de 30-40 C oynuyor; tek dusuk okuma serin sayilmaz). Kosan (askida olmayan)
# parcada son gecerli olcum olcum_yok_aski_sn'den eskiyse surec ihtiyaten askiya alinir (korumasiz_izin=false). Askida hic
# devam_c okumasi gelmeden aski_devam_gorulmezse_sn dolarsa erken cikis 5 (isi kaynagi askidaki parca degil).
# Yoklama dongusundeki ilerleme.json yazimi tek denemelidir ve isi kararindan SONRA yapilir (dosya kilidi isi kararini geciktirmez).
# Tek kopya: adlandirilmis mutex. Parcalar omuz_parca.py'nin bayt md5'iyle (kopya_md5) baglanir: kopya degisirse eski parcalar
# gecersiz\ altina tasinip yeniden kosulur. Izleyici yoksa parca baslatilmaz (korumasiz_izin=false).
# Ayarlar omuz_parca_ayar.json'da (yoksa varsayilanlarla olusturulur). Kayit: omuz-parca\surucu.log, omuz-parca\ilerleme.json,
# parca gunlukleri omuz-parca\log\<parca>.log. Birlestirmeyi KENDISI YAPMAZ: bitince "HEPSI BITTI" yazar, 0 ile cikar
# (sonra: python omuz_parca_birlestir.py).
# Cikis kodlari: 0 hepsi bitti | 1 beklenmedik hata | 2 parca hatasi / kaynak ya da omuz_parca.py degisti / surec sonlanmadi /
#                  is nesnesi yok / parca dosyasi okunamadi / yabanci ilerleme.json
#                  / NtResumeProcess tekrar tekrar basarisiz (parca hatasi olarak sayilir)
#                  / ilerleme.json kilitli, okunamadi (dosyaya dokunulmaz; bozuk icerik ise yana alinip yeniden kurulur)
#                3 baska surucu ya da freecadcmd calisiyor | 4 DUR ya da DUR-HEMEN ile durdu
#                5 isi korumasi: aski ust siniri doldu, askida devam_c hic gorulmedi (aski_devam_gorulmezse_sn), askiya alinamadi
#                  ya da izleyici yok (korumasiz kosulmaz) | 130 Ctrl+C
import os, sys, json, time, datetime, subprocess, argparse, ctypes, re, glob, shutil, traceback, hashlib, collections
from ctypes import wintypes

BURASI = os.path.dirname(os.path.abspath(__file__))
FCDIR = os.path.abspath(os.path.join(BURASI, "..", ".."))          # tasarim/freecad
sys.path.insert(0, FCDIR)
sys.dont_write_bytecode = True
import carpisma_kos as CK

DURUM = os.path.join(BURASI, "durum.json")
AYAR = os.path.join(BURASI, "omuz_parca_ayar.json")
PARCA_BETIK = os.path.join(BURASI, "omuz_parca.py")
CARPISMA = os.path.join(FCDIR, "carpisma.py")
PARCA_DIZIN = os.path.join(BURASI, "omuz-parca")
DENEME_DIZIN = os.path.join(BURASI, "omuz-parca-deneme")
DENEME_ON_EK = "omuz-parca-deneme"        # --cikti-dizini yalniz BURASI'nin dogrudan alt dizini ve adi bununla baslar
KILIT = os.path.join(BURASI, "omuz_parca_surucu.kilit")          # tek kopya (tam ve deneme kipi ortak: ayni anda tek freecadcmd)
COCUK_KAYIT = os.path.join(BURASI, "omuz_parca_cocuk.json")       # calisan freecadcmd'nin pid + olusturma zamani
MODULLER = ("omuz_sag", "omuz_sol")
AD_DESEN = re.compile(r"^(omuz_sag|omuz_sol)-(\d{4})-(\d{4})\.json$")
ONCELIK = {"IDLE": 0x40, "BELOW_NORMAL": 0x4000, "NORMAL": 0x20}
CREATE_NEW_PROCESS_GROUP = 0x200          # Ctrl+C cocuga gitmez; surucu once surdurur, sonra sonlandirir
CREATE_NO_WINDOW = 0x08000000             # cocuk (konsol uygulamasi) gorunur konsol penceresi acmaz; surucu konsolsuz/ayrik
                                          # baslatilsa da. Askiyi, is nesnesini ve Ctrl+C davranisini degistirmez (cocuk zaten
                                          # ayri surec grubunda; Ctrl+C'yi surucu yakalar, cocugu surdurup sonlandirir).
SURDURME_DENEME, SURDURME_ARALIK_SN = 3, 1.0     # NtResumeProcess basarisizsa yeniden deneme; olmazsa parca hata, cocuk sonlandirilir
ILERLEME_YAZ_SN = 15                      # parca kosarken ilerleme.json (son_olcum) en sik bu aralikla yazilir (olaylarda hemen)

VARSAYILAN = dict(
    parca_poz=70, cekirdek=8, cekirdek_maskesi=None, oncelik="BELOW_NORMAL", sicaklik_bolgesi="tsz0",
    askiya_al_c=88, devam_c=70, aski_en_az_sn=30, aski_en_cok_sn=1800, mola_en_az_sn=60, mola_hedef_c=65, mola_en_cok_sn=600,
    mola_sicak_ek_en_cok_sn=300, izleyici_bayat_sn=30, bayat_mola_sn=900, bayat_aski_en_cok_sn=300, izleyici_yoksa_bekle_sn=900, korumasiz_izin=False,
    olcum_yok_aski_sn=15, serin_pencere_sn=25, serin_en_az_ornek=4, aski_devam_gorulmezse_sn=600,
    parca_zaman_asimi_sn=None, zaman_asimi_sabit_sn=1800, zaman_asimi_poz_sn=40,
    en_cok_ardisik_hata=2, dur_hemen=False, baslangicta_soguma=True,
    yoklama_sn=5, rapor_sn=300, ilerleme_her_poz=5, poz_sayisi=875,
    izleyici_durum=os.path.join(os.path.expanduser("~"), ".claude", "izleyici", "durum.json"),
)
ACIKLAMA = dict(
    parca_poz="parca basina poz (plan bu boyla bolunur; var olan parcalar korunur, bosluklar bu boyla doldurulur)",
    cekirdek="freecadcmd'ye verilecek mantiksal cekirdek sayisi (en dusuk numarali cekirdekler; SetProcessAffinityMask)",
    cekirdek_maskesi="null ya da acik maske (ornek \"0x5555\"): verilirse cekirdek yerine bu kullanilir",
    oncelik="IDLE | BELOW_NORMAL | NORMAL",
    sicaklik_bolgesi="izleyici durum.json -> sicaklik_bolge_c[<bu ad>] okunur (varsayilan tsz0; en_sicak_c KULLANILMAZ: GPU "
                     "sicakligina dusebiliyor). Bolge okumada yoksa / sayi degilse olcum yok sayilir: izleyici bayat mantigi, "
                     "askidaki surec surdurulmez",
    askiya_al_c="secili bolge (sicaklik_bolgesi) bu degere ulasinca calisan parca askiya alinir (NtSuspendProcess)",
    devam_c="askidaki parca, aski_en_az_sn dolmus VE son serin_pencere_sn icindeki okumalarin en buyugu bu degere inmisse "
            "surdurulur",
    aski_en_az_sn="histerezis: askiya alinan surec en az bu kadar askida kalir (sicaklik cabuk dusse de)",
    aski_en_cok_sn="tek bir aski bu sureyi asarsa (sicaklik devam_c'ye inmedi) parca sonlandirilir, surucu durur (cikis 5)",
    mola_en_az_sn="parcalar arasi en kisa mola",
    mola_hedef_c="mola, son serin_pencere_sn icindeki okumalarin en buyugu bu degere inene kadar surer",
    mola_en_cok_sn="mola ust siniri (hedef sicakliga inilmese de)",
    mola_sicak_ek_en_cok_sn="mola bittiginde secili bolge hala >= askiya_al_c ise (ya da son serin_pencere_sn icinde >= askiya_al_c "
                            "okuma varsa) yeni parca baslatilmaz, en cok bu kadar ek beklenir (penceredeki en buyuk okuma "
                            "askiya_al_c'nin altina inince biter); sure dolarsa loglanir ve parca yine baslar",
    izleyici_bayat_sn="izleyici durum.json'daki ts bundan eskiyse bayat sayilir (olcum yok)",
    olcum_yok_aski_sn="kosan (askida olmayan) parcada son gecerli olcumun izleyici zamani (ts) bundan eskiyse surec ihtiyaten "
                      "askiya alinir (korumasiz_izin=false); sonra bayat-aski kurallari isler. En az 2 x yoklama_sn",
    serin_pencere_sn="'serin' kararlari (devam, mola hedefi, ek bekleme sonu) son bu kadar saniyedeki okumalarin EN BUYUGUNE "
                     "bakar; 'sicak' karari (askiya al) tek okumayla verilir",
    serin_en_az_ornek="pencerede en az bu kadar ayri izleyici okumasi (farkli ts) olmali ve okumalar pencerenin en az %60'ini "
                      "kapsamali; yoksa serin sayilmaz",
    aski_devam_gorulmezse_sn="tek bir askida bu kadar sure hic devam_c'ye inen okuma gelmezse parca sonlandirilir, surucu durur "
                             "(cikis 5, 'devam_c hic gorulmedi'); 0: kapali (yalniz aski_en_cok_sn)",
    bayat_mola_sn="izleyici bayatken biten parcadan sonra verilen sabit mola",
    bayat_aski_en_cok_sn="askidayken izleyici bu kadar bayat kalirsa parca sonlandirilir, surucu durur (cikis 5); "
                         "korumasiz_izin=true ise sicaklik bilinmeden surdurulur",
    izleyici_yoksa_bekle_sn="parca baslamadan izleyici bayatsa en cok bu kadar beklenir; sonra surucu durur (cikis 5), "
                            "korumasiz_izin=true ise korumasiz baslanir",
    korumasiz_izin="false (onerilen): izleyici yokken parca baslatilmaz, kosan parca olcum kaybolunca (olcum_yok_aski_sn) "
                   "ihtiyaten askiya alinir, askidaki parca bilinmeyen sicaklikta surdurulmez ve is nesnesi (job object) "
                   "kurulamazsa parca kosulmaz",
    parca_zaman_asimi_sn="null: zaman_asimi_sabit_sn + zaman_asimi_poz_sn x poz (askida gecen sure sayilmaz); sayi: sabit sinir",
    en_cok_ardisik_hata="ayni parca ust uste bu kadar basarisiz olursa surucu durur",
    dur_hemen="false: DUR dosyasinda calisan parca bitince cikilir; true: parca hemen sonlandirilir. Ayardan bagimsiz: "
              "DUR-HEMEN dosyasi her zaman hemen durdurur (cikis 4)",
    baslangicta_soguma="ilk parcadan once mola_hedef_c'ye inmeyi bekle (en cok mola_en_cok_sn)",
    yoklama_sn="izleyici ve surec yoklama araligi", rapor_sn="calisan parca icin 'SURUYOR' satiri araligi",
    ilerleme_her_poz="omuz_parca.py her bu kadar pozda ilerleme satiri basar", poz_sayisi="modul basina poz sayisi (O.PHIS x O.THS)",
    izleyici_durum="sistem izleyicisinin durum.json yolu",
)

# ====================================================================== Windows API (ctypes)
k32 = ctypes.WinDLL("kernel32", use_last_error=True)
ntdll = ctypes.WinDLL("ntdll")
HANDLE, DWORD, BOOL = wintypes.HANDLE, wintypes.DWORD, wintypes.BOOL
PFT = ctypes.POINTER(wintypes.FILETIME)
k32.OpenProcess.argtypes = [DWORD, BOOL, DWORD]
k32.OpenProcess.restype = HANDLE
k32.CloseHandle.argtypes = [HANDLE]
k32.GetProcessTimes.argtypes = [HANDLE, PFT, PFT, PFT, PFT]
k32.WaitForSingleObject.argtypes = [HANDLE, DWORD]
k32.WaitForSingleObject.restype = DWORD
k32.TerminateProcess.argtypes = [HANDLE, wintypes.UINT]
k32.GetCurrentProcess.restype = HANDLE
k32.SetProcessAffinityMask.argtypes = [HANDLE, ctypes.c_size_t]
k32.GetProcessAffinityMask.argtypes = [HANDLE, ctypes.POINTER(ctypes.c_size_t), ctypes.POINTER(ctypes.c_size_t)]
k32.CreateJobObjectW.argtypes = [ctypes.c_void_p, wintypes.LPCWSTR]
k32.CreateJobObjectW.restype = HANDLE
k32.SetInformationJobObject.argtypes = [HANDLE, ctypes.c_int, ctypes.c_void_p, DWORD]
k32.AssignProcessToJobObject.argtypes = [HANDLE, HANDLE]
k32.CreateToolhelp32Snapshot.argtypes = [DWORD, DWORD]
k32.CreateToolhelp32Snapshot.restype = HANDLE
k32.QueryFullProcessImageNameW.argtypes = [HANDLE, DWORD, wintypes.LPWSTR, ctypes.POINTER(DWORD)]
k32.CreateMutexW.argtypes = [ctypes.c_void_p, BOOL, wintypes.LPCWSTR]
k32.CreateMutexW.restype = HANDLE
k32.GlobalMemoryStatusEx.argtypes = [ctypes.c_void_p]
ERROR_ACCESS_DENIED, ERROR_ALREADY_EXISTS = 5, 183
ntdll.NtSuspendProcess.argtypes = [HANDLE]
ntdll.NtSuspendProcess.restype = ctypes.c_long
ntdll.NtResumeProcess.argtypes = [HANDLE]
ntdll.NtResumeProcess.restype = ctypes.c_long
PROCESS_TERMINATE, PROCESS_SUSPEND_RESUME, PROCESS_QUERY_LIMITED, SYNCHRONIZE = 0x0001, 0x0800, 0x1000, 0x00100000
WAIT_TIMEOUT = 0x102
GECERSIZ_TUTAMAK = ctypes.c_void_p(-1).value


class PROCESSENTRY32W(ctypes.Structure):
    _fields_ = [("dwSize", DWORD), ("cntUsage", DWORD), ("th32ProcessID", DWORD), ("th32DefaultHeapID", ctypes.c_size_t),
                ("th32ModuleID", DWORD), ("cntThreads", DWORD), ("th32ParentProcessID", DWORD), ("pcPriClassBase", ctypes.c_long),
                ("dwFlags", DWORD), ("szExeFile", ctypes.c_wchar * 260)]


k32.Process32FirstW.argtypes = [HANDLE, ctypes.POINTER(PROCESSENTRY32W)]
k32.Process32NextW.argtypes = [HANDLE, ctypes.POINTER(PROCESSENTRY32W)]


class IO_COUNTERS(ctypes.Structure):
    _fields_ = [(n, ctypes.c_ulonglong) for n in ("ReadOperationCount", "WriteOperationCount", "OtherOperationCount",
                                                  "ReadTransferCount", "WriteTransferCount", "OtherTransferCount")]


class JOBOBJECT_BASIC_LIMIT_INFORMATION(ctypes.Structure):
    _fields_ = [("PerProcessUserTimeLimit", ctypes.c_longlong), ("PerJobUserTimeLimit", ctypes.c_longlong), ("LimitFlags", DWORD),
                ("MinimumWorkingSetSize", ctypes.c_size_t), ("MaximumWorkingSetSize", ctypes.c_size_t), ("ActiveProcessLimit", DWORD),
                ("Affinity", ctypes.c_size_t), ("PriorityClass", DWORD), ("SchedulingClass", DWORD)]


class JOBOBJECT_EXTENDED_LIMIT_INFORMATION(ctypes.Structure):
    _fields_ = [("BasicLimitInformation", JOBOBJECT_BASIC_LIMIT_INFORMATION), ("IoInfo", IO_COUNTERS),
                ("ProcessMemoryLimit", ctypes.c_size_t), ("JobMemoryLimit", ctypes.c_size_t),
                ("PeakProcessMemoryUsed", ctypes.c_size_t), ("PeakJobMemoryUsed", ctypes.c_size_t)]


class MEMST(ctypes.Structure):
    _fields_ = [("dwLength", DWORD), ("dwMemoryLoad", DWORD)] + [(n, ctypes.c_ulonglong) for n in (
        "ullTotalPhys", "ullAvailPhys", "ullTotalPageFile", "ullAvailPageFile", "ullTotalVirtual", "ullAvailVirtual",
        "ullAvailExtendedVirtual")]


def _gecerli(h):
    return h not in (None, 0, GECERSIZ_TUTAMAK)


def surec_ac(pid, erisim=PROCESS_QUERY_LIMITED | SYNCHRONIZE | PROCESS_TERMINATE | PROCESS_SUSPEND_RESUME):
    h = k32.OpenProcess(erisim, False, int(pid))
    return h if _gecerli(h) else None


def surec_olusturma(h):
    c, e, k, u = wintypes.FILETIME(), wintypes.FILETIME(), wintypes.FILETIME(), wintypes.FILETIME()
    if not k32.GetProcessTimes(HANDLE(h), ctypes.byref(c), ctypes.byref(e), ctypes.byref(k), ctypes.byref(u)):
        return None
    return (c.dwHighDateTime << 32) | c.dwLowDateTime


def surec_yasiyor(h):
    return k32.WaitForSingleObject(HANDLE(h), 0) == WAIT_TIMEOUT


def surec_yolu(h):
    n = DWORD(1024)
    b = ctypes.create_unicode_buffer(1024)
    return b.value if k32.QueryFullProcessImageNameW(HANDLE(h), 0, b, ctypes.byref(n)) else ""


def askiya_al(h):
    return ntdll.NtSuspendProcess(HANDLE(h)) == 0


def surdur_durum(h):
    """NtResumeProcess; doner NTSTATUS (0 basari)."""
    return ntdll.NtResumeProcess(HANDLE(h))


def surdur(h):
    return surdur_durum(h) == 0


def sonlandir(h, kod=1):
    return bool(k32.TerminateProcess(HANDLE(h), kod))


def surec_listesi():
    """[(pid, exe adi)] (Toolhelp32)."""
    out = []
    s = k32.CreateToolhelp32Snapshot(0x2, 0)
    if not _gecerli(s):
        return out
    try:
        e = PROCESSENTRY32W()
        e.dwSize = ctypes.sizeof(e)
        ok = k32.Process32FirstW(s, ctypes.byref(e))
        while ok:
            out.append((e.th32ProcessID, e.szExeFile))
            ok = k32.Process32NextW(s, ctypes.byref(e))
    finally:
        k32.CloseHandle(s)
    return out


def bos_bellek_mb():
    m = MEMST()
    m.dwLength = ctypes.sizeof(m)
    k32.GlobalMemoryStatusEx(ctypes.byref(m))
    return round(m.ullAvailPhys / 2 ** 20)


class Is:
    """Job object (KILL_ON_JOB_CLOSE): surucu nasil olurse olsun kapanirsa (Gorev Yoneticisi dahil) cocuk da olur; askida yetim kalmaz."""
    def __init__(self):
        self.h = k32.CreateJobObjectW(None, None)
        self.ok = _gecerli(self.h)
        if self.ok:
            bilgi = JOBOBJECT_EXTENDED_LIMIT_INFORMATION()
            bilgi.BasicLimitInformation.LimitFlags = 0x2000          # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
            self.ok = bool(k32.SetInformationJobObject(self.h, 9, ctypes.byref(bilgi), ctypes.sizeof(bilgi)))

    def ata(self, h):
        return self.ok and bool(k32.AssignProcessToJobObject(self.h, HANDLE(h)))


IS = None


def simdi():
    return datetime.datetime.now().isoformat(timespec="seconds")


def oku(yol):
    with open(yol, encoding="utf-8") as f:
        return json.load(f)


def _gecici_kilit(e):
    """OneDrive / antivirus kilidi gibi gecici erisim hatasi mi (PermissionError, WinError 5/32/33)."""
    return isinstance(e, PermissionError) or getattr(e, "winerror", None) in (5, 32, 33)


def yeniden_dene(is_, *a, deneme=10):
    """Gecici kilitte artan aralikla (0,2 sn -> 5 sn, toplam ~26 sn) yeniden dener; baska hatayi hemen yukseltir."""
    bekle = 0.2
    for k in range(deneme):
        try:
            return is_(*a)
        except OSError as e:
            if k == deneme - 1 or not _gecici_kilit(e):
                raise
            time.sleep(bekle)
            bekle = min(bekle * 2, 5.0)


def atomik_yaz(yol, veri, deneme=10):
    """.tmp + fsync + os.replace, gecici kilitte yeniden dener (deneme=1: tek deneme, beklemez; yoklama dongusu icin);
    basaramazsa .tmp artigini siler ve OSError'u yukseltir. fsync: ani kapanmada (Kernel-Power 41) yerine konan dosya bos / yarim
    kalmasin."""
    tmp = yol + ".tmp"

    def _yaz():
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(veri, f, ensure_ascii=False, indent=1)
            f.flush()
            os.fsync(f.fileno())
    try:
        yeniden_dene(_yaz, deneme=deneme)
        yeniden_dene(os.replace, tmp, yol, deneme=deneme)
    except BaseException:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise


class Kayit:
    """surucu.log: her satir 'YYYY-MM-DD HH:MM:SS OLAY ayrinti' (kendi basina anlasilir). Ayni satir stdout'a da.
    Asla istisna yukseltmez: dosya kilitliyse kisa yeniden dener, olmazsa satiri yalniz stdout'a yazar."""
    def __init__(self, dizin):
        self.yol = os.path.join(dizin, "surucu.log") if dizin else None
        self.son = ""

    def __call__(self, olay, *ayrinti):
        m = "%s %s %s" % (datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), olay, " ".join(str(x) for x in ayrinti))
        self.son = m
        yazilamadi = None
        if self.yol:
            for k in range(4):
                try:
                    with open(self.yol, "a", encoding="utf-8") as f:
                        f.write(m + "\n")
                    yazilamadi = None
                    break
                except OSError as e:
                    yazilamadi = e
                    time.sleep(0.2 * (k + 1))
        try:
            print(m if yazilamadi is None else "%s [surucu.log'a yazilamadi: %s]" % (m, yazilamadi), flush=True)
        except Exception:
            pass


# ====================================================================== ayar ve izleyici
def ayar_oku(yol=AYAR, olustur=True):
    if not os.path.exists(yol):
        if not olustur:
            return dict(VARSAYILAN), ["ayar dosyasi yok, varsayilanlar"]
        d = dict(VARSAYILAN)
        d["_aciklama"] = ACIKLAMA
        atomik_yaz(yol, d)
        return dict(VARSAYILAN), ["ayar dosyasi varsayilanlarla olusturuldu: %s" % yol]
    d = oku(yol)
    notlar = []
    a = dict(VARSAYILAN)
    for k, v in d.items():
        if k == "_aciklama":
            continue
        if k not in VARSAYILAN:
            notlar.append("bilinmeyen ayar yok sayildi: %s" % k)
            continue
        a[k] = v
    eksik = [k for k in VARSAYILAN if k not in d]
    if eksik:
        notlar.append("ayarda olmayan anahtarlar varsayilanla: %s" % ", ".join(eksik))
    hatalar = []
    for k in ("parca_poz", "cekirdek", "mola_en_az_sn", "mola_en_cok_sn", "izleyici_bayat_sn", "bayat_mola_sn", "en_cok_ardisik_hata",
              "yoklama_sn", "rapor_sn", "ilerleme_her_poz", "poz_sayisi", "zaman_asimi_sabit_sn", "zaman_asimi_poz_sn",
              "bayat_aski_en_cok_sn", "izleyici_yoksa_bekle_sn", "aski_en_cok_sn", "aski_en_az_sn", "mola_sicak_ek_en_cok_sn",
              "askiya_al_c", "devam_c", "mola_hedef_c", "olcum_yok_aski_sn", "serin_pencere_sn", "serin_en_az_ornek",
              "aski_devam_gorulmezse_sn"):
        if not isinstance(a[k], (int, float)) or isinstance(a[k], bool) or a[k] < (1 if k in (
                "parca_poz", "cekirdek", "en_cok_ardisik_hata", "yoklama_sn", "poz_sayisi", "olcum_yok_aski_sn", "serin_pencere_sn",
                "serin_en_az_ornek") else 0):
            hatalar.append("%s gecersiz: %r" % (k, a[k]))
    for k in ("parca_poz", "cekirdek", "poz_sayisi", "en_cok_ardisik_hata", "ilerleme_her_poz", "serin_en_az_ornek"):
        if isinstance(a[k], float):
            hatalar.append("%s tamsayi olmali" % k)
    for k in ("korumasiz_izin", "dur_hemen", "baslangicta_soguma"):
        if not isinstance(a[k], bool):
            hatalar.append("%s true/false olmali: %r" % (k, a[k]))
    if not (isinstance(a["sicaklik_bolgesi"], str) and a["sicaklik_bolgesi"].strip()):
        hatalar.append("sicaklik_bolgesi bos olmayan bir ad olmali (ornek \"tsz0\"): %r" % (a["sicaklik_bolgesi"],))
    if not hatalar:
        if not a["devam_c"] < a["askiya_al_c"]:
            hatalar.append("devam_c (%s) askiya_al_c'den (%s) kucuk olmali" % (a["devam_c"], a["askiya_al_c"]))
        if not a["aski_en_az_sn"] < a["aski_en_cok_sn"]:
            hatalar.append("aski_en_az_sn (%s) aski_en_cok_sn'den (%s) kucuk olmali" % (a["aski_en_az_sn"], a["aski_en_cok_sn"]))
        if a["olcum_yok_aski_sn"] < 2 * a["yoklama_sn"]:
            hatalar.append("olcum_yok_aski_sn (%s) en az 2 x yoklama_sn (%s) olmali (izleyici ~5 sn'de bir yazar; daha kisasi "
                           "her yoklamada yersiz aski demek)" % (a["olcum_yok_aski_sn"], a["yoklama_sn"]))
        if a["oncelik"] not in ONCELIK:
            hatalar.append("oncelik %r; gecerli: %s" % (a["oncelik"], ", ".join(ONCELIK)))
        if a["cekirdek"] > (os.cpu_count() or 1):
            hatalar.append("cekirdek %d > mantiksal cekirdek sayisi %d" % (a["cekirdek"], os.cpu_count() or 1))
        if a["parca_poz"] > 9999 or a["poz_sayisi"] > 9999:
            hatalar.append("dosya adi 4 hane: parca_poz / poz_sayisi <= 9999")
    if hatalar:
        raise SystemExit("AYAR HATASI (%s): %s" % (yol, "; ".join(hatalar)))
    a["izleyici_durum"] = os.path.expandvars(os.path.expanduser(a["izleyici_durum"]))
    return a, notlar


def zaman_asimi(ayar, n_poz):
    v = ayar["parca_zaman_asimi_sn"]
    return float(v) if v else float(ayar["zaman_asimi_sabit_sn"] + ayar["zaman_asimi_poz_sn"] * n_poz)


class Halka:
    """Son izleyici okumalari (ts, c), bellekte. 'Serin' kararlari (devam, mola hedefi, ek bekleme sonu) tek okumaya degil son
    pencere_sn icindeki okumalarin EN BUYUGUNE bakar: tsz0 5 sn'de 30-40 C oynuyor, tek dusuk okuma gercek soguma degildir.
    Ayni (ya da daha eski) ts eklenmez: surucu durum.json'u izleyiciden sik okuyabilir, izleyici durursa ts ilerlemez ve
    penceredeki okuma sayisi duser (serin sayilmaz). 'Sicak' karari (askiya al) tek okumayla kalir."""
    def __init__(self, pencere_sn, en_az):
        self.pencere, self.en_az = float(pencere_sn), int(en_az)
        self.L = collections.deque(maxlen=512)

    def ekle(self, ts, c):
        if self.L and ts <= self.L[-1][0]:
            return
        self.L.append((ts, c))

    def serin(self, esik, kati=False, t=None):
        """Doner (serin_mi, metin). Serin: son pencere_sn'de en az en_az okuma, okumalar pencerenin en az %60'ini kapsiyor ve
        en buyugu <= esik (kati: < esik). Yetersiz okuma serin SAYILMAZ."""
        t = time.time() if t is None else t
        S = [(ts, c) for ts, c in self.L if ts >= t - self.pencere]
        if len(S) < self.en_az:
            return False, "son %.0f sn'de %d okuma (serin karari icin en az %d)" % (self.pencere, len(S), self.en_az)
        kapsam = S[-1][0] - S[0][0]
        if kapsam < 0.6 * self.pencere:
            return False, "son %.0f sn'deki %d okuma yalniz %.0f sn'yi kapsiyor (en az %.0f)" % (self.pencere, len(S), kapsam,
                                                                                                0.6 * self.pencere)
        m = max(c for _, c in S)
        return (m < esik if kati else m <= esik), "son %.0f sn'de %d okumanin en buyugu %s C" % (self.pencere, len(S), m)


HALKA = None


def halka(ayar):
    global HALKA
    if HALKA is None:
        HALKA = Halka(ayar["serin_pencere_sn"], ayar["serin_en_az_ornek"])
    return HALKA


def izleyici_oku(ayar):
    """Doner (veri, None) ya da (None, neden). ts taze olmali ve sicaklik_bolge_c[sicaklik_bolgesi] sonlu bir sayi olmali;
    o deger veri["_c"]'ye konur. Bolge yoksa / sayi degilse (None, neden): olcum yok, bayat izleyiciyle ayni muamele (askidaki
    surec bununla surdurulmez, "serin" sayilmaz). en_sicak_c kullanilmaz (tek okumada GPU sicakligina dusebiliyor).
    Gecerli her okuma serin-karar halkasina (Halka) eklenir."""
    try:
        d = oku(ayar["izleyici_durum"])
        yas = time.time() - float(d["ts"])
    except Exception as e:
        return None, "izleyici okunamadi (%s: %s)" % (type(e).__name__, e)
    if yas > ayar["izleyici_bayat_sn"]:
        return None, "izleyici bayat (son olcum %.0f sn once)" % yas
    bolge = ayar["sicaklik_bolgesi"]
    B = d.get("sicaklik_bolge_c")
    c = B.get(bolge) if isinstance(B, dict) else None
    if isinstance(c, bool) or not isinstance(c, (int, float)) or c != c or c in (float("inf"), float("-inf")):
        return None, "olcum yok: izleyicide sicaklik_bolge_c[%s] yok ya da sayi degil (%r)" % (bolge, c)
    d["_c"] = float(c)
    halka(ayar).ekle(float(d["ts"]), d["_c"])
    return d, None


def olcum_metni(ayar, d=None, neden=None):
    """Tek satir olcum ozeti. d/neden verilmezse izleyici yeniden okunur."""
    if d is None and neden is None:
        d, neden = izleyici_oku(ayar)
    own = "bos_bellek %d MB" % bos_bellek_mb()
    if d is None:
        return "%s | %s" % (own, neden)
    b = d.get("bellek") or {}
    return "%s %s C | cpu %s%% | kullanilabilir bellek %s MB | en sicak %s C | gpu %s C | ac_guc %s | seviye %s" % (
        ayar["sicaklik_bolgesi"], d["_c"], d.get("cpu_yuzde"), b.get("kullanilabilir_mb"), d.get("en_sicak_c"),
        d.get("gpu_sicaklik_c"), d.get("ac_guc"), d.get("seviye"))


# ====================================================================== plan
def parca_adi(m, bas, son):
    return "%s-%04d-%04d" % (m, bas, son)


def kopya_ozeti():
    """omuz_parca.py'nin bayt md5'i (omuz_parca.kopya_ozeti ile ayni tanim). Kaynak ozeti bu dosyayi kapsamadigi icin ayrica izlenir."""
    with open(PARCA_BETIK, "rb") as f:
        return hashlib.md5(f.read()).hexdigest()


def parca_gecerli(yol, kosu, kaynak, modul, bas, son, N, kopya):
    """Doner (True, "") gecerli | (False, neden) icerik gecersiz (bozuk JSON / alan uyusmazligi) |
    (None, neden) dosya OKUNAMADI (gecici kilit yeniden denendikten sonra da OSError): gecerli mi bilinmiyor; tasinmaz, atlanmaz."""
    try:
        P = yeniden_dene(oku, yol)            # OneDrive / antivirus gecici kilidi (PermissionError) yeniden denenir
    except ValueError as e:                   # JSONDecodeError ve UnicodeDecodeError dahil: icerik bozuk
        return False, "bozuk JSON (%s)" % type(e).__name__
    except OSError as e:
        return None, "okunamadi (%s: %s)" % (type(e).__name__, e)
    if not isinstance(P, dict):
        return False, "JSON nesnesi degil"
    if P.get("tur") != "omuz_parca":
        return False, "omuz_parca ciktisi degil"
    if P.get("kopya_md5") != kopya:
        return False, "omuz_parca.py kopyasi farkli (parca %s, bugun %s)" % (P.get("kopya_md5"), kopya)
    if P.get("kosu") != kosu:
        return False, "kosu %s != %s" % (P.get("kosu"), kosu)
    if P.get("kaynak") != kaynak:
        return False, "kaynak ozeti farkli"
    if (P.get("modul"), P.get("bas"), P.get("son")) != (modul, bas, son):
        return False, "modul/bas/son dosya adiyla uyusmuyor"
    T = P.get("tarama") or {}
    if T.get("poz_sayisi") != N or T.get("n_poz") != son - bas:
        return False, "poz sayisi tutarsiz (%s / %s)" % (T.get("poz_sayisi"), T.get("n_poz"))
    return True, ""


class PlanHatasi(Exception):
    pass


def plan_yap(dizin, ayar, kosu, kaynak, kopya, deneme=None):
    """Doner (plan, gecersizler). plan: [dict(ad, modul, bas, son, var)] modul sirasi + bas sirasi; 2 x [0, N) bosluksuz/tekrarsiz."""
    N, adim = ayar["poz_sayisi"], ayar["parca_poz"]
    gecerli = {m: [] for m in MODULLER}
    gecersiz = []
    if os.path.isdir(dizin):
        for yol in sorted(glob.glob(os.path.join(dizin, "*.json"))):
            m = AD_DESEN.match(os.path.basename(yol))
            if not m:
                continue
            md, b, s = m.group(1), int(m.group(2)), int(m.group(3))
            ok, neden = parca_gecerli(yol, kosu, kaynak, md, b, s, N, kopya)
            if ok is None:
                raise PlanHatasi("%s %s: tasinmadi ve atlanmadi (gecerli olabilir). Dosyayi kilitleyen islemi (OneDrive esitlemesi "
                                 "vb.) bekleyip ayni komutu yeniden verin." % (os.path.basename(yol), neden))
            if ok:
                gecerli[md].append((b, s))
            else:
                gecersiz.append((yol, neden))
    if deneme:
        md, b, s = deneme
        return [dict(ad=parca_adi(md, b, s), modul=md, bas=b, son=s, var=(b, s) in gecerli[md])], gecersiz
    plan = []
    for md in MODULLER:
        L = sorted(gecerli[md])
        for (b1, s1), (b2, s2) in zip(L, L[1:]):
            if b2 < s1:
                raise PlanHatasi("%s: var olan gecerli parcalar cakisiyor: [%d, %d) ve [%d, %d). Birini elle tasiyin." % (md, b1, s1, b2, s2))
        if L and L[-1][1] > N:
            raise PlanHatasi("%s: parca [%d, %d) poz sayisini (%d) asiyor" % (md, L[-1][0], L[-1][1], N))
        imlec = 0
        for b, s in L + [(N, N)]:
            while imlec < b:
                e = min(imlec + adim, b)
                plan.append(dict(ad=parca_adi(md, imlec, e), modul=md, bas=imlec, son=e, var=False))
                imlec = e
            if b < N:
                plan.append(dict(ad=parca_adi(md, b, s), modul=md, bas=b, son=s, var=True))
                imlec = s
    kapsam_dogrula(plan, N)
    return plan, gecersiz


def kapsam_dogrula(plan, N):
    for md in MODULLER:
        L = [(p["bas"], p["son"]) for p in plan if p["modul"] == md]
        imlec = 0
        for b, s in L:
            if b != imlec or s <= b:
                raise PlanHatasi("%s: plan bosluk/tekrar iceriyor ([%d, %d), beklenen bas %d)" % (md, b, s, imlec))
            imlec = s
        if imlec != N:
            raise PlanHatasi("%s: plan %d'de bitiyor, %d bekleniyordu" % (md, imlec, N))


# ====================================================================== surec bekcisi
_MUTEX = []


def kilit_adi():
    """Bu dizine ozgu adlandirilmis mutex adi (oturum ici, Local\\). Tam ve deneme kipi ayni kilidi paylasir."""
    return "Local\\omuz_parca_surucu_" + hashlib.md5(os.path.normcase(os.path.abspath(KILIT)).encode("utf-8")).hexdigest()


def kilit_al():
    """Tek kopya: adlandirilmis mutex (CreateMutexW). Olusturma cekirdekte atomiktir; ikinci kopya ERROR_ALREADY_EXISTS alir.
    Surec nasil olursa olsun olunce (elektrik kesilmesi dahil) tutamak kapanir, bayat kilit olmaz. KILIT dosyasi yalniz bilgi
    icindir (pid, kip); kilit karari ona bagli degildir."""
    ctypes.set_last_error(0)
    h = k32.CreateMutexW(None, False, kilit_adi())
    hata = ctypes.get_last_error()
    if not _gecerli(h):
        if hata == ERROR_ACCESS_DENIED:
            return False, "baska bir omuz_parca_surucu calisiyor (mutex erisimi reddedildi; baska yetkiyle acilmis olabilir)"
        return False, "kilit (adlandirilmis mutex) olusturulamadi: hata %d" % hata
    if hata == ERROR_ALREADY_EXISTS:
        k32.CloseHandle(h)
        try:
            K = oku(KILIT)
        except Exception:
            K = {}
        return False, "baska bir omuz_parca_surucu calisiyor (pid %s, %s, baslangic %s)" % (K.get("pid"), K.get("kip"), K.get("zaman"))
    _MUTEX.append(h)                      # surec boyunca acik kalir (kalitilmaz: lpMutexAttributes NULL)
    try:
        atomik_yaz(KILIT, dict(pid=os.getpid(), olusturma=surec_olusturma(k32.GetCurrentProcess()), zaman=simdi(),
                               kip=" ".join(sys.argv[1:]) or "tam", mutex=kilit_adi()))
    except OSError:
        pass                              # bilgi dosyasi; kilit mutex'tedir
    return True, ""


def kilit_birak():
    try:
        K = oku(KILIT)
        if K.get("pid") == os.getpid():
            yeniden_dene(os.remove, KILIT)
    except Exception:
        pass
    while _MUTEX:
        k32.CloseHandle(_MUTEX.pop())


def cocuk_kaydet(pid, olusturma, ad):
    atomik_yaz(COCUK_KAYIT, dict(pid=pid, olusturma=olusturma, parca=ad, surucu_pid=os.getpid(), zaman=simdi()))


def cocuk_kaydi_sil():
    try:
        yeniden_dene(os.remove, COCUK_KAYIT)
    except OSError:
        pass                              # kalirsa zarar yok: artik_temizle pid + olusturma zamanini karsilastirir


def artik_temizle(kayit):
    """Onceki surucu kosusundan kalan freecadcmd (pid + olusturma zamani tutuyorsa): surdur, sonlandir."""
    if not os.path.exists(COCUK_KAYIT):
        return
    try:
        K = oku(COCUK_KAYIT)
    except Exception:
        kayit("UYARI", "cocuk kaydi okunamadi, siliniyor:", COCUK_KAYIT)
        cocuk_kaydi_sil()
        return
    h = surec_ac(K.get("pid", 0))
    if h:
        try:
            if surec_yasiyor(h) and surec_olusturma(h) == K.get("olusturma"):
                kayit("ARTIK SUREC", "onceki kosudan kalan pid %s (parca %s, %s) bulundu: surduruluyor ve sonlandiriliyor" % (
                    K.get("pid"), K.get("parca"), surec_yolu(h)))
                surdur(h)
                sonlandir(h)
                k32.WaitForSingleObject(HANDLE(h), 30000)
                kayit("ARTIK SUREC", "pid %s sonlandirildi (yasiyor: %s)" % (K.get("pid"), surec_yasiyor(h)))
            else:
                kayit("BILGI", "cocuk kaydindaki pid %s artik o surec degil; kayit siliniyor" % K.get("pid"))
        finally:
            k32.CloseHandle(h)
    else:
        kayit("BILGI", "cocuk kaydindaki pid %s calismiyor; kayit siliniyor" % K.get("pid"))
    cocuk_kaydi_sil()


def baska_freecad():
    return [(p, n) for p, n in surec_listesi() if n.lower() == "freecadcmd.exe"]


ASKIDA_UYARI = ("DIKKAT: bu surec onceki bir surucuden kalmis ve ASKIDA olabilir (Gorev Yoneticisi > Ayrintilar'da durumu "
                "'Askiya alindi', islemci %%0); askidaysa kendiliginden hic bitmez. Bilerek baslattiginiz bir tarama degilse elle "
                "sonlandirin: taskkill /F /PID %s")


def cekirdek_maskesi(ayar):
    sm, pm = ctypes.c_size_t(), ctypes.c_size_t()
    k32.GetProcessAffinityMask(k32.GetCurrentProcess(), ctypes.byref(pm), ctypes.byref(sm))
    if ayar["cekirdek_maskesi"]:
        v = ayar["cekirdek_maskesi"]
        m = int(v, 0) if isinstance(v, str) else int(v)
    else:
        m = (1 << int(ayar["cekirdek"])) - 1
    m &= sm.value or m
    if not m:
        raise SystemExit("AYAR HATASI: cekirdek maskesi sistem maskesiyle kesismiyor")
    return m


def asama_bul(log_yol):
    """Cocugun gunlugunden su anki asama: yukleme | zarf | tarama | yazim; ve son ilerleme satiri."""
    try:
        with open(log_yol, "rb") as f:
            f.seek(0, 2)
            n = f.tell()
            f.seek(max(0, n - 2 ** 20))
            t = f.read().decode("utf-8", "replace")
    except OSError:
        return "yukleme", ""
    t = t.rsplit("\n==== deneme ", 1)[-1]      # ayni parcanin onceki denemesi sayilmaz
    L = [s for s in t.splitlines() if s.startswith("OMUZ_PARCA ")]       # yalniz omuz_parca.py'nin kendi satirlari
    asama = "yukleme"
    for s, a in ((" YUKLEME BITTI", "zarf"), (" ZARF BITTI", "tarama"), (" TARAMA BITTI", "yazim")):
        if any(s in x for x in L):
            asama = a
    son = ""
    for s in reversed(L):
        if " ILERLEME " in s or " BITTI" in s or " HATA" in s:
            son = s[len("OMUZ_PARCA "):].strip()
            break
    return asama, son


def yazildi_mi(log_yol, cikti, t0):
    """Bu denemenin (gunlukteki son '==== deneme' bolumu) omuz_parca.py 'YAZILDI' satiri var mi ve cikti bu deneme baslarken ya da
    sonra mi yazildi. rc != 0 ama cikti gecerliyse (freecadcmd kapanista cokerse) parcayi tamam saymak icin."""
    try:
        with open(log_yol, "rb") as f:
            f.seek(0, 2)
            f.seek(max(0, f.tell() - 2 ** 20))
            t = f.read().decode("utf-8", "replace")
        if os.path.getmtime(cikti) < t0 - 2:
            return False
    except OSError:
        return False
    t = t.rsplit("\n==== deneme ", 1)[-1]
    return any(s.startswith("OMUZ_PARCA ") and " YAZILDI " in s for s in t.splitlines())


def son_satir(log_yol, n=3):
    try:
        with open(log_yol, "rb") as f:
            f.seek(0, 2)
            f.seek(max(0, f.tell() - 8192))
            L = [s for s in f.read().decode("utf-8", "replace").splitlines() if s.strip()]
        return " / ".join(L[-n:])
    except OSError:
        return ""


def dur_yolu(dizin):
    return os.path.join(dizin, "DUR")


def dur_hemen_yolu(dizin):
    return os.path.join(dizin, "DUR-HEMEN")


def dur_var(dizin):
    return os.path.exists(dur_yolu(dizin))


def dur_hemen_var(dizin):
    return os.path.exists(dur_hemen_yolu(dizin))


def durdurma(dizin):
    """Parca disinda (mola, bekleme, parcalar arasi): 'DUR-HEMEN' | 'DUR' | None. Cocuk kosmuyorken ikisi ayni sonucu verir."""
    return "DUR-HEMEN" if dur_hemen_var(dizin) else ("DUR" if dur_var(dizin) else None)


def parca_kos(p, ayar, kayit, dizin, kosu, kaynak, kopya, komut=None, ek_env=None, olcum_cb=None):
    """Tek parcayi kosar, isiya gore askiya alir/surdurur. olcum_cb(metin, zorla): yoklamalarda son olcumu ilerleme.json'a yazar.
    Doner: dict(durum=tamam|hata|zaman_asimi|durduruldu|isi_siniri|baska_surec, takili=True (sonlanmadiysa), ...)."""
    ad, N = p["ad"], ayar["poz_sayisi"]
    cikti = os.path.join(dizin, ad + ".json")
    log_yol = os.path.join(dizin, "log", ad + ".log")
    os.makedirs(os.path.dirname(log_yol), exist_ok=True)
    R = dict(durum="hata", rc=None, aski_sayisi=0, aski_s=0.0, aski_asama={}, askilar=[], bayat=False, tepe_c=None, neden="",
             duvar_s=0.0)
    # her Popen'dan hemen once: ayni anda iki agir surec kosturulmaz (tam_tarama_surucu.py ya da takili eski surec dahil)
    fc = baska_freecad()
    if fc:
        R.update(durum="baska_surec", neden="baska freecadcmd calisiyor (%s) | %s" % (
            ", ".join("pid %d" % q for q, _ in fc), ASKIDA_UYARI % ", ".join(str(q) for q, _ in fc)))
        return R
    if os.path.exists(cikti + ".tmp"):
        try:
            yeniden_dene(os.remove, cikti + ".tmp")
            kayit("BILGI", "yarim kalmis gecici dosya silindi:", ad + ".json.tmp")
        except OSError as e:
            kayit("UYARI", ad, "yarim kalmis gecici dosya silinemedi (%s); omuz_parca.py uzerine yazmayi deneyecek" % e)
    if komut is None:
        for y in (CK.FC, CK.BASLATICI, PARCA_BETIK, CARPISMA):
            if not os.path.exists(y):
                R.update(neden="dosya yok: %s" % y, kalici=True)
                return R
        komut = [CK.FC, CK.BASLATICI]
    env = dict(os.environ, FC_SCRIPT=PARCA_BETIK, CARPISMA_BOLUM="omuz", CARPISMA_KOSU=kosu, OMUZ_MODUL=p["modul"],
               OMUZ_BAS=str(p["bas"]), OMUZ_SON=str(p["son"]), OMUZ_CIKTI=cikti, OMUZ_CARPISMA=CARPISMA,
               OMUZ_ILERLEME_N=str(ayar["ilerleme_her_poz"]))
    env.pop("CARPISMA_KISA", None)
    env.update(ek_env or {})
    n_poz = p["son"] - p["bas"]
    sinir = zaman_asimi(ayar, n_poz)
    maske = cekirdek_maskesi(ayar)
    logf = open(log_yol, "ab")
    logf.write(("\n==== deneme %s %s komut %s\n" % (simdi(), ad, komut)).encode("utf-8"))
    logf.flush()
    d0, _ = izleyici_oku(ayar)
    t0 = time.time()
    # son gecerli olcumun izleyici zamani (ts): kosan parcada bu olcum_yok_aski_sn'den eskiyse ihtiyaten askiya alinir
    son_gecerli = min(t0, float(d0["ts"])) if d0 is not None else t0
    pr = subprocess.Popen(komut, env=env, cwd=FCDIR, stdout=logf, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL,
                          creationflags=ONCELIK[ayar["oncelik"]] | CREATE_NEW_PROCESS_GROUP | CREATE_NO_WINDOW)
    h = int(pr._handle)
    askida, aski_bas, son_aski_rapor = False, 0.0, 0.0
    A = None                                  # su anki askinin istatistigi (askida degilken None)
    bayat_bas, dur_goruldu = None, False
    son_rapor = t0
    bolge = ayar["sicaklik_bolgesi"]
    H = halka(ayar)

    def olcum_bildir(d, neden, zorla=False):
        """ilerleme.json'a son olcum. olcum_cb tek denemeli yazar (beklemez); isi kararindan SONRA cagrilir."""
        if olcum_cb:
            try:
                olcum_cb(olcum_metni(ayar, d, neden), zorla)
            except Exception:
                pass                          # ilerleme.json yalniz izleme icindir

    def aski_ozet():
        if A is None:
            return ""
        return "askida %d okuma, %d'i <= %s C (ilk %s), en dusuk %s C, en yuksek %s C, pencere kosulu %s" % (
            A["ornek"], A["devam_alti_ornek"], ayar["devam_c"],
            "hic" if A["ilk_devam_alti_sn"] is None else "%s sn'de" % A["ilk_devam_alti_sn"],
            "?" if A["en_dusuk_c"] is None else A["en_dusuk_c"], "?" if A["en_yuksek_c"] is None else A["en_yuksek_c"],
            "saglanmadi" if A["ilk_pencere_sn"] is None else "ilk %s sn'de saglandi" % A["ilk_pencere_sn"])

    def aski_kapat(sure, nasil):
        nonlocal A
        if A is not None:
            a = {k: v for k, v in A.items() if not k.startswith("_")}
            a.update(sure_s=round(sure, 1), bitis=nasil)
            R["askilar"].append(a)
            A = None

    def aski_olcum(d, t):
        """Askidayken gelen her ayri izleyici okumasi (farkli ts): sayim, en dusuk/en yuksek, ilk devam_c alti okuma."""
        if A is None:
            return
        ts = float(d["ts"])
        if A["_son_ts"] is not None and ts <= A["_son_ts"]:
            return
        A["_son_ts"] = ts
        c = d["_c"]
        A["ornek"] += 1
        A["en_dusuk_c"] = c if A["en_dusuk_c"] is None else min(A["en_dusuk_c"], c)
        A["en_yuksek_c"] = c if A["en_yuksek_c"] is None else max(A["en_yuksek_c"], c)
        if c <= ayar["devam_c"]:
            A["devam_alti_ornek"] += 1
            if A["ilk_devam_alti_sn"] is None:
                A["ilk_devam_alti_sn"] = round(t - aski_bas, 1)

    def aski_baslat(sebep, tur):
        """NtSuspendProcess (basarisizsa 1 sn sonra bir kez daha). Doner True: askida | False: alinamadi (cagiran cikis 5 ile
        parcayi sonlandirir; sicak / olcumsuz sureci kosturmaya devam ETME)."""
        nonlocal askida, aski_bas, son_aski_rapor, A
        st, st2 = ntdll.NtSuspendProcess(HANDLE(h)), None
        if st != 0:
            time.sleep(1.0)
            st2 = ntdll.NtSuspendProcess(HANDLE(h))
        if st == 0 or st2 == 0:
            t = time.time()
            askida, aski_bas, son_aski_rapor = True, t, t
            R["aski_sayisi"] += 1
            R["_asama"], son = asama_bul(log_yol)          # surec askidayken okunur: gunluk okumasi karari geciktirmez
            A = dict(tur=tur, sebep=sebep, asama=R["_asama"], baslangic=simdi(), ornek=0, devam_alti_ornek=0, ilk_devam_alti_sn=None,
                     ilk_pencere_sn=None, en_dusuk_c=None, en_yuksek_c=None, _son_ts=None)
            kayit("ASKI", ad, "| %s | asama %s | %s" % (sebep, R["_asama"], son),
                  "| en az %d sn askida, sonra devam: son %d sn'deki okumalarin en buyugu <= %s C" % (
                      ayar["aski_en_az_sn"], ayar["serin_pencere_sn"], ayar["devam_c"]),
                  "" if st == 0 else "| (ilk deneme basarisizdi, NTSTATUS 0x%08X)" % (st & 0xFFFFFFFF))
            return True
        kayit("ASKI BASARISIZ", ad, "| %s ama NtSuspendProcess iki kez basarisiz (NTSTATUS 0x%08X, 0x%08X) | isi korumasi: parca "
              "sonlandiriliyor, surucu duruyor (cikis 5)" % (sebep, st & 0xFFFFFFFF, (st2 or 0) & 0xFFFFFFFF), "|", olcum_metni(ayar))
        return False

    def devam_et(neden, nasil="surduruldu"):
        """Askidaysa surdurur (SURDURME_DENEME kez). Doner True: kosuyor; False: NtResumeProcess hep basarisiz, surec HALA
        ASKIDA sayilir (askida=True kalir; cagiran parcayi hata sayip cocugu sonlandirir)."""
        nonlocal askida
        if not askida:
            return True
        ok, st = False, 0
        for k in range(SURDURME_DENEME):
            st = surdur_durum(h)
            if st == 0:
                ok = True
                break
            kayit("UYARI", ad, "NtResumeProcess basarisiz (deneme %d/%d, NTSTATUS 0x%08X)" % (k + 1, SURDURME_DENEME, st & 0xFFFFFFFF))
            if k < SURDURME_DENEME - 1:
                time.sleep(SURDURME_ARALIK_SN)
        sure = time.time() - aski_bas
        if not ok:
            kayit("HATA", ad, "SURDURULEMEDI: NtResumeProcess %d kez basarisiz; surec askida sayiliyor | askida %.0f sn | %s" % (
                SURDURME_DENEME, sure, neden))
            return False
        askida = False
        R["aski_s"] += sure
        R["aski_asama"][R["_asama"]] = R["aski_asama"].get(R["_asama"], 0.0) + sure
        ozet = aski_ozet()
        aski_kapat(sure, nasil)
        kayit("DEVAM", ad, "%s | askida %.0f sn | %s | %s" % (nasil, sure, neden, ozet))
        return True

    try:
        is_ok = IS.ata(h) if IS else False
        is_hata = 0 if is_ok else ctypes.get_last_error()
        if not is_ok and not ayar["korumasiz_izin"]:
            # is nesnesi yoksa surucu finally calismadan olurse (konsol kapatma, Gorev Yoneticisi) cocuk askida yetim kalabilir
            kayit("HATA", ad, "IS NESNESI YOK: pid %d is nesnesine (KILL_ON_JOB_CLOSE) atanamadi (hata %d); korumasiz kosulmaz, parca "
                  "hemen sonlandiriliyor, surucu duruyor (cikis 2)" % (pr.pid, is_hata))
            R.update(durum="is_nesnesi_yok", neden="is nesnesine atanamadi (hata %d)" % is_hata)
            return R
        aff_ok = bool(k32.SetProcessAffinityMask(HANDLE(h), maske))
        try:
            cocuk_kaydet(pr.pid, surec_olusturma(h), ad)
        except OSError as e:
            kayit("UYARI", ad, "cocuk kaydi yazilamadi (%s): surucu beklenmedik kapanirsa %s" % (
                e, "is nesnesi cocugu sonlandirir" if is_ok else "COCUK YETIM KALABILIR (is nesnesi de yok)"))
        kayit("PARCA BASLADI", ad, "| %d poz [%d, %d) | pid %d | cekirdek maskesi %s%s | oncelik %s | is nesnesi %s | zaman asimi %.0f sn"
              % (n_poz, p["bas"], p["son"], pr.pid, hex(maske), "" if aff_ok else " (AYARLANAMADI)", ayar["oncelik"],
                 "tamam" if is_ok else "YOK (korumasiz_izin)", sinir), "|", olcum_metni(ayar))
        while True:
            if pr.poll() is not None:
                break
            time.sleep(ayar["yoklama_sn"])
            if pr.poll() is not None:
                break
            now = time.time()
            if dur_hemen_var(dizin):          # her yoklamada, askida olsun olmasin: finally surdurur + sonlandirir
                kayit("DUR-HEMEN", ad, "DUR-HEMEN dosyasi (%s): parca %shemen sonlandiriliyor" % (
                    dur_hemen_yolu(dizin), "askida; surdurulup " if askida else ""))
                R.update(durum="durduruldu", neden="DUR-HEMEN")
                return R
            d, neden = izleyici_oku(ayar)
            zorla = False                     # ilerleme.json'a hemen yaz (ASKI / DEVAM): yine tek deneme, kararin ardindan
            if d is not None:
                son_gecerli = max(son_gecerli, float(d["ts"]))
            if d is None:
                if bayat_bas is None:
                    bayat_bas = now
                    R["bayat"] = True
                    kayit("IZLEYICI BAYAT", ad, "|", neden, "| %s; parcadan sonra %d sn sabit mola" % (
                        "askidaki surec olcum gelmeden surdurulmez" if askida else (
                            "korumasiz_izin: surec sicaklik bilinmeden kosuyor" if ayar["korumasiz_izin"] else
                            "son gecerli olcum %d sn'den eskiyse kosan surec ihtiyaten askiya alinir" % ayar["olcum_yok_aski_sn"]),
                        ayar["bayat_mola_sn"]))
                if askida and now - max(aski_bas, bayat_bas) >= ayar["bayat_aski_en_cok_sn"]:
                    if ayar["korumasiz_izin"]:
                        if now - aski_bas >= ayar["aski_en_az_sn"] and not devam_et(
                                "izleyici bayat, sicaklik bilinmiyor; %d sn sonra (korumasiz_izin)" % ayar["bayat_aski_en_cok_sn"]):
                            R.update(durum="hata", neden="surdurulemedi (NtResumeProcess %d kez)" % SURDURME_DENEME)
                            return R
                    else:
                        kayit("HATA", ad, "IZLEYICI YOK: askidayken izleyici %d sn bayat; sicaklik bilinmeden surdurulmez, parca "
                              "sonlandiriliyor ve surucu duruyor (cikis 5)" % ayar["bayat_aski_en_cok_sn"])
                        R.update(durum="isi_siniri", neden="askidayken izleyici bayat")
                        return R
            else:
                if bayat_bas is not None:
                    kayit("IZLEYICI GERI GELDI", ad, "| %.0f sn bayatti" % (now - bayat_bas))
                    bayat_bas = None
                c = d["_c"]
                R["tepe_c"] = c if R["tepe_c"] is None else max(R["tepe_c"], c)
                if askida:
                    aski_olcum(d, now)
                if not askida and c >= ayar["askiya_al_c"]:          # sicak karari: tek okuma yeter
                    if not aski_baslat("%s %s C >= %s C" % (bolge, c, ayar["askiya_al_c"]), "sicak"):
                        R.update(durum="isi_siniri", neden="askiya alinamadi (NtSuspendProcess)")
                        return R
                    zorla = True
                elif askida:                                          # serin karari: penceredeki en buyuk okuma
                    serin, smetin = H.serin(ayar["devam_c"])
                    if serin and A is not None and A["ilk_pencere_sn"] is None:
                        A["ilk_pencere_sn"] = round(now - aski_bas, 1)
                    if serin and now - aski_bas >= ayar["aski_en_az_sn"]:
                        if not devam_et("%s <= %s C ve en az %d sn askida kaldi (su an %s %s C)" % (
                                smetin, ayar["devam_c"], ayar["aski_en_az_sn"], bolge, c)):
                            R.update(durum="hata", neden="surdurulemedi (NtResumeProcess %d kez)" % SURDURME_DENEME)
                            return R
                        zorla = True
                    elif now - son_aski_rapor >= 60:
                        son_aski_rapor = now
                        kayit("ASKIDA", ad, "| %.0f sn | %s %s C | %s (devam: en az %d sn ve penceredeki en buyuk <= %s C) | %s" % (
                            now - aski_bas, bolge, c, smetin, ayar["aski_en_az_sn"], ayar["devam_c"], aski_ozet()))
            # olcum kayboldu / izleyici ts ilerlemiyor: kosan parca isi korumasiz kalmasin, ihtiyaten askiya al. Sonra bayat-aski
            # kurallari isler (olcum gelmeden surdurme yok, bayat_aski_en_cok_sn dolunca cikis 5); olcum donunce normal devam kurali.
            olcum_yasi = now - son_gecerli
            if not askida and not ayar["korumasiz_izin"] and olcum_yasi >= ayar["olcum_yok_aski_sn"]:
                if not aski_baslat("olcum yok: son gecerli %s olcumu %.0f sn once (sinir %d sn) | %s" % (
                        bolge, olcum_yasi, ayar["olcum_yok_aski_sn"], neden or "izleyici ts ilerlemiyor"), "olcum_yok"):
                    R.update(durum="isi_siniri", neden="olcum yokken askiya alinamadi (NtSuspendProcess)")
                    return R
                zorla = True
            if (askida and A is not None and ayar["aski_devam_gorulmezse_sn"] and A["devam_alti_ornek"] == 0
                    and now - aski_bas >= ayar["aski_devam_gorulmezse_sn"]):
                kayit("ASKI ERKEN SINIR", ad, "| %.0f sn askida, devam_c (%s C) hic gorulmedi, en dusuk %s | %s | isi askidaki parcadan "
                      "gelmiyor (arka plan / boost); parca sonlandiriliyor, surucu duruyor (cikis 5)" % (
                          now - aski_bas, ayar["devam_c"], "%s C" % A["en_dusuk_c"] if A["en_dusuk_c"] is not None else "? (hic olcum yok)",
                          aski_ozet()), "|", olcum_metni(ayar, d, neden))
                R.update(durum="isi_siniri", neden="askida %d sn devam_c hic gorulmedi (en dusuk %s C)" % (
                    ayar["aski_devam_gorulmezse_sn"], A["en_dusuk_c"]))
                return R
            if askida and now - aski_bas >= ayar["aski_en_cok_sn"]:
                kayit("ASKI SINIRI", ad, "| %.0f sn askida (sinir %d sn), devam kosulu (son %d sn'deki okumalarin en buyugu <= %s C) "
                      "saglanmadi | %s | parca sonlandiriliyor, surucu duruyor (cikis 5)" % (
                          now - aski_bas, ayar["aski_en_cok_sn"], ayar["serin_pencere_sn"], ayar["devam_c"], aski_ozet()),
                      "|", olcum_metni(ayar, d, neden))
                R.update(durum="isi_siniri", neden="aski ust siniri (%d sn)" % ayar["aski_en_cok_sn"])
                return R
            aktif = (now - t0) - R["aski_s"] - ((now - aski_bas) if askida else 0.0)
            if aktif > sinir:
                kayit("HATA", ad, "ZAMAN ASIMI: %.0f sn aktif calisma > %.0f sn; parca sonlandiriliyor" % (aktif, sinir))
                R.update(durum="zaman_asimi", neden="zaman asimi")
                return R
            if dur_var(dizin):
                if ayar["dur_hemen"] or askida:
                    kayit("DUR", ad, "DUR dosyasi (%s): parca hemen sonlandiriliyor" % (
                        "dur_hemen" if ayar["dur_hemen"] else "parca askida, bitmesini beklemek anlamsiz"))
                    R.update(durum="durduruldu", neden="DUR")
                    return R
                if not dur_goruldu:
                    dur_goruldu = True
                    kayit("DUR", ad, "DUR dosyasi goruldu: bu parca bitince cikilacak (hemen durdurmak icin: %s)" % dur_hemen_yolu(dizin))
            if now - son_rapor >= ayar["rapor_sn"]:
                son_rapor = now
                asama, son = asama_bul(log_yol)
                kayit("SURUYOR", ad, "| %.0f sn (aktif %.0f) | asama %s%s | %s" % (now - t0, aktif, asama, " (ASKIDA)" if askida else "",
                                                                             son), "|", olcum_metni(ayar, d, neden))
            # ilerleme.json en son: tum isi kararlarindan sonra, tek deneme (dosya kilidi yoklamayi / kararlari geciktirmez)
            olcum_bildir(d, neden, zorla)
        R["rc"] = pr.returncode
    finally:
        R.setdefault("_asama", "yukleme")
        if pr.poll() is None:
            if askida and not devam_et("cikis oncesi (sonlandirmadan once surdurme)", nasil="cikis oncesi surduruldu, sonlandirildi"):
                kayit("UYARI", ad, "surdurulemedi; askidaki surec dogrudan sonlandiriliyor (TerminateProcess askidaki sureci de sonlandirir)")
                sure = time.time() - aski_bas
                R["aski_s"] += sure
                R["aski_asama"][R["_asama"]] = R["aski_asama"].get(R["_asama"], 0.0) + sure
                aski_kapat(sure, "surdurulemedi, askida sonlandirildi")
            try:
                pr.terminate()
            except OSError as e:
                kayit("HATA", ad, "TerminateProcess basarisiz (pid %d): %s" % (pr.pid, e))
            try:
                pr.wait(60)
                kayit("BILGI", ad, "surec sonlandirildi (pid %d, rc %s)" % (pr.pid, pr.returncode))
            except subprocess.TimeoutExpired:
                R["takili"] = True
                kayit("HATA", ad, "SUREC SONLANMADI: pid %d 60 sn icinde sonlanmadi; cocuk kaydi korunuyor, yeni parca "
                      "baslatilmayacak, surucu duruyor (cikis 2)" % pr.pid)
            R["rc"] = pr.returncode
        if A is not None:                     # surec askidayken disaridan bitti (Gorev Yoneticisi vb.): askiyi yine say
            sure = time.time() - aski_bas
            R["aski_s"] += sure
            R["aski_asama"][R["_asama"]] = R["aski_asama"].get(R["_asama"], 0.0) + sure
            aski_kapat(sure, "surec askidayken bitti")
        logf.close()
        if pr.poll() is not None:
            cocuk_kaydi_sil()             # sonlanmadiysa kayit kalir: sonraki baslangic artik_temizle() ile yakalar
        R["duvar_s"] = round(time.time() - t0, 1)
        olcum_bildir(None, None, zorla=True)
    ok, neden = parca_gecerli(cikti, kosu, kaynak, p["modul"], p["bas"], p["son"], N, kopya) if os.path.exists(cikti) else (False, "cikti yok")
    if ok is None:
        # cikti var ama gecici kilit yeniden denemelerinden sonra da okunamadi: gecerli olabilir; yeniden kosup isi bosa harcama
        R["neden"] = "rc %s; cikti %s (gecerli olabilir; yeniden kosulmadi, sonraki baslangicta yeniden okunur)" % (R["rc"], neden)
        R["kalici"] = True
    elif ok and (R["rc"] == 0 or yazildi_mi(log_yol, cikti, t0)):
        if R["rc"] != 0:
            kayit("UYARI", ad, "freecadcmd cikis kodu %s ama cikti gecerli ve bu denemenin gunlugunde YAZILDI var: parca tamam sayildi" % R["rc"])
        R["durum"] = "tamam"
    else:
        R["neden"] = "rc %s; %s; gunluk sonu: %s" % (R["rc"], neden or "cikti gecerli", son_satir(log_yol))
        R["kalici"] = R["rc"] == 3            # omuz_parca.py KaynakHatasi: tekrar denemek anlamsiz
    return R


# ====================================================================== mola
def mola(ayar, kayit, dizin, bayat, ilk=False):
    """Doner: (sure_s, 'DUR' | 'DUR-HEMEN' | None)."""
    t0 = time.time()
    bolge = ayar["sicaklik_bolgesi"]
    H = halka(ayar)
    en_dusuk = [None]                         # mola boyunca en dusuk okuma (deneme raporu: sistem gercekten soguyor mu)

    def olc():
        d_, n_ = izleyici_oku(ayar)
        if d_ is not None:
            en_dusuk[0] = d_["_c"] if en_dusuk[0] is None else min(en_dusuk[0], d_["_c"])
        return d_, n_

    if bayat:
        kayit("MOLA BASLADI", "izleyici parca sirasinda bayatti: sabit %d sn |" % ayar["bayat_mola_sn"], olcum_metni(ayar))
        while time.time() - t0 < ayar["bayat_mola_sn"]:
            if durdurma(dizin):
                return time.time() - t0, durdurma(dizin) or "DUR"
            time.sleep(min(ayar["yoklama_sn"], 5))
            olc()
    else:
        en_az = 0 if ilk else ayar["mola_en_az_sn"]
        kayit("MOLA BASLADI" if not ilk else "BASLANGIC SOGUMASI", "en az %d sn, hedef: son %d sn'deki %s okumalarinin en buyugu "
              "<= %s C, en cok %d sn |" % (en_az, ayar["serin_pencere_sn"], bolge, ayar["mola_hedef_c"], ayar["mola_en_cok_sn"]),
              olcum_metni(ayar))
        while True:
            gecen = time.time() - t0
            d, neden = olc()
            serin, smetin = H.serin(ayar["mola_hedef_c"])
            if gecen >= en_az and d is not None and serin:
                break
            if gecen >= ayar["mola_en_cok_sn"]:
                kayit("MOLA", "en cok sureye ulasildi (%d sn); hedef sicakliga inilmedi | %s | %s | molada en dusuk %s C" % (
                    ayar["mola_en_cok_sn"], neden or "%s %s C" % (bolge, d["_c"]), smetin, en_dusuk[0]))
                break
            if durdurma(dizin):
                return time.time() - t0, durdurma(dizin) or "DUR"
            time.sleep(min(ayar["yoklama_sn"], 5))
    # mola bitti ama secili bolge hala aski esiginde / ustundeyse (ya da son pencerede aski esigine ulasan okuma varsa) yeni parca
    # baslatma: sinirli ek bekleme (sonsuz degil). Bitis: penceredeki en buyuk okuma < askiya_al_c (tek dusuk okuma yetmez).
    d, neden = olc()
    serin_ek, smetin = H.serin(ayar["askiya_al_c"], kati=True)
    if d is not None and (d["_c"] >= ayar["askiya_al_c"] or not serin_ek):
        te = time.time()
        kayit("MOLA UZADI", "%s %s C | %s (aski esigi %s C): yeni parca baslatilmiyor, en cok %d sn ek bekleme" % (
            bolge, d["_c"], smetin, ayar["askiya_al_c"], ayar["mola_sicak_ek_en_cok_sn"]))
        while True:
            if durdurma(dizin):
                return time.time() - t0, durdurma(dizin) or "DUR"
            if time.time() - te >= ayar["mola_sicak_ek_en_cok_sn"]:
                kayit("MOLA EK SURE DOLDU", "%d sn ek beklemeye ragmen %s | %s; parca yine de baslatiliyor (aski korumasi devrede)" % (
                    ayar["mola_sicak_ek_en_cok_sn"], "%s %s C" % (bolge, d["_c"]) if d else neden, smetin))
                break
            time.sleep(min(ayar["yoklama_sn"], 5))
            d2, neden = olc()
            if d2 is not None:
                d = d2
                serin_ek, smetin = H.serin(ayar["askiya_al_c"], kati=True)
                if d["_c"] < ayar["askiya_al_c"] and serin_ek:
                    kayit("MOLA EK BITTI", "%.0f sn ek bekleme; %s %s C, %s < %s C" % (
                        time.time() - te, bolge, d["_c"], smetin, ayar["askiya_al_c"]))
                    break
    s = time.time() - t0
    kayit("MOLA BITTI" if not ilk else "SOGUMA BITTI", "%.0f sn | molada en dusuk %s %s C |" % (s, bolge, en_dusuk[0]), olcum_metni(ayar))
    return s, None


def izleyici_bekle(ayar, kayit, dizin):
    d, neden = izleyici_oku(ayar)
    if d is not None:
        return None
    kayit("IZLEYICI BAYAT", "parca baslamadan:", neden, "| en cok %d sn bekleniyor" % ayar["izleyici_yoksa_bekle_sn"])
    t0 = time.time()
    while time.time() - t0 < ayar["izleyici_yoksa_bekle_sn"]:
        if durdurma(dizin):
            return "dur"
        time.sleep(min(ayar["yoklama_sn"], 5))
        d, neden = izleyici_oku(ayar)
        if d is not None:
            kayit("IZLEYICI GERI GELDI", "%.0f sn sonra" % (time.time() - t0))
            return None
    if ayar["korumasiz_izin"]:
        kayit("UYARI", "izleyici %d sn boyunca bayat: parca SICAKLIK KORUMASI OLMADAN basliyor (korumasiz_izin)" %
              ayar["izleyici_yoksa_bekle_sn"])
        return None
    kayit("HATA", "IZLEYICI YOK: %d sn boyunca bayat (%s); sicaklik korumasi olmadan parca baslatilmaz, surucu duruyor (cikis 5). "
          "Izleyiciyi baslatip ayni komutu yeniden verin." % (ayar["izleyici_yoksa_bekle_sn"], neden))
    return "yok"


# ====================================================================== ilerleme
class KorumaHatasi(Exception):
    """Surucunun kendisine ait olmayan bir dosyayi (ornegin tam_tarama_surucu.py'nin ilerleme.json'u) ezmesini engeller."""


class BozukIlerleme(Exception):
    """ilerleme.json var ama icerigi JSON degil (ornegin ani kapanmadan sonra bos, yarim ya da NUL dolu). Surucuyu DURDURMAZ: dosya
    yana alinir, ilerleme diskteki gecerli parcalardan yeniden kurulur (dizin zaten surucunun: omuz-parca ya da omuz-parca-deneme*);
    ilerleme.json'a 'yeniden_kuruldu' kaydi, aski bilgisi kaybolan tamam parcalara aski_bilinmiyor=true yazilir."""


class OkunamayanIlerleme(Exception):
    """ilerleme.json var ama yeniden denemelerden sonra da OKUNAMIYOR (OSError: OneDrive / antivirus kilidi vb.). Icerik gecerli
    olabilir: dosya TASINMAZ, uzerine yazilmaz; surucu durur (cikis 2)."""


def ilerleme_oku(yol):
    """Doner: None (dosya yok) ya da bu surucunun yazdigi ilerleme sozlugu. Bozuk icerikte (ValueError) BozukIlerleme (yana alinip
    yeniden kurulur); kalici okuma hatasinda (OSError) OkunamayanIlerleme (dosyaya dokunulmaz, surucu durur). Gecerli JSON ama baska
    bicimde (ornegin tam_tarama_surucu.py'nin dosyasi) ise KorumaHatasi: uzerine yazilmaz."""
    if not os.path.exists(yol):
        return None
    try:
        E = yeniden_dene(oku, yol)
    except ValueError as e:                   # JSONDecodeError ve UnicodeDecodeError (bos / yarim / NUL dolu dosya)
        raise BozukIlerleme("%s: %s" % (type(e).__name__, e))
    except OSError as e:                      # yeniden denemeden sonra da kilitli: gecerli olabilir, yana ALINMAZ
        raise OkunamayanIlerleme("%s okunamadi (%s: %s): icerik gecerli olabilir, tasinmadi ve uzerine yazilmadi. Kilitleyen "
                                 "islemi (OneDrive esitlemesi vb.) bekleyip ayni komutu yeniden verin" % (yol, type(e).__name__, e))
    if not (isinstance(E, dict) and isinstance(E.get("parcalar"), list) and "kip" in E):
        raise KorumaHatasi("%s omuz_parca_surucu bicimi degil ('parcalar'/'kip' yok; ornegin tam_tarama_surucu.py'nin dosyasi): "
                           "uzerine yazilmaz, surucu duruyor" % yol)
    return E


def deneme_dizini_denetle(dizin):
    """--deneme dizini yalniz BURASI'nin DOGRUDAN alt dizini olabilir ve adi 'omuz-parca-deneme' ile baslamalidir. Boylece
    BURASI (tam_tarama_surucu.py'nin ilerleme.json'u ve log\\'u), carpisma-bolum, tasarim/freecad ve omuz-parca (alt dizinleri dahil)
    hedef olamaz. Doner: gercek (realpath) dizin; uymazsa SystemExit."""
    d = os.path.realpath(os.path.abspath(dizin))
    ust = os.path.realpath(BURASI)
    ad = os.path.basename(d)
    if os.path.normcase(os.path.dirname(d)) != os.path.normcase(ust) or not ad.lower().startswith(DENEME_ON_EK):
        raise SystemExit("--cikti-dizini %s reddedildi: deneme dizini %s icinde, adi '%s' ile baslayan dogrudan bir alt dizin olmali "
                         "(ornek %s). Tarama koku, omuz-parca, carpisma-bolum ve tasarim/freecad korunur." % (
                             d, ust, DENEME_ON_EK, os.path.join(ust, DENEME_ON_EK + "-2")))
    if os.path.exists(d) and not os.path.isdir(d):
        raise SystemExit("--cikti-dizini %s bir dosya, dizin degil" % d)
    return d


class Ilerleme:
    def __init__(self, dizin, kosu, kip, plan, ayar, kayit=None):
        self.yol = os.path.join(dizin, "ilerleme.json")
        self.kayit = kayit
        self.ayar = ayar
        self._yazim_hatasi = 0
        eski = {}
        yeniden = []
        try:
            E = ilerleme_oku(self.yol)        # yabanci bicimde KorumaHatasi, kilitliyse OkunamayanIlerleme: hicbir sey yazilmadan durulur
        except BozukIlerleme as e:
            E = None
            hedef = self._yana_al(e)
            yeniden.append(dict(zaman=simdi(), neden=str(e), yana_alinan=hedef))
        if E is not None and E.get("kosu") == kosu:
            for L in (E.get("diger_parcalar") or [], E["parcalar"]):
                eski.update({p["ad"]: p for p in L if isinstance(p, dict) and p.get("ad")})
            yeniden = [x for x in (E.get("yeniden_kuruldu") or []) if isinstance(x, dict)] + yeniden
        self.N = ayar["poz_sayisi"]
        self.D = dict(kosu=kosu, kip=kip, dizin=dizin, surucu_pid=os.getpid(), surucu_baslangic=simdi(), guncelleme=simdi(),
                      toplam_poz=0, biten_poz=0, parca_sayisi=len(plan), biten_parca=0, son_olay="", tahmini_kalan_sn=None,
                      tahmini_bitis=None, son_olcum="", bitti=False, parcalar=[])
        if yeniden:
            self.D["yeniden_kuruldu"] = yeniden
        adlar = set()
        for p in plan:
            adlar.add(p["ad"])
            r = dict(eski.get(p["ad"], {}))
            r.update(ad=p["ad"], modul=p["modul"], bas=p["bas"], son=p["son"])
            if p["var"]:
                if (r.get("durum") != "tamam" or not isinstance(r.get("aski_asama"), dict) or r.get("aski_sayisi") is None):
                    # parca dosyasi gecerli ama bu dosyayi ureten denemenin askisi bilinmiyor (ilerleme yeniden kuruldu ya da
                    # surucu parca bitip kayit yazilmadan kapandi): birlestirici uyarir, net sure askiyla birlikte sayilir
                    r["aski_bilinmiyor"] = True
                r["durum"] = "tamam"
            elif r.get("durum") in (None, "tamam", "kosuyor"):
                r["durum"] = "bekliyor"
            self.D["parcalar"].append(r)
        # plan disindaki ayni kosu kayitlari (ornek: ayni deneme dizininde onceki --deneme araligi) korunur; birlestirici okur
        diger = [r for a, r in eski.items() if a not in adlar]
        if diger:
            self.D["diger_parcalar"] = diger
        self.yaz()

    def _yana_al(self, e):
        """Bozuk ilerleme.json'u yana alir. Doner: yeni yol ya da None (alinamadi)."""
        hedef = "%s.bozuk-%s" % (self.yol, datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
        try:
            yeniden_dene(os.replace, self.yol, hedef)
            sonuc = "yana alindi: %s" % hedef
        except OSError as e2:
            sonuc = "yana ALINAMADI (%s: %s); uzerine yazilmaya calisilacak" % (type(e2).__name__, e2)
            hedef = None
        if self.kayit:
            self.kayit("UYARI", "ilerleme.json bozuk (%s); %s. Ilerleme diskteki gecerli parcalardan yeniden kuruluyor (parca "
                       "dosyalari ayrica dogrulanir; onceki parcalarin aski/mola gecmisi kayboldu: aski_bilinmiyor=true ile "
                       "isaretlenir), kosu suruyor" % (e, sonuc))
        return hedef

    def parca(self, ad):
        return next(r for r in self.D["parcalar"] if r["ad"] == ad)

    def yaz(self, son_olay=None, olcum=None, tek_deneme=False):
        """olcum verilmezse son_olcum izleyiciden taze okunur (cikis dahil her yazimda guncel). tek_deneme: kilitte yeniden
        denemez, beklemez (parca kosarken yoklama dongusu; basarisizsa sonraki firsata kalir)."""
        D = self.D
        L = D["parcalar"]
        D["toplam_poz"] = sum(r["son"] - r["bas"] for r in L)
        D["biten_poz"] = sum(r["son"] - r["bas"] for r in L if r["durum"] == "tamam")
        D["biten_parca"] = sum(1 for r in L if r["durum"] == "tamam")
        olc = [r for r in L if r["durum"] == "tamam" and r.get("duvar_s")]
        if olc:
            sn_poz = sum(r["duvar_s"] + (r.get("mola_s") or 0.0) for r in olc) / sum(r["son"] - r["bas"] for r in olc)
            kalan = (D["toplam_poz"] - D["biten_poz"]) * sn_poz
            D["tahmini_kalan_sn"] = round(kalan)
            D["tahmini_duvar_sn_poz"] = round(sn_poz, 2)
            D["tahmini_bitis"] = (datetime.datetime.now() + datetime.timedelta(seconds=kalan)).isoformat(timespec="seconds")
        D["guncelleme"] = simdi()
        if son_olay is not None:
            D["son_olay"] = son_olay
        try:
            D["son_olcum"] = olcum if olcum is not None else olcum_metni(self.ayar)
        except Exception as e:
            D["son_olcum"] = "olcum alinamadi (%s)" % type(e).__name__
        D["son_olcum_zaman"] = simdi()
        try:
            atomik_yaz(self.yol, D, deneme=1 if tek_deneme else 10)
            self._yazim_hatasi = 0
        except OSError as e:              # ilerleme.json yalniz izleme icindir: yazilamamasi kosuyu durdurmaz
            self._yazim_hatasi += 1
            # yoklama dongusunde her 15 sn'de bir UYARI yigini olmasin: ilk hata ve her 20.si loglanir
            if self.kayit and (not tek_deneme or self._yazim_hatasi == 1 or self._yazim_hatasi % 20 == 0):
                self.kayit("UYARI", "ilerleme.json yazilamadi (%s: %s)%s; kosu suruyor" % (
                    type(e).__name__, e, " [tek deneme, ardisik %d]" % self._yazim_hatasi if tek_deneme else ""))


def sure_metni(s):
    if s is None:
        return "?"
    s = int(s)
    return "%d sa %02d dk" % (s // 3600, (s % 3600) // 60) if s >= 3600 else "%d dk %02d sn" % (s // 60, s % 60)


# ====================================================================== ana akis
def _cikti_hazirla():
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8", errors="backslashreplace")
        except Exception:
            pass


def kuru_yazdir(plan, gecersiz, ayar, dizin):
    N = ayar["poz_sayisi"]
    print("PLAN (%s): %d parca, parca_poz %d, poz_sayisi %d/modul" % (dizin, len(plan), ayar["parca_poz"], N))
    for i, p in enumerate(plan):
        n = p["son"] - p["bas"]
        print("  %3d  %-22s %-8s [%4d, %4d)  %3d poz  %s  zaman asimi %s" % (
            i + 1, p["ad"], p["modul"], p["bas"], p["son"], n, "VAR (atlanacak)" if p["var"] else "kosulacak",
            sure_metni(zaman_asimi(ayar, n))))
    for yol, neden in gecersiz:
        print("  GECERSIZ (kosuda gecersiz\\ altina tasinir): %s (%s)" % (os.path.basename(yol), neden))
    for md in MODULLER:
        L = [p for p in plan if p["modul"] == md]
        if L:
            print("KAPSAM %s: %d parca, [%d, %d) bosluksuz ve tekrarsiz, %d poz (%d var, %d kosulacak)" % (
                md, len(L), L[0]["bas"], L[-1]["son"], sum(p["son"] - p["bas"] for p in L),
                sum(p["son"] - p["bas"] for p in L if p["var"]), sum(p["son"] - p["bas"] for p in L if not p["var"])))
    print("TOPLAM: %d poz, %d kosulacak; cekirdek maskesi %s, oncelik %s; isi kaynagi sicaklik_bolge_c[%s]; aski >= %s C (tek okuma), "
          "en az %s sn askida, devam: son %s sn'deki okumalarin en buyugu <= %s C (en az %s okuma); mola %d..%d sn (hedef ayni pencereyle "
          "<= %s C, >= %s C ise en cok %d sn ek)" % (
              sum(p["son"] - p["bas"] for p in plan), sum(p["son"] - p["bas"] for p in plan if not p["var"]), hex(cekirdek_maskesi(ayar)),
              ayar["oncelik"], ayar["sicaklik_bolgesi"], ayar["askiya_al_c"], ayar["aski_en_az_sn"], ayar["serin_pencere_sn"],
              ayar["devam_c"], ayar["serin_en_az_ornek"], ayar["mola_en_az_sn"], ayar["mola_en_cok_sn"], ayar["mola_hedef_c"],
              ayar["askiya_al_c"], ayar["mola_sicak_ek_en_cok_sn"]))
    print("ISI KORUMASI: olcum %s sn'den eskiyse kosan parca ihtiyaten askiya alinir%s; askida %s; tek aski en cok %s sn" % (
        ayar["olcum_yok_aski_sn"], " (KAPALI: korumasiz_izin=true)" if ayar["korumasiz_izin"] else "",
        "%s sn hic <= devam_c okuma gelmezse erken cikis 5" % ayar["aski_devam_gorulmezse_sn"] if ayar["aski_devam_gorulmezse_sn"]
        else "erken cikis kapali", ayar["aski_en_cok_sn"]))
    print("DURDURMA: parca bitince -> %s | hemen -> %s" % (dur_yolu(dizin), dur_hemen_yolu(dizin)))
    d, neden = izleyici_oku(ayar)
    print("IZLEYICI: %s" % olcum_metni(ayar, d, neden))


def ana(argv=None):
    global IS
    _cikti_hazirla()
    ap = argparse.ArgumentParser(description="Omuz bolumunu isiya duyarli parcalarla kostur")
    ap.add_argument("--kuru", action="store_true", help="plani yazdir, surec baslatma")
    ap.add_argument("--deneme", nargs=3, metavar=("MODUL", "BAS", "SON"), help="tek kucuk aralik (ayri dizine)")
    ap.add_argument("--cikti-dizini", default=None, help="--deneme icin dizin (varsayilan omuz-parca-deneme)")
    ap.add_argument("--ayar", default=AYAR, help="ayar dosyasi (varsayilan omuz_parca_ayar.json)")
    a = ap.parse_args(argv)
    ayar, notlar = ayar_oku(a.ayar)
    deneme = None
    if a.deneme:
        md, b, s = a.deneme[0], int(a.deneme[1]), int(a.deneme[2])
        if md not in MODULLER or not 0 <= b < s <= ayar["poz_sayisi"]:
            raise SystemExit("--deneme MODUL BAS SON: modul omuz_sag|omuz_sol, 0 <= BAS < SON <= %d" % ayar["poz_sayisi"])
        deneme = (md, b, s)
        dizin = deneme_dizini_denetle(a.cikti_dizini or DENEME_DIZIN)
    else:
        if a.cikti_dizini:
            raise SystemExit("--cikti-dizini yalniz --deneme ile")
        dizin = PARCA_DIZIN
    D = oku(DURUM)
    kosu, kaynak = D["kosu"], CK.kaynak_ozeti()
    if D["kaynak"] != kaynak:
        fark = sorted(k for k in set(kaynak) | set(D["kaynak"]) if kaynak.get(k) != D["kaynak"].get(k))
        print("HATA: izlenen kaynak dosyalar durum.json'daki %s kosusundan sonra degisti (%s): bu kosu ve biten 8 bolum gecersiz. "
              "Parca kosusu baslatilmadi." % (kosu, ", ".join(fark)))
        return 2
    try:
        kopya = kopya_ozeti()
    except OSError as e:
        print("HATA: omuz_parca.py okunamadi (%s): %s" % (PARCA_BETIK, e))
        return 2
    if a.kuru:
        for n in notlar:
            print("NOT:", n)
        print("omuz_parca.py kopya md5 %s (bununla kosmamis parcalar gecersiz sayilir)" % kopya)
        try:
            plan, gecersiz = plan_yap(dizin, ayar, kosu, kaynak, kopya, deneme=deneme)
        except PlanHatasi as e:
            print("HATA: plan: %s" % e)
            return 2
        kuru_yazdir(plan, gecersiz, ayar, dizin)
        return 0
    try:                                  # dizine hicbir sey yazmadan once: yabanci ilerleme.json varsa dur
        ilerleme_oku(os.path.join(dizin, "ilerleme.json"))
    except (KorumaHatasi, OkunamayanIlerleme) as e:
        print("HATA: %s" % e)
        return 2
    except BozukIlerleme:
        pass                              # bozuk / okunamayan: kilit alindiktan sonra Ilerleme yana alip yeniden kurar
    os.makedirs(os.path.join(dizin, "log"), exist_ok=True)
    kayit = Kayit(dizin)
    ok, neden = kilit_al()
    if not ok:
        kayit("HATA", neden)
        return 3
    il = None
    try:
        kayit("DURDURMA DOSYALARI", "| parca bitince dur: %s | HEMEN dur (askidaki surec surdurulup sonlandirilir): %s" % (
            dur_yolu(dizin), dur_hemen_yolu(dizin)))
        for n in notlar:
            kayit("BILGI", n)
        artik_temizle(kayit)
        fc = baska_freecad()
        if fc:
            kayit("HATA", "baska freecadcmd calisiyor (%s): ayni anda iki agir surec kosturulmaz; bitmesini bekleyin ya da kapatin" %
                  ", ".join("pid %d" % p for p, _ in fc), "|", ASKIDA_UYARI % ", ".join(str(p) for p, _ in fc))
            return 3
        for yol in (dur_yolu(dizin), dur_hemen_yolu(dizin)):
            if os.path.exists(yol):
                kayit("HATA", "%s dosyasi var (%s): baslamak icin once silin" % (os.path.basename(yol), yol))
                return 4
        IS = Is()
        if not IS.ok and not ayar["korumasiz_izin"]:
            kayit("HATA", "is nesnesi (job object, KILL_ON_JOB_CLOSE) olusturulamadi (hata %d): surucu beklenmedik kapanirsa freecadcmd "
                  "askida yetim kalabilir; korumasiz kosulmaz, parca baslatilmadi, surucu duruyor (cikis 2)" % ctypes.get_last_error())
            return 2
        plan, gecersiz = plan_yap(dizin, ayar, kosu, kaynak, kopya, deneme=deneme)
        for yol, nd in gecersiz:
            gd = os.path.join(dizin, "gecersiz")
            os.makedirs(gd, exist_ok=True)
            hedef = os.path.join(gd, "%s.%s" % (os.path.basename(yol), datetime.datetime.now().strftime("%Y%m%d-%H%M%S")))
            yeniden_dene(shutil.move, yol, hedef)
            kayit("GECERSIZ PARCA", os.path.basename(yol), "(%s) -> %s" % (nd, os.path.relpath(hedef, dizin)))
        kip = "deneme %s [%d, %d)" % deneme if deneme else "tam"
        il = Ilerleme(dizin, kosu, kip, plan, ayar, kayit)
        kalan = [p for p in plan if not p["var"]]
        kayit("SURUCU BASLADI", "| %s | kosu %s | %d parca (%d var, %d kosulacak) | %d/%d poz bitmis | pid %d | is nesnesi %s | "
              "omuz_parca.py md5 %s" % (kip, kosu, len(plan), len(plan) - len(kalan), len(kalan), il.D["biten_poz"], il.D["toplam_poz"],
                                       os.getpid(), "tamam" if IS.ok else "YOK", kopya), "|", olcum_metni(ayar))
        if kalan and ayar["baslangicta_soguma"]:
            _, dr = mola(ayar, kayit, dizin, bayat=False, ilk=True)
            if dr:
                kayit(dr, "%s dosyasi: temiz cikis (parca baslatilmadi)" % dr)
                il.yaz(dr)
                return 4
        ardisik = 0
        i = 0
        while i < len(plan):
            p = plan[i]
            if p["var"]:
                i += 1
                continue
            dr = durdurma(dizin)
            if dr:
                kayit(dr, "%s dosyasi: temiz cikis; %d/%d poz bitmis" % (dr, il.D["biten_poz"], il.D["toplam_poz"]))
                il.yaz(dr)
                return 4
            if CK.kaynak_ozeti() != D["kaynak"]:
                kayit("HATA", "izlenen kaynak dosyalar kosu sirasinda degisti: duruyorum (bu kosu gecersiz)")
                il.yaz("HATA kaynak degisti")
                return 2
            try:
                kopya_simdi = kopya_ozeti()
            except OSError as e:
                kopya_simdi = "okunamadi (%s)" % e
            if kopya_simdi != kopya:
                kayit("HATA", "omuz_parca.py kosu sirasinda degisti (md5 %s -> %s): karisik kopyayla parca uretilmez, duruyorum. "
                      "Yeniden baslatinca eski kopyayla kosmus parcalar gecersiz\\ altina tasinir." % (kopya, kopya_simdi))
                il.yaz("HATA omuz_parca.py degisti")
                return 2
            ib = izleyici_bekle(ayar, kayit, dizin)
            if ib == "dur":
                dr = durdurma(dizin) or "DUR"
                kayit(dr, "%s dosyasi: temiz cikis" % dr)
                il.yaz(dr)
                return 4
            if ib == "yok":
                il.yaz("HATA izleyici yok")
                return 5
            r = il.parca(p["ad"])
            r.update(durum="kosuyor", baslangic=simdi(), deneme=(r.get("deneme") or 0) + 1)
            r.pop("bitis", None)
            il.yaz("PARCA BASLADI %s" % p["ad"], olcum_metni(ayar))
            son_il_yaz = [0.0]

            def olcum_cb(metin, zorla, _s=son_il_yaz):
                il.D["son_olcum"] = metin
                if zorla or time.time() - _s[0] >= ILERLEME_YAZ_SN:
                    _s[0] = time.time()
                    il.yaz(olcum=metin, tek_deneme=True)      # beklemez: isi yoklamasi dosya kilidinde durmaz

            R = parca_kos(p, ayar, kayit, dizin, kosu, kaynak, kopya, olcum_cb=olcum_cb)
            n = p["son"] - p["bas"]
            r.update(bitis=simdi(), duvar_s=R.get("duvar_s"), rc=R.get("rc"), aski_sayisi=R["aski_sayisi"], aski_s=round(R["aski_s"], 1),
                     aski_asama={k: round(v, 1) for k, v in R["aski_asama"].items()}, tepe_c=R["tepe_c"], izleyici_bayat=R["bayat"],
                     mola_s=None, askilar=R["askilar"])
            if R.get("takili"):
                r.update(durum="hata", hata="surec sonlanmadi")
                il.yaz("HATA %s surec sonlanmadi" % p["ad"])
                kayit("HATA", p["ad"], "| freecadcmd sonlandirilamadi: ikinci agir surec acilmasin diye surucu duruyor; surecin kapandigini "
                      "Gorev Yoneticisi'nden dogrulayip yeniden baslatin (cocuk kaydi korundu)")
                return 2
            if R["durum"] == "baska_surec":
                r["durum"] = "bekliyor"
                il.yaz("HATA baska freecadcmd")
                kayit("HATA", p["ad"], "baslatilmadi: %s; ayni anda iki agir surec kosturulmaz, surucu duruyor (cikis 3). "
                      "O surec bitince ayni komutu yeniden verin." % R.get("neden"))
                return 3
            if R["durum"] == "is_nesnesi_yok":
                r.update(durum="bekliyor", hata=R.get("neden"))
                il.yaz("HATA %s is nesnesi yok" % p["ad"])
                kayit("HATA", p["ad"], "| %s: surec sonlandirildi, surucu duruyor (cikis 2). Korumasiz kosmak icin (onerilmez) ayarda "
                      "korumasiz_izin=true." % R.get("neden"))
                return 2
            if R["durum"] == "isi_siniri":
                r.update(durum="bekliyor", hata=R.get("neden"))
                il.yaz("ISI KORUMASI %s" % p["ad"], olcum_metni(ayar))
                kayit("HATA", p["ad"], "| isi korumasi: %s; parca sonraki kosuda bastan kosulur, surucu duruyor (cikis 5) | %d/%d poz bitmis" % (
                    R.get("neden"), il.D["biten_poz"], il.D["toplam_poz"]))
                return 5
            if R["durum"] == "tamam":
                ardisik = 0
                p["var"] = True
                r["durum"] = "tamam"
                r.pop("aski_bilinmiyor", None)    # bu deneme olculdu
                AA = R["aski_asama"]
                net_s = max(0.0, (R["duvar_s"] or 0.0) - R["aski_s"])        # duvar suresi eksi askida gecen sure
                r["net_s"] = round(net_s, 1)
                for k in ("yukleme_s", "zarf_s", "tarama_s", "sn_poz", "cakisan_poz", "tepe_bellek_mb", "yukleme_net_s", "zarf_net_s",
                          "tarama_net_s"):
                    r.pop(k, None)            # onceki denemeden kalan deger yeni ozete karismasin
                try:
                    P = yeniden_dene(oku, os.path.join(dizin, p["ad"] + ".json"))
                    net = P["tarama_s"] - AA.get("tarama", 0.0)
                    r.update(yukleme_s=round(P["yukleme_s"], 1), zarf_s=round(P["zarf_s"], 1), tarama_s=round(P["tarama_s"], 1),
                             sn_poz=round(net / n, 2), cakisan_poz=len(P["tarama"]["cakismalar"]), tepe_bellek_mb=P.get("tepe_bellek_mb"),
                             yukleme_net_s=round(max(0.0, P["yukleme_s"] - AA.get("yukleme", 0.0)), 1),
                             zarf_net_s=round(max(0.0, P["zarf_s"] - AA.get("zarf", 0.0)), 1), tarama_net_s=round(net, 1))
                except Exception:
                    pass
                il.yaz("PARCA BITTI %s" % p["ad"])
                # tek satir ozet: aralik, net sure, sn/poz, yukleme ve zarf (askisiz), aski sayisi/suresi, parca boyunca tepe sicaklik
                kayit("PARCA BITTI", p["ad"], "| poz [%d, %d) %d poz | net %s (duvar %s) | %s sn/poz | yukleme %s sn, zarf %s sn, tarama %s sn "
                      "(askisiz) | aski %d kez, toplam %.0f sn | tepe %s %s C | cakisan poz %s | tepe bellek %s MB" % (
                          p["bas"], p["son"], n, sure_metni(net_s), sure_metni(R["duvar_s"]), r.get("sn_poz", "?"),
                          r.get("yukleme_net_s", "?"), r.get("zarf_net_s", "?"),
                          r.get("tarama_net_s", "?"), R["aski_sayisi"], R["aski_s"], ayar["sicaklik_bolgesi"],
                          "?" if R["tepe_c"] is None else R["tepe_c"], r.get("cakisan_poz", "?"), r.get("tepe_bellek_mb", "?")))
                if R["askilar"]:
                    # deneme raporu: her askida sogumanin ne kadar surdugu (ilk <= devam_c okuma, pencere kosulu, en dusuk)
                    kayit("ASKI OZETI", p["ad"], "| " + " ; ".join(
                        "%d) %s, %s sn, asama %s, %d okuma, ilk <= %s C: %s, pencere: %s, en dusuk %s C" % (
                            k + 1, a.get("tur"), a.get("sure_s"), a.get("asama"), a.get("ornek", 0), ayar["devam_c"],
                            "hic" if a.get("ilk_devam_alti_sn") is None else "%s sn" % a["ilk_devam_alti_sn"],
                            "saglanmadi" if a.get("ilk_pencere_sn") is None else "%s sn" % a["ilk_pencere_sn"], a.get("en_dusuk_c"))
                        for k, a in enumerate(R["askilar"])))
                kayit("TAMAMLANDI", "%d/%d poz (%d/%d parca) | tahmini kalan %s (bitis %s)" % (
                    il.D["biten_poz"], il.D["toplam_poz"], il.D["biten_parca"], il.D["parca_sayisi"], sure_metni(il.D["tahmini_kalan_sn"]),
                    il.D["tahmini_bitis"] or "?"))
                i += 1
            elif R["durum"] == "durduruldu":
                r["durum"] = "bekliyor"
                dr = R.get("neden") or "DUR"
                il.yaz(dr)
                kayit(dr, "temiz cikis; %s yarida kesildi, sonraki kosuda bastan kosulur" % p["ad"])
                return 4
            else:
                ardisik += 1
                r["durum"] = "hata"
                r["hata"] = R.get("neden")
                il.yaz("HATA %s" % p["ad"])
                kayit("HATA", p["ad"], "| %s | ardisik hata %d/%d" % (R.get("neden"), ardisik, ayar["en_cok_ardisik_hata"]))
                if R.get("kalici"):
                    kayit("HATA", "kalici hata (kaynak/dosya): yeniden denenmeyecek, surucu duruyor")
                    return 2
                if ardisik >= ayar["en_cok_ardisik_hata"]:
                    kayit("HATA", "ust uste %d hata: surucu duruyor (%d/%d poz bitmis)" % (ardisik, il.D["biten_poz"], il.D["toplam_poz"]))
                    return 2
            if any(not q["var"] for q in plan):
                s, dr = mola(ayar, kayit, dizin, bayat=R["bayat"])
                r["mola_s"] = round(s, 1)
                il.yaz()
                if dr:
                    kayit(dr, "%s dosyasi (mola sirasinda): temiz cikis; %d/%d poz bitmis" % (dr, il.D["biten_poz"], il.D["toplam_poz"]))
                    il.yaz(dr)
                    return 4
        il.D["bitti"] = True
        il.yaz("HEPSI BITTI")
        kayit("HEPSI BITTI", "%d/%d poz, %d parca | %s | birlestirme ayri adim: python omuz_parca_birlestir.py%s" % (
            il.D["biten_poz"], il.D["toplam_poz"], il.D["parca_sayisi"], dizin,
            "" if not deneme else " --dizin \"%s\" --kismi" % dizin))
        return 0
    except KeyboardInterrupt:
        kayit("KESILDI", "Ctrl+C: calisan parca (varsa) surdurulup sonlandirildi")
        if il:
            il.yaz("KESILDI")
        return 130
    except PlanHatasi as e:
        kayit("HATA", "plan:", e)
        return 2
    except KorumaHatasi as e:
        kayit("HATA", "koruma:", e)
        return 2
    except OkunamayanIlerleme as e:
        kayit("HATA", "ilerleme:", e)
        return 2
    except Exception as e:
        kayit("HATA", "beklenmedik: %s: %s | %s" % (type(e).__name__, e, traceback.format_exc().replace("\n", " / ")))
        return 1
    finally:
        kilit_birak()


if __name__ == "__main__":
    sys.exit(ana())
