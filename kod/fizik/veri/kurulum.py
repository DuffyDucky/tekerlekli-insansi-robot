"""`Duzenek` sarmalayıcısı: fizik parametreleri (`degis`), kütle, odometri sabiti hataları, kayıt ve arıza kancaları.

Var olan `Duzenek` fizik parametresi geçirmiyor ve dosyası değişmez: kurucusu sırasında `fizik_esp32.FizikEsp32` adı kısa
süreliğine parametreleri ekleyen bir işlevle değiştirilir (`_esp_yamasi`). Kütle derlenmiş modelde ölçeklenir, teker
sürtünmesi `dunya.FizikDunya` kurucusundaki formülle yeniden hesaplanır.

    dz = VeriDuzenek(sahne, "V0", tohum=1, p=cekilis["p"])
    dz.devreye_al(); dz.surt(0.30, 0.0, 3.0); dz.gonder({"k": "birak"}); dz.bekle(2.0)
    dz.kaydet(yol, meta)
"""

import contextlib
import json
import math
import os
import random
from statistics import NormalDist

import _yol
import numpy as np

import dunya as D
from gezinme.duzenek import Duzenek, goreli, sar
from imu import SanalImu

ARALIKLAR = os.path.join(_yol.VERI_KOD, "araliklar.json")
FIZIK_ANAHTARLARI = ("motor_durma_torku_Nm", "motor_disli_surtunme_Nm", "yuvarlanma_direnci_katsayisi",
                     "teker_zemin_surtunme", "motor_bos_hiz_dev_dk")
ACIK_ALAN = {"ad": "duz_zemin", "harita_veri": {"ad": "duz_zemin", "boyut_m": [40.0, 40.0], "cevre_duvari": False,
                                                "duvarlar": [], "engeller": []},
             "baslangic": {"x": 20.0, "y": 20.0, "aci_derece": 0}}


# ------------------------------------------------------------------ çekilişler
def araliklar():
    with open(ARALIKLAR, encoding="utf-8") as f:
        return json.load(f)


def sabitler():
    return {k: v["deger"] for k, v in araliklar()["sabit"].items()}


def etiketler():
    a = araliklar()
    return {k: v["etiket"] for grup in ("taranan", "sabit") for k, v in a[grup].items()}


def _deger(tanim, u):
    if tanim["dagilim"] == "duzgun":
        return tanim["alt"] + u * (tanim["ust"] - tanim["alt"])
    z = NormalDist(0.0, tanim["std"]).inv_cdf(min(max(u, 1e-9), 1 - 1e-9))
    return max(-tanim["kirp"], min(tanim["kirp"], z))


def _lhs(n, adlar, rng):
    sutun = {}
    for ad in adlar:
        sira = list(range(n))
        rng.shuffle(sira)
        sutun[ad] = [(s + rng.random()) / n for s in sira]
    return [{ad: sutun[ad][i] for ad in adlar} for i in range(n)]


def cekilisler():
    """60 Latin hiperküp çekilişi (40 ayar + 20 sınav; ayrım baştan, ayrı karıştırmayla) + 2 deneme (ayrı tohum).
    Döner: [{"ad", "bolum", "u", "p"}]. Sınav çekilişlerini üretmek `uret.py --sinav-ac` ister."""
    a = araliklar()
    o, tan = a["ornekleme"], a["taranan"]
    adlar = list(tan)
    U = _lhs(o["cekilis"], adlar, random.Random(o["ana_tohum"]))
    sira = list(range(o["cekilis"]))
    random.Random(o["ana_tohum"] + 1).shuffle(sira)
    sinav = set(sira[:o["sinav"]])
    out = [dict(ad="c%02d" % i, bolum="sinav" if i in sinav else "ayar", u=u) for i, u in enumerate(U)]
    out += [dict(ad="d%02d" % i, bolum="deneme", u=u)
            for i, u in enumerate(_lhs(o["deneme"], adlar, random.Random(o["deneme_tohumu"])))]
    for c in out:
        c["p"] = {ad: round(_deger(tan[ad], c["u"][ad]), 6) for ad in adlar}
    return out


