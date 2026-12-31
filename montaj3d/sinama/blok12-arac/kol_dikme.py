# Kaset vidasi neyi sikiyor (govde dikmesi mi, kapak mi) ve govde ile kapak hangi psi araligini kapliyor? (montaj3d klasorunden)
import sys,os,io,contextlib,math,numpy as np
sys.path.insert(0,'sinama/blok12-arac')
with contextlib.redirect_stdout(io.StringIO()): import kol_yarik as k
YV=[(200,49.8*0+math.hypot(1220.2-1270,18.13)),(226,math.hypot(1232.49-1270,38.84))]
G,K=k.t('S1 kaset govdesi sag'),k.t('S1 kaset kapagi sag')
xs=np.arange(151.05,164,.5)
def at(S,p,r): return k.dolu(S,1270+r*math.cos(math.radians(p)),-r*math.sin(math.radians(p)))
SG=[k.kesit(G,x) for x in xs]; SK=[k.kesit(K,x) for x in xs]
print('govde x',G[...,0].min(),G[...,0].max(),'kapak x',K[...,0].min(),K[...,0].max())
for (y,z) in((1220.2,18.13),(1232.49,38.84)):
    r=math.hypot(y-1270,z);p=math.degrees(math.atan2(-z,y-1270))%360
    print(f'vida psi {p:.1f} r {r:.1f}')
    for d in(0,1.0,1.6,2.0,2.6,3.2,3.8):
        n=lambda S:sum(k.dolu(S,y+d*math.cos(a),z+d*math.sin(a)) for a in np.arange(0,6.28,.52)) if len(S) else 0
        print(f' merkezden {d:.1f} govde',' '.join(f'{n(S):2}' for S in SG),'\n              kapak',' '.join(f'{n(S):2}' for S in SK))
print('x        ',' '.join(f'{x:.0f}' for x in xs))
for ad,S in(('govde',SG),('kapak',SK)):
    for i in(3,9,15):
        if len(S[i]):
            c=[p for p in range(0,360,3) if any(at(S[i],p,r) for r in range(40,80,2))]
            print(ad,'x',round(xs[i],1),'psi',c[:1],c[-1:],len(c)*3,'bosluk',[p for p in range(0,360,3) if p not in c][:1],[p for p in range(0,360,3) if p not in c][-1:])
