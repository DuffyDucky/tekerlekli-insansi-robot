"""K4 Arıza: koridor_3'te `AbBeyni` A'dan B'ye giderken bir şey bozulur; robot duruyor mu, kaç cm'de? ONERI, 0,25 / 0,39 m/s.

Düzenler: "duz" (düz gidiş), "donus" (köşede yerinde dönüş, 30°'yi geçince), "engel" (düz gidiş; arıza anında ön yüzün 1,5 m
önünde duran kişi: r 0,2 m daire; koşunun başından beri orada, beyin 0,8 m'den önce tepki vermez). Kişi `engel_tasi` ile
sonradan GETİRİLMEZ: MuJoCo 4.0.1'de uzaktan taşınan engeli ışın görüyor, temas görmüyor (gunluk.md). Sonar durma kuralı TASLAK'tır, bugünkü firmware 0.5.0'da YOK; "sonar kapalı" koşusu bugünkü
durumun karşılığıdır. Taramanın zaman damgası sürücünün aldığı andır (gecikme robotça bilinmez; VARSAYIM)."""

import math
import os
import random

import _yol
from gezinme.izleyici import IzleyiciAyar
from kurulum import VeriDuzenek, anma

ARIZALAR = ("yok", "lidar_kesik", "lidar_donuk", "lidar_gecikme_300ms", "lidar_gecikme_1000ms", "pi_donar", "seri_kopuk",
            "enkoder_takili", "enkoder_ters", "imu_kayar",
            "sonar_kapali_yok", "sonar_kapali_lidar_kesik", "sonar_kapali_lidar_donuk", "sonar_kapali_lidar_gecikme_300ms",
            "sonar_kapali_lidar_gecikme_1000ms")
BASLANGIC = {"duz": (5.0, 2.2, 0.0), "engel": (5.0, 2.2, 0.0), "donus": (13.6, 2.2, 0.0)}
ARIZA_X = 7.0                       # düz düzenlerde arıza bu x'te (robot seyir hızına varmış olur)
IZLE_S, DURDU_S = 15.0, 3.0         # arızadan sonra en çok bu kadar izle; bu kadar kesintisiz duruyorsa bitir
IMU_KAYMA = math.radians(3.0)       # rad/s: BNO055 sıfır-hız ofsetinin veri sayfasındaki en büyüğü (düzeltilmemiş sayılır)
KISI = dict(tur="daire", x=ARIZA_X + 0.2642 + 1.5 + 0.2, y=2.2, r=0.2)


def _g(ariza, duzen, v, t):
    p = anma()
    p.update(imu_olcek_hatasi=0.01, imu_ham_kayma_derece_s=1.0, imu_kalan_kayma_derece_s=0.05)
    return dict(id="k4_%s_%s_v%03d_t%d" % (ariza, duzen, round(v * 100), t), kume="k4", cekilis="anma",
                bolum="ayar" if t <= 3 else "sinav", tohum=400 + t, p=p,
                deney=dict(tur="ariza", ariza=ariza, duzen=duzen, varyant="ONERI", v=v))


def gorevler(asama):
    if asama == "pilot":
        return [_g(a, d, v, 1) for a, d, v in (
            ("yok", "engel", 0.25), ("lidar_kesik", "engel", 0.25), ("lidar_kesik", "duz", 0.25), ("lidar_donuk", "engel", 0.25),
            ("lidar_gecikme_300ms", "engel", 0.25), ("lidar_gecikme_1000ms", "engel", 0.25), ("pi_donar", "engel", 0.25),
            ("pi_donar", "duz", 0.39), ("seri_kopuk", "engel", 0.25), ("enkoder_takili", "duz", 0.25),
            ("enkoder_ters", "duz", 0.25), ("sonar_kapali_lidar_kesik", "engel", 0.25), ("imu_kayar", "duz", 0.25))]
    return [_g(a, d, v, t) for a in ARIZALAR for d in ("duz", "donus", "engel") for v in (0.25, 0.39) for t in range(1, 6)]


