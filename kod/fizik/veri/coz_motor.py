"""K2 tüketicisi: sayaç kayıtlarından durma torku, toplam sürtünme, boş hız; ONERI 360° dönüşünden zemin tutuşu µ.

    %V% kod\\fizik\\veri\\coz_motor.py --asama pilot

Yöntem: tek serbestlikli model (MuJoCo değil) tik eğrisine uydurulur (sönümlü Gauss-Newton, üç bilinmeyen):
    J dω/dt = τ_durma (u k_V - ω / ω0) - F sgn(ω) - τ_eğim ;  J = (M r² / 4) + I_teker + I_rotor,  k_V = V_akü / 12
u(t) gönderilen komutlardan firmware 0.5.0'ın bilinen rampasıyla (0,5 / fren 1,8 m/s²) kurulur; `birak` = tork 0.
Bilinen sayılan: kütle (tartılmış), r, akü gerilimi, rotor ataleti (0,005 kg·m², TAHMİN). F = dişli + yuvarlanma direnci toplamı;
ikisi düz zeminde ayrılamaz. Girdi 1. katman (10 Hz `odo`) ya da 2. katman (50 / 100 Hz tik). Yer gerçeği yalnız puanlamada."""

import math
import multiprocessing

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from coz_ortak import katalog, secenek, sonuc_oku, yaz  # noqa: E402
from oku import gercek_oku, oku  # noqa: E402

R_TEKER, G = 0.0625, 9.81
I_ROTOR = 0.005                       # fizik_parametreleri.json motor_yansiyan_atalet_kgm2 (TAHMİN)
IVME, FREN = 0.5, 1.8                 # firmware düz sürüş sınırları (robot_parametreleri.json)
TESTLER = {"yalnız düz gidiş": ("duz",), "düz + boşta kayma": ("duz", "birak"), "düz + kayma + fren": ("duz", "birak", "dur"),
           "hepsi (+ 5° rampa)": ("duz", "birak", "dur", "rampa05"),
           "hepsi (+ 5° ve 10° rampa)": ("duz", "birak", "dur", "rampa05", "rampa10")}
ANA = "hepsi (+ 5° rampa)"            # duyarlılık denemeleri bununla: 10°'de tutuş düşükse ön teker (sayaç orada) patinaj yapar
HIZLAR = (10, 50, 100)


def _teker_ataleti():
    """CAD: teker gövdesinin kendi ekseni çevresindeki ataleti (dört tekerin ortalaması, y ekseni)."""
    import dunya as D
    m = D.FizikDunya(None, None, (0, 0, 0)).m
    out = []
    for ad in D.TEKERLER:
        b = D.mujoco.mj_name2id(m, D.mujoco.mjtObj.mjOBJ_BODY, ad)
        R = np.zeros(9)
        D.mujoco.mju_quat2Mat(R, m.body_iquat[b])
        R = R.reshape(3, 3)
        out.append(float((R @ np.diag(m.body_inertia[b]) @ R.T)[1, 1]))
    return float(np.mean(out))


class Kosu:
    """Bir kaydın giriş çizelgesi (10 ms) ve tik ölçümleri."""

    def __init__(self, s):
        k = oku(s["yol"])
        d, r = k.meta["deney"], k.meta["robot"]
        self.ad, self.tur = s["kosu"], d["tur"]
        self.kutle, self.kV, self.tik_tur = r["kutle_kg"], r["aku_v"] / 12.0, r["tik_tur"]
        rampa = d["tur"] == "rampa"
        self.bitis = "rampa%02d" % d["egim_derece"] if rampa else d["bitis"]
        self.egim = math.radians(d["egim_derece"]) if rampa else 0.0
        t0 = k.isaret("takoz_cekildi" if rampa else "basla")[0]
        self.t_kes = k.isaret("dur" if rampa else d["bitis"])[0] - t0
        n = int(round((k.isaret("son")[0] - t0) * 100))
        olay = [(t - t0, "sur", v) for t, (v, w) in zip(k.robot.komut_t, k.robot.komut) if np.isfinite(t)]
        olay += [(t - t0, o["k"], 0.0) for t, y, o in k.robot.olay if y == ">" and o["k"] in ("dur", "birak") and t >= t0]
        olay.sort()
        u, en, hedef, hiz, guc, j = np.zeros(n), np.ones(n), 0.0, 0.0, 1.0, 0
        for i in range(n):                          # i. dilim: [i, i + 1] × 10 ms; komut gönderildiği dilimde işlenir
            while j < len(olay) and olay[j][0] <= i * 0.01 + 1e-6:
                hedef = olay[j][2]
                if olay[j][1] == "birak":
                    guc, hiz = 0.0, 0.0
                j += 1
            if guc:
                hiz = max(hiz - FREN * 0.01, hedef) if hiz > hedef else min(hiz + IVME * 0.01, hedef)
            u[i], en[i] = hiz / r["teker_azami_hiz_m_s"], guc
        self.u, self.en, self.n = np.clip(u, -1, 1), en, n
        self.olcum = {}
        T = k.robot.tik.mean(1)
        self.olcum[10] = self._kes(k.robot.odo_t - t0, T)
        T100 = k.oneri.tik.astype(float).mean(1)
        self.olcum[100] = self._kes(k.oneri.t - t0, T100)
        self.olcum[50] = self._kes(k.oneri.t[::2] - t0, T100[::2])

    def _kes(self, t, T):
        s = (t > -1e-6) & (t <= self.n * 0.01 + 1e-6)
        t, T = t[s], T[s]
        return np.round(t * 100).astype(int), T - T[0]


