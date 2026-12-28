"""Göğüs ve omuz bantlarının (montaj 13) ölçüleri CAD ağından: kutu, ağırlık merkezi, delik ağızları ve yönleri, somun ve vida yerleri, halka yüksekliği.
Kullanım: python sinama/blok11-arac/olc.py [CAD klasörü]   Yalnız okur, sonucu ekrana yazar. İşlevler blok10-arac/olc.py'den gelir."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../blok10-arac')); sys.dont_write_bytecode = True
import numpy as np, olc as O
B = {'gs': 'Gogus bandi sag', 'gl': 'Gogus bandi sol', 'cs': 'Gogus ekrani cercevesi sag', 'cl': 'Gogus ekrani cercevesi sol', 'ms': 'Omuz bandi sag', 'ml': 'Omuz bandi sol', 'os': 'Govde orta bandi sag', 'ol': 'Govde orta bandi sol'}
r2 = lambda v: [round(float(x), 2) for x in v]
def hacim(t): vv = (t[:, 0] * np.cross(t[:, 1], t[:, 2])).sum(1) / 6; return vv.sum() / 1000, ((t.sum(1) / 4) * vv[:, None]).sum(0) / vv.sum()
for k, a in B.items():
    t = O.ag(a); q = t.reshape(-1, 3); h, m = hacim(t); print(k, a, 'kutu', r2([*q.min(0), *q.max(0)]), 'hacim cm3', round(h, 1), 'ağırlık', r2(m))
    lo, hi = q.min(0) - 1, q.max(0) + 1
    for ad in O.AD:
        if not re.match(r'(Isil gomme somun M3|Bindirme civatasi M3x6|Civata M5x18 ISO 7380|Cerceve civatasi|Kaset civatasi|Kabuk civatasi)', ad): continue
        o, d = O.eksen(ad)
        if not all(lo[i] <= o[i] <= hi[i] for i in range(3)): continue
        y = O.agiz(t, o, d)
        if not y: continue
        u, w = O.dik(d); e = O.isin(t, o + 40 * d + .02 * u + .03 * w, -d); e = e[(e > 0) & (e < 60)]
        if y['dip'] is None or y['dip'] > .5: print('   ', ad, json.dumps(y, ensure_ascii=False), 'eksen', r2(o))
for a in ['Gogus ekrani VESA tasiyici', 'Gogus ekrani 11,6 in HDMI 1920x1080 kasali']:
    t = O.ag(a); q = t.reshape(-1, 3); h, m = hacim(t); print(a, r2([*q.min(0), *q.max(0)]), round(h, 1), r2(m), 'üçgen', len(t))
for ad in O.AD:
    if re.match(r'(VESA|Tasiyici|M6 pul|Cekic somun M6 \((VESA|tas|gog)|Pul M6)', ad): o, d = O.eksen(ad); print(ad, 'merkez', r2(o), 'yön', [round(float(x), 3) for x in d], 'kutu', [round(x, 1) for x in O.AD[ad]['bb']])
