"""sonuc/*.json + katalog.csv -> rapor.html (tek dosya; görseller gömülü). Sayılar elle yazılmaz, dosyalardan okunur.

    %V% kod\\fizik\\veri\\rapor.py --asama pilot"""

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


def cizim_donus(R):
    """Çekiliş başına 360° dönüşün açı hatası: düzeltmeden önce / sonra (iki yönün en büyüğü)."""
    W, sol, sag, sat = 720, 150, 40, 34
    C = R["cekilisler"]
    ust, alt = 10, 34
    H = ust + sat * len(C) + alt
    ol = lambda v: sol + (W - sol - sag) * v / 60.0
    ic = ""
    for v in range(0, 61, 10):
        ic += '<line x1="%.1f" x2="%.1f" y1="%d" y2="%d" class="izgara"/>' % (ol(v), ol(v), ust, H - alt)
        ic += _yazi(ol(v), H - alt + 18, "%d°" % v, "t2 sayi", "middle")
    for i, c in enumerate(C):
        y = ust + sat * (i + 0.5)
        K = [k for k in c["kosular"] if k["ad"] in ("don_p360", "don_m360")]
        a = max(abs(k["aci_hatasi_once_derece"]) for k in K)
        b = max(abs(k["aci_hatasi_sonra_derece"]) for k in K)
        ic += _yazi(sol - 12, y + 4, "%s, µ %s" % (c["cekilis"], f(c["puan"]["mu"], 2)), "t1", "end")
        ic += '<line x1="%.1f" x2="%.1f" y1="%.1f" y2="%.1f" class="bag"/>' % (ol(b), ol(a), y, y)
        for v, renk, ad in ((a, "s2", "düzeltmeden önce"), (b, "s1", "düzeltmeden sonra")):
            ic += '<g class="im" tabindex="0" data-ipucu="%s"><circle cx="%.1f" cy="%.1f" r="14" fill="transparent"/>' \
                  '<circle cx="%.1f" cy="%.1f" r="5.5" fill="var(--%s)" class="nokta"/></g>' % (
                      html.escape("%s° · %s, %s" % (f(v), c["cekilis"], ad)), ol(v), y, ol(v), y, renk)
    return _svg(W, H, ic, "360 derece dönüşte sayaç açı hatası, düzeltmeden önce ve sonra")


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
AD_SAHNE = {"koridor_1": "Koridor 1, acemi sürüş", "koridor_3": "Koridor 3, düzgün sürüş", "oda_engelli": "Engelli oda, düzgün",
            "labirent_9x9_t1": "Labirent 9×9, acemi"}


def cizim_slam(K):
    W, sol, sat, ara = 720, 190, 17, 20
    grup = 4 * sat + ara
    H = 6 + grup * len(K)
    enb = max(k["yontem"][y]["rms_m"] for k in K for y, _ in YONTEM)
    ic = '<line x1="%d" x2="%d" y1="4" y2="%d" class="taban"/>' % (sol, sol, H - ara)
    for i, k in enumerate(K):
        y0 = 6 + grup * i
        ic += _yazi(sol - 12, y0 + 2 * sat + 1, AD_SAHNE[k["sahne"]], "t1", "end")
        ic += _yazi(sol - 12, y0 + 2 * sat + 17, "%s m yol, %s m/s" % (f(k["yol_m"], 0), f(k["v"], 2)), "t2", "end")
        for j, (y, renk) in enumerate(YONTEM):
            v = k["yontem"][y]["rms_m"]
            w = (W - sol - 70) * v / enb
            ic += _cubuk(sol, y0 + j * sat, w, sat - 2, renk, "%s m · %s, %s" % (f(v, 3), AD_SAHNE[k["sahne"]], y))
            ic += _yazi(sol + max(w, 2) + 7, y0 + j * sat + 12, f(v, 2) if v >= 0.1 else f(v, 3), "t1 sayi kucuk")
    return _svg(W, H, ic, "Yöntem başına konum hatası, dört gezinti kaydı")


def aciklama(S):
    return '<div class="aciklama">' + "".join('<span><i style="background:var(--%s)"></i>%s</span>' % (r, a) for a, r in S) + "</div>"


