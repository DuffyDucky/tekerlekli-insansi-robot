"""SLAM uzun koridorda ilerlemeyi hangi adımda kaybediyor? (K3 kayıtlarından; `kesif/slam.py`, `eslestir.py` DEĞİŞMEZ)

    %V% kod\\fizik\\veri\\coz_koridor.py --asama tam                 # asıl ayarla defter (hangi adım, hangi koridor, hangi hız)
    %V% kod\\fizik\\veri\\coz_koridor.py --asama tam --deneme         # karşı-olgu: tek ayar değişince ne oluyor

Yol: `kesif.slam` modülündeki `eslestir` ve `eslestir._kaba_arama` adları çalışma anında sarılır. Her taramada gövde yönünde:
    sayaç adımı -> (k_il) -> önsel -> kaba arama düzeltmesi -> Gauss-Newton düzeltmesi -> kabul edilen adım
"yutulan" = gerçek ilerleme - SLAM ilerlemesi. Ayrıca "yerinde kalma"nın (adım kadar geri) tarama maliyetinde kazandırdığı ile
önselin bunun için kestiği ceza karşılaştırılır; tarama kazancı iki kümeye ayrılır: önsel pozda haritada karşılığı olmayan
noktalar (d ≥ 0,95 d_maks; haritalanmış duvarın bittiği yerin ötesi) ve karşılığı olanlar. Yer gerçeği yalnız puanlamada."""

import hashlib
import json
import math
import multiprocessing
import os
import time

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from coz_ortak import katalog, secenek, yaz  # noqa: E402
from coz_slam import artimlar  # noqa: E402
from oku import gercek_oku, oku  # noqa: E402

DENEMELER = {                       # ad: (SlamAyari alanları, EslestirmeAyari alanları, en çok kullanılan menzil m)
    "asıl ayar": ({}, {}, None),
    "kaba arama kapalı": ({}, dict(kaba=False), None),
    "ölçek öğrenme kapalı": (dict(ogren=False), {}, None),
    "sayaca güven artırıldı (önsel 3 cm → 0,5 cm)": (dict(s_t0=0.005), {}, None),
    "güven + kaba arama kapalı": (dict(s_t0=0.005), dict(kaba=False), None),
    "eşleştirme penceresi 8 → 12 m": (dict(alan_yaricap_m=12.0), {}, None),
    "yalnız 7 m'den yakın noktalar": ({}, {}, 7.0),
    # K3 robotunun sayacı neredeyse hatasız; "sayaca güven" önerisi buna yaslanmasın diye sayaç %5 fazla saydırılır:
    "asıl ayar, sayaç %5 fazla sayıyor": ({}, {}, None, 1.05),
    "güven artırıldı, sayaç %5 fazla sayıyor": (dict(s_t0=0.005), {}, None, 1.05),
    "kaba arama kapalı, sayaç %5 fazla sayıyor": ({}, dict(kaba=False), None, 1.05)}
KOLON = ("t", "gercek", "sayac", "onsel", "kaba", "gn", "kabul", "eslesebilir", "kenar_orani", "kazanc_kenar", "kazanc_diger", "ceza",
         "k_il", "w", "kalite", "oz_min")


