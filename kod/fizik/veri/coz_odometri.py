"""K1 tüketicisi: kare turun iki yönünden (UMBmark düşüncesi) teker çapı ve iz düzeltmesi; "1 m git" / "360° dön" tablosu.

    %V% kod\\fizik\\veri\\coz_odometri.py --asama pilot

UMBmark'ın kapalı formülü küçük açı hatası varsayar; burada yerinde dönüşte sayaç gerçeğin 1,06-1,17 katını sayıyor (bir turda
≈ 20-50° hata), formül geçersiz. Bu yüzden aynı ölçümler (iki yönde karenin BİTİŞ yeri, şerit metre) ve düz gidişin boyu doğrusal
olmayan en küçük karelerle üç sayıya uydurulur: k_cap (ortalama çap), k_iz (etkin iz), e_d (sağ / sol çap oranı).
Girdi yalnız 1. katman: `odo` iletileri + operatörün ölçümü (meta deney.olculen). Yer gerçeği yalnız puanlamada."""

import math

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from coz_ortak import katalog, secenek, sonuc_oku, tik_yolu, yaz  # noqa: E402
from oku import gercek_oku, oku  # noqa: E402


def oku_tik(k):
    """Basla - son arasındaki `odo` tikleri (10 Hz)."""
    a, b = k.isaret("basla")[0], k.isaret("son")[0]
    s = (k.robot.odo_t >= a - 0.1) & (k.robot.odo_t <= b + 1e-6)
    return k.robot.tik[s]


def son_poz(tik, r, x=(1.0, 1.0, 1.0)):
    """Odometrinin bitiş pozu; x = (k_cap, k_iz, e_d)."""
    tm = math.pi * r["teker_capi_m"] * x[0] / r["tik_tur"]
    T = np.array(tik, dtype=float)
    T = T * (2 / (1 + x[2]), 2 * x[2] / (1 + x[2]))
    return tik_yolu(T, tm, r["iz_m"] * x[1])[-1]


def uydur(kareler, duz):
    """Gauss-Newton. kareler: [(tik, r, olculen)], duz: aynı biçimde düz gidiş."""
    def artik(x):
        out = []
        for tik, r, o in kareler:
            p = son_poz(tik, r, x)
            out += [p[0] - o["x_m"], p[1] - o["y_m"]]
        for tik, r, o in duz:
            p = son_poz(tik, r, x)
            out += [2 * (p[0] - o["x_m"])]
        return np.array(out)
    en = None
    for iz0 in (1.0, 1.1, 1.2):                      # büyük açı hatasında yerel çukur: üç başlangıç
        x = np.array([1.0, iz0, 1.0])
        for _ in range(25):
            f = artik(x)
            J = np.stack([(artik(x + h) - f) / 1e-5 for h in np.eye(3) * 1e-5], 1)
            adim = np.linalg.lstsq(J, -f, rcond=None)[0]
            x = x + np.clip(adim, -0.05, 0.05)
            if np.abs(adim).max() < 1e-7:
                break
        m = float((artik(x) ** 2).sum())
        if en is None or m < en[0]:
            en = (m, x)
    return en[1], math.sqrt(en[0] / (2 * len(kareler) + len(duz)))