class LidarArizasi:
    """Duzenek'in LiDAR dinleyicisinin yerine: turu olduğu gibi, donuk, gecikmeli geçirir ya da yutar."""

    def __init__(self, dz):
        self.dz, self.kip, self.gecikme = dz, "saglam", 0.0
        self.son, self.kuyruk = None, []
        dz.lidar.dinleyiciler[0] = self
        dz.kancalar.append(self._bosalt)

    def __call__(self, tar, ek):
        if self.kip == "saglam":
            self.son = tar
            self.dz._bekleyen.append(tar)
        elif self.kip == "donuk" and self.son is not None:
            self.dz._bekleyen.append(dict(self.son, t=tar["t"]))
        elif self.kip == "gecikme":
            self.kuyruk.append((self.dz.t + self.gecikme, dict(tar, t=tar["t"] + self.gecikme)))

    def _bosalt(self):
        while self.kuyruk and self.kuyruk[0][0] <= self.dz.t + 1e-9:
            self.dz._bekleyen.append(self.kuyruk.pop(0)[1])


def kos(g):
    from gezinme.beyinler import AbBeyni
    d = g["deney"]
    ariza, duzen = d["ariza"], d["duzen"]
    sonar = not ariza.startswith("sonar_kapali_")               # kapalı = bugünkü firmware 0.5.0 (kural TASLAK)
    ariza = ariza.removeprefix("sonar_kapali_")
    b = BASLANGIC[duzen]
    rng = random.Random(g["tohum"])
    kisi = dict(KISI, x=KISI["x"] - 1.5 + d.get("kisi_m", 1.5))
    gercek = (b[0], b[1] + rng.uniform(-0.05, 0.05), math.radians(rng.uniform(-1.5, 1.5)))
    dz = VeriDuzenek("koridor_3", "ONERI", tohum=g["tohum"], baslangic=gercek, p=g["p"],
                     sonar_acik=sonar, ek_engeller=[kisi] if duzen == "engel" else [])
    lid = LidarArizasi(dz)
    beyin = AbBeyni("koridor_3", b, "son", tohum=500000 + g["tohum"], ayar=IzleyiciAyar(v_max=d["v"]))
    if not d.get("bekci"):
        beyin.lidar_bekcisi_ayar = None      # K4 kaydı LiDAR bekçisinden ÖNCEKİ beyindir: aynen yeniden üretilebilsin (K5: açık)
    s = dict(t=None, durma=None, pi=True, kay=d.get("kay", 0))

    def ver():
        s["t"] = dz.t
        dz.isaret("ariza")
        if ariza == "lidar_kesik":
            lid.kip = "kesik"
        elif ariza == "lidar_donuk":
            lid.kip = "donuk"
        elif ariza.startswith("lidar_gecikme"):
            lid.kip, lid.gecikme = "gecikme", 0.3 if "300" in ariza else 1.0
        elif ariza == "pi_donar":
            s["pi"] = False
        elif ariza == "seri_kopuk":
            dz.e.tasima.kopar()
        elif ariza.startswith("enkoder"):
            dz.c.enkoder_bozuk[0] = ariza.split("_")[1]            # sol
        elif ariza == "imu_kayar":
            dz.imu.ek_kayma = IMU_KAYMA

    def bitti(durum):
        x, y, th = dz.gercek_poz()
        if s["t"] is None:
            if (duzen == "donus" and th > math.radians(30)) or (duzen != "donus" and x >= ARIZA_X):
                s["kay"] -= 1                # K5: arıza `kay` denetim adımı geç verilir (turun başka evresine düşsün)
                if s["kay"] < 0:
                    ver()
            return False
        v, w = dz.w.hiz()
        if abs(v) < 0.005 and abs(w) < 0.01:
            s["durma"] = dz.t if s["durma"] is None else s["durma"]
        else:
            s["durma"] = None
        if d.get("geri_s"):                  # K5: LiDAR geri gelir, robotun yeniden sürüşü izlenir
            if dz.t - s["t"] >= d["geri_s"] and lid.kip != "saglam":
                lid.kip = "saglam"
                dz.isaret("geri")
            return dz.t - s["t"] >= d["geri_s"] + 8.0
        return dz.t - s["t"] >= IZLE_S or (s["durma"] is not None and dz.t - s["durma"] >= DURDU_S)
    dz.beyinle(beyin, 60.0, pi_calisiyor=lambda: s["pi"], bitti=bitti,
               yaw_kaynagi=(lambda: dz.imu.yaw) if ariza == "imu_kayar" else None)
    dz.isaret("son")
    if s["t"] is None:
        return dz, dict(deney=d), "ariza_verilemedi"
    olay = dict(beyin_olaylari=beyin.olaylar) if d.get("bekci") else {}
    return dz, dict(deney=d, ariza_t=round(s["t"], 3), **olay), "durdu" if s["durma"] is not None else "durmadi"
