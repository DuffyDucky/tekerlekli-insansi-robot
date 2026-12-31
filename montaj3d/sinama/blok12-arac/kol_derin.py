# Vida ekseninde duz bosluk: tambur vidasi ve catal deligi icin cep derinligi (montaj3d klasorunden)
import sys,io,contextlib,numpy as np,math
sys.path.insert(0,'sinama/blok12-arac')
with contextlib.redirect_stdout(io.StringIO()): import kol_yarik as k
G=k.t('Omuz gobegi (sag)')
def isin(T,p,d):
    """p'den +d yonunde ilk kesisme uzakliklari"""
    a,b,c=T[:,0].astype(float),T[:,1].astype(float),T[:,2].astype(float);e,f=b-a,c-a;d=np.array(d,float);h=np.cross(d,f);q=(e*h).sum(1);ok=abs(q)>1e-9;i=np.where(ok,1/np.where(ok,q,1),0);s=np.array(p)-a;u=i*(s*h).sum(1);w=np.cross(s,e);v=i*(w@d);t=i*(f*w).sum(1);return sorted({round(float(x),2) for x in t[ok&(u>=0)&(v>=0)&(u+v<=1)&(t>0)]})
for y,z in((1303.75,0),(1299.23,16.87),(1299.23,-16.87)): print('tambur vidasi, x=160.5ten +x: gobekte ilk duvarlar',[isin(G,(160.5,y+a,z+b),(1,0,0))[:3] for a,b in((.05,.03),(.5,.4),(-.5,-.4))])