def kosu(is_):
    s, deneme = is_
    import kesif.eslestir as E
    import kesif.slam as M
    ayar, es, menzil, carpan = (DENEMELER[deneme] + (1.0,))[:4]
    k, g = oku(s["yol"]), gercek_oku(s["yol"])
    a = M.SlamAyari(**ayar)
    for ad, v in es.items():
        setattr(a.eslestirme, ad, v)
    sl = M.HafifSLAM(a)
    kayit, ara = [], {}
    asil_es, asil_kaba = E.eslestir, E._kaba_arama

    def kaba(alan, bx, by, p0, *q):
        p = asil_kaba(alan, bx, by, p0, *q)
        ara["kaba"] = p.copy()
        return p

    def sarili(alan, bx, by, onsel, omega, ay=None, dth_odo=0.0):
        ara.pop("kaba", None)
        r = asil_es(alan, bx, by, onsel, omega, ay, dth_odo=dth_odo)
        c, n = math.cos(onsel[2]), math.sin(onsel[2])
        yon = lambda p: (p[0] - onsel[0]) * c + (p[1] - onsel[1]) * n
        adim = sl._odo_son_c[0]
        qx, qy = E.noktalari_sec(np.asarray(bx, float), np.asarray(by, float), ay.nokta_sayisi)
        px, py = onsel[0] + c * qx - n * qy, onsel[1] + n * qx + c * qy
        kk = 0.5 * ay.us / ay.sigma ** 2
        m = lambda d: kk * np.minimum(alan.deger_egim(px + d * c, py + d * n)[0], ay.d_maks) ** 2
        d0 = alan.deger_egim(px, py)[0]
        kenar = d0 >= 0.95 * ay.d_maks
        fark = m(0.0) - m(-adim)                                         # > 0: yerinde kalmak taramaya daha iyi uyuyor
        u = np.array([c, n, 0.0])
        kb = yon(ara["kaba"]) if "kaba" in ara else 0.0
        kayit.append([kb, yon(r.poz) - kb, r.eslesebilir, float(kenar.mean()), float(fark[kenar].sum()), float(fark[~kenar].sum()),
                      0.5 * float(u @ omega @ u) * adim ** 2, r.kalite, r.oz_min])
        return r
    satir = []
    M.eslestir, E._kaba_arama = sarili, kaba
    try:
        T, A = artimlar(k, True)                                         # IMU'lu dönüş: açı hatası tabloya karışmasın
        A = [(ds * carpan, dn, dth) for ds, dn, dth in A]
        tar, j = k.robot.tarama_t, 0
        sl.t = float(k.robot.odo_t[0])
        sl.gecmis.append((sl.t, sl.odo_poz))
        P, son_poz, son_t, sayac = [], sl.poz, float(k.robot.odo_t[0]), 0.0
        for t, art in zip(T, A):
            sl.odometri(art, float(t))
            sayac += art[0]
            while j < len(tar) and tar[j] + 0.1 <= t + 1e-6:
                if tar[j] >= k.robot.odo_t[0]:
                    tr = k.tarama(j)
                    if menzil:
                        tr["mesafeler"] = np.where(np.asarray(tr["mesafeler"], float) > menzil, 0.01, tr["mesafeler"])  # 0,01 < en az menzil: yok say
                    n0, onsel, oc = len(kayit), sl.poz, sl._odo_son_c[0]
                    sl.tarama_isle(tr, float(t))
                    if len(kayit) > n0:
                        kb, gn, el, kn, k1, k2, cz, kal, oz = kayit[-1]
                        c, n = math.cos(son_poz[2]), math.sin(son_poz[2])
                        kab = (sl.poz[0] - son_poz[0]) * c + (sl.poz[1] - son_poz[1]) * n
                        i0, i1 = g.an(son_t), g.an(t)
                        cg, sg = math.cos(g.yaw[i0]), math.sin(g.yaw[i0])
                        ger = (g.x[i1] - g.x[i0]) * cg + (g.y[i1] - g.y[i0]) * sg
                        satir.append((t, ger, sayac, oc, kb, gn, kab, el, kn, k1, k2, cz, sl.k_il, sl.w_tahmin, kal, oz))
                    son_poz, son_t, sayac = sl.poz, float(t), 0.0
                j += 1
            P.append(sl.poz)
    finally:
        M.eslestir, E._kaba_arama = asil_es, asil_kaba
    P, D = np.array(P), np.array(satir)
    i = np.clip(np.searchsorted(g.t, T - 1e-6), 0, len(g.t) - 1)
    c, n = math.cos(g.yaw[0]), math.sin(g.yaw[0])
    gx, gy = c * (g.x[i] - g.x[0]) + n * (g.y[i] - g.y[0]), -n * (g.x[i] - g.x[0]) + c * (g.y[i] - g.y[0])
    h = np.hypot(P[:, 0] - gx, P[:, 1] - gy)
    K = {ad: D[:, q] for q, ad in enumerate(KOLON)}
    duz = (np.abs(K["w"]) < 0.1) & (K["gercek"] > 0.004)                 # düz ve ileri giden turlar
    top = lambda ad: float(K[ad][duz].sum())
    yut = duz & (K["kabul"] < 0.5 * K["gercek"])                         # ilerlemenin yarısından çoğu kayıp
    orta = lambda b: {ad: float(K[ad][b].mean()) for ad in ("gercek", "onsel", "kaba", "gn", "kabul", "kenar_orani", "kazanc_kenar", "kazanc_diger",
                                                            "ceza", "k_il", "kalite", "oz_min")} if b.any() else None
    d = s["deney"]
    r = dict(kosu=s["kosu"], deneme=deneme, sahne=d["sahne"], v=d["v"], surus=d["surus"], bolum=s["bolum"], rms_m=float(np.sqrt((h ** 2).mean())),
             en_cok_m=float(h.max()), tur=int(duz.sum()), gercek_m=top("gercek"), sayac_m=top("sayac"), onsel_m=top("onsel"), kaba_m=top("kaba"),
             gn_m=top("gn"), slam_m=top("kabul"), k_il_en_az=float(K["k_il"].min()), k_il_son=float(K["k_il"][-1]),
             yutulan_tur=int(yut.sum()), yutulan_turda=orta(yut), saglam_turda=orta(duz & ~yut),
             kenar_orani=float(np.median(K["kenar_orani"][duz])), kalite=float(np.median(K["kalite"][duz])),
             kazanc_kenar=float(np.median(K["kazanc_kenar"][duz])), kazanc_diger=float(np.median(K["kazanc_diger"][duz])),
             ceza=float(np.median(K["ceza"][duz])))
    if deneme == "asıl ayar":                                            # yutmanın yoldaki yeri: 0,5 m'lik dilimler
        s_ = np.cumsum(np.where(duz, K["gercek"], 0))
        b = np.floor(s_ / 0.5).astype(int)
        r["dilim"] = [[round(0.5 * q, 1), round(float(K["gercek"][duz & (b == q)].sum()), 3), round(float(K["kabul"][duz & (b == q)].sum()), 3)]
                      for q in range(b.max() + 1) if (duz & (b == q)).any()]
    return r


