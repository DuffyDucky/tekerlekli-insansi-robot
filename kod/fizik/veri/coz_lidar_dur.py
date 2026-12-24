"""K5 tüketicisi: LiDAR bekçisi öncesi / sonrası yan yana. `coz_ariza.coz_kosu` ile aynı ölçü (yer gerçeği).

    %V% kod\\fizik\\veri\\coz_lidar_dur.py

Durduran "beyin" ikiye ayrılır: "LiDAR bekçisi" (beyin olay günlüğünde o anda lidar_dur var) ve "beyin (önde engel)"."""

import json
import os

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

import kume_ariza as K4  # noqa: E402
from coz_ariza import coz_kosu  # noqa: E402
from coz_ortak import katalog, yaz  # noqa: E402
from oku import gercek_oku  # noqa: E402


def bir(s):
    d = s["deney"]
    r = coz_kosu(s)
    g = gercek_oku(s["yol"])
    m = g.meta
    ta = m["ariza_t"]
    olay = [o for o in m.get("beyin_olaylari") or [] if o[0] > ta - 1e-6]
    dur = [o for o in olay if o[1] == "lidar_dur"]
    if r["kim"] == "beyin":
        r["kim"] = "LiDAR bekçisi" if dur and dur[0][0] <= ta + r["sure_s"] else "beyin (önde engel)"
    r.update(beyin="yeni" if d["bekci"] else "eski", kisi_m=d.get("kisi_m", 1.5) if d["duzen"] == "engel" else None, geri_s=d.get("geri_s"),
             bekci_tepki_s=round(dur[0][0] - ta, 2) if dur else None, bekci_neden=dur[0][2].split(":")[0] if dur else None,
             arizadan_once_durus=sum(o[1] == "lidar_dur" for o in m.get("beyin_olaylari") or []) - len(dur), durus_sayisi=len(dur),
             v_ariza=round(float(g.v[g.an(ta)]), 3))
    if d["duzen"] == "engel":        # kişinin yeri koşudan koşuya değişir: en yakın uzaklık yeniden
        kx = K4.KISI["x"] - 1.5 + r["kisi_m"]
        i = slice(g.an(ta), None, 5)
        onx, ony = g.x[i] + 0.2642 * np.cos(g.yaw[i]), g.y[i] + 0.2642 * np.sin(g.yaw[i])
        r["kisiye_en_yakin_m"] = round(float((np.hypot(onx - kx, ony - K4.KISI["y"]) - K4.KISI["r"]).min()), 3)
    if d.get("geri_s"):
        devam = [o for o in olay if o[1] == "lidar_devam"]
        i = g.an(ta + d["geri_s"])
        r["devam_s"] = round(devam[0][0] - ta - d["geri_s"], 2) if devam else None
        r["geri_yol_m"] = round(float(np.hypot(np.diff(g.x[i:]), np.diff(g.y[i:])).sum()), 2)
        p = g.eski.tahmin
        h = np.hypot(p[:, 0] - g.eski.gercek[:, 0], p[:, 1] - g.eski.gercek[:, 1])
        r["son_konum_hatasi_m"] = round(float(h[-1]), 3)
    return r


def ozetle(Q):
    G = {}
    for q in Q:
        ar = q["ariza"].removeprefix("sonar_kapali_lidar_")
        G.setdefault((ar + (" (geri)" if q["geri_s"] else ""), q["duzen"], q["kisi_m"] or 0, q["v"], q["beyin"]), []).append(q)
    out = []
    ar_ = lambda k, L: (lambda X: [min(X), max(X)] if X else None)([q[k] for q in L if q.get(k) is not None])  # noqa: E731
    for (ar, du, m, v, b), L in sorted(G.items()):
        kim = {}
        for q in L:
            kim[q["kim"]] = kim.get(q["kim"], 0) + 1
        out.append(dict(ariza=ar, duzen=du, kisi_m=m or None, v=v, beyin=b, n=len(L), carpma=sum(q["temas"] for q in L),
                        durdu=sum(q["durdu"] for q in L), kim=kim, sure_s=ar_("sure_s", L), yol_m=ar_("yol_m", [q for q in L if q["durdu"]]),
                        donus_derece=ar_("donus_derece", [q for q in L if q["durdu"]]), kisiye_en_yakin_m=ar_("kisiye_en_yakin_m", L),
                        bekci_tepki_s=ar_("bekci_tepki_s", L), neden=sorted({q["bekci_neden"] for q in L} - {None}),
                        arizadan_once_durus=sum(q["arizadan_once_durus"] for q in L), yeniden_kalkti=sum(q["yeniden_kalkti"] for q in L),
                        devam_s=ar_("devam_s", L), geri_yol_m=ar_("geri_yol_m", L), son_konum_hatasi_m=ar_("son_konum_hatasi_m", L),
                        konum_hatasi_en_cok_m=ar_("konum_hatasi_en_cok_m", L)))
    return out


if __name__ == "__main__":
    onb_yol = os.path.join(_yol.VERI_KOKU, "lidar_dur", "_cozum.json")
    onb = {}
    if os.path.exists(onb_yol):
        with open(onb_yol, encoding="utf-8") as f:
            onb = json.load(f)
    S = katalog("lidar_dur", "k5")
    Q = []
    for s in S:
        if s["sonuc"] == "ariza_verilemedi":
            continue
        if s["sha256"] not in onb:
            onb[s["sha256"]] = bir(s)
        Q.append(onb[s["sha256"]])
    with open(onb_yol, "w", encoding="utf-8") as f:
        json.dump(onb, f, default=lambda o: o.item())
    r = dict(kosular=Q, verilemeyen=[s["kosu"] for s in S if s["sonuc"] == "ariza_verilemedi"], ozet=ozetle(Q))
    f2 = lambda a: "-" if a is None else "%.2f..%.2f" % tuple(a)  # noqa: E731
    for q in r["ozet"]:
        print("%-16s %-5s %-4s %.2f %s n%d çarpma %d durdu %d | süre %s yol %s dönüş %s kişi %s | %s%s%s" % (
            q["ariza"], q["duzen"], q["kisi_m"] or "", q["v"], q["beyin"], q["n"], q["carpma"], q["durdu"], f2(q["sure_s"]), f2(q["yol_m"]),
            f2(q["donus_derece"]), f2(q["kisiye_en_yakin_m"]), q["kim"], "  yeniden kalktı %d" % q["yeniden_kalkti"] if q["yeniden_kalkti"] else "",
            "  devam %s yol %s son hata %s" % (f2(q["devam_s"]), f2(q["geri_yol_m"]), f2(q["son_konum_hatasi_m"])) if q["devam_s"] else ""))
    print("arıza verilemeyen:", r["verilemeyen"], " arızadan önce duruş:", sum(q["arizadan_once_durus"] for q in Q))
    yaz("lidar_dur", "k5", r)