def coz(asama, bolumler=None):
    S = katalog(asama, "k1", bolumler)
    out = dict(asama=asama, cekilisler=[], bir_metre=[], tur360=[])
    for c in sorted({s["cekilis"] for s in S}):
        K = {s["kosu"].split("_", 2)[2]: s for s in S if s["cekilis"] == c}
        kay = {ad: oku(s["yol"]) for ad, s in K.items()}
        v = {ad: (oku_tik(k), k.meta["robot"], k.meta["deney"]["olculen"]) for ad, k in kay.items()}
        x, art = uydur([v["kare_ters"], v["kare_saat"]], [v["duz_ONERI_v025"]])
        sat = dict(cekilis=c, bolum=K["yay"]["bolum"], k_cap=x[0], k_iz=x[1], e_d=x[2], artik_m=art, kosular=[])
        for ad, (tik, r, o) in v.items():
            if ad.startswith("duz_V0"):
                continue
            p0, p1 = son_poz(tik, r), son_poz(tik, r, x)
            yol = float(np.abs(np.diff(tik.astype(float), axis=0)).mean(1).sum()) * math.pi * r["teker_capi_m"] / r["tik_tur"]
            sat["kosular"].append(dict(
                kosu=K[ad]["kosu"], ad=ad, uydurmada=ad in ("kare_ters", "kare_saat", "duz_ONERI_v025"), sayac_yolu_m=yol,
                konum_hatasi_once_m=math.hypot(p0[0] - o["x_m"], p0[1] - o["y_m"]),
                konum_hatasi_sonra_m=math.hypot(p1[0] - o["x_m"], p1[1] - o["y_m"]),
                aci_hatasi_once_derece=math.degrees(p0[2] - o["aci_rad"]), aci_hatasi_sonra_derece=math.degrees(p1[2] - o["aci_rad"])))
        g = gercek_oku(K["yay"]["yol"]).parametreler               # yalnız puanlama
        sat["puan"] = dict(gercek_cap_duzeltmesi=1 / (1 + g["teker_capi_sabit_hatasi"]), mu=g["teker_zemin_surtunme"],
                           iz_sabit_hatasi=g["iz_sabit_hatasi"], makara_mu_yan=g["makara_mu_yan"])
        out["cekilisler"].append(sat)
        # "1 m git": sayaç 1,00 m dediği anda gerçek yol; `dur` sonrası ek yol
        for ad, k in kay.items():
            if not ad.startswith("duz"):
                continue
            G = gercek_oku(K[ad]["yol"])                           # tablo "robotta ne beklenir": ölçülecek büyüklük yer gerçeği
            tik, r, _ = v[ad]
            s = (tik - tik[0]).mean(1) * math.pi * r["teker_capi_m"] / r["tik_tur"]
            a = k.isaret("basla")[0]
            t = k.robot.odo_t[(k.robot.odo_t >= a - 0.1)][:len(s)]
            t1 = float(np.interp(1.0, s, t))
            x0 = G.x[G.an(a)]
            t10 = float(t[np.argmax(s >= 1.0)]) if (s >= 1.0).any() else float(t[-1])                    # operatörün göreceği: 1 m'yi geçen İLK 10 Hz iletisi
            td, son = k.isaret("dur")[0], k.isaret("son")[0]
            out["bir_metre"].append(dict(kosu=K[ad]["kosu"], varyant=ad.split("_")[1], v=int(ad[-3:]) / 100,
                                         gercek_m=float(np.interp(t1, G.t, G.x)) - x0,
                                         toplam_m=float(np.interp(t10, G.t, G.x)) - x0 + float(G.x[G.an(son)] - G.x[G.an(td)]),
                                         dur_ek_yol_m=float(G.x[G.an(son)] - G.x[G.an(td)]),
                                         yana_kayma_m=float(abs(G.y[G.an(son)] - G.y[G.an(a)])),
                                         sure_s=t1 - a))
        for ad in ("don_p360", "don_m360"):
            tik, r, o = v[ad]
            d, son = kay[ad].isaret("dur")[0], kay[ad].isaret("son")[0]
            G = gercek_oku(K[ad]["yol"])
            a = G.yaw_acik[G.an(kay[ad].isaret("basla")[0])]
            out["tur360"].append(dict(kosu=K[ad]["kosu"], gercek_derece_dur=abs(math.degrees(G.yaw_acik[G.an(d)] - a)),
                                      gercek_derece_son=abs(math.degrees(G.yaw_acik[G.an(son)] - a)),
                                      sure_s=d - kay[ad].isaret("basla")[0], sonuc=K[ad]["sonuc"]))
    ar = lambda L, k: dict(en_az=min(q[k] for q in L), medyan=float(np.median([q[k] for q in L])), en_cok=max(q[k] for q in L), n=len(L))
    out["tablo"] = {
        "1 m git, V0 (gerçek yol m)": ar([q for q in out["bir_metre"] if q["varyant"] == "V0"], "gercek_m"),
        "1 m git, ONERI (gerçek yol m)": ar([q for q in out["bir_metre"] if q["varyant"] == "ONERI"], "gercek_m"),
        "dur sonrası ek yol, 0,25 m/s, V0 (m)": ar([q for q in out["bir_metre"] if q["varyant"] == "V0" and q["v"] == 0.25], "dur_ek_yol_m"),
        "dur sonrası ek yol, 0,25 m/s, ONERI (m)": ar([q for q in out["bir_metre"] if q["varyant"] == "ONERI" and q["v"] == 0.25], "dur_ek_yol_m"),
        "360° dön, ONERI, durunca (gerçek °)": ar(out["tur360"], "gercek_derece_son")}
    H = [h for c in out["cekilisler"] for h in c["kosular"] if not h["uydurmada"]]
    grup = lambda b: [h for h in H if h["ad"].startswith(b)]
    out["ozet"] = {ad: dict(n=len(L), konum_once_cm=100 * float(np.median([h["konum_hatasi_once_m"] for h in L])),
                            konum_sonra_cm=100 * float(np.median([h["konum_hatasi_sonra_m"] for h in L])),
                            aci_once_derece=float(np.median([abs(h["aci_hatasi_once_derece"]) for h in L])),
                            aci_sonra_derece=float(np.median([abs(h["aci_hatasi_sonra_derece"]) for h in L])))
                   for ad, L in (("düz 3 m", grup("duz")), ("dönüş ±90°", [h for h in H if h["ad"] in ("don_p90", "don_m90")]),
                                 ("dönüş ±360°", [h for h in H if "360" in h["ad"]]),
                                 ("dönüş ±1080°", [h for h in H if "1080" in h["ad"]]), ("yay", grup("yay")))}
    return out


