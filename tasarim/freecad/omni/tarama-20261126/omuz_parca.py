# -*- coding: utf-8 -*-
# Omuz bolumunun DILIMLI kosucusu (27.11.2026). freecadcmd icinde, FC_SCRIPT ile kosar (run_fc.py bu dosyayi exec eder):
#   FC_SCRIPT=<bu dosya> CARPISMA_BOLUM=omuz CARPISMA_KOSU=<kosu> OMUZ_MODUL=omuz_sag|omuz_sol OMUZ_BAS=<i> OMUZ_SON=<j>
#   OMUZ_CIKTI=<tam yol .json> [OMUZ_CARPISMA=<carpisma.py tam yolu>] [OMUZ_ILERLEME_N=5]   freecadcmd run_fc.py
# Yontem: carpisma.py diskten okunur, "bolum kosucusu" capasindan ONCEKI kismi carpisma.py'nin kendi __file__/__name__'i ile
# calistirilir (moduller, MODUL, adlar, poz_matrisi, kesisim ... aynen kurulur; CARPISMA_BOLUM=omuz oldugu icin ayni moduller
# yuklenir). Sonra b_omuz'un DILIMLI kopyasi kosar: zarf on hesabi ve yuz listesi iki modul ve TAM poz listesiyle DEGISMEDEN,
# kesisim dongusu yalniz OMUZ_MODUL ve [OMUZ_BAS, OMUZ_SON) pozlari icin. Kopya, carpisma.py'deki b_omuz metninin md5'i
# B_OMUZ_MD5 ile ayniysa kosar; degilse (kaynak degisti) acik hatayla durur: kopya yeniden gozden gecirilmeden hesap yapilmaz.
# Cikti HAM'dir (yuvarlama ve "ilk 50" kirpmasi yok); ozgun sonuc semasini omuz_parca_birlestir.py uretir. Birlestiricinin sabit
# kodladigi ust duzey sonuc zarfi da (kosucudaki _k = dict(...) blogu) SON_CAPALAR'da birebir dogrulanir.
# Bu dosya carpisma_kos.kaynak_ozeti()'nin izledigi dosyalardan biri DEGILDIR (adinda _lib yok, tasarim/freecad'in iki duzey altinda).
# Bu yuzden kendi bayt md5'ini (kopya_md5) ve SURUM'u parcaya yazar; surucu ve birlestirici bugunku dosyayla karsilastirir.
import os, sys, json, time, datetime, hashlib, re, traceback


def kopya_ozeti(yol=None):
    """Bu dosyanin (omuz_parca.py) bayt md5'i. Parcaya kopya_md5 olarak yazilir; surucu ve birlestirici bugunku dosyayla
    karsilastirir: kopya degistiyse eski kopyayla kosmus parcalar gecersizdir (yorum degisikligi dahil, bilerek kati)."""
    with open(yol or os.path.abspath(__file__), "rb") as f:
        return hashlib.md5(f.read()).hexdigest()