def pilot_cekilisler():
    """Pilot: 4 ayar (u uzayında birbirine en uzak, sırayla açgözlü; ilki ortaya en yakın) + 2 deneme."""
    C = cekilisler()
    ayar = [c for c in C if c["bolum"] == "ayar"]
    v = {c["ad"]: np.array(list(c["u"].values())) for c in ayar}
    sec = [min(ayar, key=lambda c: float(np.linalg.norm(v[c["ad"]] - 0.5)))]
    while len(sec) < 4:
        sec.append(max((c for c in ayar if c not in sec),
                       key=lambda c: min(float(np.linalg.norm(v[c["ad"]] - v[s["ad"]])) for s in sec)))
    return sec + [c for c in C if c["bolum"] == "deneme"]


def anma():
    """Hatasız anma parametreleri: fizik_parametreleri.json değerleri, hata 0 (K3 / K4 ve § 2 sınaması)."""
    p = {k: D.parametreler()[k] for k in FIZIK_ANAHTARLARI}
    p.update(kutle_carpani=1.0, teker_capi_sabit_hatasi=0.0, iz_sabit_hatasi=0.0, makara_mu_yan=0.05,
             imu_olcek_hatasi=0.0, imu_ham_kayma_derece_s=0.0, imu_kalan_kayma_derece_s=0.0)
    return p


def bozukluk(cekilis_no, kosu_no):
    """K2b: motorlar arası fark ve gerilim oynaması. Motor farkları çekilişe (robota), dalgalanma koşuya bağlı."""
    t = {k: v for k, v in araliklar()["bozukluk"].items() if not k.startswith("_")}
    r = random.Random(880000 + cekilis_no)
    dort = lambda ad: [round(1.0 + _deger(t[ad], r.random()), 5) for _ in range(4)]
    return dict(tork=dort("motor_tork_farki"), bos_hiz=dort("motor_bos_hiz_farki"), disli=dort("motor_disli_farki"),
                yukte_dusme=round(_deger(t["yukte_dusme"], r.random()), 5), dalgalanma_std=round(_deger(t["dalgalanma_std"], r.random()), 5),
                dalgalanma_tohumu=1000 * cekilis_no + kosu_no)


# ------------------------------------------------------------------ fizik yaması
def motor_boz(w, b):
    """`FizikDunya.adim`'ı bu nesnede, motor başına çarpanlı ve gerilimi oynayan eşdeğeriyle değiştir (dosya değişmez).
    Bütün çarpanlar 1, düşme ve dalgalanma 0 iken asılla bit düzeyinde aynı (testler.test_veri)."""
    rng = np.random.default_rng(b["dalgalanma_tohumu"])
    dt = float(w.m.opt.timestep)
    x = [0.0]                                             # gerilimin bağıl sapması: ilinti süresi 1 s
    a, s = dt / 1.0, b["dalgalanma_std"] * math.sqrt(2 * dt / 1.0)
    for i, dof in enumerate(w.teker_dof):
        w.m.dof_frictionloss[dof] += w.p["motor_disli_surtunme_Nm"] * (b["disli"][i] - 1.0)

    def adim(dt_s, u_sol=0.0, u_sag=0.0, suruluyor=False, dis_kuvvet=None):
        d = w.d
        for _ in range(max(1, int(round(dt_s / dt)))):
            yuk = sum(abs(q) for q in w.son_tork) / (4 * w.tau_durma)
            x[0] += -a * x[0] + s * rng.standard_normal()
            kV = w.k_V * (1.0 - b["yukte_dusme"] * yuk + x[0])
            for i, dof in enumerate(w.teker_dof):
                if suruluyor and i not in w.tahriksiz:
                    u = u_sol if i < 2 else u_sag
                    t = w.tau_durma * b["tork"][i] * (u * kV - d.qvel[dof] / (w.w0 * b["bos_hiz"][i]))
                else:
                    t = 0.0
                d.ctrl[w.motor[i]] = t
                w.son_tork[i] = t
                w.en_cok_tork[i] = max(w.en_cok_tork[i], abs(t))
            if dis_kuvvet is not None:
                dis_kuvvet(w)
            D.mujoco.mj_step(w.m, d)
            for q in w.makara_qpos:
                d.qpos[q] = 0.0
            w.zaman_s += dt
            if w.adim_kaydi is not None:
                w.adim_kaydi(w)
    w.adim = adim