OKUMA = dict(m=0.01, derece=2.0)              # 2 sigma: şerit metre 5 mm, açı 1° (operator_.py)


def olcumler(r):
    """Kabul testlerinin çekiliş başına değerleri: {test: [(koşu, değer)]}."""
    out = {}
    for q in r["bir_metre"]:
        out.setdefault("1 m git | %s | %.2f m/s" % (q["varyant"], q["v"]), []).append((q["kosu"], q["toplam_m"]))
    out["360° dön, düzeltmesiz | ONERI"] = [(q["kosu"], q["gercek_derece_son"]) for q in r["tur360"]]
    out["360° dön, kare turla düzeltilmiş: hata | ONERI"] = [
        (h["kosu"], h["aci_hatasi_sonra_derece"]) for c in r["cekilisler"] for h in c["kosular"] if h["ad"] in ("don_p360", "don_m360")]
    return out


def sinir_kur(r):
    """Ayar çekilişlerinin en azı ve en çoğu, iki yana okuma payı."""
    S = {}
    for ad, L in olcumler(r).items():
        v = [x for _, x in L]
        pay = OKUMA["m"] if ad.startswith("1 m") else OKUMA["derece"]
        S[ad] = dict(birim="m" if ad.startswith("1 m") else "derece", beklenen=[min(v), max(v)], sinir=[min(v) - pay, max(v) + pay], n=len(v))
    return S


def sinir_sina(S, r):
    """Dondurulmuş sınırların dışında kalan sınav koşuları."""
    out = {}
    for ad, L in olcumler(r).items():
        a, b = S[ad]["sinir"]
        d = [(k, x) for k, x in L if not a <= x <= b]
        c, e = S[ad]["beklenen"]
        out[ad] = dict(n=len(L), disarida=d, payda_kalan=sum(not c <= x <= e for _, x in L) - len(d), en_az=min(x for _, x in L), en_cok=max(x for _, x in L))
    return out


if __name__ == "__main__":
    a, bolumler, ek = secenek()
    r = coz(a.asama, bolumler)
    for c in r["cekilisler"]:
        print("%s k_cap %.4f (gerçek %.4f)  k_iz %.4f  e_d %.4f  artık %.1f mm  µ %.2f" % (
            c["cekilis"], c["k_cap"], c["puan"]["gercek_cap_duzeltmesi"], c["k_iz"], c["e_d"], 1000 * c["artik_m"], c["puan"]["mu"]))
    for k, v in list(r["ozet"].items()) + list(r["tablo"].items()):
        print(k, {a: round(b, 3) for a, b in v.items()})
    if a.sinav:
        S = sonuc_oku("odometri_" + a.asama)["sinirlar"]
        r["sinav"] = sinir_sina(S, r)
        dis = sorted({k.split("_")[1] for q in r["sinav"].values() for k, _ in q["disarida"]})
        r["sinav_ozet"] = dict(cekilis=len(r["cekilisler"]), disarida_cekilis=dis)
        for ad, q in r["sinav"].items():
            print("SINAV %-52s %d / %d dışarıda  %s" % (ad, len(q["disarida"]), q["n"], [(k, round(x, 3)) for k, x in q["disarida"]]))
        print("en az bir testte dışarıda kalan çekiliş:", len(dis), "/", len(r["cekilisler"]), dis)
    else:
        r["sinirlar"] = sinir_kur(r)
        for ad, q in r["sinirlar"].items():
            print("SINIR %-52s beklenen %.3f .. %.3f  kabul %.3f .. %.3f  (n %d)" % (ad, *q["beklenen"], *q["sinir"], q["n"]))
    yaz("odometri", ek, r)
