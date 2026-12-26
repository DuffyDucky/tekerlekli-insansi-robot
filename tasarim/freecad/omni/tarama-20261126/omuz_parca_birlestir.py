# -*- coding: utf-8 -*-
# Omuz parcalarini (omuz_parca.py ciktilari) dogrulayip carpisma.py b_omuz'un sonuc semasinda TEK omuz bolum dosyasina birlestirir
# (27.11.2026). Sistem Python'u; FreeCAD gerekmez.
#   python omuz_parca_birlestir.py                       -> dogrula + omuz-parca\omuz-birlesik.json yaz (carpisma-bolum'e DOKUNMAZ)
#   python omuz_parca_birlestir.py --yerine-koy          -> ayrica carpisma-bolum\omuz.json'u omuz-parca\yedek\ altina kopyalar
#                                                           ve birlesik sonucu atomik olarak yerine koyar
#   python omuz_parca_birlestir.py --dizin <d> --kismi   -> deneme: kapsam 0..874 olmak zorunda degil (bosluksuz/tekrarsiz olmali);
#                                                           --yerine-koy ile BIRLIKTE KULLANILAMAZ
#   python omuz_parca_birlestir.py --karsilastir A B     -> iki birlesik sonucu alan alan karsilastirir (esitse cikis 0)
#   --cikti <yol>: yalniz omuz-birlesik*.json adi ve carpisma-bolum DISI (omuz.json'a tek yol --yerine-koy)
# Parcalarin surum ve kopya_md5'i bugunku omuz_parca.py ile ayni olmalidir (kopya degistiyse parcalar yeniden kosulur).
# Kurallar (carpisma.py b_omuz 291-410 ve kosucu 1636-1647 ile birebir): sayaclar toplanir; en kucuk bosluk ve pozu parcalar poz
# sirasiyla dolasilip katı kucuktur (<) ile secilir (ilk en kucuk kalir); modul bosluklari ayni kuralla; modul cakisan poz
# kumeleri birlesim + sorted; cakismalar poz sirasiyla ilk 50, anahtar "%s" % (poz,); yuvarlamalar yalniz burada (bosluk 2,
# hacim 1, zarf 1 basamak).
import os, sys, json, re, glob, shutil, datetime, argparse, copy

BURASI = os.path.dirname(os.path.abspath(__file__))
FCDIR = os.path.abspath(os.path.join(BURASI, "..", ".."))          # tasarim/freecad
sys.path.insert(0, FCDIR)
sys.dont_write_bytecode = True
import carpisma_kos as CK

DURUM = os.path.join(BURASI, "durum.json")
PARCA_DIZIN = os.path.join(BURASI, "omuz-parca")
CARPISMA = os.path.join(FCDIR, "carpisma.py")
MODULLER = ("omuz_sag", "omuz_sol")
AD_DESEN = re.compile(r"^(omuz_sag|omuz_sol)-(\d{4})-(\d{4})\.json$")
CIKTI_DESEN = re.compile(r"^omuz-birlesik[\w.-]*\.json$", re.IGNORECASE)      # --cikti yalniz bu adla ve carpisma-bolum disinda
ORTAK_ALAN = ("tur", "surum", "kopya_md5", "bolum", "kosu", "kaynak", "poz_sayisi_kontrol", "ayni_surec", "moduller", "hareketli_moduller",
              "adlar", "tol", "b_omuz_md5", "bosluk_notu", "phis", "ths", "eklem_araligi")
ZAMAN_ALANI = ("baslangic", "bitis", "sure_s", "yukleme_s", "tepe_bellek_mb", "tepe_sayfa_mb", "pid", "parcalar")


def _cikti_hazirla():
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8", errors="backslashreplace")
        except Exception:
            pass


class Hata(Exception):
    pass


def oku(yol):
    with open(yol, encoding="utf-8") as f:
        return json.load(f)