def kutle_olcekle(w, k):
    """Bütün gövdelerin kütle ve ataletini k ile çarp; teker sürtünmesini FizikDunya kurucusunun formülüyle yenile."""
    if k == 1.0:
        return
    m = w.m
    r = float(w.teker_r[1])                               # arka teker (V0 ve ONERI'de öndekiyle aynı)
    eski_n = float(sum(m.body_mass)) * 9.81 / 4.0
    m.body_mass[:] *= k
    m.body_inertia[:] *= k
    D.mujoco.mj_setConst(m, D.mujoco.MjData(m))
    n = float(sum(m.body_mass)) * 9.81 / 4.0
    w.teker_surtunme = w.p["motor_disli_surtunme_Nm"] + w.p["yuvarlanma_direnci_katsayisi"] * n * r
    for i, dof in enumerate(w.teker_dof):
        m.dof_frictionloss[dof] = w.teker_surtunme
    if w.makara_qpos:
        for y in ("sol", "sag"):
            j = D.mujoco.mj_name2id(m, D.mujoco.mjtObj.mjOBJ_JOINT, "makara_on_" + y)
            m.dof_frictionloss[m.jnt_dofadr[j]] *= n / eski_n
    D.mujoco.mj_forward(m, w.d)


@contextlib.contextmanager
def _esp_yamasi(p):
    import fizik_esp32 as F
    asil = F.FizikEsp32

    def kur(harita, **k):
        v = k.get("varyant")
        if v is not None and v.get("on_teker") == "omni":
            k["varyant"] = dict(v, makara_mu_yan=p["makara_mu_yan"])
        c = asil(harita, degis={a: p[a] for a in FIZIK_ANAHTARLARI}, **k)
        kutle_olcekle(c.dunya, p["kutle_carpani"])
        return c
    F.FizikEsp32 = kur
    try:
        yield
    finally:
        F.FizikEsp32 = asil