KOPYA_MD5 = kopya_ozeti()                 # ice alindigi / exec edildigi anda okunan metin
SURUM = 2
B_OMUZ_MD5 = "55b745801464d86e1a438aa25eeaba91"      # carpisma.py c688d738c3 (26.11.2026) icindeki b_omuz metni
KOSUCU_CAPA = "# ====================================================================== bolum kosucusu\n"
B_OMUZ_BAS = "def b_omuz():\n"
B_OMUZ_SON = "# ====================================================================== 4) kol zinciri taramasi"
# Kopyanin dayandigi, b_omuz disindaki satirlar (yukle_omuz ve kosucu): metin olarak birebir bulunmali.
ON_CAPALAR = [
    'hareket=dict(pozlar=[(phi, th) for phi in O.PHIS for th in O.THS], yer=yer,',
    'eklem_araligi=lambda poz: A.OMUZ["one_arka_aralik"][0] <= poz[0] <= A.OMUZ["one_arka_aralik"][1]',
    'and A.OMUZ["yana_aralik"][0] <= poz[1] <= A.OMUZ["yana_aralik"][1],',
    'def kesisim(a, b, abb, bbb):',
    'adlar = list(MODUL)',
    'MODUL["ayrilmis_bolgeler"] = dict(',
    't0 = time.time()',
]
SON_CAPALAR = [
    'CALISTIR = {"statik": b_statik, "omuz": b_omuz,',
    'YUKLEME_S = round(time.time() - t0, 1)',
    # bolum kosucusunun ust duzey sonuc zarfi (carpisma.py c688d738c3, satir 1641-1646): omuz_parca_birlestir.py birlesik dosyanin
    # ust duzey alanlarini (ad, sira, tanim: bolum, kosu, baslangic, bitis, sure_s, yukleme_s, tepe_bellek_mb=_bm[0],
    # tepe_sayfa_mb=_bm[2], ayni_surec, pid, moduller, kaynak, sonuc; ensure_ascii=False, indent=1) bu metne gore sabit kodlar.
    # Blok birebir (girinti dahil) tam bir kez bulunmali; degisirse birlestirici gozden gecirilmeden kosulmaz.
    '    _bm = bellek_mb()\n'
    '    _k = dict(bolum=_b, kosu=os.environ.get("CARPISMA_KOSU", "elle"), baslangic=_bas,\n'
    '              bitis=datetime.datetime.now().isoformat(timespec="seconds"), sure_s=round(time.time() - _tb, 1),\n'
    '              yukleme_s=YUKLEME_S, tepe_bellek_mb=_bm[0], tepe_sayfa_mb=_bm[2], ayni_surec=BOLUM, pid=os.getpid(),\n'
    '              moduller=[a for a in KONTROL if a in GEREK], kaynak=CK.kaynak_ozeti(), sonuc=_s)\n'
    '    json.dump(_k, open(CK.bolum_dosyasi(_b + ("-kisa" if KISA else "")), "w", encoding="utf-8"), ensure_ascii=False, indent=1)\n',
]
MODULLER = ("omuz_sag", "omuz_sol")


class KaynakHatasi(Exception):
    pass


def say(*a):
    """Zaman damgali, yalniz ASCII satir (freecadcmd stdout kodlamasina bel baglamaz; Turkce/yol karakterleri \\x.. olur)."""
    m = "OMUZ_PARCA %s %s" % (datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), " ".join(str(x) for x in a))
    try:
        print(m.encode("ascii", "backslashreplace").decode("ascii"), flush=True)
    except Exception:
        pass


def kaynak_dogrula(yol):
    """carpisma.py'yi okur, capalari dogrular. Doner: (on_metin, b_omuz_metni, bosluk_notu). Uymazsa KaynakHatasi."""
    if not os.path.isfile(yol):
        raise KaynakHatasi("carpisma.py bulunamadi: %s" % yol)
    metin = open(yol, encoding="utf-8").read()          # run_fc.py ile ayni okuma (evrensel satir sonu)
    if metin.count(KOSUCU_CAPA) != 1:
        raise KaynakHatasi("carpisma.py'de 'bolum kosucusu' capasi tam bir kez bulunmali (bulunan %d)" % metin.count(KOSUCU_CAPA))
    on, arka = metin.split(KOSUCU_CAPA)
    if on.count(B_OMUZ_BAS) != 1 or on.count(B_OMUZ_SON) != 1:
        raise KaynakHatasi("carpisma.py'de b_omuz baslangic/bitis capalari tam bir kez bulunmali")
    i, j = on.index(B_OMUZ_BAS), on.index(B_OMUZ_SON)
    if not i < j:
        raise KaynakHatasi("carpisma.py'de b_omuz capalari beklenen sirada degil")
    b_metin = on[i:j]
    md5 = hashlib.md5(b_metin.encode("utf-8")).hexdigest()
    if md5 != B_OMUZ_MD5:
        raise KaynakHatasi("carpisma.py'deki b_omuz metni degismis (md5 %s, beklenen %s). omuz_parca.py'deki dilimli kopya bu "
                           "surume gore yazildi; kopyayi yeni b_omuz ile karsilastirip B_OMUZ_MD5'i guncellemeden kosmayin." % (md5, B_OMUZ_MD5))
    for c in ON_CAPALAR:
        if on.count(c) != 1:
            raise KaynakHatasi("carpisma.py'de beklenen satir tam bir kez bulunamadi (bulunan %d): %s" % (on.count(c), c))
    for c in SON_CAPALAR:
        if arka.count(c) != 1:
            raise KaynakHatasi("carpisma.py kosucu kisminda beklenen satir/blok tam bir kez bulunamadi (bulunan %d; ust duzey sonuc "
                               "zarfi degistiyse omuz_parca_birlestir.py'yi gozden gecirin): %s" % (arka.count(c), c.strip()))
    m = re.findall(r'bosluk_notu="([^"]*)"', b_metin)
    if len(m) != 1:
        raise KaynakHatasi("b_omuz icinde bosluk_notu metni tam bir kez bulunmali")
    return on, b_metin, m[0]


