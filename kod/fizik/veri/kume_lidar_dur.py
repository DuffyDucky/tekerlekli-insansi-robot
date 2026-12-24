"""K5: LiDAR bekçisi (`gezinme/lidar_bekcisi.py`) eski ve yeni beyinde yan yana. K4'ün aynı düzenleri, YENİ tohumlar (406-410).

    %V% kod\\fizik\\veri\\uret.py --kume k5 --asama lidar_dur --surec 1 --sure-dk 4.5      (bitene dek yinele)

Sonar durma kuralı hep kapalı (bugünkü firmware 0.5.0). "eski" = bekçi kapalı beyin. Ayrı klasör: Lale-Veri\\lidar_dur.
  ana     kesik, donuk, 0,3 s ve 1 s gecikme × düz, dönüş, engel (kişi arıza anında 1,5 m önde) × 0,25 / 0,39 × eski / yeni
  yakin   kesik, donuk; kişi arıza anında 0,35 / 0,5 / 0,8 / 1,0 m önde (beyin onu arızadan önce GÖRMÜŞTÜR) × eski / yeni
  geri    kesik, donuk; 3 s sonra LiDAR geri gelir, 8 s izlenir (yalnız yeni)"""

import kume_ariza as K4

TOHUMLAR = range(6, 11)


def _g(ariza, duzen, v, t, bekci, **ek):
    g = K4._g("sonar_kapali_" + ariza, duzen, v, t)
    ad = "".join("_%s%s" % (k.split("_")[0], str(x).replace(".", "")) for k, x in ek.items())
    g.update(id="k5_%s_%s%s_v%03d_t%d_%s" % (ariza, duzen, ad, round(v * 100), t, "yeni" if bekci else "eski"), kume="k5", bolum="lidar_dur")
    g["deney"].update(bekci=bekci, **ek)
    if t >= 9 or t == 8 and ariza != "lidar_kesik":
        g["deney"]["kay"] = 1        # arızanın tur içindeki anı değişsin: bu tohumlarda bir denetim adımı (50 ms) sonra
    return g


def gorevler(asama):
    if asama != "lidar_dur":
        return []
    H, B = (0.25, 0.39), (False, True)
    ana = [_g(a, d, v, t, b) for t in TOHUMLAR for a in ("lidar_kesik", "lidar_donuk", "lidar_gecikme_300ms", "lidar_gecikme_1000ms")
           for d in ("duz", "donus", "engel") for v in H for b in B]
    yakin = [_g(a, "engel", v, t, b, kisi_m=m) for t in TOHUMLAR for a in ("lidar_kesik", "lidar_donuk")
             for m in (0.35, 0.5, 0.8, 1.0) for v in H for b in B]
    geri = [_g(a, d, v, t, True, geri_s=3.0) for t in TOHUMLAR for a in ("lidar_kesik", "lidar_donuk") for d in ("duz", "donus") for v in H]
    return ana + yakin + geri


kos = K4.kos
