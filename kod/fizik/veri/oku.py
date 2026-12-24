"""Tek okuyucu. Yer gerçeği ayrı nesnede: tüketici betik yanlışlıkla kullanamasın.

    k = oku(yol)            -> RobotKaydi: k.robot (1. katman), k.oneri (2. katman). k.gercek -> hata verir
    g = gercek_oku(yol)     -> GercekKaydi: yalnız sonucu PUANLAMAK için

Eski alanlar (`gezinme.duzenek.kayit_oku` ile aynı): odo / tahmin / mod / hedef yer gerçeği başlangıcıyla kurulduğundan
RobotKaydi'ya girmez, GercekKaydi.eski içindedir."""

import json
from types import SimpleNamespace

import numpy as np

SURUM = 2


def _ac(yol):
    with np.load(yol, allow_pickle=False) as z:
        d = {k: z[k] for k in z.files}
    m = json.loads(str(d.pop("meta")))
    if m.get("surum") != SURUM:
        raise ValueError("%s: kayıt sürümü %r, beklenen %d (eski kayıt için gezinme.duzenek.kayit_oku)" % (yol, m.get("surum"), SURUM))
    return m, d


class RobotKaydi:
    ACIK_META = ("surum", "kume", "kosu", "sahne", "varyant", "denetim_hz", "montaj", "robot", "deney", "t0_dunya_s")

    def __init__(self, yol):
        m, d = _ac(yol)
        self.yol = yol
        self.meta = {k: m[k] for k in self.ACIK_META if k in m}
        olay = json.loads(str(d["olay"]))
        so = d["seri_odo"]
        self.robot = SimpleNamespace(
            odo_t=so[:, 0], odo_ms=so[:, 1], tik=so[:, 2:4], yaw=so[:, 4], komut_t=d["komut_t"], komut=d["komut"],
            olay=olay, tarama_t=d.get("tarama_t"), tarama_mm=d.get("tarama_mm"), acilar=d.get("acilar"))
        self.oneri = SimpleNamespace(t=d["oneri_t"], tik=d["oneri_tik_100hz"], imu_w=d["oneri_imu"][:, 0:3],
                                     imu_a=d["oneri_imu"][:, 3:6], imu_yaw=d["oneri_imu"][:, 6], sonar=d.get("oneri_sonar"))

    @property
    def gercek(self):
        raise AttributeError("yer gerçeği RobotKaydi'nda yok; yalnız puanlama için oku.gercek_oku(yol)")

    def isaret(self, ad):
        """Betiğin evre işaretinin zamanları (operatörün not defteri: 'komut gönderildi')."""
        return [t for t, yon, o in self.robot.olay if yon == "#" and o["isaret"] == ad]

    def tarama(self, i):
        m = self.robot.tarama_mm[i].astype(float) / 1000.0
        m[m == 0] = np.nan
        return {"t": float(self.robot.tarama_t[i]), "acilar": self.robot.acilar, "mesafeler": m}


class GercekKaydi:
    def __init__(self, yol):
        m, d = _ac(yol)
        self.meta = m
        self.parametreler = m["gercek_parametreler"]
        self.t = d["gercek_t"]
        H = d["gercek_hareket"].astype(float)
        self.x, self.y, self.yaw, self.v, self.w, self.z, self.pitch = H.T
        self.yaw_acik = np.unwrap(self.yaw)
        self.teker_hiz, self.tork = d["gercek_teker_hiz"], d["gercek_tork"]
        self.temas, self.bekci, self.engel, self.en = (d["gercek_durum"][:, i].astype(bool) for i in range(4))
        self.rampa_hiz = d["gercek_rampa_hiz"]
        self.eski = SimpleNamespace(**{k: d[k] for k in ("t", "gercek", "odo", "tahmin", "olculen", "temas", "mod", "hedef")})

    def an(self, t):
        """t anına denk gelen satırın dizini."""
        return int(np.clip(np.searchsorted(self.t, t - 1e-6), 0, len(self.t) - 1))

    def dingil(self, i=slice(None), dingil_x=-0.185):
        """Arka dingil ortasının dünya konumu (odometri noktası)."""
        return self.x[i] + dingil_x * np.cos(self.yaw[i]), self.y[i] + dingil_x * np.sin(self.yaw[i])


def oku(yol):
    return RobotKaydi(yol)


def gercek_oku(yol):
    return GercekKaydi(yol)