# ====================================================================== b_omuz'un dilimli kopyasi
# Asagidaki uc islev carpisma.py b_omuz (md5 B_OMUZ_MD5) ile satir satir aynidir; farklar yalniz isaretli (# DILIM / # HAM).
def zarf_hesapla(ns):
    """carpisma.py b_omuz satir 292-312: iki modulun TUM pozlariyla hareket zarfi (degistirilmedi)."""
    MODUL, adlar, aktif, poz_matrisi, App = ns["MODUL"], ns["adlar"], ns["aktif"], ns["poz_matrisi"], ns["App"]
    zarf = {}
    for ad in adlar:
        d = MODUL[ad]
        if not d["hareket"]:
            continue
        gruplar = sorted(set(p["grup"] for p in aktif(d) if p["grup"] != "sabit"))
        bb = None
        for poz in d["hareket"]["pozlar"]:
            for g in gruplar:
                M = poz_matrisi(ad, poz, g)
                for p in aktif(d):
                    if p["grup"] != g:
                        continue
                    s = p["g"].copy()
                    s.transformShape(M)
                    if bb is None:
                        bb = App.BoundBox(s.BoundBox)
                    else:
                        bb.add(s.BoundBox)
        zarf[ad] = bb
        print("zarf", ad, "x %.0f...%.0f y %.0f...%.0f z %.0f...%.0f" % (bb.XMin, bb.XMax, bb.YMin, bb.YMax, bb.ZMin, bb.ZMax))
    return zarf


def yuz_listesi(ns, zarf):
    """carpisma.py b_omuz satir 317-326: sabit hedeflerin zarflara (30 mm payli) yakin yuzleri (degistirilmedi)."""
    MODUL, adlar, aktif, ozel, App = ns["MODUL"], ns["adlar"], ns["aktif"], ns["ozel"], ns["App"]
    _zarf30 = []
    for _b in zarf.values():
        _z = App.BoundBox(_b)
        _z.enlarge(30)
        _zarf30.append(_z)
    for ad in adlar:
        if MODUL[ad]["hareket"] or ozel(MODUL[ad]):
            continue
        for q in aktif(MODUL[ad]):
            q["yuz"] = [] if not any(z.intersect(q["gbb"]) for z in _zarf30) else \
                [(f, f.BoundBox) for f in q["g"].Faces if any(z.intersect(f.BoundBox) for z in _zarf30)]


