"""sonuc/*.json + katalog.csv -> rapor.html (tek dosya; görseller gömülü). Sayılar elle yazılmaz, dosyalardan okunur.

    %V% kod\\fizik\\veri\\rapor.py --asama tam --denetim "denetle.py çıktısının özeti"

Tam aşama ayar + sınav sonuçlarını ister. Pilot raporu: git 5c9f54d."""

import argparse
import base64
import csv
import html
import json
import os

import _yol

SONUC = os.path.join(_yol.VERI_KOD, "sonuc")


def f(x, n=1, isaret=False):
    """Türkçe ondalık; eksi işareti U+2212."""
    return (("%+.*f" if isaret else "%.*f") % (n, x)).replace(".", ",").replace("-", "−")


def oku(ad):
    with open(os.path.join(SONUC, ad + ".json"), encoding="utf-8") as d:
        return json.load(d)


def kanit(*adlar):
    return '<span class="kanit">' + " · ".join("<code>%s</code>" % html.escape(a) for a in adlar) + "</span>"


def tablo(bas, satirlar, sinif=""):
    """bas: başlıklar ('>' ile başlayan sağa yaslı); hücreler hazır HTML."""
    sag = [b.startswith(">") for b in bas]
    th = "".join('<th%s>%s</th>' % (' class="s"' if s else "", b.lstrip(">")) for b, s in zip(bas, sag))
    tr = "".join("<tr>" + "".join('<td%s>%s</td>' % (' class="s"' if s else "", h) for h, s in zip(r, sag)) + "</tr>" for r in satirlar)
    return '<div class="kaydir"><table class="%s"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (sinif, th, tr)


# ------------------------------------------------------------------ çizimler (satır içi SVG)
def _svg(w, h, ic, ad):
    return '<div class="kaydir"><svg viewBox="0 0 %d %d" role="img" aria-label="%s">%s</svg></div>' % (w, h, html.escape(ad), ic)


def _yazi(x, y, s, sinif="t2", capa="start"):
    return '<text x="%.1f" y="%.1f" class="%s" text-anchor="%s">%s</text>' % (x, y, sinif, capa, html.escape(s))


def _cubuk(x, y, w, h, renk, ipucu):
    """Yatay çubuk: tabanda düz, uçta 4 px yuvarlak; dokunma alanı satır boyu."""
    w = max(w, 2.0)
    r = min(4.0, w)
    yol = "M%.1f %.1fh%.1fa%.1f %.1f 0 0 1 %.1f %.1fv%.1fa%.1f %.1f 0 0 1 %.1f %.1fh%.1fz" % (
        x, y, w - r, r, r, r, r, h - 2 * r, r, r, -r, r, -(w - r))
    return '<g class="im" tabindex="0" data-ipucu="%s"><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="transparent"/>' \
           '<path d="%s" fill="var(--%s)"/></g>' % (html.escape(ipucu), x, y - 1, max(w, 60), h + 2, yol, renk)


def cizim_donus(A, S):
    """360° dönüşte sayacın açı hatası: her nokta bir çekiliş (iki yönün büyüğü); üstte düzeltmeden önce, altta sonra."""
    W, sol, sag, sat, ust, alt, enb = 720, 150, 24, 64, 10, 34, 80.0
    H = ust + 2 * sat + alt
    ol = lambda v: sol + (W - sol - sag) * v / enb
    ic = ""
    for v in range(0, int(enb) + 1, 10):
        ic += '<line x1="%.1f" x2="%.1f" y1="%d" y2="%d" class="izgara"/>' % (ol(v), ol(v), ust, H - alt)
        ic += _yazi(ol(v), H - alt + 18, "%d°" % v, "t2 sayi", "middle")
    for i, (alan, ad) in enumerate((("aci_hatasi_once_derece", "Düzeltmeden önce"), ("aci_hatasi_sonra_derece", "Düzeltmeden sonra"))):
        ic += _yazi(sol - 12, ust + sat * (i + 0.5) + 4, ad, "t1", "end")
        for R, renk, kay, bol in ((A, "s1", -13, "ayar"), (S, "s2", 13, "sınav")):
            for c in R["cekilisler"]:
                v = max(abs(k[alan]) for k in c["kosular"] if k["ad"] in ("don_p360", "don_m360"))
                x, y = ol(v), ust + sat * (i + 0.5) + kay
                ic += '<g class="im" tabindex="-1" data-ipucu="%s"><circle cx="%.1f" cy="%.1f" r="10" fill="transparent"/>' \
                      '<circle cx="%.1f" cy="%.1f" r="4.5" fill="var(--%s)" class="nokta"/></g>' % (
                          html.escape("%s° · %s (%s), µ %s" % (f(v), c["cekilis"], bol, f(c["puan"]["mu"], 2))), x, y, x, y, renk)
    return _svg(W, H, ic, "360 derece dönüşte sayaç açı hatası, 60 robot varsayımı, düzeltmeden önce ve sonra")


AD_PARAM = {"teker_zemin_surtunme": "Zemin tutuşu µ, 0,3 – 1,0", "makara_mu_yan": "Omni makara yan sürtünmesi, 0 – 0,15",
            "kutle_carpani": "Kütle, ± %10", "motor_durma_torku_Nm": "Motor durma torku, 0,88 – 2,06 Nm",
            "motor_disli_surtunme_Nm": "Dişli sürtünmesi, 0,03 – 0,25 Nm", "motor_bos_hiz_dev_dk": "Boş hız, 55 – 66 dev/dk",
            "yuvarlanma_direnci_katsayisi": "Yuvarlanma direnci, 0,015 – 0,05"}


def cizim_duyarlilik(T):
    """Aralığın iki ucu arasında dönüş oranının oynaması (en büyük − en küçük), büyükten küçüğe."""
    anma = T[0]["oran"]
    S = []
    for p, ad in AD_PARAM.items():
        o = [q["oran"] for q in T if q["parametre"] == p] + [anma]
        S.append((max(o) - min(o), min(o), max(o), ad))
    S.sort(reverse=True)
    W, sol, sat = 720, 270, 30
    H = 8 + sat * len(S) + 8
    ic = '<line x1="%d" x2="%d" y1="4" y2="%d" class="taban"/>' % (sol, sol, H - 4)
    for i, (d, a, b, ad) in enumerate(S):
        y = 8 + sat * i + 6
        w = (W - sol - 70) * d / 0.16
        ic += _yazi(sol - 10, y + 13, ad, "t1", "end") + _cubuk(sol, y, w, 18, "s1", "%s · oran %s ile %s arası" % (f(d, 3), f(a, 3), f(b, 3)))
        ic += _yazi(sol + max(w, 2) + 8, y + 13, f(d, 3), "t1 sayi")
    return _svg(W, H, ic, "360 derece dönüşte sayaç bölü gerçek oranının parametrelere duyarlılığı")


