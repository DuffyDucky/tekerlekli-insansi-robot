"""Tüketicilerin ortak parçaları: katalog okuma, sonuç yazma, SE(2)."""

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