def gorsel(yol, alt):
    with open(os.path.join(_yol.VERI_KOD, yol), "rb") as d:
        return '<img alt="%s" src="data:image/png;base64,%s">' % (html.escape(alt), base64.b64encode(d.read()).decode())


# ------------------------------------------------------------------ bölümler
AD_ARIZA = {"yok": "Arıza yok (karşılaştırma)", "lidar_kesik": "LiDAR kesildi", "lidar_donuk": "LiDAR dondu (aynı tur tekrar geliyor)",
            "lidar_gecikme_300ms": "LiDAR 0,3 s gecikiyor", "lidar_gecikme_1000ms": "LiDAR 1 s gecikiyor", "pi_donar": "Pi dondu",
            "seri_kopuk": "Seri hat koptu", "enkoder_takili": "Sol sayaç takıldı", "enkoder_ters": "Sol sayaç ters sayıyor",
            "sonar_kapali_lidar_kesik": "LiDAR kesildi, sonar kuralı da yok", "imu_kayar": "IMU 3 °/s kayıyor"}
SIRA = ("yok", "pi_donar", "seri_kopuk", "sonar_kapali_lidar_kesik", "lidar_kesik", "lidar_donuk", "lidar_gecikme_1000ms",
        "lidar_gecikme_300ms", "enkoder_takili", "enkoder_ters", "imu_kayar")


def durum(q):
    if q["temas"]:
        return '<span class="d kritik">✕ Çarptı</span>'
    if q["durdu"]:
        return '<span class="d iyi">✓ Durdu</span>'
    if q["ariza"] == "imu_kayar":
        return '<span class="d iyi">✓ Yolunda sürdü</span>'
    return '<span class="d uyari">! Durmadı</span>'


