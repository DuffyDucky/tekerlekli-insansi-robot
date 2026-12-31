# Kaset govdesinin arka plakasindaki kablo yarigi kapali delik mi, kenara acik mi? (montaj3d klasorunden: python sinama/blok12-arac/kol_yarik.py)
import json,os,numpy as np,collections,math
R=os.environ['USERPROFILE']+'/Documents/Lale-film/kaynak/model/'
P=json.load(open(R+'parts.json',encoding='utf8')); V=np.fromfile(R+'v.bin',np.float32).reshape(-1,3); I=np.fromfile(R+'i.bin',np.uint32)
def t(ad):
    q=next(p for p in P if p['ad']==ad); return V[q['v0']+I[q['i0']:q['i0']+q['ni']]].reshape(-1,3,3)
def kesit(T,x):
    """x duzlemindeki kesit cizgileri (y,z)"""
    o=[]
    for a in T:
        p=[]
        for i in range(3):
            u,v=a[i],a[(i+1)%3]
            if (u[0]-x)*(v[0]-x)<0: k=(x-u[0])/(v[0]-u[0]); p.append((u+(v-u)*k)[1:])
        if len(p)==2: o.append(p)
    return np.array(o)
def dolu(S,y,z):
    n=0
    for (y0,z0),(y1,z1) in S:
        if (y0>y)!=(y1>y) and z<z0+(y-y0)/(y1-y0)*(z1-z0): n+=1
    return n%2==1
for ad in('S1 kaset govdesi sag','Omuz bandi sag','S1 kaset kapagi sag'):
    T=t(ad)
    for x in((152.5,153.5) if 'govde' in ad else (151,) if 'band' in ad else (159,)):
        S=kesit(T,x); print(ad,'x',x,'(psi 205..225 sutun, r 40..80 satir; # dolu)')
        for r in range(38,82,2):
            print(f'{r:3}',''.join('#' if dolu(S,1270+r*math.cos(math.radians(p)),-r*math.sin(math.radians(p))) else '.' for p in np.arange(186,240,1)))
