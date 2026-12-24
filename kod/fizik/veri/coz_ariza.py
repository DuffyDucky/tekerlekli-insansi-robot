"""K4 tüketicisi: arıza anından tam duruşa süre ve yol, temas var mı, durmayı kim yaptı.

    %V% kod\\fizik\\veri\\coz_ariza.py --asama pilot

Bu tablo bir PUANLAMADIR: süre, yol ve temas yer gerçeğinden (3. katman); "kim durdurdu" komut akışı (1. katman) + ESP32'nin iç
durumundan (bekçi, sonar kuralı). Durma: |v| < 0,01 m/s ve |w| < 0,02 rad/s, en az 0,5 s. Robot önce durup sonra yeniden
kalkarsa ilk duruş yazılır ve `yeniden_kalkti` işaretlenir."""

import math

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from coz_ortak import katalog, secenek, yaz  # noqa: E402
from oku import gercek_oku, oku  # noqa: E402


def coz_kosu(s):
    k, g = oku(s["yol"]), gercek_oku(s["yol"])
    ta = k.isaret("ariza")[0]
    i0 = g.an(ta)
    dur = (np.abs(g.v) < 0.01) & (np.abs(g.w) < 0.02)
    n = 50
    ilk = next((i for i in range(i0, len(dur) - n) if dur[i:i + n].all()), None)
    son = ilk if ilk is not None else len(g.t) - 1
    yol = float(np.hypot(np.diff(g.x[i0:son + 1]), np.diff(g.y[i0:son + 1])).sum())
    # duruşu başlatan: duruştan en geç 0,1 s sonrasına dek ilk devreye giren (bekçi / sonar durma kuralı / beynin sıfır komutu)
    kt, kv = k.robot.komut_t, k.robot.komut
    ok = np.isfinite(kt)
    kim = "hiç kimse"
    if ilk is not None:
        te = float(g.t[ilk]) + 0.1
        aday = []
        for ad, b in (("ESP32 bekçisi", g.bekci), ("sonar kuralı", g.engel)):
            q = np.flatnonzero(b[i0:] & (g.t[i0:] <= te))
            if len(q):
                aday.append((float(g.t[i0 + q[0]]), ad))
        z = np.flatnonzero(ok & (kt > ta) & (kt <= te))
        if len(z) and (np.abs(kv[z[-1]]) < 1e-6).all():
            dolu = [q for q in z if (np.abs(kv[q]) >= 1e-6).any()]
            aday.append((float(kt[min(q for q in z if not dolu or q > dolu[-1])]), "beyin"))
        temas = g.temas[i0:ilk + 1].any()
        kim = "çarpma" if temas else min(aday)[1] if aday else "belirsiz"
    d = s["deney"]
    r = dict(kosu=s["kosu"], ariza=d["ariza"], duzen=d["duzen"], v=d["v"], bolum=s["bolum"], durdu=ilk is not None,
             sure_s=None if ilk is None else round(float(g.t[ilk] - ta), 2), yol_m=round(yol, 3), donus_derece=round(
                 math.degrees(float(np.abs(np.diff(g.yaw_acik[i0:son + 1])).sum())), 1), temas=bool(g.temas[i0:].any()),
             kim=kim, yeniden_kalkti=bool(ilk is not None and (np.abs(g.v[ilk + n:]) > 0.03).any()), izlenen_s=round(float(g.t[-1] - ta), 1))
    if d["duzen"] == "engel":
        from kume_ariza import KISI
        dx = [math.hypot(g.x[i] + 0.2642 * math.cos(g.yaw[i]) - KISI["x"], g.y[i] + 0.2642 * math.sin(g.yaw[i]) - KISI["y"]) - KISI["r"]
              for i in range(i0, len(g.t), 5)]
        r["kisiye_en_yakin_m"] = round(min(dx), 3)
    p = g.eski.tahmin
    h = np.hypot(p[:, 0] - g.eski.gercek[:, 0], p[:, 1] - g.eski.gercek[:, 1])
    j = g.eski.t + g.meta["t0_dunya_s"] >= ta
    r["konum_hatasi_en_cok_m"] = round(float(np.nanmax(h[j])), 3) if np.isfinite(h[j]).any() else None
    return r


def coz(asama, bolumler=None):
    return dict(asama=asama, kosular=[coz_kosu(s) for s in katalog(asama, "k4", bolumler) if s["sonuc"] != "ariza_verilemedi"],
                verilemeyen=[s["kosu"] for s in katalog(asama, "k4", bolumler) if s["sonuc"] == "ariza_verilemedi"])


def ozetle(Q):
    """arıza × düzen × hız -> kaç koşu durdu / çarptı, kim durdurdu, süre ve yol aralığı."""
    G = {}
    for q in Q:
        G.setdefault((q["ariza"], q["duzen"], q["v"]), []).append(q)
    out = []
    for (ar, du, v), L in sorted(G.items()):
        D = [q for q in L if q["durdu"]]
        kim = {}
        for q in L:
            kim[q["kim"]] = kim.get(q["kim"], 0) + 1
        ar_ = lambda k, M: [min(q[k] for q in M), max(q[k] for q in M)] if M else None
        out.append(dict(ariza=ar, duzen=du, v=v, n=len(L), durdu=len(D), temas=sum(q["temas"] for q in L), kim=kim, sure_s=ar_("sure_s", D),
                        yol_m=ar_("yol_m", L), kisiye_en_yakin_m=ar_("kisiye_en_yakin_m", L) if du == "engel" else None,
                        yeniden_kalkti=sum(q["yeniden_kalkti"] for q in L),
                        konum_hatasi_en_cok_m=max((q["konum_hatasi_en_cok_m"] or 0) for q in L)))
    return out


if __name__ == "__main__":
    a, bolumler, ek = secenek()
    r = coz(a.asama, bolumler)
    r["ozet"] = ozetle(r["kosular"])
    for q in r["ozet"]:
        print("%-32s %-6s %.2f  n %d durdu %d temas %d  süre %s yol %s kişi %s kim %s%s" % (
            q["ariza"], q["duzen"], q["v"], q["n"], q["durdu"], q["temas"], q["sure_s"], q["yol_m"], q["kisiye_en_yakin_m"], q["kim"],
            "  YENİDEN KALKTI %d" % q["yeniden_kalkti"] if q["yeniden_kalkti"] else ""))
    print("arıza verilemeyen:", r["verilemeyen"])
    yaz("ariza", ek, r)