def _gecici_kilit(e):
    """OneDrive / antivirus kilidi gibi gecici erisim hatasi mi (PermissionError, WinError 5/32/33)."""
    return isinstance(e, PermissionError) or getattr(e, "winerror", None) in (5, 32, 33)


def yeniden_dene(is_, *a, deneme=10):
    """Gecici kilitte artan aralikla (0,2 sn -> 5 sn, toplam ~26 sn) yeniden dener; baska hatayi hemen yukseltir."""
    import time
    bekle = 0.2
    for k in range(deneme):
        try:
            return is_(*a)
        except OSError as e:
            if k == deneme - 1 or not _gecici_kilit(e):
                raise
            print("UYARI: dosya kilidi (%s), %.1f sn sonra yeniden deneniyor" % (e, bekle))
            time.sleep(bekle)
            bekle = min(bekle * 2, 5.0)


def atomik_yaz(yol, veri):
    """.tmp + os.replace; gecici kilitte yeniden dener. Basaramazsa .tmp artigini siler ve Hata verir (hedef eski haliyle kalir)."""
    tmp = yol + ".tmp"

    def _yaz():
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(veri, f, ensure_ascii=False, indent=1)
            f.flush()
            os.fsync(f.fileno())
    try:
        yeniden_dene(_yaz)
        yeniden_dene(os.replace, tmp, yol)
    except OSError as e:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise Hata("%s yazilamadi (%s: %s); hedef dosya degismedi" % (yol, type(e).__name__, e))


_OPM = []


def _omuz_parca():
    """omuz_parca.py (FreeCAD'siz ice alinabilir): capa / md5 / kopya ozeti / SURUM tek yerde. Bir kez ice alinir."""
    if not _OPM:
        import importlib.util
        s = importlib.util.spec_from_file_location("omuz_parca", os.path.join(BURASI, "omuz_parca.py"))
        m = importlib.util.module_from_spec(s)
        s.loader.exec_module(m)
        _OPM.append(m)
    return _OPM[0]


_KAYNAK = []


def bosluk_notu_kaynaktan():
    """Sabit aciklama metni ozgun koddan (carpisma.py b_omuz); ayni anda b_omuz md5 ve capalar dogrulanir."""
    if not _KAYNAK:
        OPm = _omuz_parca()
        try:
            _, _, notu = OPm.kaynak_dogrula(CARPISMA)
        except OPm.KaynakHatasi as e:
            raise Hata("carpisma.py denetimi: %s" % e)
        _KAYNAK.append((notu, OPm.B_OMUZ_MD5))
    return _KAYNAK[0][0]


def b_omuz_md5():
    bosluk_notu_kaynaktan()
    return _KAYNAK[0][1]


def cikti_denetle(cikti):
    """--cikti korumasi: birlesik sonuc yalniz omuz-birlesik*.json adiyla ve carpisma-bolum disina yazilir.
    carpisma-bolum\\omuz.json'a giden tek yol --yerine-koy'dur (tam dogrulama + yedek)."""
    ad = os.path.basename(cikti)
    if not CIKTI_DESEN.match(ad):
        raise Hata("--cikti dosya adi omuz-birlesik*.json olmali (verilen %s); carpisma-bolum'e yazmak icin --yerine-koy" % ad)
    bd = os.path.normcase(os.path.abspath(CK.BOLUM_DIZIN))
    c = os.path.normcase(os.path.abspath(cikti))
    if c == bd or c.startswith(bd.rstrip("\\/") + os.sep):
        raise Hata("--cikti carpisma-bolum altina yazamaz (%s); yerine koymak icin --yerine-koy" % cikti)