def tara(ns, zarf, ad, bas, son, ilerleme_n=5, t_ref=None):
    """carpisma.py b_omuz satir 328-397, tek modul (ad) ve [bas, son) pozlari icin. Ham toplamlar doner."""
    MODUL, adlar, aktif, ozel = ns["MODUL"], ns["adlar"], ns["aktif"], ns["ozel"]
    poz_matrisi, kesisim, TOL, App, Part = ns["poz_matrisi"], ns["kesisim"], ns["TOL"], ns["App"], ns["Part"]
    t_ref = time.time() if t_ref is None else t_ref
    # kabuk (buyuk sabit kabuk) icin en kucuk bosluk yalniz eklem araligindaki pozlarda olculur; cakisma tum pozlarda
    YALNIZ_ARALIKTA = ("kabuk",)
    d = MODUL[ad]
    if not d["hareket"]:
        raise KaynakHatasi("%s hareketli modul degil" % ad)
    hedef = []          # diger modullerin ev pozu parcalari (hareketli diger modul: zarflar kesisiyorsa ortak tarama)
    ortak_gerekli = []
    for bd in adlar:
        if bd == ad:
            continue
        if MODUL[bd]["hareket"]:
            if zarf[ad].intersect(zarf[bd]):
                ortak_gerekli.append(bd)
            continue     # zarflar ayriksa hicbir pozda carpisamazlar
        if ozel(MODUL[bd]):
            continue     # dirsek: kolla birlikte hareket eder, kol zinciri taramasinda (bolum 4); kafa: bolum 4b
        hedef += [(bd, p) for p in aktif(MODUL[bd])]
    hareketli = [p for p in aktif(d) if p["grup"] != "sabit"]
    cak = []            # HAM: poz sirasiyla cakisma kayitlari (ozgunde dict poz -> hits)
    n_test = 0
    yakin = (1e9, None)     # en kucuk bosluk: 30 mm icindeki adaylar icin distToShape
    ea = d["hareket"]["eklem_araligi"]
    mod_yakin = {}          # hedef modul -> eklem araligindaki en kucuk bosluk
    mod_cak = {}            # hedef modul -> cakisan pozlar
    pozlar = d["hareket"]["pozlar"]
    for i in range(bas, son):                                   # DILIM (ozgun: for poz in d["hareket"]["pozlar"])
        poz = pozlar[i]
        tasinmis = []
        for p in hareketli:
            s = p["g"].copy()
            s.transformShape(poz_matrisi(ad, poz, p["grup"]))
            tasinmis.append((p, s, s.BoundBox))
        hits = []
        for p, s, sbb in tasinmis:
            bb30 = App.BoundBox(sbb)
            bb30.enlarge(30)
            for bd, q in hedef:
                if not bb30.intersect(q["gbb"]):
                    continue
                v = 0.0
                if sbb.intersect(q["gbb"]):
                    n_test += 1
                    v = kesisim(s, q["g"], sbb, q["gbb"])
                    if v > TOL or v < 0:
                        hits.append((p["ad"], bd, q["ad"], v))                  # HAM (ozgun: round(v, 1))
                        mod_cak.setdefault(bd, set()).add(poz)
                if bd in YALNIZ_ARALIKTA and not ea(poz) and not (v > TOL or v < 0):
                    continue
                yz = [f for f, fb in q["yuz"] if bb30.intersect(fb)]
                if yz or v > TOL or v < 0:
                    dd = 0.0 if (v > TOL or v < 0) else s.distToShape(Part.Compound(yz) if len(yz) > 1 else yz[0])[0]
                    if dd < yakin[0]:
                        yakin = (dd, (poz, p["ad"], bd, q["ad"]))
                    if ea(poz) and dd < mod_yakin.get(bd, (1e9,))[0]:
                        mod_yakin[bd] = (dd, (poz, p["ad"], q["ad"]))
        # hareketli diger moduller (zarflari kesisiyorsa): onlarin tum pozlariyla
        for bd in ortak_gerekli:
            for poz2 in MODUL[bd]["hareket"]["pozlar"]:
                for q in [x for x in aktif(MODUL[bd]) if x["grup"] != "sabit"]:
                    s2 = q["g"].copy()
                    s2.transformShape(poz_matrisi(bd, poz2, q["grup"]))
                    for p, s, sbb in tasinmis:
                        v = kesisim(s, s2, sbb, s2.BoundBox)
                        if v > TOL or v < 0:
                            hits.append((p["ad"], bd + "@%s" % (poz2,), q["ad"], v))   # HAM (ozgun: round(v, 1))
        if hits:                                                                     # HAM (ozgun: cak[poz] = hits)
            cak.append(dict(i=i, poz=list(poz), anahtar="%s" % (poz,), ea=bool(ea(poz)), hits=[list(h) for h in hits]))
        n = i - bas + 1
        if ilerleme_n and (n % ilerleme_n == 0 or i == son - 1):
            say("ILERLEME", ad, "%d/%d poz (i=%d, poz %s)" % (n, son - bas, i, poz), "cakisan %d" % len(cak),
                "%.0fs" % (time.time() - t_ref))
    return dict(ortak_tarama=ortak_gerekli, aciklama=d["hareket"]["aciklama"], poz_sayisi=len(pozlar), n_poz=son - bas,
                kesisim_testi=n_test,
                yakin=[yakin[0], None if yakin[1] is None else [list(yakin[1][0]), yakin[1][1], yakin[1][2], yakin[1][3]]],
                mod_yakin=[[k, v[0], [list(v[1][0]), v[1][1], v[1][2]]] for k, v in mod_yakin.items()],
                mod_cak=[[k, sorted([list(x) for x in v])] for k, v in mod_cak.items()],
                cakismalar=cak)