def benzet(X, K, i_teker, kutle_k, i_rotor, aku_k, alt=4):
    """X (P×3: τ_durma, F, ω0), kutle_k, i_rotor, aku_k (P) -> tik eğrileri (P × koşu × (n+1)); sıkı Coulomb (yapışma), açık Euler."""
    n = max(k.n for k in K)
    U, E = np.zeros((n, len(K))), np.zeros((n, len(K)))
    for j, k in enumerate(K):
        U[:k.n, j], E[:k.n, j] = k.u * k.kV, k.en
    kut = np.array([k.kutle for k in K])[None] * kutle_k[:, None]
    J = kut * R_TEKER ** 2 / 4 + i_teker + i_rotor[:, None]
    tg = kut * G * np.sin([k.egim for k in K])[None] * R_TEKER / 4
    tau, F, w0 = (X[:, i:i + 1] for i in range(3))
    w = np.zeros((len(X), len(K)))
    aci = np.zeros_like(w)
    out = np.zeros((n + 1,) + w.shape)
    h = 0.01 / alt
    hJ, Fd = h / J, h / J * F
    for i in range(n):
        a, b = hJ * (E[i] * tau * U[i] * aku_k[:, None] - tg), hJ * (E[i] * tau / w0)    # sürtünmesiz hız artımı = a - b w
        for _ in range(alt):
            m = a - b * w
            yon = np.where(w == 0, np.sign(m), np.sign(w))
            yeni = w + m - Fd * yon
            yeni[np.where(w == 0, np.abs(m) <= Fd, yeni * w < 0)] = 0.0  # kalkamıyor ya da bu adımda duruyor
            aci += h * (w + yeni) / 2
            w = yeni
        out[i + 1] = aci
    return np.moveaxis(out, 0, 2) / (2 * math.pi) * K[0].tik_tur


BASLANGIC = np.log([(1.0, 0.3, 6.5), (1.9, 0.2, 6.2)])


