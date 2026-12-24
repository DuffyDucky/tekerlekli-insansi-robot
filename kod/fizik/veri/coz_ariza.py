"""K4 tüketicisi: arıza anından tam duruşa süre ve yol, temas var mı, durmayı kim yaptı.

    %V% kod\\fizik\\veri\\coz_ariza.py --asama pilot

Bu tablo bir PUANLAMADIR: süre, yol ve temas yer gerçeğinden (3. katman); "kim durdurdu" komut akışı (1. katman) + ESP32'nin iç
durumundan (bekçi, sonar kuralı). Durma: |v| < 0,01 m/s ve |w| < 0,02 rad/s, en az 0,5 s. Robot önce durup sonra yeniden
kalkarsa ilk duruş yazılır ve `yeniden_kalkti` işaretlenir."""

import argparse
import math

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from coz_ortak import katalog, yaz  # noqa: E402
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
    # beynin son komutu: durma anından önceki 0,5 s içinde sıfır komut verdi mi
    kt, kv = k.robot.komut_t, k.robot.komut
    ok = np.isfinite(kt)
    kim = "hiç kimse"
    if ilk is not None:
        te = g.t[ilk]
        sec = ok & (kt > ta) & (kt <= te)
        beyin0 = bool(sec.any() and (np.abs(kv[sec][-1]) < 1e-6).all())
        bekci = bool(g.bekci[i0:ilk + 1].any())
        engel = bool(g.engel[max(ilk - 5, 0)])
        temas = bool(g.temas[max(ilk - 20, 0):ilk + 1].any())
        kim = ("ESP32 bekçisi" if bekci else "sonar kuralı" if engel and not beyin0 else "beyin" if beyin0 and not engel
               else "beyin + sonar kuralı" if beyin0 else "çarpma" if temas else "belirsiz")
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


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--asama", default="pilot")
    a = ap.parse_args()
    r = coz(a.asama, None if a.asama == "pilot" else ("ayar",))
    for q in r["kosular"]:
        print({k: v for k, v in q.items() if k not in ("bolum", "duzen", "v", "ariza")})
    yaz("ariza", a.asama, r)
