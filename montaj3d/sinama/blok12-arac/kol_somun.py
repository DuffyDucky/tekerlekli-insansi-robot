import sys; sys.path[:0]=['sinama/blok12-arac','sinama/blok10-arac']
from kol_alet import *
K=lambda r:[a for a in O.AD if re.search(r,a) and a in bb]
for a in K('Govde braketi.*y1095'): print(a,np.round(bb[a][0],1),np.round(bb[a][1],1))
print('kol x en az', min(bb[a][0][0] for a in KOL if A[a]>=10))
print('== SOMUN: 7 mm acik agiz (16 genis, 4 kalin agiz + 14x4 sap) somun hizasinda hangi yonlerden 100 mm; eksende lokma (R 6) yolu')
def anahtar(a,civ,genis,kal,R):
    o,_=O.eksen(a); oc,d,h,_r=yon(civ); t=bb[a]; T=[b for b in takili(a) if b not in(a,civ)]; u,w=O.dik(d) if abs(d[1])<.9 else (np.array([1.,0,0]),np.cross([1.,0,0],d)); o=(t[0]+t[1])/2; L=[]
    for i in range(24):
        c=2*np.pi*i/24; y=np.cos(c)*u+np.sin(c)*w; s=np.cross(d,y); en=(1e9,None)
        for g in np.linspace(-genis/2,genis/2,7):
            for k in(-kal/2+.2,0,kal/2-.2):
                e=ilk(o+g*s+k*d,y,100,T)
                if e[0]<en[0]: en=e
        L.append((en[0],en[1],np.round(y,2)))
    L.sort(key=lambda x:-x[0]); acik=[x for x in L if x[0]>=100]
    lo=silindir(o,-d,2.6,R,80,T)
    print(f'{a[:44]:44} anahtar serbest yon {len(acik):2}/24', 'orn '+str(acik[len(acik)//2][2]) if acik else f'en uzun {L[0][0]:.1f} mm {L[0][2]} engel {L[0][1]}', '| lokma', 'serbest' if not lo[1] else f'{lo[0]:.1f} mm {lo[1]}')
for a in sorted(K(f'kontra somun.*\\({Y}\\)')):
    if a.startswith('S1') : continue
    c=re.sub('kontra somunu? M','civ',a); on=re.split(' kontra',a)[0]; son=a[a.index('('):]; civ=[b for b in KOL if b.startswith(on) and 'civatasi' in b and b.endswith(son)][0]
    if 'Bilezik' in a: anahtar(a,civ,12,3.5,4.6)
    else: anahtar(a,civ,16,4,6)
print('== SOMUN GIRISI (somun tek basina, cikis yonunde)')
from itertools import product
for a in K(f'^(S2|Dirsek servosu|Bilek servosu) kontra.*\\({Y}\\)$'):
    o=(bb[a][0]+bb[a][1])/2; T=[b for b in KOL if O.AD[b]['modul']==O.AD[a]['modul'] and A[b]<=A[a] and b!=a and 'civatasi' not in b]
    for d in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
        d=np.array(d,float); u,w=O.dik(d) if abs(d[1])<.9 else (np.array([1.,0,0]),np.array([0,0,1.])); en=(1e9,None)
        v=np.unique(np.round(O.ag(a).reshape(-1,3),2),axis=0); v=o+(v-o)*.97
        for p in v:
            e=ilk(p,d,60,T)
            if e[0]<en[0]: en=e
        if en[0]>=60: print('  ',a[:40],d,'serbest')
        elif en[0]>3: print('  ',a[:40],d,round(en[0],1),en[1])
for y in('sag','sol'):
    for a in K(f'(Kaset civatasi|S1 kaseti|S1 kaset).*{y}'): print(a,np.round(bb[a][0],1),np.round(bb[a][1],1))
