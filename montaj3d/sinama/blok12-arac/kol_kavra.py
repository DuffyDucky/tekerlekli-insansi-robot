import sys; sys.path[:0]=['sinama/blok12-arac','sinama/blok10-arac']
from kol_alet import *
DIS=[a for a in O.AD if re.search('gomme|somun|horn 25T',a)]
for a in DIS: bb.setdefault(a,(O.ag(a).reshape(-1,3).min(0),O.ag(a).reshape(-1,3).max(0)))
V=[a for a in KOL if re.search('civatasi|merkez vidasi',a) and A[a]>=0]+[a for a in O.AD if re.search(r'(Kaset civatasi|Kapak civatasi M3x6)|Bindirme civatasi M3x6 \(.*arka kapak',a)]
for a in V:
    o,d,h,R=yon(a); t=O.ag(a).reshape(-1,3); q=(t-o)@d; uc=q.min(); boy=q.max()-uc; en=(0,None); bosluk=None
    for b in DIS:
        c=(bb[b][0]+bb[b][1])/2; e=c-o; e2=e-(e@d)*d
        rr=6.1 if '25T' not in b else 9
        if np.linalg.norm(e2)>(1.2 if '25T' not in b else 9.2) or abs(e@d)>25: continue
        k=(O.ag(b).reshape(-1,3)-o)@d; g=min(k.max(),h)-max(k.min(),uc)
        if '25T' in b and 'merkez' in a: continue
        if g>en[0]: en=(g,b,k.min()-uc)
    print(f'{a[:62]:62} boy {boy:4.1f} dis kavrama {en[0]:.1f} {(en[1] or "-")[:40]} uc disin otesinde {en[2] if en[1] else 0:.1f}')
