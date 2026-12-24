"""K3 Ham gezinti (haritalama için). Robotu yer gerçeğini gören "kumandacı" sürer (elle sürüşün yerine); ONERI, LiDAR açık.

Kumandacı `gezinme.izleyici.YolIzleyici`'yi gerçek pozla besler. Sürüş "duzgun": sürekli; "acemi": rastgele dur-kalk (2-6 s
sürüş, 0,5-1,5 s duruş), hıza ±%30 oynama ve ani dönüş komutları (±0,9 rad/s, 0,3-0,6 s). Mükemmel labirentlerde döngü yok
(`labirent/BENIOKU.md`): "kapalı döngü" START'tan bir dala gidip START'a dönüştür."""

import json
import math
import os
import random

import _yol
from gezinme.izleyici import IzleyiciAyar, YolIzleyici
from kurulum import VeriDuzenek, _deger, anma, araliklar

KORIDORLAR = ["koridor_%d" % i for i in range(1, 7)]
LABIRENT = "labirent_9x9_t1"
SAHNELER = KORIDORLAR + ["oda_engelli", LABIRENT]
EN_COK_S = 285.0                     # koşu 5 dk'yı geçmesin
ODA_TURU = [(2.3, 2.5), (4.0, 2.8), (6.0, 2.8), (7.1, 2.8), (6.0, 2.8), (4.0, 2.8), (4.0, 4.9), (4.0, 2.8), (1.5, 2.6)]


def sahne(ad):
    if ad == "oda_engelli":          # sahne dosyası yok: haritadan kurulur (rampasız, eşiksiz)
        return {"ad": "oda_engelli", "harita": "oda_engelli"}
    return ad


def _oku(ad):
    with open(os.path.join(_yol.FIZIK, "sahneler", ad + ".json"), encoding="utf-8") as f:
        return json.load(f)


def _kirp(P, en_cok_m):
    """Yolu baştan en_cok_m'de kes."""
    out, L = [tuple(P[0])], 0.0
    for a, b in zip(P, P[1:]):
        d = math.dist(a, b)
        if L + d >= en_cok_m:
            u = (en_cok_m - L) / d
            return out + [(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)]
        out.append(tuple(b))
        L += d
    return out


def rota(ad, v, tur=1):
    """Gidiş - dönüş yolu; boyu hıza göre kısaltılır (EN_COK_S). koridor_4'te yan kol da gezilir."""
    pay = v * EN_COK_S * 0.62 / 2     # dönüşler ve duruşlar için pay
    if ad == "oda_engelli":
        return ODA_TURU
    s = _oku(ad)
    if ad.startswith("labirent"):
        P = _kirp(s["labirent"]["cozum_yolu"], min(pay, 14.0))
    elif s.get("orta_hat_yan_kol") and tur % 2 == 0:
        kol = s["orta_hat_yan_kol"]
        P = _kirp([tuple(s["orta_hat"][0]), tuple(kol[0]), tuple(kol[1])], pay)
    else:
        P = _kirp(s["orta_hat"], pay)
    return P + P[-2::-1]


class Kumandaci:
    def __init__(self, dz, yol, v, surus, tohum):
        self.dz, self.yol, self.surus = dz, yol, surus
        self.izleyici = YolIzleyici(IzleyiciAyar(v_max=v, w_yerinde=0.6))
        self.izleyici.yol_ver(yol)
        self.rng = random.Random(tohum)
        self.mod, self.v_carpan, self.ani = "sur", 1.0, 0.0
        self.sonraki = 3.0
        self.k = None
        self.bitti = False

    def adim(self, t, tarama, artim):
        p = self.dz.gercek_poz()                       # KUMANDACI GERÇEĞİ GÖRÜR (robotun yazılımı değil)
        self.k = self.izleyici.komut(p)
        v, w = self.k.v, self.k.w
        self.bitti = self.k.bitti
        if self.surus == "acemi" and not self.bitti:
            r = self.rng
            if t >= self.sonraki:
                if self.mod == "sur":
                    self.mod = r.choice(("dur", "dur", "ani"))
                    self.sonraki = t + (r.uniform(0.5, 1.5) if self.mod == "dur" else r.uniform(0.3, 0.6))
                    self.ani = r.choice((-0.9, 0.9))
                else:
                    self.mod, self.sonraki = "sur", t + r.uniform(2.0, 6.0)
                    self.v_carpan = r.uniform(0.7, 1.3)
            if self.mod == "dur":
                return 0.0, 0.0
            if self.mod == "ani" and self.k.mod == "izle":
                return v, self.ani
            v *= self.v_carpan
        return v, w

    def durum(self):
        return {"poz": None, "mod": "bitti" if self.bitti else (self.k.mod if self.k else ""), "hedef": None}


def gorevler(asama):
    if asama == "pilot":
        L = [("koridor_3", 0.30, "duzgun", 1), ("koridor_1", 0.15, "acemi", 1), ("oda_engelli", 0.15, "duzgun", 1),
             (LABIRENT, 0.30, "acemi", 1)]
    else:
        L = [(s, v, u, t) for s in SAHNELER for v in (0.15, 0.30) for u in ("duzgun", "acemi") for t in (1, 2)]
    out = []
    for s, v, u, t in L:
        p = anma()                                     # fizik anma değerinde; IMU'ya tipik (1 sigma) hatalar
        p.update(imu_olcek_hatasi=0.01, imu_ham_kayma_derece_s=1.0, imu_kalan_kayma_derece_s=0.05)
        if asama != "pilot":                           # tam üretim: IMU hatası koşudan koşuya değişir (aynı dağılım)
            r, tan = random.Random("imu %s %.2f %s %d" % (s, v, u, t)), araliklar()["taranan"]
            p.update({k: round(_deger(tan[k], r.random()), 6) for k in p if k.startswith("imu_")})
        out.append(dict(id="k3_%s_v%03d_%s_t%d" % (s, round(v * 100), u, t), kume="k3", cekilis="anma", bolum="ayar" if t == 1 else "sinav",
                        tohum=300 + 10 * SAHNELER.index(s) + t, p=p,
                        deney=dict(tur="gezinti", sahne=s, varyant="ONERI", v=v, surus=u)))
    return out


def kos(g):
    d = g["deney"]
    dz = VeriDuzenek(sahne(d["sahne"]), "ONERI", tohum=g["tohum"], p=g["p"], sonar_acik=False, gercek_seyrelt=5)
    dz.devreye_al()
    dz.bekle(1.0)
    b = Kumandaci(dz, rota(d["sahne"], d["v"], g["tohum"] % 10), d["v"], d["surus"], g["tohum"])
    dz.isaret("basla")
    tamam = dz.beyinle(b, EN_COK_S, bitti=lambda s: s.get("mod") == "bitti")
    dz.isaret("son")
    dz.gonder({"k": "dur"})
    dz.bekle(0.5)
    return dz, dict(deney=d, rota=[list(map(float, p)) for p in b.yol]), "tamam" if tamam else "sure_doldu"