def zarf_ham(zarf):
    return {k: [v.XMin, v.XMax, v.YMin, v.YMax, v.ZMin, v.ZMax] for k, v in zarf.items()}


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
            say("UYARI dosya kilidi (%s), %.1f sn sonra yeniden deneniyor" % (e, bekle))
            time.sleep(bekle)
            bekle = min(bekle * 2, 5.0)


def atomik_yaz(yol, veri):
    tmp = yol + ".tmp"

    def _yaz():
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(veri, f, ensure_ascii=False, indent=1)
            f.flush()
            os.fsync(f.fileno())
    try:
        yeniden_dene(_yaz)
        yeniden_dene(os.replace, tmp, yol)
    except BaseException:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise


def ortam():
    e = os.environ
    eksik = [k for k in ("OMUZ_MODUL", "OMUZ_BAS", "OMUZ_SON", "OMUZ_CIKTI", "CARPISMA_KOSU") if not e.get(k)]
    if eksik:
        raise KaynakHatasi("eksik ortam degiskeni: %s" % ", ".join(eksik))
    modul = e["OMUZ_MODUL"]
    if modul not in MODULLER:
        raise KaynakHatasi("OMUZ_MODUL omuz_sag ya da omuz_sol olmali: %r" % modul)
    try:
        bas, son = int(e["OMUZ_BAS"]), int(e["OMUZ_SON"])
    except ValueError:
        raise KaynakHatasi("OMUZ_BAS / OMUZ_SON tamsayi olmali")
    if not 0 <= bas < son:
        raise KaynakHatasi("gecersiz aralik [%d, %d)" % (bas, son))
    cikti = os.path.abspath(e["OMUZ_CIKTI"])
    if not os.path.isdir(os.path.dirname(cikti)):
        raise KaynakHatasi("cikti dizini yok: %s" % os.path.dirname(cikti))
    b = e.get("CARPISMA_BOLUM", "omuz")
    if b != "omuz":
        raise KaynakHatasi("CARPISMA_BOLUM 'omuz' olmali (verilen %r): baska bolum farkli moduller yukler" % b)
    if e.get("CARPISMA_KISA"):
        raise KaynakHatasi("CARPISMA_KISA tanimli olmamali")
    yol = e.get("OMUZ_CARPISMA") or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "carpisma.py"))
    n = int(e.get("OMUZ_ILERLEME_N") or 5)
    return modul, bas, son, cikti, e["CARPISMA_KOSU"], os.path.abspath(yol), n


