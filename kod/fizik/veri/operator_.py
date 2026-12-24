"""Betikle sürüşün ortak parçaları: seri `odo` iletisinden (10 Hz) yol / açı sayan sürücü ve yerdeki işaretlerle ölçüm.

"Ölçüm" operatörün şerit metre / açı işaretiyle yapacağı ölçümün karşılığıdır: yer gerçeği + okuma hatası; meta `deney.olculen`e
(1. katman, operatörün not defteri) yazılır. Okuma hatası VARSAYIM: konum 5 mm, açı 1° (1 sigma)."""

import math

import numpy as np

METRE_STD, ACI_STD = 0.005, math.radians(1.0)


class SeriOdo:
    """Robotun inandığı sabitlerle, yalnız `odo` iletilerinden: s (yol, m) ve yaw (rad, sarılmaz)."""

    def __init__(self, dz):
        self.dz, self.bas = dz, len(dz.e.gelen)
        self.s = self.yaw = 0.0
        self._tik = None
        self.guncelle()

    def guncelle(self):
        G = self.dz.e.gelen
        while self.bas < len(G):
            m = G[self.bas][1]
            self.bas += 1
            if m.get("k") != "odo" or "ok" in m:
                continue
            if self._tik is not None:
                dl, dr = ((m[k] - self._tik[i]) * self.dz.tik_m for i, k in enumerate(("sol", "sag")))
                self.s += (dl + dr) / 2
                self.yaw += (dr - dl) / self.dz.iz
            self._tik = (m["sol"], m["sag"])
        return self

    def sifirla(self):
        self.guncelle()
        self.s = self.yaw = 0.0
        return self


class YerIsareti:
    """Arka dingil ortasının (odometri noktası) başlangıca göre gerçek yeri ve toplam dönüşü, okuma hatasıyla."""

    def __init__(self, dz, tohum):
        self.dz, self.rng = dz, np.random.default_rng(tohum + 900001)
        self.p0 = dz.gercek_poz()
        self.aci = 0.0
        self._son = self.p0[2]
        dz.kancalar.append(self._adim)

    def _adim(self):
        y = self.dz.gercek_poz()[2]
        self.aci += (y - self._son + math.pi) % (2 * math.pi) - math.pi
        self._son = y

    def olc(self):
        dx_ = self.dz_dingil(self.dz.gercek_poz())
        b = self.dz_dingil(self.p0)
        c, s = math.cos(self.p0[2]), math.sin(self.p0[2])
        dx, dy = dx_[0] - b[0], dx_[1] - b[1]
        n = self.rng.standard_normal(3)
        return dict(x_m=round(c * dx + s * dy + METRE_STD * n[0], 4), y_m=round(-s * dx + c * dy + METRE_STD * n[1], 4),
                    aci_rad=round(self.aci + ACI_STD * n[2], 5), okuma_std=dict(konum_m=METRE_STD, aci_rad=ACI_STD))

    @staticmethod
    def dz_dingil(p, dx=-0.185):
        return p[0] + dx * math.cos(p[2]), p[1] + dx * math.sin(p[2])
