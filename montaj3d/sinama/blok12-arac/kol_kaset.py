import sys; sys.path[:0]=['sinama/blok12-arac','sinama/blok10-arac']
from kol_alet import *
sg=1 if Y=='sag' else -1
def don(t,s1,s2):
    """S2 ekseni z (x=185*sg,y=1270), sonra S1 ekseni x (y=1270,z=0): + kol one (+z), + kol disa"""
    v=t.reshape(-1,3).copy(); a=np.radians(s2)*sg; x=v[:,0]-185*sg; y=v[:,1]-1270
    if s2 is not None: v[:,0]=185*sg+x*np.cos(a)-y*np.sin(a); v[:,1]=1270+x*np.sin(a)+y*np.cos(a)
    return v
def s1d(v,s1):
    b=np.radians(s1); y=v[:,1]-1270; z=v[:,2].copy(); w=v.copy(); w[:,1]=1270+y*np.cos(b)+z*np.sin(b); w[:,2]=-y*np.sin(b)+z*np.cos(b); return w
S2K=[a for a in KOL if 3<=A[a]<4]
S1K=[a for a in KOL if 0<=A[a]<3]+[a for a in KOL if 'ic bilezik' in a and '6808' in a]
def poz(s1,s2):
    P={}
    for a in S1K: P[a]=s1d(O.ag(a).reshape(-1,3),s1).reshape(-1,3,3)
    for a in S2K: P[a]=s1d(don(O.ag(a),s1,s2),s1).reshape(-1,3,3)
    return P
def ilkP(p,d,L,P):
    en=(1e9,None); q=p+d*L
    for k,t in P.items():
        lo,hi=t.reshape(-1,3).min(0),t.reshape(-1,3).max(0)
        if (np.minimum(p,q)-1>hi).any() or (np.maximum(p,q)+1<lo).any(): continue
        r=O.isin(t,p,d); r=r[(r>1e-3)&(r<L)]
        if len(r) and r[0]<en[0]: en=(float(r[0]),k)
    return en
if __name__=='__main__':
    KV=[a for a in O.AD if a.startswith('Kaset civatasi') and Y in a]
    for s1,s2 in((-45,90),(-45,5),(-45,60),(-45,120),(-20,90),(0,90),(0,5),(45,90),(90,90),(90,30),(135,90)):
        P=poz(s1,s2); s=[]
        for a in KV:
            o,d,h,R=yon(a); u,w=O.dik(d); en=ilkP(o+d*h,d,150,P)
            for i in range(16):
                c=2*np.pi*i/16; e=ilkP(o+d*h+2.8*(np.cos(c)*u+np.sin(c)*w),d,150,P)
                if e[0]<en[0]: en=e
            s.append(f'{re.search("psi [0-9]+",a)[0]}: '+('serbest' if not en[1] else f'{en[0]:.1f} {en[1][:22]}'))
        print(f'S1 {s1:4} S2 {s2:4}', s)