def uydur(K, istekler, i_teker, tur_sayisi=40):
    """istekler: [dict(testler, hz, kutle_k, i_rotor, aku_k)]; hepsi aynı anda (tek benzetim çağrısında) uydurulur.
    -> her istek için (x, artık rms tik, τ-F ilintisi, göreli standart hata). Tik kuantası 1 tik gürültü sayılır."""
    def artik(B, q):
        out = []
        for j, k in enumerate(K):
            if k.bitis not in q["testler"] and k.tur != "basamak":
                continue
            i, T = k.olcum[q["hz"]]
            s = i <= (10 ** 9 if k.bitis in q["testler"] else round(k.t_kes * 100))
            f = B[:, j][:, i[s]] - T[s] - B[:, j][:, i[:1]]
            out.append(f / math.sqrt(q["hz"] / 10.0))                   # hız artınca örnek sayısı tek başına ağırlık olmasın
        return np.concatenate(out, 1)
    D = np.concatenate([np.zeros((1, 3)), np.eye(3) * 1e-3])            # her deneme noktası + türevi: 4 satır
    IS = [dict(q=q, p=b.copy(), dene=b.copy(), lam=1e-2, en=np.inf, bitti=False) for q in istekler for b in BASLANGIC]
    for _ in range(tur_sayisi):
        A = [a for a in IS if not a["bitti"]]
        if not A:
            break
        X = np.exp(np.concatenate([a["dene"] + D for a in A]))
        kk = np.repeat([a["q"].get("kutle_k", 1.0) for a in A], 4)
        ir = np.repeat([a["q"].get("i_rotor", I_ROTOR) for a in A], 4)
        ak = np.repeat([a["q"].get("aku_k", 1.0) for a in A], 4)
        B = benzet(X, K, i_teker, kk, ir, ak)
        for n, a in enumerate(A):
            Y = artik(B[4 * n:4 * n + 4], a["q"])
            m = float((Y[0] ** 2).sum())
            if m < a["en"]:
                a["bitti"] = np.isfinite(a["en"]) and np.abs(a["dene"] - a["p"]).max() < 1e-5
                a.update(p=a["dene"], en=m, n=Y.shape[1], lam=max(a["lam"] / 5, 1e-7))
                Jc = ((Y[1:] - Y[0]) / 1e-3).T
                a["H"], a["g"] = Jc.T @ Jc, Jc.T @ Y[0]
            else:
                a["lam"] *= 8
                a["bitti"] = a["lam"] > 1e6
            H = a["H"]
            a["dene"] = a["p"] + np.clip(np.linalg.solve(H + a["lam"] * np.diag(np.diag(H) + 1e-9), -a["g"]), -0.4, 0.4)
    out = []
    for i in range(len(istekler)):
        a = min(IS[2 * i:2 * i + 2], key=lambda a: a["en"])
        C = np.linalg.pinv(a["H"] + 1e-12 * np.eye(3))
        std = np.sqrt(np.diag(C)) * max(1.0, math.sqrt(a["en"] / a["n"]))
        out.append((np.exp(a["p"]), math.sqrt(a["en"] / a["n"]), float(C[0, 1] / math.sqrt(C[0, 0] * C[1, 1])), std))
    return out


def donus_orani(s):
    """Sayacın söylediği dönüş / yerdeki işaretle ölçülen dönüş: (robotun sabitiyle, ölçülmüş sabitle, IMU'ya göre)."""
    k = oku(s["yol"])
    r = k.meta["robot"]
    a, b = k.isaret("basla")[0], k.isaret("son")[0]
    sec = (k.robot.odo_t >= a - 0.1) & (k.robot.odo_t <= b + 1e-6)
    T = k.robot.tik[sec]
    fark = float((T[-1, 1] - T[-1, 0]) - (T[0, 1] - T[0, 0])) * math.pi / r["tik_tur"]
    i, j = (int(np.searchsorted(k.oneri.t, q - 1e-6)) for q in (a, b))
    imu = float(k.oneri.imu_yaw[min(j, len(k.oneri.t) - 1)] - k.oneri.imu_yaw[i])
    olc = k.meta["deney"]["olculen"]["aci_rad"]
    return dict(ham=fark * r["teker_capi_m"] / r["iz_m"] / olc, olculmus_sabit=fark * 0.125 / 0.426 / olc,
                imu=fark * 0.125 / 0.426 / imu)


def istek_listesi():
    L = [dict(ad=ad, testler=t, hz=hz) for ad, t in TESTLER.items()
         for hz in (HIZLAR if ad == ANA or ad == "düz + boşta kayma" else (10,))]
    ek = dict(testler=TESTLER[ANA], hz=10)
    return L + [dict(ek, ad="kütle +%10 yanlış", kutle_k=1.1), dict(ek, ad="kütle −%10 yanlış", kutle_k=0.9),
                dict(ek, ad="akü gerilimi +%5 yanlış", aku_k=1.05), dict(ek, ad="akü gerilimi −%5 yanlış", aku_k=0.95),
                dict(ek, ad="rotor ataleti yarı sanıldı", i_rotor=I_ROTOR / 2),
                dict(ek, ad="rotor ataleti iki kat sanıldı", i_rotor=I_ROTOR * 2)]


