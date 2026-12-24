"""K1 Hareket ve teker sayacı: düz gidiş, yerinde dönüş, kare (iki yön), yay. Düz boş zemin, LiDAR kapalı."""

import math

from kurulum import ACIK_ALAN, VeriDuzenek, cekilisler, pilot_cekilisler
from operator_ import SeriOdo, YerIsareti

W_DON = 0.6                         # rad/s yerinde dönüş komutu
W_KARE, KARE_PAY = 0.5, math.radians(4.0)      # karenin köşesinde erken kes: `dur` sonrası taşma


def deneyler():
    d = [dict(tur="duz", varyant=vr, v=v, yol_m=3.0) for vr in ("V0", "ONERI") for v in (0.15, 0.25, 0.39)]
    d += [dict(tur="don", varyant="ONERI", derece=a) for a in (90, -90, 360, -360, 1080, -1080)]
    d += [dict(tur="kare", varyant="ONERI", yon=y, kenar_m=2.0, v=0.25) for y in ("ters", "saat")]   # ters = saat yönünün tersi
    d += [dict(tur="yay", varyant="ONERI", v=0.25, w=0.5, sure_s=8.0)]
    return d


def _ad(d):
    if d["tur"] == "duz":
        return "duz_%s_v%03d" % (d["varyant"], round(d["v"] * 100))
    if d["tur"] == "don":
        return "don_%s%d" % ("p" if d["derece"] > 0 else "m", abs(d["derece"]))
    return "kare_%s" % d["yon"] if d["tur"] == "kare" else "yay"


def gorevler(asama):
    C = pilot_cekilisler() if asama == "pilot" else [c for c in cekilisler() if c["bolum"] != "deneme"]
    return [dict(id="k1_%s_%s" % (c["ad"], _ad(d)), kume="k1", cekilis=c["ad"], bolum=c["bolum"], tohum=100 + i, p=c["p"], deney=d)
            for i, c in enumerate(C) for d in deneyler()]


def kos(g):
    d = g["deney"]
    dz = VeriDuzenek(ACIK_ALAN, d["varyant"], tohum=g["tohum"], p=g["p"], lidar=False)
    dz.devreye_al()
    dz.bekle(0.5)                                    # duruş: IMU denetimi, yer işareti
    yer, odo = YerIsareti(dz, g["tohum"]), SeriOdo(dz)
    dz.isaret("basla")
    tamam = True
    if d["tur"] == "duz":
        tamam = dz.surt(d["v"], 0.0, bitti=lambda: odo.guncelle().s >= d["yol_m"], en_cok_s=60)
    elif d["tur"] == "don":
        h = math.radians(d["derece"])
        tamam = dz.surt(0.0, math.copysign(W_DON, h), bitti=lambda: abs(odo.guncelle().yaw) >= abs(h), en_cok_s=90)
    elif d["tur"] == "yay":
        dz.surt(d["v"], d["w"], sure_s=d["sure_s"])
    else:
        yon = 1.0 if d["yon"] == "ters" else -1.0
        for k in range(4):
            odo.sifirla()
            tamam &= dz.surt(d["v"], 0.0, bitti=lambda: odo.guncelle().s >= d["kenar_m"], en_cok_s=40)
            dz.gonder({"k": "dur"})
            dz.bekle(0.5)
            odo.sifirla()
            tamam &= dz.surt(0.0, yon * W_KARE, bitti=lambda: abs(odo.guncelle().yaw) >= math.pi / 2 - KARE_PAY, en_cok_s=40)
            dz.gonder({"k": "dur"})
            dz.bekle(0.5)
    dz.isaret("dur")
    dz.gonder({"k": "dur"})
    dz.bekle(1.0)
    dz.isaret("son")
    return dz, dict(deney=dict(d, olculen=yer.olc())), "tamam" if tamam else "sure_doldu"
