"""Tüketicilerin ortak parçaları: katalog okuma, sonuç yazma, SE(2)."""

import argparse
import csv
import json
import math
import os

import _yol
import numpy as np

SONUC = os.path.join(_yol.VERI_KOD, "sonuc")


def katalog(asama, kume, bolumler=None):
    kok = os.path.join(_yol.VERI_KOKU, asama)
    with open(os.path.join(kok, "katalog.csv"), encoding="utf-8-sig", newline="") as f:
        S = [s for s in csv.DictReader(f) if s["kume"] == kume and (bolumler is None or s["bolum"] in bolumler)]
    for s in S:
        s["yol"] = os.path.join(kok, s["dosya"])
        s["deney"] = json.loads(s["deney"])
    return S


def secenek(ek=None):
    """Ortak komut satırı. -> (args, bölümler, dosya eki). Sınav yalnız --sinav ile; ayarda kurulan sayılar dosyadan okunur."""
    ap = argparse.ArgumentParser()
    ap.add_argument("--asama", default="pilot")
    ap.add_argument("--sinav", action="store_true")
    if ek:
        ek(ap)
    a = ap.parse_args()
    b = None if a.asama == "pilot" else ("sinav",) if a.sinav else ("ayar",)
    return a, b, a.asama + ("_sinav" if a.sinav else "")


def sonuc_oku(ad):
    with open(os.path.join(SONUC, ad + ".json"), encoding="utf-8") as f:
        return json.load(f)


def yaz(ad, asama, veri):
    os.makedirs(SONUC, exist_ok=True)
    yol = os.path.join(SONUC, "%s_%s.json" % (ad, asama))
    with open(yol, "w", encoding="utf-8", newline="\n") as f:
        json.dump(veri, f, ensure_ascii=False, indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    print("yazıldı:", os.path.relpath(yol, _yol.DEPO))
    return yol


def tik_yolu(tik, tik_m, iz):
    """Tik toplamları (N×2) -> arka dingil pozları (N×3), başlangıç (0, 0, 0). `Duzenek._dilim` ile aynı formül."""
    d = np.diff(np.asarray(tik, dtype=float), axis=0) * tik_m
    ds, dth = d.mean(1), (d[:, 1] - d[:, 0]) / iz
    th = np.concatenate([[0.0], np.cumsum(dth)])
    o = th[:-1] + dth / 2
    return np.stack([np.concatenate([[0.0], np.cumsum(ds * np.cos(o))]), np.concatenate([[0.0], np.cumsum(ds * np.sin(o))]), th], 1)


def sar(a):
    return (np.asarray(a) + math.pi) % (2 * math.pi) - math.pi