def cekilis_coz(is_):
    c, L, it = is_
    K = [Kosu(s) for s in L if s["deney"]["tur"] != "don360"]
    g = gercek_oku(L[0]["yol"]).parametreler                             # yalnız puanlama
    ger = np.array([g["motor_durma_torku_Nm"], g["teker_surtunme_Nm"], g["motor_bos_hiz_dev_dk"] * 2 * math.pi / 60])
    b = g.get("bozukluk")
    if b:                                                                # dört motorun ortalaması
        ger = np.array([ger[0] * np.mean(b["tork"]), ger[1] + g["motor_disli_surtunme_Nm"] * (np.mean(b["disli"]) - 1), ger[2] * np.mean(b["bos_hiz"])])
    I = istek_listesi()
    sat = dict(cekilis=c, bolum=L[0]["bolum"], uydurma=[], gercek=dict(
        tork=ger[0], surtunme=ger[1], bos_hiz_dev_dk=ger[2] * 30 / math.pi, mu=g["teker_zemin_surtunme"], disli=g["motor_disli_surtunme_Nm"]))
    for q, (x, rms, rho, std) in zip(I, uydur(K, I, it)):
        sat["uydurma"].append(dict(ad=q["ad"], hz=q["hz"], tork=x[0], surtunme=x[1], bos_hiz_dev_dk=x[2] * 60 / 2 / math.pi, artik_tik=rms,
                                   ilinti_tork_surtunme=rho, std_goreli=[float(v) for v in std],
                                   hata_yuzde=[float(v) for v in 100 * (x / ger - 1)]))
    D = [donus_orani(s) for s in L if s["deney"]["tur"] == "don360"]
    sat["donus_orani"] = {k: float(np.mean([q[k] for q in D])) for k in D[0]}
    return sat


def coz(asama, bolumler=None, kume="k2", surec=2):
    S = katalog(asama, kume, bolumler)
    it = _teker_ataleti()
    isler = [(c, [s for s in S if s["cekilis"] == c], it) for c in sorted({s["cekilis"] for s in S})]
    with multiprocessing.Pool(surec, initializer=_yol.dusuk_oncelik) as h:
        out = dict(asama=asama, teker_ataleti_kgm2=it, cekilisler=h.map(cekilis_coz, isler, chunksize=1))
    # µ: ayar çekilişlerinde doğru uydur, öbürlerinde dene (sınavda katsayılar ayar sonucundan okunur)
    ay = [q for q in out["cekilisler"] if q["bolum"] == "ayar"]
    out["mu"] = {}
    for tur in ("olculmus_sabit", "imu", "ham"):
        if ay:
            x, y = np.array([q["donus_orani"][tur] for q in ay]), np.array([q["gercek"]["mu"] for q in ay])
            egim, kes = np.polyfit(y, x, 1)                             # oran = kes + egim µ
        else:
            onceki = sonuc_oku("motor_%s%s" % (asama, "" if kume == "k2" else "_bozuk"))["mu"][tur]
            egim, kes = onceki["oran_egim"], onceki["oran_kesisim"]
        T = [dict(cekilis=q["cekilis"], bolum=q["bolum"], oran=q["donus_orani"][tur], gercek=q["gercek"]["mu"],
                  bulunan=float((q["donus_orani"][tur] - kes) / egim)) for q in out["cekilisler"]]
        out["mu"][tur] = dict(oran_kesisim=float(kes), oran_egim=float(egim), tahmin=T,
                              hata_medyan=float(np.median([abs(t["bulunan"] - t["gercek"]) for t in T])),
                              hata_01_icinde=int(sum(abs(t["bulunan"] - t["gercek"]) <= 0.1 for t in T)), n=len(T))
    out["ozet"] = {}
    for q0 in out["cekilisler"][0]["uydurma"]:
        H = np.array([q["hata_yuzde"] for c in out["cekilisler"] for q in c["uydurma"] if (q["ad"], q["hz"]) == (q0["ad"], q0["hz"])])
        d = {}
        for j, ad in enumerate(("tork", "surtunme", "bos_hiz")):
            m = np.abs(H[:, j])
            d.update({ad + "_medyan": float(np.median(m)), ad + "_p90": float(np.percentile(m, 90)), ad + "_en_cok": float(m.max()),
                      ad + "_kayma": float(np.median(H[:, j]))})        # kayma: işaretli ortanca (yanlılık)
        d.update(n=len(H), tork_20_icinde=int((np.abs(H[:, 0]) <= 20).sum()), surtunme_15_icinde=int((np.abs(H[:, 1]) <= 15).sum()))
        out["ozet"]["%s | %d Hz" % (q0["ad"], q0["hz"])] = d
    return out


if __name__ == "__main__":
    a, bolumler, ek = secenek(lambda ap: ap.add_argument("--bozuk", action="store_true", help="K2b: motorlar farklı, gerilim oynuyor"))
    r = coz(a.asama, bolumler, "k2b" if a.bozuk else "k2")
    for k, v in r["ozet"].items():
        print("%-42s" % k, {a: round(b, 1) for a, b in v.items()})
    for k, v in r["mu"].items():
        print("µ", k, {q: round(b, 3) for q, b in v.items() if q != "tahmin"})
    yaz("motor", a.asama + ("_bozuk" if a.bozuk else "") + ("_sinav" if a.sinav else ""), r)
