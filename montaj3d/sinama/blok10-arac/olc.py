"""Gövde bantlarının (montaj 12) ölçüleri CAD ağından: gerçek kutu, delik ağızları ve yönleri, vida ve somun yerleri, kalınlıklar.
Kullanım: python sinama/blok10-arac/olc.py [CAD klasörü]   (varsayılan: LALE_CAD ya da Belgeler/Lale-film/kaynak/model). Yalnız okur, sonucu ekrana yazar."""
import json, os, re, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf8')
C = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('LALE_CAD') or os.path.expanduser('~/Documents/Lale-film/kaynak/model')
P = json.load(open(C + '/parts.json', encoding='utf8')); V = np.fromfile(C + '/v.bin', '<f4').reshape(-1, 3).astype(float); I = np.fromfile(C + '/i.bin', '<u4')
AD = {p['ad']: p for p in P}
def ag(ad): p = AD[ad]; return V[p['v0'] + I[p['i0']:p['i0'] + p['ni']]].reshape(-1, 3, 3)
def isin(t, o, d):
    """o'dan d yönünde kesilen uzaklıklar (artı ve eksi)"""
    a = t[:, 0]; e1 = t[:, 1] - a; e2 = t[:, 2] - a; h = np.cross(d, e2); k = (e1 * h).sum(1); ok = np.abs(k) > 1e-9; f = np.where(ok, 1 / np.where(ok, k, 1), 0); s = o - a; u = f * (s * h).sum(1); q = np.cross(s, e1); v = f * (q @ d); m = f * (e2 * q).sum(1)
    return np.unique(np.round(m[ok & (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9)], 3))
BANT = {'as': 'Govde alt bandi sag', 'al': 'Govde alt bandi sol', 'us': 'Govde uzatma bandi 1 sag', 'ul': 'Govde uzatma bandi 1 sol', 'vs': 'Govde uzatma bandi 2 sag', 'vl': 'Govde uzatma bandi 2 sol', 'os': 'Govde orta bandi sag', 'ol': 'Govde orta bandi sol'}
T = {k: ag(a) for k, a in BANT.items()}
def eksen(ad):
    """silindirik parçanın ekseni: ağırlık merkezi ve dışa bakan birim yön (yan yüz normalleri eksene dik: farklı olan öz yön)"""
    t = ag(ad); n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); al = np.linalg.norm(n, axis=1); o = (t.mean(1) * al[:, None]).sum(0) / al.sum(); ok = al > 1e-7; n = n[ok] / al[ok][:, None]
    ev, E = np.linalg.eigh((n * al[ok][:, None]).T @ n / al.sum()); d = E[:, max(range(3), key=lambda i: min(abs(ev[i] - ev[k]) for k in range(3) if k != i))]
    return o, d * (1 if d @ [o[0], 0, o[2]] > 0 else -1)
def dik(d): u = np.cross(d, [0, 1, 0]); u /= np.linalg.norm(u); return u, np.cross(u, d)
def agiz(t, o, d, r=4.0):
    """bandın dış yüzü eksende nerede (delik çevresinde r mm'den); orada kalınlık; eksende dip"""
    u, w = dik(d); s = []; k = []
    for a in range(8):
        q = isin(t, o + 40 * d + r * (np.cos(a * np.pi / 4 + .1) * u + np.sin(a * np.pi / 4 + .1) * w), -d); q = q[(q > 0) & (q < 70)]
        if len(q) > 1: s.append(40 - q[0]); k.append(q[1] - q[0])
    if not s: return None
    y = float(np.median(s)); e = isin(t, o + 40 * d + .02 * u + .03 * w, -d); e = e[(e > 0) & (e < 60)]
    return {'p': [round(float(x), 2) for x in o + y * d], 'n': [round(float(x), 3) for x in d], 'kalin': [round(float(min(k)), 2), round(float(max(k)), 2)], 'dip': round(float(e[0] - (40 - y)), 2) if len(e) else None, 'yayilma': round(float(max(s) - min(s)), 2)}
YAN = {'as': 1, 'us': 1, 'vs': 1, 'os': 1, 'al': -1, 'ul': -1, 'vl': -1, 'ol': -1}; ALT = {'as': 263, 'al': 263, 'us': 476.5, 'ul': 476.5, 'vs': 634, 'vl': 634, 'os': 791.5, 'ol': 791.5}
def delikler(k):
    """banttaki bütün gömme, dikiş ve braket delikleri: hangisi olduğunu ağın kendisi söyler (eksende açık delik varsa)"""
    l = []; bb = [T[k].reshape(-1, 3).min(0) - 1, T[k].reshape(-1, 3).max(0) + 1]
    for ad in AD:
        m = re.match(r'(Isil gomme somun M3|Bindirme civatasi M3x6|Civata M5x18 ISO 7380) \((.*?)\)(\d*)$', ad)
        if not m or not re.match(r'govde|arka kapak|Govde braketi|gogus|hoparlor', m[2]): continue
        o, d = eksen(ad)
        if m[2].startswith('gogus') or not all(bb[0][i] <= o[i] <= bb[1][i] for i in range(3)): continue
        t = T[k]; y = agiz(t, o, d)
        if not y: continue
        e = isin(t, o + 40 * d + .02 * dik(d)[0] + .03 * dik(d)[1], -d); e = e[(e > 0) & (e < 60)]; acik = y['dip'] is None or y['dip'] > 0.5
        if acik: l.append({'cad': ad, **y})
    return l
def main():
    out = {}
    for k, a in BANT.items():
        t = T[k]; out[k] = {'ad': a, 'bb': [round(float(x), 2) for x in [*t.reshape(-1, 3).min(0), *t.reshape(-1, 3).max(0)]]}
        a_, b_, c_ = t[:, 0], t[:, 1], t[:, 2]; vv = (a_ * np.cross(b_, c_)).sum(1) / 6; out[k]['agirlik'] = [round(float(x), 1) for x in ((a_ + b_ + c_) / 4 * vv[:, None]).sum(0) / vv.sum()]; out[k]['hacim'] = round(float(vv.sum()) / 1000, 1)
        out[k]['delik'] = delikler(k)
    return out
if __name__ == '__main__':
    o = main()
    for k, q in o.items(): print(k, json.dumps({a: v for a, v in q.items() if a != 'delik'}, ensure_ascii=False)); [print('   ', json.dumps(d, ensure_ascii=False)) for d in q['delik']]
