"""K3 tüketicisi: kayıttan `kesif/slam.py` HafifSLAM (kod değişmez, varsayılan ayar); yörünge hatası ve harita görüntüsü.

    %V% kod\\fizik\\veri\\coz_slam.py --asama pilot

Bağlayıcı: `odo` iletileri (10 Hz) ve taramalar zaman sırasıyla verilir. Tarama, turun sonunu (t + 0,1 s) geçen ilk `odo`
iletisi gelince işlenir (≤ 0,1 s gecikme): SLAM'in çarpıklık giderici ara değeri için iki yanında odometri olsun.
Karşılaştırma: sayaç / sayaç + IMU yaw / SLAM / SLAM + IMU yaw. IMU yaw 2. katmandan (`oneri_imu`, bugünkü robotta yok).
Yer gerçeği yalnız puanlamada; başlangıç pozu ortak, hizalama (en iyi oturtma) yok."""

import json
import math
import multiprocessing
import os
import time

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from coz_ortak import SONUC, katalog, sar, secenek, yaz  # noqa: E402
from oku import gercek_oku, oku  # noqa: E402

HARITA_KOSU = "v030_duzgun_t1"      # tam üretimde yalnız bunların görüntüsü saklanır (depo şişmesin)

DINGIL = -0.185
YONTEMLER = ("sayaç", "sayaç + IMU", "SLAM", "SLAM + IMU")


def artimlar(k, imu):
    """`odo` iletileri arası artım (arka dingil): t, (dx, dy, dth). imu: dönüş IMU yaw farkından."""
    r = k.meta["robot"]
    tm = math.pi * r["teker_capi_m"] / r["tik_tur"]
    d = np.diff(k.robot.tik, axis=0) * tm
    ds = d.mean(1)
    dth = (d[:, 1] - d[:, 0]) / r["iz_m"]
    if imu:
        i = np.clip(np.searchsorted(k.oneri.t, k.robot.odo_t - 1e-6), 0, len(k.oneri.t) - 1)
        dth = np.diff(k.oneri.imu_yaw[i].astype(float))
    return k.robot.odo_t[1:], np.stack([ds * np.cos(dth / 2), ds * np.sin(dth / 2), dth], 1)


def yurut(k, imu, slam_acik):
    """-> (t, gövde merkezi pozları (0, 0, 0)'dan, slam nesnesi)."""
    from kesif.slam import HafifSLAM
    s = HafifSLAM()
    if not slam_acik:
        s.ayar.ogren = False
    T, A = artimlar(k, imu)
    tar, j = k.robot.tarama_t, 0
    s.t = float(k.robot.odo_t[0])
    s.gecmis.append((s.t, s.odo_poz))
    P = []
    for t, a in zip(T, A):
        s.odometri(a, float(t))
        while slam_acik and j < len(tar) and tar[j] + 0.1 <= t + 1e-6:
            if tar[j] >= k.robot.odo_t[0]:
                s.tarama_isle(k.tarama(j), float(t))
            j += 1
        P.append(s.poz)
    return T, np.array(P), s


def puanla(T, P, g):
    i = np.clip(np.searchsorted(g.t, T - 1e-6), 0, len(g.t) - 1)
    x0, y0, th0 = g.x[0], g.y[0], g.yaw[0]
    c, s = math.cos(th0), math.sin(th0)
    gx, gy = c * (g.x[i] - x0) + s * (g.y[i] - y0), -s * (g.x[i] - x0) + c * (g.y[i] - y0)
    e = np.hypot(P[:, 0] - gx, P[:, 1] - gy)
    a = np.degrees(np.abs(sar(P[:, 2] - (g.yaw[i] - th0))))
    return dict(rms_m=float(np.sqrt((e ** 2).mean())), en_cok_m=float(e.max()), son_m=float(e[-1]), aci_en_cok_derece=float(a.max()),
                aci_son_derece=float(a[-1])), np.stack([gx, gy], 1)


