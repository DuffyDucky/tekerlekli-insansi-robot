import sys; sys.dont_write_bytecode=True; sys.path.insert(0,'sinama/blok10-arac'); import olc as O, numpy as np, re
def nok(a): return O.ag(a).reshape(-1,3)
def kume(v): return set(map(tuple,np.round(v,1)))
for a in O.AD:
    m=O.AD[a]['modul']
    if m not in('omuz_sag','dirsek_sag') and 'kaset' not in a: continue
    if 'sag' not in a: continue
    b=a.replace('sag','sol')
    if b not in O.AD: print('SOLU YOK',a); continue
    p,q=nok(a),nok(b); ay=p*[-1,1,1]
    d1=max(np.abs(ay.min(0)-q.min(0)).max(),np.abs(ay.max(0)-q.max(0)).max())
    # ayni parca, dusey eksende 180 dondurulmus mu (x,z -> -x,-z)? kendi simetrisi: z aynasiyla ayni mi
    c=(p.min(0)+p.max(0))/2; s=p.copy(); s[:,2]=2*c[2]-s[:,2]; k=kume(p); zsim=len(k&kume(s))/len(k); s=p.copy(); s[:,0]=2*c[0]-s[:,0]; xsim=len(k&kume(s))/len(k); s=p.copy(); s[:,1]=2*c[1]-s[:,1]; ysim=len(k&kume(s))/len(k)
    if d1>.05 or not re.search('ivata|somun|pul|vida|rulman|ipi',a): print(f'{a[:40]:40} kutu farki {d1:.2f} | kendi simetrisi x {xsim:.2f} y {ysim:.2f} z {zsim:.2f}')
