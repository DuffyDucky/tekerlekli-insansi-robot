"""K2 Motor ve sürtünme: V0 basamak + boşta kayma / fren, rampada bekleme ve kalkış; ONERI 360° dönüş. LiDAR kapalı."""

import math

from kurulum import ACIK_ALAN, VeriDuzenek, cekilisler, pilot_cekilisler
from operator_ import SeriOdo, YerIsareti

HIZLAR = (0.10, 0.20, 0.30, 0.39)
RAMPA_X, RAMPA_L, RAMPA_S = 20.0, 5.0, 2.5      # rampa başı, yatay boyu, robotun konduğu yer (yüzey boyunca)


def deneyler():
    d = [dict(tur="basamak", varyant="V0", v=v, sure_s=3.0, bitis=b) for v in HIZLAR for b in ("birak", "dur")]
    d += [dict(tur="rampa", varyant="V0", egim_derece=e, bekle_s=3.0, v=0.30, sure_s=3.0) for e in (5, 10)]
    d += [dict(tur="don360", varyant="ONERI", derece=a, w=0.8) for a in (360, -360)]
    return d


def _ad(d):
    if d["tur"] == "basamak":
        return "v%03d_%s" % (round(d["v"] * 100), d["bitis"])
    return "rampa%02d" % d["egim_derece"] if d["tur"] == "rampa" else "don360_%s" % ("p" if d["derece"] > 0 else "m")


def gorevler(asama):
    C = pilot_cekilisler() if asama == "pilot" else [c for c in cekilisler() if c["bolum"] != "deneme"]
    return [dict(id="k2_%s_%s" % (c["ad"], _ad(d)), kume="k2", cekilis=c["ad"], bolum=c["bolum"], tohum=200 + i, p=c["p"], deney=d)
            for i, c in enumerate(C) for d in deneyler()]


def _rampa(g, d):
    sahne = dict(ACIK_ALAN, ad="rampa_%d" % d["egim_derece"],
                 rampalar=[dict(x=RAMPA_X, y=20.0, aci_derece=0, egim_derece=d["egim_derece"], uzunluk_m=RAMPA_L, genislik_m=2.0)])
    dz = VeriDuzenek(sahne, "V0", tohum=g["tohum"], p=g["p"], lidar=False, bozuk=g.get("bozuk"))
    dz.takoz(True)
    dz.rampaya_koy(RAMPA_X, 20.0, math.radians(d["egim_derece"]), RAMPA_S)
    dz.devreye_al()
    dz.bekle(0.3)
    dz.takoz(False)
    dz.isaret("takoz_cekildi")
    dz.bekle(d["bekle_s"])                          # EN açık, PWM 0: kısa devre freni; robot yavaşça iner
    dz.isaret("basla")
    dz.surt(d["v"], 0.0, d["sure_s"])
    dz.isaret("dur")
    dz.gonder({"k": "dur"})
    dz.bekle(1.5)
    dz.isaret("son")
    return dz


def kos(g):
    d = g["deney"]
    if d["tur"] == "rampa":
        return _rampa(g, d), dict(deney=d), "tamam"
    dz = VeriDuzenek(ACIK_ALAN, d["varyant"], tohum=g["tohum"], p=g["p"], lidar=False, bozuk=g.get("bozuk"))
    dz.devreye_al()
    dz.bekle(0.5)
    yer, odo = YerIsareti(dz, g["tohum"]), SeriOdo(dz)
    dz.isaret("basla")
    tamam = True
    if d["tur"] == "basamak":
        dz.surt(d["v"], 0.0, d["sure_s"])
        dz.isaret(d["bitis"])
        dz.gonder({"k": d["bitis"]})
        dz.bekle(3.0)
    else:
        h = math.radians(d["derece"])
        tamam = dz.surt(0.0, math.copysign(d["w"], h), bitti=lambda: abs(odo.guncelle().yaw) >= abs(h), en_cok_s=60)
        dz.isaret("dur")
        dz.gonder({"k": "dur"})
        dz.bekle(1.0)
    dz.isaret("son")
    return dz, dict(deney=dict(d, olculen=yer.olc())), "tamam" if tamam else "sure_doldu"
