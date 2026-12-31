import sys; sys.path[:0]=['sinama/blok12-arac','sinama/blok10-arac']
from kol_alet import *
def dolu(t,p,d=np.array([.0123,1.,.0077])):
    d=d/np.linalg.norm(d); return (O.isin(t,np.array(p,float),d)>0).sum()%2==1
def har(ek,sab,a0,a1,b0,b1,n,L):
    o=[i for i in range(3) if i!=ek]; print(f'eksen {"xyz"[ek]}={sab}; yatay {"xyz"[o[0]]} {a0}..{a1}, dusey {"xyz"[o[1]]}; '+' '.join(f'{c}={r}' for c,r in L))
    T=[(c,[O.ag(a) for a in KOL if re.search(r,a)]) for c,r in L]
    for b in np.arange(b1,b0-1e-6,-n):
        s=''
        for a in np.arange(a0,a1+1e-6,n):
            p=[0,0,0]; p[ek]=sab; p[o[0]]=a; p[o[1]]=b; ch='.'
            for c,tt in T:
                if any(dolu(t,p) for t in tt): ch=c; break
            s+=ch
        print(f'{b:8.1f} {s}')
L=[('N','^Bilek servosu kontra'),('B','^Bilek servosu (MG|cik)'),('D','^Dirsek servosu'),('#','^On kol')]
har(1,972.0,162,228,-22,14,1,L)
har(1,978.0,162,228,-22,14,1.5,L)
har(2,3.8,162,228,952,1040,1.5,L)
har(0,170.4,-22,14,952,1040,1.5,L) if False else None
