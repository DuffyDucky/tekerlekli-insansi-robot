"""Göğüs ve omuz dikişlerinde pay: vida deliği çevresindeki Ø8 halka ile üstüne binen kenarın iç yüzü arası, dilin öbür yerinde kalan pay; ayrıca inişte dil ile kenarın iç içe geçme derinliği.
Kullanım: python sinama/blok11-arac/halka-olc.py [CAD klasörü]   Yalnız okur."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../blok10-arac')); sys.dont_write_bytecode = True
import numpy as np, olc as O
AD = {'os': 'Govde orta bandi sag', 'ol': 'Govde orta bandi sol', 'gs': 'Gogus bandi sag', 'gl': 'Gogus bandi sol', 'ms': 'Omuz bandi sag', 'ml': 'Omuz bandi sol', 'cs': 'Gogus ekrani cercevesi sag', 'cl': 'Gogus ekrani cercevesi sol'}; T = {k: O.ag(a) for k, a in AD.items()}
def yuz(t, o, d, r, kac):
    """d yönüne dik r yarıçaplı çemberde, dışarıdan bakınca kac'ıncı yüzün o'ya göre yeri (d boyunca)"""
    u, w = O.dik(d); l = []
    for a in range(24):
        q = O.isin(t, o + 40 * d + r * (np.cos(a * np.pi / 12 + .03) * u + np.sin(a * np.pi / 12 + .03) * w), -d); q = q[(q > 0) & (q < 70)]
        if len(q) > kac: l.append(40 - q[kac])
    return (min(l), max(l)) if l else (np.nan, np.nan)
L = [('govde y1005 on', '', 'os', 'gs'), ('govde y1005 arka', '', 'os', 'gs'), ('govde y1005 yan', '', 'os', 'gs'), ('govde y1005 on', '001', 'ol', 'gl'), ('govde y1005 arka', '001', 'ol', 'gl'), ('govde y1005 yan', '001', 'ol', 'gl'), ('govde x0 on', '008', 'gs', 'gl'), ('govde x0 on', '009', 'gs', 'gl'), ('govde y1198 arka', '', 'gs', 'ms'), ('govde y1198 arka', '001', 'gs', 'ms'), ('govde y1198 on', '', 'gs', 'ms'), ('govde y1198 arka', '002', 'gl', 'ml'), ('govde y1198 arka', '003', 'gl', 'ml'), ('govde y1198 on', '001', 'gl', 'ml'), ('govde x0 on', '010', 'ms', 'ml'), ('govde x0 arka', '006', 'ms', 'ml')]
for ad, ek, alt, ust in L:
    o, d = O.eksen(f'Isil gomme somun M3 ({ad}){ek}'); h = yuz(T[alt], o, d, 3.4, 0); k = yuz(T[ust], o, d, 3.4, 1); g = yuz(T[alt], o, d, 4.6, 0); i = yuz(T[ust], o, d, 4.6, 1)
    print(f'{ad}{ek:4} {alt}→{ust}  halka ↔ kenar iç yüzü {k[0]-h[1]:.3f}  | halkanın dışında {i[0]-g[1]:.3f}…{i[1]-g[0]:.3f}  | halka {h[1]-g[1]:.2f} mm yüksek')
i = 0
for ek in ['', '001', '002', '003', '004', '005', '006', '007']:
    o, d = O.eksen('Isil gomme somun M3 (gogus cercevesi)' + ek); alt, ust = ('cs', 'gs') if o[0] > 0 else ('cl', 'gl'); h = yuz(T[alt], o, d, 3.4, 0); k = yuz(T[ust], o, d, 3.4, 1); print(f'çerçeve{ek:4} flanş ↔ bandın iç yüzü {k[0]-h[1]:.3f}')
# inişte iç içe geçme: orta eksenden dışa ışınlar. Dilin dış yüzü − üstteki kenarın iç yüzü (aynı yükseklikte), bant q mm yukarıdayken
def yaricap(t, y, a, hangi):
    d = np.array([np.sin(a), 0, np.cos(a)]); q = O.isin(t, np.array([0.013, y, 0.017]), d); q = q[q > 20]
    return None if not len(q) else (q[-1] if hangi == 'dis' else q[0])
for alt, ust, taban, tepe, s in [('os', 'gs', 1005, 1018.4, 1), ('ol', 'gl', 1005, 1018.4, -1), ('gs', 'ms', 1198, 1211, 1), ('gl', 'ml', 1198, 1211, -1)]:
    acilar = [a for a in np.radians(np.arange(4, 178, 4))]; ys = np.arange(taban + .4, tepe, 1.0); DIL = {(y, a): yaricap(T[alt], y, s * a, 'dis') for y in ys for a in acilar}; IC = {}
    def ic(y, a):
        k = (round(y, 2), a)
        if k not in IC: IC[k] = yaricap(T[ust], y, s * a, 'ic')
        return IC[k]
    print(f'{alt}→{ust} iniş, q: en derin iç içe geçme (mm), açısı (0 ön, 90 yan, 180 arka)')
    for q in [0, 1, 2, 4, 6, 8, 10, 12, 13, 14, 16]:
        m = [(DIL[(y, a)] - r, round(float(np.degrees(a))), round(float(y))) for y in ys for a in acilar if DIL[(y, a)] and y - q >= taban + .1 for r in [ic(y - q, a)] if r]
        print(f'   {q:2}: {max(m)[0]:.2f} mm, {max(m)[1]}°, y {max(m)[2]}' if m else f'   {q:2}: değmiyor')