def parcalari_oku(dizin):
    if not os.path.isdir(dizin):
        raise Hata("parca dizini yok: %s" % dizin)
    out = []
    for yol in sorted(glob.glob(os.path.join(dizin, "*.json"))):
        ad = os.path.basename(yol)
        m = AD_DESEN.match(ad)
        if not m:
            continue                      # omuz-birlesik.json, ilerleme.json ...
        try:
            P = oku(yol)
        except Exception as e:
            raise Hata("parca okunamadi: %s (%s)" % (ad, e))
        modul, bas, son = m.group(1), int(m.group(2)), int(m.group(3))
        if P.get("tur") != "omuz_parca":
            raise Hata("%s: omuz_parca ciktisi degil" % ad)
        if (P.get("modul"), P.get("bas"), P.get("son")) != (modul, bas, son):
            raise Hata("%s: dosya adi ile icerik uyusmuyor (icerik %s [%s, %s))" % (ad, P.get("modul"), P.get("bas"), P.get("son")))
        P["_dosya"] = ad
        out.append(P)
    if not out:
        raise Hata("%s icinde omuz parcasi yok" % dizin)
    return out


def ea_hesapla(poz, ar):
    """carpisma.py yukle_omuz eklem_araligi ile ayni tanim."""
    return ar["one_arka"][0] <= poz[0] <= ar["one_arka"][1] and ar["yana"][0] <= poz[1] <= ar["yana"][1]