TAM_DENEME = ("sayaca güven artırıldı (önsel 3 cm → 0,5 cm)", "kaba arama kapalı")        # düzeltme adayları: bütün kayıtlarda
DIGER_KOSU = "v030_duzgun"                                                             # öbür karşı-olgular: yalnız bunlarda (süre)


def _sakli(r_yol, s, d):
    """Süresi dolan --deneme kaldığı yerden sürsün: her sonuç veri klasöründe ayrı dosya (koşu özeti + deneme adı)."""
    return os.path.join(r_yol, hashlib.sha256((s["icerik_ozeti"] + d + json.dumps(DENEMELER[d], default=str)).encode()).hexdigest()[:16] + ".json")


def coz(asama, bolumler, denemeler, yalniz=None, surec=2, sure_dk=4.5):
    S = [s for s in katalog(asama, "k3", bolumler) if not yalniz or yalniz in s["kosu"]]
    I = [(s, d) for d in sorted(denemeler, key=lambda q: q not in TAM_DENEME) for s in S
         if d == "asıl ayar" or d in TAM_DENEME or DIGER_KOSU in s["kosu"]]
    kok = os.path.join(_yol.VERI_KOKU, asama, "_koridor")
    os.makedirs(kok, exist_ok=True)
    hazir = lambda i: os.path.exists(_sakli(kok, *i))
    kalan = [i for i in I if not hazir(i)]
    t0 = time.time()
    with multiprocessing.Pool(surec, initializer=_yol.dusuk_oncelik) as h:
        for i, r in zip(kalan, h.imap(kosu, kalan, chunksize=1)):
            with open(_sakli(kok, *i), "w", encoding="utf-8") as f:
                json.dump(r, f, ensure_ascii=False)
            print("%-32s %-44s rms %5.2f | gerçek %5.1f sayaç %5.1f önsel %5.1f kaba %+6.2f GN %+6.2f SLAM %5.1f | k_il %.2f..%.2f | "
                  "kazanç kenar %.2f diğer %.2f ceza %.2f  (%.0f s)" % (
                      r["kosu"], r["deneme"], r["rms_m"], r["gercek_m"], r["sayac_m"], r["onsel_m"], r["kaba_m"], r["gn_m"], r["slam_m"], r["k_il_en_az"],
                      r["k_il_son"], r["kazanc_kenar"], r["kazanc_diger"], r["ceza"], time.time() - t0), flush=True)
            if time.time() - t0 > 60 * sure_dk:
                h.terminate()
                break
    eksik = sum(not hazir(i) for i in I)
    if eksik:
        raise SystemExit("süre doldu, %d çözüm kaldı; aynı komut kaldığı yerden sürer" % eksik)
    out = []
    for i in I:
        with open(_sakli(kok, *i), encoding="utf-8") as f:
            out.append(json.load(f))
    return dict(asama=asama, kosular=out)


if __name__ == "__main__":
    def ek_(ap):
        ap.add_argument("--deneme", action="store_true")
        ap.add_argument("--yalniz")
    a, bolumler, ek = secenek(ek_)
    r = coz(a.asama, bolumler, (TAM_DENEME if a.sinav else list(DENEMELER)[1:]) if a.deneme else ["asıl ayar"], a.yalniz)
    if not a.yalniz:
        yaz("koridor_deneme" if a.deneme else "koridor", ek, r)