# ------------------------------------------------------------------ düzenek
class VeriDuzenek(Duzenek):
    """Duzenek + parametre çekilişi + 100 Hz kancalar + ileti günlüğü. `kos()` yerine kendi döngüleri (`surt`, `beyinle`)."""

    def __init__(self, sahne, varyant, tohum=0, baslangic=None, p=None, lidar=True, sonar_acik=False, ek_engeller=(),
                 gercek_seyrelt=1, imu_gurultulu=True, bozuk=None):
        self.par = dict(anma(), **(p or {}))
        with _esp_yamasi(self.par):
            super().__init__(sahne, varyant, tohum, baslangic, ek_engeller=ek_engeller, sonar_acik=sonar_acik)
        if bozuk:
            self.par["bozukluk"] = dict(bozuk)
            motor_boz(self.w, bozuk)
        self.lidar_var = lidar
        if not lidar:
            self.lidar.ayir()
        # robotun İNANDIĞI odometri sabitleri (hatalı olabilir); firmware sabitleri ve geometri değişmez
        self.sabit_cap = self.c.teker_capi * (1.0 + self.par["teker_capi_sabit_hatasi"])
        self.sabit_iz = self.c.fw_iz * (1.0 + self.par["iz_sabit_hatasi"])
        self.tik_m = math.pi * self.sabit_cap / self.c.tik_tur
        self.iz = self.sabit_iz
        self.imu = (SanalImu.cekilisten(self.w, self.par, sabitler(), tohum + 500009) if imu_gurultulu
                    else SanalImu(self.w))
        self.gercek_seyrelt = gercek_seyrelt
        self.tik100, self.gercek100 = [], []
        self.gonderilen = []                     # (t, ileti)
        self.satir = []                          # eski kayıt satırları (denetim adımı)
        self.komut_t = []
        self.tarama_t, self.tarama_mm = [], []   # robota ULAŞAN taramalar
        self.isaretler = []                      # (t, ad): betiğin evreleri (operatörün not defteri)
        self.t0 = 0.0
        self._n = 0
        self.kancalar = []                       # f(): her 10 ms
        onceki = self.c.kayitci

        def kanca(c):
            onceki(c)
            self._kayit_dilimi()
        self.c.kayitci = kanca
        self._takoz = None

    # ------------------------------------------------------------ 10 ms
    def _kayit_dilimi(self):
        w, c = self.w, self.c
        t = w.zaman_s
        self.imu.adim()
        self.tik100.append((t, c.tik[0], c.tik[1]))
        if self._n % self.gercek_seyrelt == 0:
            x, y, z, yaw, pitch, roll = w.poz()
            v, om = w.hiz()
            self.gercek100.append((t, x, y, yaw, v, om, z, pitch, *w.teker_hizlari(), *w.son_tork, float(self.temas_simdi),
                                   float(c.bekci_tetikli), float(c.engel), float(bool(c.en)), *c.rampa_hiz))
        self._n += 1
        for f in self.kancalar:
            f()

    def devreye_al(self):
        if not self._devrede:
            super().devreye_al()
            self.t0 = self.t                     # kaydın satır saati burada başlar
            self._bekleyen.clear()

    # ------------------------------------------------------------ komut
    @property
    def t(self):
        return self.w.zaman_s

    def isaret(self, ad):
        self.isaretler.append((round(self.t, 3), ad))

    def gonder(self, komut):
        self.gonderilen.append((round(self.t, 3), dict(komut)))
        self.e.gonder(komut, denetle=False)

    def _satir_yaz(self, komut_t, komut, durum=None):
        p = (durum or {}).get("poz")
        h = (durum or {}).get("hedef")
        nan = float("nan")
        self.komut_t.append(komut_t)
        self.satir.append((self.t - self.t0, *self.gercek_poz(), *self.odo, *(p if p is not None else (nan,) * 3), *komut,
                           *self.w.hiz(), 1.0 if self.temas_simdi else 0.0, (durum or {}).get("mod") or "",
                           *(h if h is not None else (nan, nan))))

    def bekle(self, sure_s, adim_ms=50):
        """Komut göndermeden bekle (satırda komut NaN)."""
        n = int(round(sure_s * 1000 / adim_ms))
        for _ in range(n):
            self.e.bekle(adim_ms)
            self._tarama_al()
            self._satir_yaz(float("nan"), (float("nan"),) * 2)

    def surt(self, v, w, sure_s=None, bitti=None, en_cok_s=120.0, adim_ms=50):
        """`sur`u 50 ms'de bir gönder: sure_s boyunca ya da bitti() doğru olana dek. True = bitti, False = süre doldu."""
        bas = self.t
        while True:
            if sure_s is not None and self.t - bas >= sure_s - 1e-6:
                return True
            if bitti is not None and bitti():
                return True
            if self.t - bas >= en_cok_s:
                return False
            tk = self.t
            self.gonder({"k": "sur", "v": round(v, 4), "w": round(w, 4)})
            self.e.kalp_atisi()
            self.e.bekle(adim_ms)
            self._tarama_al()
            self._satir_yaz(tk, (v, w))

    def _tarama_al(self):
        """Bekleyen turları kayda geçir, sonuncusunu döndür (yoksa None)."""
        if not self._bekleyen:
            return None
        for tar in self._bekleyen:
            m = np.asarray([np.nan if d is None else d for d in tar["mesafeler"]], dtype=float)
            self.tarama_t.append(float(tar["t"]))
            self.tarama_mm.append(np.where(np.isfinite(m), np.round(m * 1000.0), 0).clip(0, 65535).astype(np.uint16))
        tarama = dict(self._bekleyen[-1], atlanan=len(self._bekleyen) - 1)
        self._bekleyen.clear()
        return tarama

    # ------------------------------------------------------------ rampa kurulumu
    def rampaya_koy(self, x0, y, egim_rad, s_m):
        """Gövde kökenini x0'da başlayan +x rampasının yüzeyinde s_m'ye, burnu yukarı koy (dünya z'si dahil)."""
        self.konum_ayarla(x0 + s_m * math.cos(egim_rad), y, 0.0)
        d = self.w.d
        d.qpos[2] = s_m * math.sin(egim_rad)
        d.qpos[3:7] = (math.cos(egim_rad / 2), 0.0, -math.sin(egim_rad / 2), 0.0)
        D.mujoco.mj_forward(self.w.m, d)
        self.c._enkoder_bas()

    def takoz(self, var):
        """Tekerleklere takoz (rampada devreye alınana dek robotu tutan operatörün karşılığı): teker eklemi kilitli sayılır."""
        m = self.w.m
        if var and self._takoz is None:
            self._takoz = [float(m.dof_frictionloss[i]) for i in self.w.teker_dof]
            for i in self.w.teker_dof:
                m.dof_frictionloss[i] = 50.0
        elif not var and self._takoz is not None:
            for i, f in zip(self.w.teker_dof, self._takoz):
                m.dof_frictionloss[i] = f
            self._takoz = None

    # ------------------------------------------------------------ beyinle sürüş (K3, K4)
    def beyinle(self, beyin, sure_s, denetim_ms=50, pi_calisiyor=lambda: True, yaw_kaynagi=None, bitti=None):
        """`Duzenek.kos` ile aynı sıra: tarama + artım -> beyin -> `sur`; farkı: cevap beklenmez (kopuk hatta kilitlenmez),
        Pi donması ve bitiş dışarıdan. Seri hat kopukken enkoder artımı 0 (odometri seri hattan gelir).
        yaw_kaynagi(): verilirse artımın dönüşü ondan (IMU'lu odometri denemesi)."""
        if hasattr(getattr(beyin, "izleyici", None), "ayar"):
            beyin.izleyici.ayar.dt_s = denetim_ms / 1000.0
        self.devreye_al()
        bas = self.t
        son = tuple(self.odo)
        son_yaw = yaw_kaynagi() if yaw_kaynagi else None
        self._bekleyen.clear()
        durum = {}
        while self.t - bas < sure_s:
            if not pi_calisiyor():
                self.e.bekle(denetim_ms)
                self._bekleyen.clear()
                self._satir_yaz(float("nan"), (float("nan"),) * 2, durum)
            else:
                t = self.t
                bagli = self.e.tasima.bagli
                simdi = tuple(self.odo) if bagli else son
                tarama = self._tarama_al()
                artim = goreli(son, simdi)
                if tarama is not None:
                    orta = tarama["t"] + 0.5 / self.lidar.ayar.tarama_hz
                    o = self.odo_ara(orta) if bagli else son
                    tarama["artim_once"], tarama["artim_sonra"] = goreli(son, o), goreli(o, simdi)
                son = simdi
                if yaw_kaynagi:
                    y = yaw_kaynagi()
                    dy, son_yaw = sar(y - son_yaw), y
                    if tarama is not None:
                        a, b = tarama["artim_once"], tarama["artim_sonra"]
                        pay = a[2] / artim[2] if abs(artim[2]) > 1e-4 else 0.5
                        tarama["artim_once"] = (a[0], a[1], dy * pay)
                        tarama["artim_sonra"] = (b[0], b[1], dy * (1 - pay))
                    artim = (artim[0], artim[1], dy)
                v, om = beyin.adim(t, tarama, artim)
                self.gonder({"k": "sur", "v": round(float(v), 4), "w": round(float(om), 4)})
                self.e.kalp_atisi()
                self.e.bekle(denetim_ms)
                durum = beyin.durum() or {}
                self._satir_yaz(t, (float(v), float(om)), durum)
            if bitti is not None and bitti(durum):
                return True
        return False

    # ------------------------------------------------------------ kayıt
    def kaydet(self, yol, meta):
        from kaydedici import kaydet
        return kaydet(self, yol, meta)