def dogrula(parcalar, kismi=False, zarf_gevsek=False):
    """Doner: (ortak bilgi, {modul: [parcalar bas sirasiyla]}, uyarilar). Uymazsa Hata."""
    uyari = []
    ilk = parcalar[0]
    for P in parcalar:
        P.setdefault("poz_sayisi_kontrol", P["tarama"]["poz_sayisi"])
        for a in ORTAK_ALAN:
            if P.get(a) != ilk.get(a):
                raise Hata("ortak alan '%s' parcalar arasinda farkli: %s ile %s" % (a, ilk["_dosya"], P["_dosya"]))
        if P["zarf"] != ilk["zarf"]:
            yuv = lambda z: {k: [round(x, 1) for x in v] for k, v in z.items()}
            if zarf_gevsek and yuv(P["zarf"]) == yuv(ilk["zarf"]):
                uyari.append("zarf ham degerleri %s ile %s arasinda farkli (1 basamakta esit; --zarf-gevsek)" % (ilk["_dosya"], P["_dosya"]))
            else:
                raise Hata("zarf parcalar arasinda farkli: %s ile %s (%s / %s)" % (ilk["_dosya"], P["_dosya"], ilk["zarf"], P["zarf"]))
    if ilk["b_omuz_md5"] is None or ilk["bolum"] != "omuz" or ilk["ayni_surec"] != ["omuz"]:
        raise Hata("parcalar omuz bolumune ait degil")
    # kaynak ve kosu: parcalar == bugunku dosyalar == durum.json
    guncel = CK.kaynak_ozeti()
    if not os.path.exists(DURUM):
        raise Hata("durum.json yok: %s" % DURUM)
    D = oku(DURUM)
    if ilk["kaynak"] != guncel:
        fark = sorted(k for k in set(guncel) | set(ilk["kaynak"]) if guncel.get(k) != ilk["kaynak"].get(k))
        raise Hata("parcalarin kaynak ozeti bugunku dosyalardan farkli (degisen: %s)" % ", ".join(fark))
    if D.get("kaynak") != guncel:
        raise Hata("durum.json'daki kaynak ozeti bugunku dosyalardan farkli: 20261126 kosusu gecersiz")
    if ilk["kosu"] != D.get("kosu"):
        raise Hata("parcalarin kosu kimligi %s, durum.json %s" % (ilk["kosu"], D.get("kosu")))
    if bosluk_notu_kaynaktan() != ilk["bosluk_notu"]:
        raise Hata("bosluk_notu parcalarda carpisma.py'den farkli")
    if ilk["b_omuz_md5"] != b_omuz_md5():
        raise Hata("parcalar b_omuz md5 %s ile kostu, omuz_parca.py bugun %s bekliyor" % (ilk["b_omuz_md5"], b_omuz_md5()))
    # kopya: parcalari ureten omuz_parca.py == bugunku omuz_parca.py (kaynak ozeti bu dosyayi kapsamaz)
    OPm = _omuz_parca()
    if ilk.get("surum") != OPm.SURUM:
        raise Hata("parcalar omuz_parca.py SURUM %s ile kostu, bugunku SURUM %s: parcalari yeniden kosturun" % (ilk.get("surum"), OPm.SURUM))
    if ilk.get("kopya_md5") != OPm.KOPYA_MD5:
        raise Hata("parcalar omuz_parca.py kopya md5 %s ile kostu, bugunku dosya %s: kopya degismis, parcalari yeniden kosturun" % (
            ilk.get("kopya_md5"), OPm.KOPYA_MD5))
    N = ilk["poz_sayisi_kontrol"]
    if ilk["hareketli_moduller"] != list(MODULLER):
        raise Hata("hareketli moduller beklenmedik: %s" % ilk["hareketli_moduller"])
    if len(ilk["phis"]) * len(ilk["ths"]) != N:
        raise Hata("poz sayisi %d, PHIS x THS %d" % (N, len(ilk["phis"]) * len(ilk["ths"])))
    poz_i = lambda i: [ilk["phis"][i // len(ilk["ths"])], ilk["ths"][i % len(ilk["ths"])]]
    # modul basina kapsam
    gruplar = {}
    for P in parcalar:
        gruplar.setdefault(P["modul"], []).append(P)
    for m in MODULLER:
        L = sorted(gruplar.get(m, []), key=lambda P: (P["bas"], P["son"]))
        gruplar[m] = L
        if not L:
            if kismi:
                continue
            raise Hata("%s icin hic parca yok" % m)
        if not kismi and L[0]["bas"] != 0:
            raise Hata("%s: bosluk [0, %d) kapsanmiyor" % (m, L[0]["bas"]))
        for a, b in zip(L, L[1:]):
            if b["bas"] < a["son"]:
                raise Hata("%s: tekrar/cakisma: %s ve %s ayni pozlari kapsiyor" % (m, a["_dosya"], b["_dosya"]))
            if b["bas"] > a["son"]:
                raise Hata("%s: bosluk [%d, %d) kapsanmiyor (%s ile %s arasi)" % (m, a["son"], b["bas"], a["_dosya"], b["_dosya"]))
        if not kismi and L[-1]["son"] != N:
            raise Hata("%s: bosluk [%d, %d) kapsanmiyor" % (m, L[-1]["son"], N))
        if L[-1]["son"] > N:
            raise Hata("%s: %s poz sayisini (%d) asiyor" % (m, L[-1]["_dosya"], N))
        for P in L:
            T = P["tarama"]
            if T["poz_sayisi"] != N or T["n_poz"] != P["son"] - P["bas"]:
                raise Hata("%s: poz sayilari tutarsiz" % P["_dosya"])
            if (T["ortak_tarama"], T["aciklama"]) != (L[0]["tarama"]["ortak_tarama"], L[0]["tarama"]["aciklama"]):
                raise Hata("%s: ortak_tarama/aciklama ayni modulun diger parcalarindan farkli" % P["_dosya"])
            onceki = -1
            for r in T["cakismalar"]:
                if not (P["bas"] <= r["i"] < P["son"]) or r["i"] <= onceki:
                    raise Hata("%s: cakisma kaydi indeksi aralik disinda / sirasiz (i=%s)" % (P["_dosya"], r["i"]))
                onceki = r["i"]
                if r["poz"] != poz_i(r["i"]):
                    raise Hata("%s: i=%d pozu %s, PHIS x THS'e gore %s" % (P["_dosya"], r["i"], r["poz"], poz_i(r["i"])))
                if r["anahtar"] != "%s" % (tuple(r["poz"]),):
                    raise Hata("%s: i=%d anahtar bicimi beklenmedik: %r" % (P["_dosya"], r["i"], r["anahtar"]))
                if bool(r["ea"]) != ea_hesapla(r["poz"], ilk["eklem_araligi"]):
                    raise Hata("%s: i=%d eklem araligi bayragi yeniden hesapla uyusmuyor" % (P["_dosya"], r["i"]))
    return ilk, gruplar, uyari


def modul_birlestir(L, ar):
    """Bir modulun parcalari (bas sirasiyla) -> carpisma.py b_omuz tarama[ad] (satir 398-405) birebir."""
    n_test = 0
    yakin = (1e9, None)
    mod_yakin = {}
    mod_cak = {}
    cak = []
    for P in L:
        T = P["tarama"]
        n_test += T["kesisim_testi"]
        dd, bilgi = T["yakin"]
        if dd < yakin[0]:
            yakin = (dd, bilgi)
        for bd, dd2, bilgi2 in T["mod_yakin"]:
            if dd2 < mod_yakin.get(bd, (1e9,))[0]:
                mod_yakin[bd] = (dd2, bilgi2)
        for bd, pl in T["mod_cak"]:
            mod_cak.setdefault(bd, set()).update(tuple(x) for x in pl)
        cak.extend(T["cakismalar"])
    T0 = L[0]["tarama"]
    return dict(poz_sayisi=T0["poz_sayisi"], cakisan_poz=len(cak),
                eklem_araliginda_cakisan=sum(1 for r in cak if ea_hesapla(r["poz"], ar)), kesisim_testi=n_test,
                ortak_tarama=T0["ortak_tarama"], aciklama=T0["aciklama"],
                en_kucuk_bosluk_mm=round(yakin[0], 2), en_yakin=yakin[1],
                cakismalar={r["anahtar"]: [[h[0], h[1], h[2], round(h[3], 1)] for h in r["hits"]] for r in cak[:50]},
                modul_bosluk_eklem_araliginda={k: [round(v[0], 2), v[1]] for k, v in mod_yakin.items()},
                modul_cakisan_poz={k: sorted([list(x) for x in v]) for k, v in mod_cak.items()},
                bosluk_notu=bosluk_notu_kaynaktan())


def ilerleme_bilgisi(dizin):
    """Surucunun ilerleme.json'undan parca basina aski/mola bilgisi. Doner (sozluk, uyarilar); dosya yok / okunamazsa ({}, uyari).
    'parcalar' ve 'diger_parcalar' (ayni dizinde onceki --deneme araliklari) birlikte okunur; 'yeniden_kuruldu' uyari olur."""
    yol = os.path.join(dizin, "ilerleme.json")
    if not os.path.exists(yol):
        return {}, ["ilerleme.json yok: askida gecen sure bilinmiyor, sure alanlari askiyla birlikte"]
    try:
        I = yeniden_dene(oku, yol)
        if not isinstance(I, dict):
            raise ValueError("JSON nesnesi degil")
    except Exception as e:
        return {}, ["ilerleme.json okunamadi (%s: %s): askida gecen sure bilinmiyor, sure alanlari askiyla birlikte" % (
            type(e).__name__, e)]
    out = {}
    for L in (I.get("diger_parcalar") or [], I.get("parcalar") or []):
        out.update({p["ad"]: p for p in L if isinstance(p, dict) and p.get("ad")})
    U = []
    yk = [x for x in (I.get("yeniden_kuruldu") or []) if isinstance(x, dict)]
    if yk:
        U.append("ilerleme.json %d kez bozuk bulunup yeniden kuruldu (%s): o anlardan once biten parcalarin aski bilgisi kayip" % (
            len(yk), ", ".join(str(x.get("zaman")) for x in yk[:5])))
    return out, U


def aski_bilinir(I):
    """Parcanin ilerleme kaydinda askida gecen sure olculmus mu (aski_asama + aski_sayisi var, aski_bilinmiyor yok)."""
    return bool(I) and not I.get("aski_bilinmiyor") and isinstance(I.get("aski_asama"), dict) and I.get("aski_sayisi") is not None


def birlestir(dizin, kismi=False, zarf_gevsek=False):
    parcalar = parcalari_oku(dizin)
    ilk, gruplar, uyari = dogrula(parcalar, kismi=kismi, zarf_gevsek=zarf_gevsek)
    ar = ilk["eklem_araligi"]
    tarama = {m: modul_birlestir(gruplar[m], ar) for m in ilk["hareketli_moduller"] if gruplar.get(m)}
    zarf = {k: [round(x, 1) for x in v] for k, v in ilk["zarf"].items()}
    sirali = [P for m in MODULLER for P in gruplar.get(m, [])]
    ilb, ilb_uyari = ilerleme_bilgisi(dizin)
    uyari = list(uyari) + ilb_uyari
    liste = []
    bilinmeyen = []
    aski_n, aski_s = 0, 0.0
    yuk_net, sure_net = 0.0, 0.0
    for P in sirali:
        ad = os.path.splitext(P["_dosya"])[0]
        I = ilb.get(ad, {})
        if not aski_bilinir(I):
            bilinmeyen.append(ad)
            I = {}                        # bilinmeyen aski bilgisi kismen de kullanilmaz (eski denemeden kalmis olabilir)
        asama = I.get("aski_asama") or {}
        aski_n += I.get("aski_sayisi") or 0
        aski_s += I.get("aski_s") or 0.0
        # surec ici saatler askida gecen zamani da sayar: surucunun asama bazli aski suresi dusulur (bilinmiyorsa dusulmez)
        y = max(0.0, P["yukleme_s"] - (asama.get("yukleme") or 0.0))
        s_ = max(0.0, P["zarf_s"] + P["tarama_s"] - (asama.get("zarf") or 0.0) - (asama.get("tarama") or 0.0))
        yuk_net += y
        sure_net += s_
        liste.append(dict(ad=ad, modul=P["modul"], bas=P["bas"], son=P["son"], baslangic=P["baslangic"], bitis=P["bitis"],
                          yukleme_s=round(P["yukleme_s"], 1), zarf_s=round(P["zarf_s"], 1), tarama_s=round(P["tarama_s"], 1),
                          net_s=round(y + s_, 1), sn_poz=round((P["tarama_s"] - (asama.get("tarama") or 0.0)) / (P["son"] - P["bas"]), 2),
                          tepe_bellek_mb=P["tepe_bellek_mb"], pid=P["pid"], aski_sayisi=I.get("aski_sayisi"),
                          aski_s=I.get("aski_s"), cakisan_poz=len(P["tarama"]["cakismalar"])))
    if bilinmeyen and ilb:
        uyari.append("%d/%d parcada aski bilgisi yok (sure_s / yukleme_s / net_sure_s / liste[].net_s / sn_poz bu parcalarda askida "
                     "gecen sureyi de icerir, aski_sayisi eksik): %s" % (len(bilinmeyen), len(sirali), ", ".join(bilinmeyen[:20]) + (
                         " ..." if len(bilinmeyen) > 20 else "")))
    bas_ = min(P["baslangic"] for P in parcalar)
    bit_ = max(P["bitis"] for P in parcalar)
    duvar = (datetime.datetime.fromisoformat(bit_) - datetime.datetime.fromisoformat(bas_)).total_seconds()
    tepe = lambda a: max((P[a] for P in parcalar if P.get(a) is not None), default=None)
    sonuc = dict(zarf=zarf, tarama=tarama)
    # ust duzey alanlar carpisma.py kosucusundaki _k = dict(...) ile ayni ad ve sirada; o blok omuz_parca.py SON_CAPALAR'da birebir
    # dogrulanir (bosluk_notu_kaynaktan -> kaynak_dogrula): blok degisirse birlestirme acik hatayla durur.
    out = dict(bolum="omuz", kosu=ilk["kosu"], baslangic=bas_, bitis=bit_, sure_s=round(sure_net, 1), yukleme_s=round(yuk_net, 1),
               tepe_bellek_mb=tepe("tepe_bellek_mb"), tepe_sayfa_mb=tepe("tepe_sayfa_mb"), ayni_surec=ilk["ayni_surec"], pid=None,
               moduller=ilk["moduller"], kaynak=ilk["kaynak"], sonuc=sonuc,
               parcalar=dict(yontem="omuz_parca.py dilimleri (surum %s, kopya md5 %s) + omuz_parca_birlestir.py (b_omuz md5 %s)" % (
                                 ilk["surum"], ilk["kopya_md5"], ilk["b_omuz_md5"]),
                             kismi=bool(kismi), parca_sayisi=len(sirali), dizin=dizin,
                             birlestirme=datetime.datetime.now().isoformat(timespec="seconds"),
                             net_sure_s=round(sure_net + yuk_net, 1), molali_duvar_s=round(duvar, 1),
                             aski_sayisi=aski_n, aski_s=round(aski_s, 1), aski_bilgisi=bool(sirali) and not bilinmeyen,
                             aski_bilinmeyen=bilinmeyen,
                             not_="sure_s / yukleme_s: parcalarin net toplamlari (surucunun olctugu askida gecen sure dusuldu; "
                                  "aski_bilinmeyen parcalarda dusulemedi, aski_bilgisi=false); zarf on hesabi her parcada yeniden "
                                  "yapildigi icin tek surecli kosudan uzundur. pid: tek surec yok.",
                             uyarilar=uyari, liste=liste))
    return out


def yerine_koy(out):
    hedef = CK.bolum_dosyasi("omuz")
    # surucunun 'bitti' olcutu ile ayni denetim (tam_tarama_surucu.py bitmis())
    D = oku(DURUM)
    if out["kosu"] != D["kosu"] or out["kaynak"] != CK.kaynak_ozeti():
        raise Hata("birlesik sonuc durum.json kosusu / bugunku kaynakla uyusmuyor: yerine konmadi")
    if out["parcalar"]["kismi"]:
        raise Hata("kismi birlestirme yerine konamaz")
    yd = os.path.join(PARCA_DIZIN, "yedek")
    yedek = None
    try:
        os.makedirs(yd, exist_ok=True)
        if os.path.exists(hedef):
            yedek = os.path.join(yd, "omuz-%s.json" % datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
            yeniden_dene(shutil.copy2, hedef, yedek)
    except OSError as e:
        raise Hata("eski %s yedeklenemedi (%s: %s): yerine konmadi" % (hedef, type(e).__name__, e))
    atomik_yaz(hedef, out)                # basaramazsa Hata (.tmp silinir, eski omuz.json yerinde kalir)
    geri = oku(hedef)
    if geri.get("kosu") != D["kosu"] or geri.get("kaynak") != CK.kaynak_ozeti():
        raise Hata("yazilan %s geri okunurken denetimden gecmedi" % hedef)
    return hedef, yedek


def karsilastir(a, b, tum=False, en_cok=60):
    A_, B_ = oku(a), oku(b)
    if not tum:
        for X in (A_, B_):
            for k in ZAMAN_ALANI:
                X.pop(k, None)
    fark = []

    def gez(x, y, yol):
        if len(fark) >= en_cok:
            return
        if isinstance(x, dict) and isinstance(y, dict):
            if list(x) != list(y):
                if set(x) != set(y):
                    fark.append("%s: anahtarlar farkli (yalniz A: %s; yalniz B: %s)" % (
                        yol or "/", sorted(set(x) - set(y))[:10], sorted(set(y) - set(x))[:10]))
                else:
                    fark.append("%s: anahtar sirasi farkli" % (yol or "/"))
            for k in x:
                if k in y:
                    gez(x[k], y[k], "%s/%s" % (yol, k))
        elif isinstance(x, list) and isinstance(y, list):
            if len(x) != len(y):
                fark.append("%s: uzunluk %d / %d" % (yol, len(x), len(y)))
            for i, (u, v) in enumerate(zip(x, y)):
                gez(u, v, "%s[%d]" % (yol, i))
        elif type(x) != type(y) or x != y:
            fark.append("%s: %r / %r" % (yol, x, y))

    gez(A_, B_, "")
    return fark


def ana(argv=None):
    _cikti_hazirla()
    ap = argparse.ArgumentParser(description="Omuz parcalarini dogrula ve birlestir")
    ap.add_argument("--dizin", default=PARCA_DIZIN, help="parca dizini (varsayilan omuz-parca)")
    ap.add_argument("--cikti", default=None, help="birlesik cikti yolu (varsayilan <dizin>\\omuz-birlesik.json)")
    ap.add_argument("--yerine-koy", action="store_true", help="carpisma-bolum\\omuz.json'u yedekleyip birlesik sonucu yerine koy")
    ap.add_argument("--kismi", action="store_true", help="deneme: tam kapsam sart degil (bosluk/tekrar yine hata)")
    ap.add_argument("--zarf-gevsek", action="store_true", help="zarf ham degerleri farkliysa 1 basamakta esitligi kabul et")
    ap.add_argument("--karsilastir", nargs=2, metavar=("A", "B"), help="iki birlesik sonucu karsilastir")
    ap.add_argument("--tum", action="store_true", help="--karsilastir: zaman/bellek/parcalar alanlarini da karsilastir")
    a = ap.parse_args(argv)
    try:
        if a.karsilastir:
            f = karsilastir(a.karsilastir[0], a.karsilastir[1], tum=a.tum)
            if f:
                print("FARKLI (%d%s fark):" % (len(f), "+" if len(f) >= 60 else ""))
                for s in f:
                    print("  " + s)
                return 1
            print("ESIT%s: %s == %s" % ("" if a.tum else " (zaman/bellek/parcalar alanlari haric)", a.karsilastir[0], a.karsilastir[1]))
            return 0
        if a.yerine_koy and a.kismi:
            raise Hata("--yerine-koy ile --kismi birlikte kullanilamaz")
        dizin = os.path.abspath(a.dizin)
        cikti = os.path.abspath(a.cikti or os.path.join(dizin, "omuz-birlesik.json"))
        cikti_denetle(cikti)
        out = birlestir(dizin, kismi=a.kismi, zarf_gevsek=a.zarf_gevsek)
        atomik_yaz(cikti, out)
        print("DOGRULANDI ve yazildi: %s" % cikti)
        print("  parca %d, kosu %s, kismi %s, net %.0f s, molali duvar %.0f s, aski %d" % (
            out["parcalar"]["parca_sayisi"], out["kosu"], out["parcalar"]["kismi"], out["parcalar"]["net_sure_s"],
            out["parcalar"]["molali_duvar_s"], out["parcalar"]["aski_sayisi"]))
        for m, t in out["sonuc"]["tarama"].items():
            print("  %s: %d poz, %d cakisan (eklem araliginda %d), %d kesisim testi, en kucuk bosluk %s mm %s" % (
                m, t["poz_sayisi"], t["cakisan_poz"], t["eklem_araliginda_cakisan"], t["kesisim_testi"], t["en_kucuk_bosluk_mm"],
                t["en_yakin"]))
        for u in out["parcalar"]["uyarilar"]:
            print("  UYARI: " + u)
        if a.yerine_koy:
            hedef, yedek = yerine_koy(out)
            print("YERINE KONDU: %s (eski dosyanin yedegi: %s)" % (hedef, yedek or "yoktu"))
        else:
            print("carpisma-bolum\\omuz.json'a dokunulmadi (yerine koymak icin --yerine-koy).")
        return 0
    except Hata as e:
        print("HATA: %s" % e)
        return 2
    except OSError as e:
        print("HATA: dosya islemi basarisiz (%s: %s)" % (type(e).__name__, e))
        return 2


if __name__ == "__main__":
    sys.exit(ana())