YONTEM = (("sayaç", "s1"), ("sayaç + IMU", "s2"), ("SLAM", "s3"), ("SLAM + IMU", "s4"))
SAHNE = ["koridor_%d" % i for i in range(1, 7)] + ["oda_engelli", "labirent_9x9_t1"]
AD_SAHNE = dict({"koridor_%d" % i: "Koridor %d" % i for i in range(1, 7)}, oda_engelli="Engelli oda", labirent_9x9_t1="Labirent 9×9")


def ortanca(L):
    L = sorted(L)
    n = len(L)
    return (L[n // 2] + L[(n - 1) // 2]) / 2


def cizim_slam(K):
    """Sahne başına ortanca konum hatası (2 hız, 2 sürüş, 2 tohum = 8 koşu)."""
    W, sol, sat, ara = 720, 130, 15, 14
    grup = 4 * sat + ara
    H = 6 + grup * len(SAHNE)
    D = {(s, y): [k["yontem"][y]["rms_m"] for k in K if k["sahne"] == s] for s in SAHNE for y, _ in YONTEM}
    enb = max(ortanca(v) for v in D.values())
    ic = '<line x1="%d" x2="%d" y1="4" y2="%d" class="taban"/>' % (sol, sol, H - ara)
    for i, s in enumerate(SAHNE):
        y0 = 6 + grup * i
        ic += _yazi(sol - 12, y0 + 2 * sat + 4, AD_SAHNE[s], "t1", "end")
        for j, (y, renk) in enumerate(YONTEM):
            v = ortanca(D[s, y])
            w = (W - sol - 60) * v / enb
            ic += _cubuk(sol, y0 + j * sat, w, sat - 2, renk, "%s m · %s, %s · %d koşu, %s – %s m" % (
                f(v, 3), AD_SAHNE[s], y, len(D[s, y]), f(min(D[s, y]), 3), f(max(D[s, y]), 2)))
            ic += _yazi(sol + max(w, 2) + 7, y0 + j * sat + 11, f(v, 2) if v >= 0.1 else f(v, 3), "t1 sayi kucuk")
    return _svg(W, H, ic, "Yöntem başına ortanca konum hatası, sekiz sahne")


def aciklama(S):
    return '<div class="aciklama">' + "".join('<span><i style="background:var(--%s)"></i>%s</span>' % (r, a) for a, r in S) + "</div>"


def gorsel(yol, alt):
    with open(os.path.join(_yol.VERI_KOD, yol), "rb") as d:
        return '<img alt="%s" src="data:image/png;base64,%s">' % (html.escape(alt), base64.b64encode(d.read()).decode())


# ------------------------------------------------------------------ bölümler
AD_ARIZA = {"yok": "Arıza yok (karşılaştırma)", "pi_donar": "Pi dondu", "seri_kopuk": "Seri hat koptu", "lidar_kesik": "LiDAR kesildi",
            "lidar_donuk": "LiDAR dondu (aynı tur tekrar geliyor)", "lidar_gecikme_1000ms": "LiDAR 1 s gecikiyor", "lidar_gecikme_300ms": "LiDAR 0,3 s gecikiyor",
            "enkoder_takili": "Sol sayaç takıldı", "enkoder_ters": "Sol sayaç ters sayıyor", "imu_kayar": "IMU 3 °/s kayıyor"}
SIRA = ("pi_donar", "seri_kopuk", "lidar_kesik", "lidar_donuk", "lidar_gecikme_1000ms", "lidar_gecikme_300ms", "yok")
SAYAC = ("enkoder_takili", "enkoder_ters", "imu_kayar")


def _aralik(L, n, carpan=1.0, birim=""):
    a, b = f(carpan * min(L), n), f(carpan * max(L), n)
    return (a if a == b else "%s – %s" % (a, b)) + birim


def _kim(Q):
    s = {}
    for q in Q:
        s[q["kim"]] = s.get(q["kim"], 0) + 1
    return ", ".join("%s%s" % (k, "" if len(s) == 1 else " (%d)" % v) for k, v in sorted(s.items(), key=lambda q: -q[1]))


def _sonuc(Q):
    c, d, n = sum(q["temas"] for q in Q), sum(q["durdu"] and not q["temas"] for q in Q), len(Q)
    if c:
        return '<span class="d kritik">✕ %d/%d çarptı</span>' % (c, n)
    if d == n:
        return '<span class="d iyi">✓ %d/%d durdu</span>' % (d, n)
    return '<span class="d uyari">! %d/%d durdu</span>' % (d, n)


def sayfa(asama, denetim):
    O, OS, M, MS, B, BS = (oku(a + asama + b) for a, b in (("odometri_", ""), ("odometri_", "_sinav"), ("motor_", ""), ("motor_", "_sinav"),
                                                         ("motor_", "_bozuk"), ("motor_", "_bozuk_sinav")))
    SL, KD, KN = (oku(a + asama)["kosular"] + oku(a + asama + "_sinav")["kosular"] for a in ("slam_", "koridor_", "koridor_deneme_"))
    Q = oku("ariza_" + asama)["kosular"] + oku("ariza_" + asama + "_sinav")["kosular"]
    D, C = oku("duyarlilik_donus_anma"), oku("slam_canli_anma")
    with open(os.path.join(_yol.VERI_KOKU, asama, "katalog.csv"), encoding="utf-8-sig", newline="") as d:
        kat = [s for s in csv.DictReader(d) if s["kume"] != "dis"]
    say = {k: (sum(s["kume"] == k and s["bolum"] == "ayar" for s in kat), sum(s["kume"] == k and s["bolum"] == "sinav" for s in kat)) for k in ("k1", "k2", "k2b", "k3", "k4")}
    mb = sum(int(s["boyut_B"]) for s in kat) / 1e6

    # K1
    Sn, Si = O["sinirlar"], OS["sinav"]
    dis, ns = OS["sinav_ozet"]["disarida_cekilis"], OS["sinav_ozet"]["cekilis"]
    satir = []
    for ad, q in Sn.items():
        if "0.25" not in ad and ad.startswith("1 m"):
            continue
        test, vary = [x.strip() for x in ad.split("|")][:2]
        n, bi = (2, " m") if q["birim"] == "m" else (0, "°")
        ad_ = "“1 m git”, 0,25 m/s, sonra <code>dur</code>" if test.startswith("1 m") else "“360° dön”, düzeltme yok" if "düzeltmesiz" in test else "“360° dön”, kare turla düzeltilmiş sayacın hatası"
        satir.append([ad_, vary, "%s – %s%s" % (f(q["beklenen"][0], n), f(q["beklenen"][1], n), bi), "<b>%s – %s%s</b>" % (f(q["sinir"][0], n), f(q["sinir"][1], n), bi),
                      "%d / %d" % (len(Si[ad]["disarida"]), Si[ad]["n"])])
    k1 = tablo(["Test", "Robot", ">Beklenen (40 ayar)", ">Kabul sınırı", ">Sınavda dışarıda kalan koşu"], satir)
    k1dis = tablo(["Sınavda sınırın dışında", ">Ölçülen", ">Sınır"], [
        ["<code>%s</code>" % k, f(v, 3 if q["birim"] == "m" else 0) + (" m" if q["birim"] == "m" else "°"),
         "%s – %s" % tuple(f(z, 3 if q["birim"] == "m" else 0) for z in q["sinir"])] for ad, q in Sn.items() for k, v in Si[ad]["disarida"]])
    k1hiz = tablo(["“1 m git”", ">Hız", ">Kabul sınırı", ">Sınavda dışarıda"], [
        [ad.split("|")[1].strip(), f(float(ad.split("|")[2].split()[0]), 2) + " m/s", "%s – %s m" % (f(q["sinir"][0], 2), f(q["sinir"][1], 2)), "%d / %d" % (len(Si[ad]["disarida"]), Si[ad]["n"])]
        for ad, q in Sn.items() if ad.startswith("1 m")])
    oz, ozs = O["ozet"], OS["ozet"]
    k1h = tablo(["Koşu (düzeltmede kullanılmayan)", ">Konum hatası, önce", ">sonra", ">Açı hatası, önce", ">sonra", ">Sınavda açı, sonra"],
                [[ad, f(v["konum_once_cm"]) + " cm", f(v["konum_sonra_cm"]) + " cm", f(v["aci_once_derece"]) + "°", f(v["aci_sonra_derece"]) + "°", f(ozs[ad]["aci_sonra_derece"]) + "°"]
                 for ad, v in oz.items()])
    dn, ds = oz["dönüş ±360°"], ozs["dönüş ±360°"]
    t360 = Sn["360° dön, düzeltmesiz | ONERI"]["beklenen"]
    kiz = [c["k_iz"] for c in O["cekilisler"] + OS["cekilisler"]]

    # K2
    ANA = "hepsi (+ 5° rampa)"
    g = lambda R, ad=ANA, hz=10: R["ozet"]["%s | %d Hz" % (ad, hz)]
    yz = lambda v, ad: "%%%s (en çok %%%s)" % (f(v[ad + "_medyan"]), f(v[ad + "_en_cok"], 0))
    k2a = tablo(["Kayıt", ">Tork hatası", ">Sürtünme hatası", ">Boş hız hatası", ">Tork ±%20 içinde", ">Sürtünme ±%15 içinde"], [
        [ad, yz(v, "tork"), yz(v, "surtunme"), yz(v, "bos_hiz"), "%d / %d" % (v["tork_20_icinde"], v["n"]), "%d / %d" % (v["surtunme_15_icinde"], v["n"])]
        for ad, v in (("Kusursuz robot, ayar", g(M)), ("Kusursuz robot, <b>sınav</b>", g(MS)), ("Bozuk robot, ayar", g(B)), ("Bozuk robot, <b>sınav</b>", g(BS)))])
    k2b = tablo(["Bozuk robotta ne değişirse (40 ayar çekilişi)", ">Tork hatası", ">Sürtünme hatası", ">Boş hız hatası"], [
        [ad, yz(v, "tork"), yz(v, "surtunme"), yz(v, "bos_hiz")] for ad, v in (
            ("Olduğu gibi, 10 Hz", g(B)), ("50 Hz sayaç", g(B, hz=50)), ("100 Hz sayaç", g(B, hz=100)), ("Yalnız düz gidiş", g(B, "yalnız düz gidiş")),
            ("Düz gidiş + serbest kayma, rampasız", g(B, "düz + boşta kayma")),
            ("10° rampa da katılırsa", g(B, "hepsi (+ 5° ve 10° rampa)")), ("Kütle %10 az sanılırsa", g(B, "kütle −%10 yanlış")),
            ("Gerilim %5 fazla sanılırsa", g(B, "akü gerilimi +%5 yanlış")))])
    mus = MS["mu"]["olculmus_sabit"]
    kor = ortanca([abs(t["gercek"] - 0.65) for t in mus["tahmin"]])

    # K3
    kor_ad = SAHNE[:6]
    rms = lambda s, y: [k["yontem"][y]["rms_m"] for k in SL if k["sahne"] == s]
    kayip = lambda s, v, u: ortanca([100 * (k["gercek_m"] - k["slam_m"]) / k["gercek_m"] for k in KD if (k["sahne"], k["v"], k["surus"]) == (s, v, u)])
    yz0 = lambda x: "%" + f(x if x > 0.05 else 0.0, 0)
    k3k = tablo(["Sahne", ">0,15 m/s düzgün", ">0,15 m/s acemi", ">0,30 m/s düzgün", ">0,30 m/s acemi", ">SLAM hatası, en kötü koşu"], [
        [AD_SAHNE[s]] + [yz0(kayip(s, v, u)) for v in (0.15, 0.30) for u in ("duzgun", "acemi")] + [f(max(rms(s, "SLAM + IMU")), 2) + " m"] for s in SAHNE])
    bozuk = [k for k in KD if k["sahne"] in kor_ad and k["sahne"] != "koridor_2"]
    ag = lambda ad: 100 * sum(k["yutulan_turda"][ad] * k["yutulan_tur"] for k in bozuk) / sum(k["yutulan_tur"] for k in bozuk)
    defter = tablo(["Adım", ">İleri hareket, tur başına", "Ne demek"], [
        ["Gerçek", f(ag("gercek"), 1, True) + " cm", "robot bu kadar ilerledi"],
        ["Sayaçtan gelen tahmin", f(ag("onsel"), 1, True) + " cm", "sayaç doğru; SLAM'in öğrendiği ölçek (en düşük %s) bir kısmını yiyor" % f(min(k["k_il_en_az"] for k in bozuk), 1)],
        ["<b>Kaba arama</b>", "<b>%s cm</b>" % f(ag("kaba"), 1, True), "<b>5 cm'lik ızgarada geri adımı seçiyor</b>"],
        ["İnce ayar", f(ag("gn"), 1, True) + " cm", "bir kısmını geri veriyor"],
        ["SLAM'in kabul ettiği", f(ag("kabul"), 1, True) + " cm", "robot yerinde sayıyor ya da geri gidiyor görünüyor"]])
    DEN = list(dict.fromkeys(k["deneme"] for k in KN))
    en = lambda R, G: max(k["rms_m"] for k in R if k["sahne"] in G)
    ayni = lambda R: [k for k in R if k["v"] == 0.30 and k["surus"] == "duzgun" and k["bolum"] == "ayar"]
    k3d = tablo(["Tek değişiklik", ">Koridorlar, en kötü", ">Oda ve labirent, en kötü"], [
        [("<b>%s</b>" if R[0]["deneme"].startswith(("sayaca", "kaba arama kapalı")) and "%5" not in R[0]["deneme"] else "%s") % html.escape(R[0]["deneme"]), f(en(R, kor_ad), 2) + " m", f(en(R, SAHNE[6:]), 2) + " m"]
        for R in [ayni(KD)] + [ayni([k for k in KN if k["deneme"] == d_]) for d_ in DEN]])
    aday = {d_: [k for k in KN if k["deneme"] == d_] for d_ in DEN[:2]}
    guv, kab = (next(v for k, v in aday.items() if k.startswith(b)) for b in ("sayaca", "kaba"))
    cn = next(q for q in C["satirlar"] if q["gercek_m"] > 7)
    kz = [ortanca(rms(s, "sayaç")) / ortanca(rms(s, "sayaç + IMU")) for s in SAHNE]
    k3t = tablo(["Sahne", "Yöntem", ">Hata, ortanca", ">En iyi – en kötü koşu"], [
        [AD_SAHNE[s] if j == 0 else "", y, f(ortanca(rms(s, y)), 3) + " m", "%s – %s m" % (f(min(rms(s, y)), 3), f(max(rms(s, y)), 2))] for s in SAHNE for j, (y, _) in enumerate(YONTEM)])
    har = {k["sahne"]: k["yontem"]["SLAM"]["png"] for k in SL if "png" in k["yontem"]["SLAM"]}

    # K4
    sec = lambda ar, *du: [q for q in Q if q["ariza"] == ar and q["duzen"] in du]
    k4 = []
    for ar in SIRA:
        for on, ad in (("", "taslak kural açık"), ("sonar_kapali_", "<b>yok (bugünkü robot gibi)</b>")):
            e_, y_ = sec(on + ar, "engel"), sec(on + ar, "duz", "donus")
            if not e_:
                continue
            if ar in ("pi_donar", "seri_kopuk"):
                ad = "fark etmez"
            du = [q for q in y_ if q["durdu"]]
            k4.append([AD_ARIZA[ar], ad, _sonuc(e_), _kim(e_), _aralik([max(0, q["kisiye_en_yakin_m"]) for q in e_], 0, 100, " cm"),
                       "%d / %d" % (len(du), len(y_)), _kim(du) if du else "–"])
    k4t = tablo(["Arıza", "Sonar kuralı", "Önünde kişi varken", "Durmayı kim yaptı", ">Kişiye kalan", ">Boş yolda durdu", "Kim durdurdu"], k4)
    pi = [q for q in Q if q["ariza"] in ("pi_donar", "seri_kopuk")]
    pis = lambda v, du: [q for q in pi if q["v"] == v and q["duzen"] in du]
    k4p = tablo(["Pi donunca / seri hat kopunca", ">Hız", ">Duruş süresi", ">Aldığı yol", ">Koşu"], [
        [ad, f(v, 2) + " m/s", _aralik([q["sure_s"] for q in pis(v, du)], 2, 1, " s"), _aralik([q["yol_m"] for q in pis(v, du)], 0, 100, " cm"), str(len(pis(v, du)))]
        for ad, du in (("Düz giderken", ("duz", "engel")), ("Dönerken", ("donus",))) for v in (0.25, 0.39)])
    k4s = tablo(["Arıza", "Önünde kişi varken", "Boş yolda", ">Konum hatası, en çok"], [
        [AD_ARIZA[ar], _sonuc(sec(ar, "engel")), _sonuc(sec(ar, "duz", "donus")) if ar != "imu_kayar" else '<span class="d iyi">✓ yolunda sürdü</span>', f(max(q["konum_hatasi_en_cok_m"] or 0 for q in sec(ar, "duz", "donus", "engel")), 1) + " m"] for ar in SAYAC])
    from coz_ariza import ozetle
    k4d = tablo(["Arıza", "Düzen", ">Hız", ">Durdu", ">Temas", "Durmayı kim yaptı", ">Süre", ">Yol"], [
        [html.escape(q["ariza"]), {"engel": "kişi", "duz": "düz", "donus": "dönüş"}[q["duzen"]], f(q["v"], 2), "%d / %d" % (q["durdu"], q["n"]), str(q["temas"]), ", ".join("%s %d" % z for z in q["kim"].items()),
         "%s – %s s" % tuple(f(x, 2) for x in q["sure_s"]) if q["sure_s"] else "–", "%s – %s m" % tuple(f(x, 2) for x in q["yol_m"])] for q in ozetle(Q)])
    carp = lambda ar: (sum(q["temas"] for q in sec(ar, "engel")), len(sec(ar, "engel")))
    ck, cd = carp("sonar_kapali_lidar_kesik"), carp("sonar_kapali_lidar_donuk")
    g1 = _aralik([q["kisiye_en_yakin_m"] for q in sec("sonar_kapali_lidar_gecikme_1000ms", "engel") if q["v"] == 0.39], 0, 100, " cm")
    g0 = _aralik([q["kisiye_en_yakin_m"] for q in sec("sonar_kapali_yok", "engel") if q["v"] == 0.39], 0, 100, " cm")
    dv = sum(q["temas"] for q in sec("sonar_kapali_lidar_donuk", "duz", "donus"))

    test = tablo(["#", "Ne yapılacak", "Komut", ">Tekrar", "Ne ölçülecek", "Alet", "Neyi buluyor"], [
        ["1", "Robotu tart", "–", "1", "toplam kütle", "baskül", "tork ve sürtünme hesabının girdisi: %%10 yanlış kütle ikisini de ≈ %%%s kaydırıyor" % f(g(M, "kütle +%10 yanlış")["tork_medyan"], 0)],
        ["2", "Motorlar çalışırken gerilim", "her koşuda", "hepsi", "sürücü girişindeki gerilim, <b>yük altında</b>", "multimetre", "tork ve boş hız: %%5 yanlış gerilim ikisini de ≈ %%%s kaydırıyor" % f(g(M, "akü gerilimi +%5 yanlış")["tork_medyan"], 0)],
        ["3", "Düz git, serbest bırak", "<code>sur</code> 0,10 / 0,20 / 0,30 / 0,39 m/s, 3 s; <code>birak</code>, sonra aynısı <code>dur</code> ile", "3", "sayaç kaydı (10 Hz yeter), yol", "şerit metre", "<b>asıl test:</b> tork, sürtünme ve boş hız"],
        ["4", "5° rampada bırak, tırman", "takozu çek, 3 s; <code>sur</code> 0,30 m/s; <code>dur</code>", "3", "rampa açısı, sayaç kaydı", "dijital açıölçer, takoz", "torku ikinci yoldan doğrular; serbest kayma varken az şey ekliyor (10° rampa kullanma)"],
        ["5", "“1 m git”", "<code>sur</code> 0,25 m/s, sayaç 1 m deyince <code>dur</code>", "3", "gerçek yol", "şerit metre", "teker çapı; kabul sınırı K1 tablosunda"],
        ["6", "Kare tur, iki yönde, sonra “360° dön” (robot dönebiliyorsa)", "2 m kenar, 0,25 m/s", "3", "bitişin başlangıca uzaklığı, dönüş açısı", "bant, şerit metre", "iz düzeltmesi; zemin değişince yeniden"],
        ["7", "Zemin tutuşu ve omni yan sürtünmesi", "teker kilitli robotu öne, sonra yana çek", "3", "kaydıran kuvvet", "el kantarı", "µ (dönüşten çıkmıyor; bu çekme testi simülasyonda denenmedi)"],
        ["8", "Pi'yi dondur (önce tekerler havada)", "sürerken komutu kes", "3", "duruş süresi ve yolu", "bant, video", "ESP32 bekçisi gerçekten durduruyor mu"],
        ["9", "LiDAR'ı kes (önce tekerler havada)", "sürerken LiDAR fişini çek", "3", "robot duruyor mu", "video", "beyindeki eksik; düzeltilmeden insan yanında deneme yapma"]])

    b25, b39 = pis(0.25, ("duz", "engel")), pis(0.39, ("duz", "engel"))
    kart = [
        ("Soru 1 · Hangi gerçek test hangi bilinmeyeni ölçer?", "Düz gidiş + serbest kayma: tork, sürtünme, boş hız. Zemin tutuşu ayrı test ister.",
         "Motorları farklı ve gerilimi oynak robotta sınav sonucu: tork ±%%20 içinde %d / %d, sürtünme ±%%15 içinde %d / %d. Dönüşten bulunan tutuş ±0,1 içinde yalnız %d / %d." % (
             g(BS)["tork_20_icinde"], g(BS)["n"], g(BS)["surtunme_15_icinde"], g(BS)["n"], mus["hata_01_icinde"], mus["n"]), kanit("coz_motor.py", "motor_%s_bozuk_sinav.json" % asama)),
        ("Soru 2 · Haritalama hangi kayıtla denenir?", "K3'ün %d kaydıyla. Koridorda bugünkü SLAM güvenilir değil, nedeni belli." % len(SL),
         "Altı koridordan beşinde ilerlemeyi yutuyor, en kötü koşuda %s m şaşıyor. Oda ve labirentte en çok %s cm. Suçlu adım kaba arama. Önerilen tek satırlık düzeltmeyle en kötü koridor hatası %s cm." % (
             f(max(max(rms(s, "SLAM + IMU")) for s in kor_ad), 1), f(100 * max(max(rms(s, "SLAM + IMU")) for s in SAHNE[6:]), 0), f(100 * en(guv, kor_ad), 0)), kanit("coz_koridor.py", "k3_koridor_*")),
        ("Soru 3 · Bir şey bozulunca robot duruyor mu?", "Pi donarsa evet: %s cm. LiDAR kesilir ya da donarsa beyin durdurmuyor." % _aralik([q["yol_m"] for q in b25 + b39], 0, 100),
         "Sonar kuralı yokken öndeki kişiye çarpma: LiDAR kesilince %d / %d, donunca %d / %d koşu. Sonar kuralı firmware'de taslak, bugün yok." % (ck + cd), kanit("coz_ariza.py", "k4_sonar_kapali_*_engel_*"))]
    kartlar = "".join('<section class="kart"><h3>%s</h3><p class="cevap">%s</p><p>%s</p>%s</section>' % k for k in kart)

    return SABLON.replace("@@GOVDE@@", f"""
<header><h1>Lale simülasyon verisi: sonuç raporu</h1>
<p class="ozet">{len(kat)} kayıt, {f(mb, 0)} MB. Yöntemler {say["k1"][0] and len(O["cekilisler"])} robot varsayımıyla kuruldu, sonra hiç bakılmamış {ns} varsayımda bir kez sınandı.</p>
<p class="uyari-kutu"><b>Bunlar gerçek robotun sayıları değil.</b> Robot henüz yok; motor, zemin ve sensör değerleri bilinmediği için aralık olarak
tarandı. <b>V0</b> bugünkü robot (yerinde dönemiyor). <b>ONERI</b> öneri yazılım ve öne omni teker takılmış hâli; bugünkü robot değil.</p></header>
<div class="kartlar">{kartlar}</div>

<h2>Gerçek robotta yapılacak testler</h2>
{test}
<p class="not">Tekrar sayısı simülasyondan çıkmadı; 3 bizim seçimimiz. {kanit("coz_motor.py", "coz_odometri.py", "coz_ariza.py")}</p>

<h2>K1 · Hareket ve teker sayacı</h2>
<p>Robot gelince ilk iki kontrol bunlar. Sonuç sınırın dışındaysa ya robotta ya varsayımlarda bir yanlış var.</p>
{k1}
<p><b>Sınav:</b> {ns} varsayımdan {len(dis)}'i en az bir testte sınırın dışında kaldı{" (" + ", ".join(dis) + ")" if dis else ""}.
Sınır = 40 ayar varsayımının en küçüğü ve en büyüğü + ölçme payı (1 cm, 2°). {kanit("sonuc/odometri_%s_sinav.json" % asama)}</p>
{k1dis}
<p>Sınırlar bu yüzden uyarı sayılmalı, kesin ret değil. <code>c51</code>'de motor zayıf, sürtünme yüksek: bugünkü robot 0,15 m/s komutuyla 1 dakikada 1 m'ye varamadı ve
kare tur düzeltmesi yerinde dönüşe taşınmadı. {kanit("katalog.csv: c51", "sonuc/odometri_%s_sinav.json" % asama)}</p>
<details><summary>Üç hız için “1 m git” sınırları</summary>{k1hiz}</details>
<h3>Kare tur düzeltmesi dönüş hatasını büyük ölçüde siliyor</h3>
<p>Sayaç 360° dediğinde robot {f(t360[0], 0)}–{f(t360[1], 0)}° dönmüş oluyor. İki yönlü kare turla düzeltince ortanca hata {f(dn["aci_once_derece"], 0)}°'den
{f(dn["aci_sonra_derece"])}°'ye indi (sınavda {f(ds["aci_sonra_derece"])}°). Her nokta bir robot varsayımı.</p>
{aciklama((("Ayar (40)", "s1"), ("Sınav (20)", "s2")))}
{cizim_donus(O, OS)}
<details><summary>Bütün koşu türleri, tablo</summary>{k1h}<p class="not">Ortanca değerler. Düzeltme yalnız iki kare ve bir düz gidişten bulundu.</p></details>
<p>Düzeltme zemine bağlı: iz düzeltmesi varsayımdan varsayıma {f(min(kiz), 2)} ile {f(max(kiz), 2)} arasında değişti. Zemin değişirse kare tur yeniden yapılmalı. {kanit("coz_odometri.py")}</p>

<h2>K2 · Motor ve sürtünme</h2>
<p>Sayaç kaydından motor torku, sürtünme ve boş hız geri hesaplandı. “Bozuk robot”ta dört motor birbirinden biraz farklı ve gerilim koşu içinde oynuyor; hesap bunları bilmiyor.</p>
{k2a}
<p class="not">Ortanca hata, parantezde en kötü çekiliş. Kusursuz robot satırları iyimser: hesap ile simülatör aynı denklemi kullanıyor. Bozukluğun büyüklüğü varsayım
(motorlar arası tork farkı ≈ %5, boş hız ≈ %3, yükte gerilim düşmesi %3–15). {kanit("kume_motor_bozuk.py", "sonuc/motor_%s_bozuk_sinav.json" % asama)}</p>
{k2b}
<p><b>En çok işe yarayan test serbest kayma:</b> tek başına düz gidişe eklenince tork hatası %{f(g(B, "yalnız düz gidiş")["tork_medyan"])}'ten %{f(g(B, "düz + boşta kayma")["tork_medyan"])}'ye indi. 5° rampa ortancayı
iyileştirmedi, yalnız kötü çekilişleri biraz topladı. 10 Hz sayaç yayını yetiyor; 50 ve 100 Hz bir şey kazandırmadı. Hesap torku düşük bulma eğiliminde (ortanca %{f(-g(B)["tork_kayma"], 0)}). Büyük olasılıkla yükte düşen gerilimi bilmediğinden: gerilim %5 az sanılınca bu kayma kayboluyor (%{f(abs(g(B, "akü gerilimi −%5 yanlış")["tork_kayma"]), 0)}). Gerilim yük altında ölçülmeli.</p>
<h3>Zemin tutuşu dönüşten bulunamıyor</h3>
<p>Dönüşte sayaç / gerçek oranı, tutuş kadar ön omninin yan sürtünmesiyle de oynuyor; ikisi karışıyor. Sınavda ortanca hata {f(mus["hata_medyan"], 2)} (hedef 0,1).
Hiç ölçmeden hep 0,65 demek {f(kor, 2)} hata verirdi. Çubuk, değer aralığı boyunca oranın ne kadar değiştiğini gösterir.</p>
{cizim_duyarlilik(D["tablo"])}
<p class="not">{kanit("duyarlilik_donus.py", "sonuc/motor_%s_sinav.json" % asama)}</p>

<h2>K3 · Haritalama: koridorda SLAM neden kayboluyor</h2>
<p>Robotun kendini sandığı yer ile gerçek yeri arasındaki ortalama hata (metre). Her çubuk 8 koşunun ortancası.</p>
{aciklama(YONTEM)}
{cizim_slam(SL)}
<details><summary>Bütün sayılar, tablo</summary>{k3t}</details>
<p>IMU sayaca çok yarıyor: sahneye göre hatayı {f(min(kz), 1)}–{f(max(kz), 0)} kat azalttı. SLAM'in koridor sorununu ise çözmüyor: beş koridorda bugünkü SLAM, yalnız sayaç + IMU'dan kötü.
Bu robotun sayacında çap hatası yok; gerçekte sayaç bu kadar iyi olmayabilir. {kanit("coz_slam.py")}</p>
<h3>Hangi koridorda, hangi hızda</h3>
<p>Gerçek ilerlemenin SLAM'de kaybolan payı (düz giderken).</p>
{k3k}
<p>Sorun hıza özgü değil, iki hızda da var; dur-kalk yapan “acemi” sürüşte daha az. {kanit("sonuc/koridor_%s.json" % asama, "k3_koridor_*")}</p>
<h3>Hangi adımda</h3>
<p>Evet, eşleştirme sayacı eziyor. İlerlemenin yutulduğu turların ortalaması:</p>
{defter}
<p>Neden: yan duvarlar boyuna hep aynı göründüğünden lazer turu ilerlemeyi belli etmiyor. SLAM sayaca tur başına yalnız 3 cm güvenle bağlı olduğu için “geri kaldım” demenin cezası
çok küçük; kaba arama da 5 cm'lik adımlarla o yanlış yeri seçiyor. SLAM'in kendi kalite puanı bu sırada {f(min(k["yutulan_turda"]["kalite"] for k in bozuk), 3)} ya da üstü (en çok 1), yani uyarı vermiyor.
{kanit("coz_koridor.py", "kesif/eslestir.py: _kaba_arama", "kesif/slam.py: s_t0")}</p>
<h3>Tek şey değişince ne oluyor</h3>
{k3d}
<p class="not">En kötü koşunun ortalama hatası; 0,30 m/s düzgün sürüş, tohum 1. İki koyu satır bütün sürüşlerde ve sınav tohumunda da koşuldu: sayaca güven en kötü {f(en(guv, kor_ad), 2)} m,
kaba arama kapalı en kötü {f(en(kab, kor_ad), 2)} m (koridor); oda ve labirentte {f(100 * en(guv, SAHNE[6:]), 0)} ve {f(100 * en(kab, SAHNE[6:]), 0)} cm. {kanit("sonuc/koridor_deneme_%s.json" % asama)}</p>
<p><b>Düzeltme önerisi (uygulanmadı):</b> <code>SlamAyari.s_t0</code> 0,03 → 0,005 m. Tek satır, oda ve labirenti bozmadı, sayaç %5 yanlış sayarken de tuttu.
<b>Denenmeyen:</b> teker kayması, sayacın takılması ve robotun elle taşınması; sayaca fazla güvenen SLAM bunlarda daha geç toparlanabilir. Uygulamadan önce bu üçü sınanmalı.</p>
<div class="haritalar">
<figure>{gorsel(har["koridor_3"], "Koridor 3 haritası gerçek duvarlardan kaymış")}<figcaption><b>Koridor 3, bugünkü ayar:</b> harita kısalmış, köşe yanlış yerde.</figcaption></figure>
<figure>{gorsel(har["labirent_9x9_t1"], "Labirent haritası gerçek duvarlarla çakışıyor")}<figcaption><b>Labirent:</b> gezilen bölüm duvarlarla çakışıyor.</figcaption></figure>
</div>
<p class="not">Gri: gerçek duvar. Kırmızı: SLAM'in çizdiği duvar. Yeşil: gerçek yol. Mavi: SLAM'in sandığı yol. Kayıttan okumanın hatası değil: canlı koşuda da robot
{f(cn["gercek_m"])} m giderken SLAM {f(cn["slam_m"])} m gösterdi ({kanit("sinama_slam_canli.py")}).</p>

<h2>K4 · Arıza</h2>
<p class="uyari-kutu"><b>Sonar kuralı bugünkü firmware'de (0.5.0) yok, taslak.</b> “Yok” yazan satırlar bugünkü koruma durumunu gösterir. Bütün satırlar yine de öneri robotla (ONERI) koşuldu.</p>
<p>Robot koridorda giderken tek şey bozuldu. Kişi 1,5 m önde duruyor. Her hücrede 0,25 ve 0,39 m/s, 5'er tohum.</p>
{k4t}
<ul>
<li><b>LiDAR kesilince ya da donunca beyin durmuyor.</b> Durduran hep sonar kuralı; o da yokken robot kişiye çarptı.{" Donmuş LiDAR'la kişisiz koridorda da 20 koşunun %d'i duvara değdi." % dv if dv else ""}
Donmuş LiDAR'da robot yerini de kaybediyor (konum hatası {f(max(q["konum_hatasi_en_cok_m"] or 0 for q in sec("lidar_donuk", "duz", "donus")), 0)} m'ye çıktı).
{kanit("k4_sonar_kapali_lidar_kesik_engel_*", "k4_sonar_kapali_lidar_donuk_engel_*")}</li>
<li><b>1 s gecikmede beyin yine durdurdu ama payı azaldı:</b> 0,39 m/s'de kişiye {g1} kaldı, arızasız koşuda {g0}. {kanit("k4_sonar_kapali_lidar_gecikme_1000ms_engel_v039_*")}</li>
<li>5 tohum birbirine çok yakın çıktı: aynı robot, yalnız sensör gürültüsü farklı. “10/10” geniş bir güvence değil.</li></ul>
<h3>Pi donunca kaç cm'de duruyor</h3>
{k4p}
<p class="not">Durduran her koşuda ESP32 bekçisi. {kanit("k4_pi_donar_*", "k4_seri_kopuk_*")}</p>
<h3>Sayaç ve IMU arızaları</h3>
{k4s}
<p class="not">Sayaç bozulunca robot yerini kaybediyor ve kimse durdurmuyor. IMU kayarken robot yolunda sürdü ve kişinin önünde durdu;
ama orada beklerken {sum((q["konum_hatasi_en_cok_m"] or 0) > 1 for q in sec("imu_kayar", "engel"))} / {len(sec("imu_kayar", "engel"))} koşuda konumu metrelerce sıçradı. {kanit("k4_enkoder_*", "k4_imu_kayar_*")}</p>
<details><summary>Her arıza, düzen ve hız</summary>{k4d}</details>

<h2>Yan bulgu: sonradan taşınan engele çarpma sayılmıyor</h2>
<p><code>Duzenek.engel_tasi</code> ile getirilen engeli LiDAR görüyor ama fizik görmeyebiliyor. <code>koridor_3</code>'te robot engelin içinden geçti, 0 temas yazıldı; boş zeminde sorun yok.
Neden: MuJoCo'nun açılışta kurduğu çarpışma kutuları taşınan parçayı izlemiyor. Kutuları kapatınca temas geri geldi. {kanit("engel_tasi_hatasi.py", "sonuc/engel_tasi_hatasi_anma.json")}</p>
<p><b>Düzeltme önerisi (uygulanmadı):</b> <code>engel_tasi</code> içinde <code>mj_forward</code>'dan önce <code>self.w.m.opt.disableflags |= mujoco.mjtDisableBit.mjDSBL_MIDPHASE</code>.
<code>deneyler/harita_eskimesi/kos_mujoco.py</code> insanları böyle taşıyor; oradaki “0 temas” sonucu yeniden koşulmalı.</p>

<h2>Plandan sapmalar</h2>
<ul>
<li>Kare tur için UMBmark'ın hazır formülü yerine en küçük kareler: formül küçük açı hatası varsayıyor.</li>
<li>10, 50 ve 100 Hz aynı koşudan okundu. Labirentte kapalı döngü yok; robot başlangıca aynı yoldan döndü.</li>
<li>K3 ve K4 tek robot varsayımıyla koştu; buradaki “sınav” yalnız yeni tohum demek (K3'te 1, K4'te 2).</li>
<li>10° rampa hesaba katılmadı: µ 0,40'ın altındayken ön teker kayıyor ve sayaç yanlış yol gösteriyor. {kanit("denetle.py")}</li>
</ul>

<h2>Denenmeyenler</h2>
<ul>
<li>Akünün koşular boyunca boşalması, teker aşınması, kaygan leke, dişli boşluğu ve gerçek IMU'nun mıknatıs etkisi modelde yok.</li>
<li>K4 yalnız <code>koridor_3</code>'te ve tek kişi konumuyla koştu; hareket eden insan yok. Bugünkü robotla (V0) arıza koşulmadı.</li>
<li>SLAM önerisi teker kayması ve elle taşımayla denenmedi. Öbür ayar denemeleri yalnız 0,30 m/s düzgün sürüşte koşuldu.</li>
<li><code>labirent</code> ve <code>konumlama</code> testleri ile öteki <code>kesif</code> testleri koşulmadı. <code>test_fizik.py</code>'nin 2 testi bu işten önce de kalıyordu (<code>lale.xml</code> çizimden eski).</li>
</ul>

<h2>Kayıtlar</h2>
{tablo(["Küme", ">Ayar", ">Sınav", "İçerik"], [[ad, str(say[k][0]), str(say[k][1]), ic] for k, ad, ic in (("k1", "K1", "düz gidiş, dönüş, kare, yay"), ("k2", "K2", "basamak, serbest kayma, fren, rampa, 360°"), ("k2b", "K2b", "K2'nin aynısı, bozuk robotla"), ("k3", "K3", "altı koridor, oda, labirent"), ("k4", "K4", "13 arıza + 2 arızasız karşılaştırma, üç düzen, iki hız"))])}
<p class="not">Yer: <code>Belgeler\\Lale-Veri\\{asama}\\katalog.csv</code>. {denetim}</p>
""")


SABLON = """<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lale simülasyon verisi: sonuç raporu</title>
<style>
:root{color-scheme:light;--zemin:#f9f9f9;--yuzey:#fff;--t1:#191919;--t2:#666;--cizgi:#e7e7e7;--taban:#c2c2c2;--s1:#257de0;--s2:#f47230;--s3:#00b894;--s4:#f2a600;
--iyi:#0aac23;--uyari:#fbb315;--kritik:#dc3c3d}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])){color-scheme:dark;--zemin:#0b0b0b;--yuzey:#191919;--t1:#efefef;--t2:#9c9c9c;--cizgi:#303030;
--taban:#474747;--s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05}}
:root[data-theme="dark"]{color-scheme:dark;--zemin:#0b0b0b;--yuzey:#191919;--t1:#efefef;--t2:#9c9c9c;--cizgi:#303030;--taban:#474747;--s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05}
*{box-sizing:border-box}body{margin:0;background:var(--zemin);color:var(--t1);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:920px;margin:0 auto;padding:32px 20px 80px}h1{font-size:30px;line-height:1.2;margin:0 0 8px;text-wrap:balance}
h2{font-size:22px;margin:56px 0 8px;padding-top:20px;border-top:1px solid var(--cizgi)}h3{font-size:17px;margin:28px 0 4px}p{margin:8px 0 12px;max-width:72ch}
.ozet{font-size:18px}.uyari-kutu{background:var(--yuzey);border:1px solid var(--cizgi);border-radius:8px;padding:12px 16px;max-width:none}
.kartlar{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px;margin-top:24px}
.kart{background:var(--yuzey);border:1px solid var(--cizgi);border-radius:8px;padding:16px 18px}.kart h3{margin:0;font-size:14px;color:var(--t2);font-weight:600}
.cevap{font-size:19px;font-weight:650;line-height:1.3;margin:6px 0}.kanit{color:var(--t2);font-size:12.5px}.kanit code{font-size:12px}
code{font:13px/1.4 ui-monospace,Consolas,monospace;background:color-mix(in srgb,var(--t1) 7%,transparent);border-radius:4px;padding:1px 4px;overflow-wrap:anywhere}
.not{color:var(--t2);font-size:14px}.kaydir{overflow-x:auto;margin:12px 0}table{border-collapse:collapse;width:100%;font-size:14.5px;background:var(--yuzey)}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--cizgi);vertical-align:top}th{color:var(--t2);font-weight:600;font-size:13px}
.s{text-align:right;font-variant-numeric:tabular-nums}td.s{white-space:nowrap}
svg{display:block;width:100%;height:auto;background:var(--yuzey);border-radius:8px;margin:8px 0 12px;padding:8px;overflow:visible}
svg text{font:13px system-ui,"Segoe UI",sans-serif}.t1{fill:var(--t1)}.t2{fill:var(--t2)}.sayi{font-variant-numeric:tabular-nums}svg .kucuk{font-size:12px}
@media(max-width:600px){svg{min-width:600px}}
.izgara{stroke:var(--cizgi)}.taban{stroke:var(--taban)}.bag{stroke:var(--taban);stroke-width:2}.nokta{stroke:var(--yuzey);stroke-width:2}
.im{outline:none;cursor:default}.im:hover,.im:focus-visible{filter:brightness(1.12)}.im:focus-visible circle:last-child,.im:focus-visible path{stroke:var(--t1);stroke-width:2}
.aciklama{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13.5px;color:var(--t2)}.aciklama i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px}
details{margin:8px 0 16px}summary{cursor:pointer;color:var(--t2);font-size:14.5px}
.haritalar{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:16px}figure{margin:0}
figure img{width:100%;height:300px;object-fit:contain;background:#fff;border:1px solid var(--cizgi);border-radius:8px}figcaption{font-size:14px;margin-top:4px}
.d{white-space:nowrap;font-weight:600}.d::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.iyi::before{background:var(--iyi)}.uyari::before{background:var(--uyari)}.kritik::before{background:var(--kritik)}li{margin:6px 0;max-width:74ch}
#ipucu{position:fixed;pointer-events:none;background:var(--t1);color:var(--zemin);font-size:13px;padding:5px 9px;border-radius:6px;opacity:0;max-width:280px;z-index:9}
</style></head><body><main>@@GOVDE@@</main><div id="ipucu" role="status"></div>
<script>
const k=document.getElementById("ipucu");
function ac(e,x,y){k.textContent=e.dataset.ipucu;k.style.opacity=1;const r=k.getBoundingClientRect();
k.style.left=Math.min(x+12,innerWidth-r.width-8)+"px";k.style.top=Math.max(8,y-r.height-10)+"px"}
for(const e of document.querySelectorAll("[data-ipucu]")){e.addEventListener("pointermove",o=>ac(e,o.clientX,o.clientY));
e.addEventListener("pointerleave",()=>k.style.opacity=0);e.addEventListener("focus",()=>{const r=e.getBoundingClientRect();ac(e,r.right,r.top)});
e.addEventListener("blur",()=>k.style.opacity=0)}
</script></body></html>
"""


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--asama", default="tam")
    ap.add_argument("--denetim", default="")
    a = ap.parse_args()
    yol = os.path.join(_yol.VERI_KOD, "rapor.html")
    s = sayfa(a.asama, html.escape(a.denetim))
    with open(yol, "w", encoding="utf-8", newline="\n") as d:
        d.write(s)
    print("yazıldı:", yol, "%.0f KB" % (len(s.encode()) / 1e3))
