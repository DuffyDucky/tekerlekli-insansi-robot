import sys; sys.path[:0]=['sinama/blok12-arac','sinama/blok10-arac']
from kol_alet import *
K=lambda r:[a for a in KOL if re.search(r,a)]
print('== DENETIM (yanlis sira): alet yolu')
def dene(r,ek,al=1.75):
    for a in K(r):
        o,d,h,R=yon(a); e=silindir(o,d,h,al,120,sum((K(x) for x in ek),[])+[]); print('  ',a[:44],'| ',ek,'->', 'serbest' if not e[1] else f'{e[0]:.1f} mm {e[1]}')
dene('^Gobek-horn',['^S2 servo','^S2 kulak']); dene('^Bilek horn merkez',['^Bilek flansi'],3.3); dene('^Flans-horn',['^El ']); dene('^Dirsek horn merkez',['^Dirsek catali'],3.3); dene('^S2 horn merkez',['^Kol catali'],3.3); dene('^S2 kulak',['^S2 horn 25T','^Kol catali']); dene('^Pim',['x'],2.6)
G=GOVDE+K('^(Omuz yuvasi|S1 |Yuva|Cekic|Rulman kapagi|6808|Kapak civ|Isil gomme somun M3 \\(yuvada)')
for a in K('^Pim civ'):
    o,d,h,R=yon(a); e=silindir(o,d,h,2.6,120,G); print('   robotta pim aleti:',e)
print('== GIRIS YOLU: parca cikis yonunde L mm giderken engelin icinde kalan en uzun boy (mm)')
def supur(har,eng,d,L):
    d=np.array(d,float); d/=np.linalg.norm(d); d=d+np.array([.0007,.0011,.0009]); d/=np.linalg.norm(d); en={}
    for h in har:
        th=O.ag(h); vh=np.unique(np.round(np.concatenate([th.reshape(-1,3),th.mean(1)]),2),axis=0)
        for e in eng:
            if (bb[e][0]>np.maximum(bb[h][1],bb[h][1]+d*L)+.5).any() or (bb[e][1]<np.minimum(bb[h][0],bb[h][0]+d*L)-.5).any(): continue
            te=O.ag(e); ve=np.unique(np.round(np.concatenate([te.reshape(-1,3),te.mean(1)]),2),axis=0)
            for pts,t,yn in((vh,te,d),(ve,th,-d)):
                if len(pts)>500: pts=pts[np.random.default_rng(1).choice(len(pts),500,False)]
                for p in pts:
                    r=O.isin(t,p,yn)
                    if len(r)%2: continue   # yuzey ustu / cift sayim
                    r=np.sort(r)
                    for i in range(0,len(r)-1,2):
                        g,c=max(r[i],0),min(r[i+1],L)
                        if c-g>en.get(e,(0,))[0]: en[e]=(c-g,g)
    return {k:(round(v[0],2),round(v[1],1)) for k,v in en.items() if v[0]>.35}
Y1=[ [1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1] ]
def yaz(ad,har,eng,yl,L=60):
    for d in yl: print('  ',ad,d,'->',supur(har,eng,d,L) or 'temiz',flush=True)
sg=1 if Y=='sag' else -1
omz=K('^(Omuz gobegi|S1 kablo tamburu|Tambur civ|Isil gomme somun M[35] \\(gobekte)'); s2=K('^S2 (servo|kulak|kontra)'); hor=K('^S2 horn 25T'); mv=K('^S2 horn merkez'); cat=[a for a in KOL if A[a]==3.1]
if 'cat' in sys.argv[0:] or 1:
    yaz('catal (horn vidasi yok)',cat,omz+s2+hor,[[sg,0,0],[0,-1,0]],70)
    yaz('catal (horn vidasi TAKILI)',cat,omz+s2+hor+mv,[[sg,0,0],[0,-1,0]],70)
    yaz('S2 servo',K('^S2 servo'),omz,Y1); yaz('gobek+tambur',omz,G+K('^S1 horn|ic bilezik\\) \\(\\w+\\)$'),[[sg,0,0]])
    yaz('S2 horn',hor+mv,omz+s2,[[0,0,1]]); yaz('tup',K('^Ust kol tupu'),cat+omz+s2+hor,[[0,-1,0]],140)
    ok=K('^On kol|on kolda'); ds=K('^Dirsek servosu (MG|cik)'); bs=K('^Bilek servosu (MG|cik)')
    yaz('dirsek servosu',ds,ok,Y1); yaz('dirsek servosu (bilek takili)',ds,ok+bs,[[sg,0,0]]); yaz('bilek servosu',bs,ok,Y1); yaz('bilek servosu (dirsek takili)',bs,ok+ds,[[0,-1,0]])
    dc=[a for a in KOL if A[a]==12]; dh=K('^Dirsek horn 25T'); dm=K('^Dirsek horn merkez')
    yaz('dirsek catali',dc,ok+ds+bs+dh,[[0,1,0],[0,0,1],[0,0,-1]],70); yaz('dirsek catali (vida TAKILI)',dc,ok+ds+bs+dh+dm,[[0,1,0],[0,0,1],[0,0,-1]],70)
    yaz('flans',K('^Bilek flansi|flansta'),ok+bs+K('^Bilek horn'),[[0,-1,0]]); yaz('el',K('^El '),K('^Bilek|^Flans|flansta')+ok,[[0,-1,0]],40)
    yaz('dirsek modulu -> tup',[a for a in KOL if 10<=A[a]<20],K('^Ust kol tupu')+GOVDE,[[0,-1,0]],90)
