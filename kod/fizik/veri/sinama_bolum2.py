"""Planın § 2 sayılarını yeniden üret (ilk kapı). Hedefler Yönetim'in 24.12.2026 ön denemesinden.

    %V% kod\\fizik\\veri\\sinama_bolum2.py            # ≈ 30 s; çıkış kodu 0 = hepsi ± %2 içinde"""

import math
import sys

import _yol
_yol.dusuk_oncelik()
from kurulum import ACIK_ALAN, VeriDuzenek  # noqa: E402

DUZ = [  # tork, dişli, hedef hız m/s (None: planda yok), hedef boşta kayma m
    (0.883, 0.05, 0.352, 0.180), (2.059, 0.05, None, 0.228), (0.883, 0.20, None, 0.063), (2.059, 0.20, 0.368, 0.104)]
DONUS = [(0.3, 1.06), (0.5, 1.09), (0.8, 1.14), (1.0, 1.17)]


def duz(tork, disli):
    dz = VeriDuzenek(ACIK_ALAN, "V0", p=dict(motor_durma_torku_Nm=tork, motor_disli_surtunme_Nm=disli), lidar=False)
    dz.devreye_al()
    dz.surt(0.39, 0.0, 3.0)
    v = dz.w.hiz()[0]
    x = dz.gercek_poz()[0]
    dz.gonder({"k": "birak"})
    dz.bekle(3.0)
    return v, dz.gercek_poz()[0] - x


def donus(mu, w=0.8, sure=8.0):
    dz = VeriDuzenek(ACIK_ALAN, "ONERI", p=dict(teker_zemin_surtunme=mu), lidar=False)
    dz.devreye_al()
    acik, son = [0.0], [dz.gercek_poz()[2]]

    def f():
        y = dz.gercek_poz()[2]
        acik[0] += (y - son[0] + math.pi) % (2 * math.pi) - math.pi
        son[0] = y
    dz.kancalar.append(f)
    dz.surt(0.0, w, sure)
    dz.gonder({"k": "dur"})
    dz.bekle(0.6)
    tik = dz.c.tik
    return (tik[1] - tik[0]) * dz.tik_m / dz.iz / acik[0]


def main():
    kotu = 0

    def yaz(ad, x, hedef, b):
        nonlocal kotu
        if hedef is None:
            print("%-34s %.4f %s" % (ad, x, b))
            return
        f = x / hedef - 1
        ok = abs(f) <= 0.02 or abs(x - hedef) <= 0.5 * 10 ** (-(3 if hedef < 1 else 2)) + 1e-9
        kotu += not ok
        print("%-34s %.4f %s  hedef %.3f  fark %+.1f%%  %s" % (ad, x, b, hedef, 100 * f, "tamam" if ok else "TUTMADI"))
    for tork, disli, hv, hs in DUZ:
        v, s = duz(tork, disli)
        yaz("hız    tork %.3f dişli %.2f" % (tork, disli), v, hv, "m/s")
        yaz("kayma  tork %.3f dişli %.2f" % (tork, disli), s, hs, "m")
        print("       v²/2s = %.3f m/s²" % (v * v / 2 / s))
    for mu, h in DONUS:
        yaz("dönüş sayaç/gerçek µ %.1f" % mu, donus(mu), h, "")
    return 1 if kotu else 0


if __name__ == "__main__":
    sys.exit(main())
