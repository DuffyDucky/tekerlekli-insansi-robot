"""Bağımsız kontrol: SLAM koridorda kayıttan beslendiği için mi şaşıyor? Kaydedici ve coz_slam olmadan, asıl `Duzenek.kos`
içinde canlı `HafifSLAM`; robot `koridor_3`'te 9 m düz gider (0,30 m/s, ONERI, anma değerleri).

    %V% kod\\fizik\\veri\\sinama_slam_canli.py"""

import _yol
_yol.dusuk_oncelik()

from gezinme.duzenek import Duzenek  # noqa: E402
from kesif.slam import HafifSLAM  # noqa: E402

from kume_gezinti import sahne  # noqa: E402


class Duz:
    def __init__(self):
        self.slam = HafifSLAM()
        self.sayac = 0.0

    def adim(self, t, tarama, artim):
        if artim is not None:
            self.slam.odometri(artim, t)
            self.sayac += artim[0]
        if tarama is not None:
            self.slam.tarama_isle(tarama, t)
        return 0.30, 0.0

    def durum(self):
        return {"bitti": False}


if __name__ == "__main__":
    dz, b = Duzenek(sahne("koridor_3"), "ONERI", tohum=1), Duz()
    x0, L = dz.gercek_poz()[0], []
    for _ in range(6):
        dz.kos(b, 5.0)
        L.append(dict(gercek_m=dz.gercek_poz()[0] - x0, sayac_m=b.sayac, slam_m=b.slam.poz[0]))
        print("gerçek %.2f m  sayaç %.2f m  SLAM %.2f m" % (dz.gercek_poz()[0] - x0, b.sayac, b.slam.poz[0]), flush=True)
    from coz_ortak import yaz
    yaz("slam_canli", "anma", dict(sahne="koridor_3", v=0.30, satirlar=L))