def harita(s, g, sahne_ad, png, P, gercek):
    """Harita görüntüsü (cv2) + doluluk doğruluğu: dolu hücrelerin gerçek duvara uzaklığı (dünya çerçevesinde)."""
    import cv2
    from gezinme.duzenek import sahne_yukle
    from kume_gezinti import sahne
    from sahte_esp32.harita import Harita
    ad, _, veri = sahne_yukle(sahne(sahne_ad))
    H = Harita(veri, ad=ad)
    D = s.izgara.durum_dizisi()
    x0, y0, th0 = g.x[0], g.y[0], g.yaw[0]
    c, si = math.cos(th0), math.sin(th0)
    ii, jj = np.nonzero(D == 100)
    hx, hy = s.izgara.x0 + (ii + 0.5) * s.izgara.coz, s.izgara.y0 + (jj + 0.5) * s.izgara.coz
    wx, wy = x0 + c * hx - si * hy, y0 + si * hx + c * hy
    u = np.full(len(wx), 9.0)
    for ax, ay, bx, by in H.parcalar:
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy
        if L2 < 1e-12:
            continue
        q = np.clip(((wx - ax) * dx + (wy - ay) * dy) / L2, 0, 1)
        u = np.minimum(u, np.hypot(wx - ax - q * dx, wy - ay - q * dy))
    for ax, ay, r in H.daireler:
        u = np.minimum(u, np.abs(np.hypot(wx - ax, wy - ay) - r))
    # çizim: SLAM hücreleri dünya çerçevesinde, üstünde gerçek duvarlar ve iki iz
    olc = 28.0
    W, Hh = H.genislik, H.yukseklik
    im = np.full((int(Hh * olc) + 1, int(W * olc) + 1, 3), 255, np.uint8)
    pt = lambda x, y: (int(round(x * olc)), int(round((Hh - y) * olc)))
    bi, bj = np.nonzero(D == 0)
    bx, by = s.izgara.x0 + (bi + 0.5) * s.izgara.coz, s.izgara.y0 + (bj + 0.5) * s.izgara.coz
    for px, py in zip(x0 + c * bx - si * by, y0 + si * bx + c * by):
        cv2.circle(im, pt(px, py), 1, (238, 244, 232), -1)
    for ax, ay, bx_, by_ in H.parcalar:
        cv2.line(im, pt(ax, ay), pt(bx_, by_), (170, 170, 170), 1, cv2.LINE_AA)
    for ax, ay, r in H.daireler:
        cv2.circle(im, pt(ax, ay), int(r * olc), (170, 170, 170), 1, cv2.LINE_AA)
    for px, py in zip(wx, wy):
        cv2.circle(im, pt(px, py), 1, (40, 40, 190), -1)
    for Y, renk in ((gercek, (90, 150, 40)), (P[:, :2], (200, 110, 30))):
        q = np.array([pt(x0 + c * a - si * b, y0 + si * a + c * b) for a, b in Y[::3]], np.int32)
        cv2.polylines(im, [q], False, renk, 1, cv2.LINE_AA)
    if png:
        os.makedirs(os.path.dirname(png), exist_ok=True)
        ok, b = cv2.imencode(".png", im)
        with open(png, "wb") as f:                  # cv2.imwrite Türkçe karakterli yola yazamıyor
            f.write(b.tobytes())
    return dict(dolu_hucre=int(len(wx)), duvara_10cm_icinde=float((u < 0.10).mean()), duvara_uzaklik_medyan_cm=100 * float(np.median(u)),
                duvara_uzaklik_p95_cm=100 * float(np.percentile(u, 95)))


def kosu_coz(s):
    k, g = oku(s["yol"]), gercek_oku(s["yol"])
    d = s["deney"]
    sat = dict(kosu=s["kosu"], sahne=d["sahne"], v=d["v"], surus=d["surus"], sure_s=float(s["sure_s"]), yol_m=float(s["yol_m"]), yontem={})
    for ad in YONTEMLER:
        t0 = time.perf_counter()
        T, P, sl = yurut(k, "IMU" in ad, ad.startswith("SLAM"))
        p, ger = puanla(T, P, g)
        n = max(1, len(T) // 150)                                       # rapordaki iz ve hata eğrisi için seyreltilmiş
        p["egri"] = [[round(float(a), 3) for a in q] for q in np.column_stack([T - T[0], np.hypot(*(P[:, :2] - ger).T)])[::n]]
        if ad.startswith("SLAM"):
            if "/tam" in s["yol"].replace("\\", "/") and not (HARITA_KOSU in s["kosu"] and ad == "SLAM"):
                p["harita"] = harita(sl, g, d["sahne"], None, P, ger)
                sat["yontem"][ad] = p
                continue
            png = os.path.join(SONUC, "harita" if "/pilot" in s["yol"].replace("\\", "/") else "harita_tam", "%s_%s.png" % (s["kosu"], "slam_imu" if "IMU" in ad else "slam"))
            p["harita"] = harita(sl, g, d["sahne"], png, P, ger)
            p["png"] = os.path.relpath(png, _yol.VERI_KOD).replace("\\", "/")
            p["istatistik"], p["k_don"] = dict(sl.istatistik), sl.k_don
        sat["yontem"][ad] = p
        print("%-34s %-12s rms %.3f  en çok %.3f  son %.3f m  açı en çok %.1f°  %s  (%.0f s)" % (
            s["kosu"], ad, p["rms_m"], p["en_cok_m"], p["son_m"], p["aci_en_cok_derece"],
            p.get("harita", {}).get("duvara_10cm_icinde", ""), time.perf_counter() - t0), flush=True)
    return sat


def coz(asama, bolumler=None, yalniz=None, surec=2, sure_dk=4.0):
    """Tam aşamada biten kayıtların sonucu veri klasöründe saklanır; süre dolarsa aynı komut kaldığı yerden sürer."""
    S = [s for s in katalog(asama, "k3", bolumler) if not yalniz or yalniz in s["kosu"]]
    kok = os.path.join(_yol.VERI_KOKU, asama, "_slam")
    os.makedirs(kok, exist_ok=True)
    sakli = lambda s: os.path.join(kok, "%s_%s.json" % (s["kosu"], s["icerik_ozeti"][:12]))
    kalan, t0 = [s for s in S if not os.path.exists(sakli(s))], time.time()
    with multiprocessing.Pool(surec, initializer=_yol.dusuk_oncelik) as h:
        for s, r in zip(kalan, h.imap(kosu_coz, kalan, chunksize=1)):
            with open(sakli(s), "w", encoding="utf-8") as f:
                json.dump(r, f, ensure_ascii=False)
            if time.time() - t0 > 60 * sure_dk:
                h.terminate()
                break
    eksik = sum(not os.path.exists(sakli(s)) for s in S)
    if eksik:
        raise SystemExit("süre doldu, %d kayıt kaldı; aynı komut kaldığı yerden sürer" % eksik)
    out = []
    for s in S:
        with open(sakli(s), encoding="utf-8") as f:
            out.append(json.load(f))
    return dict(asama=asama, kosular=out)


if __name__ == "__main__":
    a, bolumler, ek = secenek(lambda ap: ap.add_argument("--yalniz"))
    r = coz(a.asama, bolumler, a.yalniz)
    if not a.yalniz:
        yaz("slam", ek, r)