def ana():
    modul, bas, son, cikti, kosu, yol, ilerleme_n = ortam()
    os.environ["CARPISMA_BOLUM"] = "omuz"
    say("BASLADI", modul, "[%d, %d)" % (bas, son), "kosu", kosu, "pid", os.getpid(), "cikti", cikti)
    on_metin, b_metin, bosluk_notu = kaynak_dogrula(yol)
    say("KAYNAK DOGRULANDI b_omuz md5", B_OMUZ_MD5, "| omuz_parca.py kopya md5", KOPYA_MD5, "surum", SURUM)
    ns = {"__file__": yol, "__name__": "__main__", "__builtins__": __builtins__}
    exec(compile(on_metin, yol, "exec"), ns)
    yukleme_s = time.time() - ns["t0"]                    # ozgun YUKLEME_S ile ayni tanim (t0'dan, kosucudan once)
    say("YUKLEME BITTI %.1fs" % yukleme_s, "bellek", ns["bellek_mb"]())
    # dogrulamalar (yukleme sonrasi)
    if ns["BOLUM"] != ["omuz"]:
        raise KaynakHatasi("carpisma.py BOLUM %r; ['omuz'] bekleniyordu" % (ns["BOLUM"],))
    MODUL = ns["MODUL"]
    hareketli = [a for a in ns["adlar"] if MODUL[a]["hareket"]]
    if hareketli != list(MODULLER):
        raise KaynakHatasi("hareketli moduller %r; %r bekleniyordu" % (hareketli, list(MODULLER)))
    OP = ns["OP"]
    beklenen = [(phi, th) for phi in OP.PHIS for th in OP.THS]
    for a in MODULLER:
        pz = MODUL[a]["hareket"]["pozlar"]
        if pz != beklenen:
            raise KaynakHatasi("%s poz listesi O.PHIS x O.THS ile ayni degil" % a)
        if len(set(pz)) != len(pz):
            raise KaynakHatasi("%s poz listesinde tekrar var: birlestirme anlami degisir" % a)
    if son > len(beklenen):
        raise KaynakHatasi("SON %d > poz sayisi %d" % (son, len(beklenen)))
    kaynak = ns["CK"].kaynak_ozeti()
    durum_yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), "durum.json")
    if os.path.exists(durum_yol):
        DJ = json.load(open(durum_yol, encoding="utf-8"))
        if kaynak != DJ.get("kaynak") or kosu != DJ.get("kosu"):
            raise KaynakHatasi("kaynak ozeti ya da kosu durum.json'daki kayittan farkli: bu kosu gecersiz, parca yazilmadi")
    baslangic = datetime.datetime.now().isoformat(timespec="seconds")
    tb = time.time()
    print("==== bolum omuz (dilim %s [%d, %d)) basladi (bellek %s MB)" % (modul, bas, son, ns["bellek_mb"]()[1]), flush=True)
    zarf = zarf_hesapla(ns)
    yuz_listesi(ns, zarf)
    zarf_s = time.time() - tb
    say("ZARF BITTI %.1fs" % zarf_s, "bellek", ns["bellek_mb"]())
    t1 = time.time()
    T = tara(ns, zarf, modul, bas, son, ilerleme_n=ilerleme_n, t_ref=t1)
    tarama_s = time.time() - t1
    bm = ns["bellek_mb"]()
    bitis = datetime.datetime.now().isoformat(timespec="seconds")
    say("TARAMA BITTI %.1fs" % tarama_s, "%.2f s/poz" % (tarama_s / (son - bas)), "cakisan %d" % len(T["cakismalar"]),
        "tepe bellek", bm[0])
    out = parca_kaydi(ns, modul, bas, son, kosu, kaynak, bosluk_notu, zarf, T,
                      dict(baslangic=baslangic, bitis=bitis, yukleme_s=yukleme_s, zarf_s=zarf_s, tarama_s=tarama_s), bm)
    atomik_yaz(cikti, out)
    say("YAZILDI", cikti)


def parca_kaydi(ns, modul, bas, son, kosu, kaynak, bosluk_notu, zarf, T, zm, bm):
    """Parca ciktisi (HAM). Birlestirici bu alanlari okur; sinama da ayni islevi kullanir."""
    OP, A = ns["OP"], ns["A"]
    return dict(tur="omuz_parca", surum=SURUM, kopya_md5=KOPYA_MD5, bolum="omuz", kosu=kosu, kaynak=kaynak, modul=modul, bas=bas, son=son,
                baslangic=zm["baslangic"], bitis=zm["bitis"], yukleme_s=zm["yukleme_s"], zarf_s=zm["zarf_s"], tarama_s=zm["tarama_s"],
                sure_s=zm["zarf_s"] + zm["tarama_s"], tepe_bellek_mb=bm[0], tepe_sayfa_mb=bm[2], pid=os.getpid(),
                ayni_surec=list(ns["BOLUM"]), moduller=[a for a in ns["KONTROL"] if a in ns["GEREK"]],
                hareketli_moduller=[a for a in ns["adlar"] if ns["MODUL"][a]["hareket"]],
                adlar=list(ns["adlar"]), tol=ns["TOL"], b_omuz_md5=B_OMUZ_MD5, bosluk_notu=bosluk_notu,
                phis=list(OP.PHIS), ths=list(OP.THS),
                eklem_araligi=dict(one_arka=list(A.OMUZ["one_arka_aralik"]), yana=list(A.OMUZ["yana_aralik"])),
                zarf=zarf_ham(zarf), tarama=T)


if __name__ == "__main__":
    try:
        ana()
        # basari yolunda da cikis kodunu kendimiz veriyoruz: cikti atomik yazildi; freecadcmd'nin normal kapanisi (OCC nesnelerinin
        # yok edilmesi vb.) sifirdan farkli donerse surucu gecerli parcayi hata sayip yeniden kosmasin.
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
        os._exit(0)
    except BaseException as e:            # freecadcmd hatada da 0 donebilir: cikis kodunu kendimiz veriyoruz
        say("HATA", type(e).__name__, e)
        try:
            traceback.print_exc()
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
        os._exit(3 if isinstance(e, KaynakHatasi) else 1)