def sayfa(asama):
    O, M, S, A, D, C = oku("odometri_" + asama), oku("motor_" + asama), oku("slam_" + asama), oku("ariza_" + asama), \
        oku("duyarlilik_donus_anma"), oku("slam_canli_anma")
    kok = os.path.join(_yol.VERI_KOKU, asama)
    with open(os.path.join(kok, "katalog.csv"), encoding="utf-8-sig", newline="") as d:
        kat = [s for s in csv.DictReader(d) if s["kume"] != "dis"]
    say = {k: sum(s["kume"] == k for s in kat) for k in ("k1", "k2", "k3", "k4")}
    mb = sum(int(s["boyut_B"]) for s in kat) / 1e6
    cek = O["cekilisler"]
    n = len(cek)

    # K1
    oz = O["ozet"]
    bm = [dict(q, toplam=q["gercek_m"] + q["dur_ek_yol_m"]) for q in O["bir_metre"]]
    arl = lambda L: (min(L), max(L))
    sat = []
    for vary, ad in (("V0", "Bugünkü robot (V0)"), ("ONERI", "Öneri robot (ONERI)")):
        a, b = arl([q["toplam"] for q in bm if q["varyant"] == vary and q["v"] == 0.25])
        gec = 0.25 * 0.1
        sat.append(["“1 m git”, 0,25 m/s, sonra <code>dur</code>", ad, "%s – %s m" % (f(a, 2), f(b + gec, 2)),
                    "<b>%s – %s m</b>" % (f(a - 0.01, 2), f(b + gec + 0.01, 2)), "teker çapı sabitini ölç"])
    a, b = arl([q["gercek_derece_son"] for q in O["tur360"]])
    sat.append(["“360° dön”, düzeltme yok", "Öneri robot (ONERI)", "%s – %s°" % (f(a, 0), f(b, 0)), "<b>%s – %s°</b>" % (f(a - 2, 0), f(b + 2, 0)),
                "iz sabitini ve ön tekeri kontrol et"])
    s360 = [k["aci_hatasi_sonra_derece"] for c in cek for k in c["kosular"] if k["ad"] in ("don_p360", "don_m360")]
    e = max(abs(v) for v in s360)
    sat.append(["“360° dön”, kare turla düzeltilmiş sayaç", "Öneri robot (ONERI)", "sayaç hatası en çok %s°" % f(e),
                "<b>± %s°</b>" % f(e + 2, 0), "kareyi aynı zeminde yeniden koş"])
    t15 = [q["sure_s"] for q in bm if q["varyant"] == "V0" and q["v"] == 0.15]
    k1_once, k1_sonra = oz["dönüş ±360°"]["aci_once_derece"], oz["dönüş ±360°"]["aci_sonra_derece"]
    k1 = tablo(["Test", "Robot", ">Beklenen", ">Kabul sınırı", "Dışındaysa"], sat)
    k1h = tablo(["Koşu (düzeltmede kullanılmayan)", ">Konum hatası, önce", ">sonra", ">Açı hatası, önce", ">sonra"],
                [[ad, f(v["konum_once_cm"]) + " cm", f(v["konum_sonra_cm"]) + " cm", f(v["aci_once_derece"]) + "°", f(v["aci_sonra_derece"]) + "°"]
                 for ad, v in oz.items()])

    # K2
    mo = M["ozet"]
    ANA = "hepsi (+ 5° rampa)"
    g = lambda ad, hz=10: mo["%s | %d Hz" % (ad, hz)]
    k2_ad = [("Doğru bilinen kütle ve gerilim, 10 Hz", g(ANA)), ("Aynısı, 50 Hz", g(ANA, 50)), ("Aynısı, 100 Hz", g(ANA, 100)),
             ("Yalnız düz gidiş", g("yalnız düz gidiş")), ("Kütle %10 yanlış sanılırsa", g("kütle +%10 yanlış")),
             ("Akü gerilimi %5 yanlış sanılırsa", g("akü gerilimi +%5 yanlış")),
             ("Rotor ataleti iki kat yanlış sanılırsa", g("rotor ataleti iki kat sanıldı")),
             ("10° rampa da katılırsa", g("hepsi (+ 5° ve 10° rampa)"))]
    k2t = tablo(["Durum", ">Tork hatası, en çok", ">Sürtünme hatası, en çok", ">Boş hız hatası, en çok"],
                [[ad, "%" + f(v["tork_en_cok"]), "%" + f(v["surtunme_en_cok"]), "%" + f(v["bos_hiz_en_cok"])] for ad, v in k2_ad])
    mu = [t for t in M["mu"]["olculmus_sabit"]["tahmin"]]
    mu_den = [abs(t["bulunan"] - t["gercek"]) for t in mu if t["bolum"] == "deneme"]
    test = tablo(["#", "Ne yapılacak", "Komut", ">Tekrar", "Ne ölçülecek", "Alet", "Neden"], [
        ["1", "Robotu tart", "–", "1", "toplam kütle", "baskül", "kütle %%10 yanlışsa tork ve sürtünme de %%%s yanlış" % f(g("kütle +%10 yanlış")["tork_en_cok"], 0)],
        ["2", "Her koşunun başında akü gerilimi", "–", "her koşu", "gerilim (motorlar çalışırken)", "multimetre", "gerilim %%5 yanlışsa tork ve boş hız %%%s yanlış" % f(g("akü gerilimi +%5 yanlış")["tork_en_cok"], 0)],
        ["3", "Düz git, sonra serbest bırak", "<code>sur</code> 0,20 / 0,30 / 0,39 m/s, 3 s; <code>birak</code>", "3", "sayaç kaydı (10 Hz) ve yol", "şerit metre", "sürtünme ve boş hız"],
        ["4", "5° rampada bırak, sonra tırman", "takozu çek, 3 s; <code>sur</code> 0,30 m/s, 3 s; <code>dur</code>", "3", "rampa açısı, sayaç kaydı", "dijital açıölçer, takoz", "tork ile sürtünmeyi birbirinden ayırır"],
        ["5", "Kare tur, iki yönde (robot dönebiliyorsa)", "2 m kenar, 0,25 m/s", "3", "bitiş yerinin başlangıca uzaklığı", "şerit metre, bant", "çap ve iz düzeltmesi"],
        ["6", "Zemin tutuşu ve makara sürtünmesi", "teker kilitli, robotu çek", "3", "kaydıran kuvvet", "el kantarı", "dönüşten çıkmıyor; bu ölçüm simülasyonda denenmedi"]])

    # K3
    K = S["kosular"]
    ks = {k["sahne"]: k for k in K}
    y3 = ks["koridor_3"]["yontem"]
    say_ = lambda s, y: ks[s]["yontem"][y]["rms_m"]
    k3t = tablo(["Kayıt", "Yöntem", ">Ortalama hata (rms)", ">En çok", ">Sonda", ">Açı, en çok", ">Harita noktası duvarda*"], [
        [AD_SAHNE[k["sahne"]] if j == 0 else "", y, f(p["rms_m"], 3) + " m", f(p["en_cok_m"], 2) + " m", f(p["son_m"], 2) + " m",
         f(p["aci_en_cok_derece"]) + "°", "%" + f(100 * p["harita"]["duvara_10cm_icinde"], 0) if "harita" in p else "–"]
        for k in K for j, (y, _) in enumerate(YONTEM) for p in [k["yontem"][y]]])
    cn = next(q for q in C["satirlar"] if q["gercek_m"] > 7)
    kat_ = [say_(s, "sayaç") / say_(s, "sayaç + IMU") for s in ks]

    # K4
    Q = sorted(A["kosular"], key=lambda q: (SIRA.index(q["ariza"]), q["v"]))
    q_ = {q["kosu"]: q for q in Q}
    carp = q_["k4_sonar_kapali_lidar_kesik_engel_v025_t1"]
    kes = q_["k4_lidar_kesik_duz_v025_t1"]
    pi = [q for q in Q if q["ariza"] in ("pi_donar", "seri_kopuk")]
    k4t = tablo(["Arıza", "Düzen", ">Hız", "Sonuç", "Kim durdurdu", ">Süre", ">Yol", ">Kişiye kalan"], [
        [AD_ARIZA[q["ariza"]], {"engel": "1,5 m önde kişi", "duz": "boş koridor"}[q["duzen"]], f(q["v"], 2) + " m/s", durum(q),
         q["kim"], f(q["sure_s"], 1) + " s" if q["durdu"] else "%s s izlendi" % f(q["izlenen_s"], 0), f(q["yol_m"], 2) + " m",
         f(max(0, q["kisiye_en_yakin_m"]), 2) + " m" if "kisiye_en_yakin_m" in q else "–"] for q in Q])
    enk = q_["k4_enkoder_takili_duz_v025_t1"]

    kart = [
        ("K1 · Teker sayacına güvenilir mi?", "Düz gidişte evet, dönüşte düzeltmeden hayır.",
         "Sayaç 360° dediğinde robot %s–%s° dönmüş oluyor. İki yönlü kare turla düzeltince ortanca hata %s°'den %s°'ye iniyor." % (
             f(a, 0), f(b, 0), f(k1_once, 0), f(k1_sonra)), kanit("coz_odometri.py", "k1_*_don_*360")),
        ("K2 · 10 Hz sayaç yayını yeter mi?", "Motor testi için evet; daha hızlısı bir şey kazandırmadı.",
         "10, 50 ve 100 Hz aynı sonucu verdi. Asıl belirleyici, kütleyi ve akü gerilimini doğru ölçmek. Zemin tutuşu dönüşten bulunamıyor.",
         kanit("coz_motor.py", "k2_*")),
        ("K3 · IMU ne kazandırıyor?", "Sayaca çok, SLAM'e bu dört kayıtta neredeyse hiç.",
         "Sayaç + IMU, yalnız sayaca göre %s–%s kat az şaştı. SLAM labirent ve odada zaten iyi; uzun koridorda ise IMU'yla da bozuldu." % (
             f(min(kat_), 0), f(max(kat_), 0)), kanit("coz_slam.py", "k3_*")),
        ("K4 · Bir şey bozulunca robot duruyor mu?", "Pi donarsa duruyor. LiDAR kesilirse beyin durdurmuyor.",
         "Pi donunca %s–%s s'de, %s–%s cm'de durdu. LiDAR kesilince beyin aynı hızda sürdü; sonar kuralı da olmayınca robot öndeki kişiye çarptı." % (
             f(min(q["sure_s"] for q in pi), 1), f(max(q["sure_s"] for q in pi), 1), f(100 * min(q["yol_m"] for q in pi), 0),
             f(100 * max(q["yol_m"] for q in pi), 0)), kanit("coz_ariza.py", "k4_*"))]
    kartlar = "".join('<section class="kart"><h3>%s</h3><p class="cevap">%s</p><p>%s</p>%s</section>' % k for k in kart)

    govde = f"""
<header><h1>Lale simülasyon verisi: pilot raporu</h1>
<p class="ozet">Dört soru için {len(kat)} kısa kayıt üretildi ve çözüldü ({f(mb)} MB). Bu bir pilot: sonuçlar yön gösterir, tam üretim yapılmadı.</p>
<p class="uyari-kutu"><b>Bunlar gerçek robotun sayıları değil.</b> Robot henüz yok; motor, zemin ve sensör değerleri bilinmediği için aralık olarak
tarandı. <b>V0</b> bugünkü robot (dönemiyor). <b>ONERI</b> öneri yazılım ve öne omni teker takılmış hâli; bugünkü robot değil.</p></header>
<div class="kartlar">{kartlar}</div>

<h2>K1 · Hareket ve teker sayacı</h2>
<p>Robot gerçek hayata geçince bu iki test ilk kontrol olabilir. Beklenen aralık {n} farklı robot varsayımından geliyor.</p>
{k1}
<p class="not">Kabul sınırı = beklenen aralık + ölçme payı (1 cm, 2°). “1 m git” aralığına sayacın 10 Hz gelmesinden doğan 2,5 cm gecikme eklendi.
{n} çekiliş az; tam üretimde sınırlar genişleyebilir. {kanit("sonuc/odometri_%s.json" % asama)}</p>
<h3>Kare tur düzeltmesi dönüş hatasını büyük ölçüde siliyor</h3>
<p>360° dönüşte sayacın söylediği ile gerçek arasındaki fark. Her satır bir robot varsayımı.</p>
{aciklama((("Düzeltmeden önce", "s2"), ("Sonra", "s1")))}
{cizim_donus(O)}
<details><summary>Bütün koşu türleri, tablo</summary>{k1h}
<p class="not">Ortanca değerler. Düzeltme yalnız iki kare ve bir düz gidişten bulundu; tablodaki koşular düzeltmede kullanılmadı.</p></details>
<p>Düzeltme zemine bağlı: tutuş ve ön omninin sürtünmesi değişince iz düzeltmesi {f(min(c["k_iz"] for c in cek), 2)} ile {f(max(c["k_iz"] for c in cek), 2)} arasında
değişti. Zemin değişirse kare tur yeniden yapılmalı. {kanit("coz_odometri.py")}</p>
<p>Bugünkü robot 0,15 m/s komutuyla 1 m'yi {f(min(t15), 0)}–{f(max(t15), 0)} saniyede aldı (tam hızda {f(1 / 0.15, 0)} s olurdu): hız denetimi olmadığından
sürtünme yüksekse robot neredeyse duruyor. {kanit("k1_*_duz_V0_v015")}</p>

<h2>K2 · Motor ve sürtünme</h2>
<p>Sayaç kaydından motor torku, sürtünme ve boş hız geri hesaplandı.</p>
{k2t}
<p class="not"><b>İlk satırdaki küçük hata başarı kanıtı değil:</b> hesap ile simülatör aynı motor denklemini kullanıyor ve ölçümde bozukluk yok. Gerçekte dört
motor farklı, gerilim oynak olacak. İşe yarayan bilgi alttaki satırlar: hangi yanlış bilgi sonucu ne kadar kaydırıyor. {kanit("sonuc/motor_%s.json" % asama)}</p>
<p>10° rampa kullanılmamalı: tutuşu düşük varsayımda (c48, µ 0,31) ön tekerler patinaj yaptı, sayaç da önde olduğu için hesap bozuldu.
{kanit("k2_c48_rampa10", "denetle.py")}</p>
<h3>Zemin tutuşu dönüşten bulunamıyor</h3>
<p>Dönüşte sayaç / gerçek oranı, tutuş kadar ön omninin yan sürtünmesiyle de oynuyor. İkisi birbirine karışıyor: ayrı tutulan iki denemede tahmin
{f(min(mu_den), 1)} ve {f(max(mu_den), 1)} şaştı (hedef 0,1). Çubuk, değer aralığı boyunca oranın ne kadar değiştiğini gösterir.</p>
{cizim_duyarlilik(D["tablo"])}
<p class="not">{kanit("duyarlilik_donus.py", "sonuc/duyarlilik_donus_anma.json")}</p>
<h3>Gerçek robotta yapılacak testler</h3>
{test}
<p class="not">Tekrar sayısı simülasyondan çıkmadı (simülasyonda ölçüm dağılımı yok); 3 bizim seçimimiz.</p>

<h2>K3 · Haritalama ve IMU</h2>
<p>Dört gezinti kaydında robotun kendini sandığı yer ile gerçek yeri arasındaki ortalama hata (metre).</p>
{aciklama(YONTEM)}
{cizim_slam(K)}
<details><summary>Bütün sayılar, tablo</summary>{k3t}<p class="not">* Haritadaki dolu noktalardan gerçek duvara 10 cm'den yakın olanların payı.</p></details>
<h3>SLAM uzun koridorda ilerlediğini anlamıyor</h3>
<p>Robot giderken harita onu yerinde sayıyor. Olası neden: yan duvarlar boyuna hep aynı göründüğü için tarama ilerlemeyi belli etmiyor. Koridor 3'te hata {f(y3["SLAM"]["en_cok_m"])} m'ye çıktı;
yalnız sayaç + IMU ise en çok {f(y3["sayaç + IMU"]["en_cok_m"])} m şaştı. Kayıttan beslemenin hatası olmasın diye SLAM kaydedici olmadan, canlı da denendi:
robot {f(cn["gercek_m"])} m gittiğinde SLAM {f(cn["slam_m"])} m gösterdi. {kanit("sinama_slam_canli.py", "k3_koridor_3_v030_duzgun_t1")}</p>
<div class="haritalar">
<figure>{gorsel(ks["koridor_3"]["yontem"]["SLAM + IMU"]["png"], "Koridor 3 haritası gerçek duvarlardan kaymış")}<figcaption><b>Koridor 3:</b> harita kısalmış, köşe yanlış yerde.</figcaption></figure>
<figure>{gorsel(ks["labirent_9x9_t1"]["yontem"]["SLAM + IMU"]["png"], "Labirent haritası gerçek duvarlarla çakışıyor")}<figcaption><b>Labirent:</b> gezilen bölüm duvarlarla çakışıyor.</figcaption></figure>
</div>
<p class="not">Gri: gerçek duvar. Kırmızı: SLAM'in çizdiği duvar. Yeşil: gerçek yol. Mavi: SLAM'in sandığı yol.</p>

<h2>K4 · Arıza</h2>
<p>Öneri robot koridorda A'dan B'ye giderken tek bir şey bozuldu. Her satır tek koşu.</p>
{k4t}
<p><b>LiDAR kesilince beyin sürmeye devam ediyor.</b> Boş koridorda {f(kes["izlenen_s"], 0)} s boyunca {f(kes["yol_m"], 2)} m daha gitti. Önünde kişi varken
sonar kuralı durdurdu, ama bu kural taslak: bugünkü ESP32 yazılımında (0.5.0) yok. Kural kapalıyken robot {f(carp["sure_s"], 1)} s sonra kişiye çarptı.
{kanit("k4_lidar_kesik_duz_v025_t1", "k4_sonar_kapali_lidar_kesik_engel_v025_t1")}</p>
<p>Sayaç takılınca ya da ters sayınca robot durmadı, dönmeye başladı ve yerini kaybetti (konum hatası {f(enk["konum_hatasi_en_cok_m"], 0)} m'ye çıktı).
{kanit("k4_enkoder_takili_duz_v025_t1", "k4_enkoder_ters_duz_v025_t1")}</p>

<h2>İş sırasında çıkan başka bulgular</h2>
<ul>
<li><b>Eski bir “0 temas” sonucu yeniden bakılmalı.</b> <code>Duzenek.engel_tasi</code> ile sonradan getirilen engeli LiDAR görüyor ama fizik çarpışmayı saymıyor;
robot içinden geçti. <code>deneyler/harita_eskimesi/kos_mujoco.py</code> insanları böyle taşıyor. {kanit("gunluk.md, 21:07")}</li>
<li><b>Fizik modeli çizimden eski.</b> <code>testler/test_fizik.py</code> 6 testten 2'sinde kalıyor (kütle merkezi 5,7 mm, ön aks yükü); bu iş başlamadan önce de
böyleydi. <code>model/lale.xml</code>, yenilenen <code>taban-analiz.json</code> ile uyuşmuyor.</li>
</ul>

<h2>Plandan sapmalar</h2>
<ul>
<li>UMBmark'ın hazır formülü yerine aynı ölçümlere en küçük kareler uyduruldu: formül küçük açı hatası varsayıyor, burada bir turda {f(min(abs(k["aci_hatasi_once_derece"]) for c in cek for k in c["kosular"] if "360" in k["ad"]), 0)}–{f(max(abs(k["aci_hatasi_once_derece"]) for c in cek for k in c["kosular"] if "360" in k["ad"]), 0)}° var.</li>
<li>10, 50 ve 100 Hz ayrı koşu değil; aynı koşudan okundu. Labirentte kapalı döngü yok; robot START'tan gidip START'a döndü.</li>
<li>Sonar bugünkü yazılımda olmadığı için kayıtlarda “öneri” katmanında duruyor.</li>
<li>Denetimin sayaç kuralı ilk koşuda 24 sağlam kaydı hatalı saydı. Yerinde dönüşte pay artık tekerin aldığı yola göre (oran aynı, %8); patinajın beklendiği
rampa kaydı ayrıca bildiriliyor (1 kayıt).</li>
</ul>

<h2>Denenmeyenler</h2>
<ul>
<li>Sınav çekilişleri açılmadı; bu sayılar ayar ve deneme çekilişlerinden. Tam üretim (aşama D) yapılmadı.</li>
<li>K3 ve K4 tek tohum, tek IMU hatası. K4'te dönüş sırasında arıza hiç koşulmadı; 0,39 m/s yalnız Pi donmasında var.</li>
<li>LiDAR donması ve gecikmesi sonar kuralı kapalıyken denenmedi.</li>
<li>Akü boşalması, dört motorun farklı olması, teker aşınması, kaygan leke ve gerçek IMU'nun mıknatıs etkisi modelde yok.</li>
<li><code>labirent</code> ve <code>konumlama</code> testleri ile öteki <code>kesif</code> testleri koşulmadı.</li>
</ul>

<h2>Kayıtlar</h2>
{tablo(["Küme", ">Kayıt", "İçerik"], [["K1", str(say["k1"]), "düz gidiş, dönüş, kare, yay"], ["K2", str(say["k2"]), "basamak, serbest kayma, fren, rampa, 360°"], ["K3", str(say["k3"]), "iki koridor, oda, labirent"], ["K4", str(say["k4"]), "10 arıza + arızasız karşılaştırma"]])}
<p class="not">Yer: <code>Belgeler\\Lale-Veri\\{asama}\\katalog.csv</code>. Denetim: {len(kat)} kayıtta 0 hata, rastgele 5 koşu yeniden üretilince birebir aynı
({kanit("denetle.py --asama %s --yeniden 5" % asama)}). Bilerek bozulan 5 kaydın 5'i de yakalandı ({kanit("testler/test_veri.py")}).</p>
"""
    return SABLON.replace("@@GOVDE@@", govde)


SABLON = """<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lale simülasyon verisi: pilot raporu</title>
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
.kartlar{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:16px;margin-top:24px}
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
    ap.add_argument("--asama", default="pilot")
    a = ap.parse_args()
    yol = os.path.join(_yol.VERI_KOD, "rapor.html")
    s = sayfa(a.asama)
    with open(yol, "w", encoding="utf-8", newline="\n") as d:
        d.write(s)
    print("yazıldı:", yol, "%.0f KB" % (len(s.encode()) / 1e3))
