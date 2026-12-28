"""Yerinde iç içe geçme: iki parçanın yüzeyinden örnek noktalar, öbürünün katısının içinde ne kadar derinde? (winding/ışın sayısıyla içeride mi, en yakın yüzeye uzaklık).
Kullanım: python sinama/blok11-arac/yerinde-olc.py [CAD klasörü]   Yalnız okur."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../blok10-arac')); sys.dont_write_bytecode = True
import numpy as np, olc as O
def nokta(t, n, rng):
    a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); i = rng.choice(len(t), n, p=a / a.sum()); r = rng.random((n, 2)); f = r.sum(1) > 1; r[f] = 1 - r[f]; return t[i, 0] + r[:, :1] * (t[i, 1] - t[i, 0]) + r[:, 1:] * (t[i, 2] - t[i, 0])
def icinde(t, p):
    """üç eğik yönde ışın sayısı; çoğunluk"""
    oy = 0
    for d in ([.5773, .5921, .5622], [-.31, .83, .463], [.21, -.47, .857]):
        d = np.array(d) / np.linalg.norm(d); q = O.isin(t, p, d); oy += (q > 1e-6).sum() % 2
    return oy >= 2
def uzak(t, p):
    """noktanın üçgenlere en kısa uzaklığı"""
    a, b, c = t[:, 0], t[:, 1], t[:, 2]; ab, ac, ap = b - a, c - a, p - a; n = np.cross(ab, ac); nn = (n * n).sum(1) + 1e-18; w = (np.cross(ab, ap) * n).sum(1) / nn; v = (np.cross(ap, ac) * n).sum(1) / nn; ic = (v >= 0) & (w >= 0) & (v + w <= 1); m = np.where(ic, np.abs((ap * n).sum(1)) / np.sqrt(nn), 1e9)
    for x, y in ((a, b), (b, c), (c, a)): e = y - x; s = np.clip(((p - x) * e).sum(1) / ((e * e).sum(1) + 1e-18), 0, 1); m = np.minimum(m, np.linalg.norm(p - x - s[:, None] * e, axis=1))
    return m.min()
A = {'os': 'Govde orta bandi sag', 'ol': 'Govde orta bandi sol', 'gs': 'Gogus bandi sag', 'gl': 'Gogus bandi sol', 'ms': 'Omuz bandi sag', 'ml': 'Omuz bandi sol', 'cs': 'Gogus ekrani cercevesi sag', 'cl': 'Gogus ekrani cercevesi sol', 'ek': 'Gogus ekrani 11,6 in HDMI 1920x1080 kasali', 'rk': 'Rulman kapagi (sag)', 'oy': 'Omuz yuvasi (sag)', 'ta': 'Gogus ekrani VESA tasiyici', 'di': 'Govde diregi'}; T = {k: O.ag(a) for k, a in A.items()}; rng = np.random.default_rng(7)
def cift(x, y, n=500):
    r = []
    for p_, k_ in ((x, y), (y, x)):
        t, k = T[p_], T[k_]; lo, hi = k.reshape(-1, 3).min(0), k.reshape(-1, 3).max(0); m = ((t.max(1) >= lo) & (t.min(1) <= hi)).all(1)
        if not m.any(): continue
        P = nokta(t[m], n, rng); P = P[((P > lo) & (P < hi)).all(1)]; yk = k[((k.max(1) >= P.min(0) - 12) & (k.min(1) <= P.max(0) + 12)).all(1)] if len(P) else k
        for p in P:
            if icinde(k, p):
                u = uzak(yk, p)
                if u > .02: r.append((u, p))
    r.sort(key=lambda q: -q[0]); print(f'{x}↔{y}: içeride {len(r)} nokta', '| en derin', [(round(u, 2), [round(float(v), 1) for v in p]) for u, p in r[:4]])
for x, y in [('os', 'gs'), ('ol', 'gl'), ('gs', 'gl'), ('os', 'ol'), ('gs', 'ms'), ('gl', 'ml'), ('ms', 'ml'), ('gs', 'cs'), ('gl', 'cl'), ('cs', 'cl'), ('cs', 'ek'), ('gs', 'ek'), ('ms', 'rk'), ('ms', 'oy'), ('ta', 'di'), ('ta', 'ek')]: cift(x, y)
# yöntemin kendisi çalışıyor mu: göğüs sağ 2 mm aşağıda ve 2 mm içeride olsaydı bulunmalı
for ad, v in (('2 mm aşağıda', [0, -2, 0]), ('2 mm içeride', [-2, 0, 0])): T['gs*'] = T['gs'] + np.array(v, float); print('denetim, göğüs sağ', ad, end=': '); cift('os', 'gs*')
