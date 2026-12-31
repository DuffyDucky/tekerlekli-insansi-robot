import sys,re; sys.dont_write_bytecode=True; sys.path.insert(0,'sinama/blok10-arac'); import olc as O, numpy as np
import os; Y=os.environ.get('YAN','sag')
KOL=[p['ad'] for p in O.P if p['modul'] in('omuz_'+Y,'dirsek_'+Y)]; SBT=[p['ad'] for p in O.P if p['modul'] in('iskelet','taban','kabuk')]
def asama(a):
    dirsek=O.AD[a]['modul'].startswith('dirsek')
    if not dirsek:
        for r,s in((r'^Tambur civ|S1 kablo tamburu|^Omuz gobegi|gobekte|baglama ipi',0),(r'^Gobek-horn|ic bilezik\) \(\w+\)$',1),(r'^S2 (servo|kulak|kontra)',2),(r'^S2 horn 25T',3),(r'Kol catali|dis bilezik\) \(\w+\)$|catalda',3.1),(r'^S2 horn merkez|^Catal-horn|^Mafsal',3.2),(r'Ust kol tupu',3.3),(r'^Tup civ',3.4)):
            if re.search(r,a): return -1 if '6808' in a else (3.1 if '625ZZ' in a else s)
        return -1
    for r,s in((r'^On kol|on kolda|^(Dirsek|Bilek) servosu',10),(r'^Dirsek horn 25T',11),(r'^Dirsek catali|625ZZ',12),(r'^Catal-horn|^Dirsek horn merkez|^Pim',12.1),(r'^Bilek horn',13),(r'^Bilek flansi|flansta',14),(r'^Flans-horn',14.1),(r'^El ',15),(r'^Yaka',15.1),(r'^Bilezik',20)):
        if re.search(r,a): return s
    raise SystemExit('? '+a)
A={a:asama(a) for a in KOL}
KAPAK=re.compile('servis kapagi|arka kapak|S1 kaset|Kapak civ|USB Hub',re.I)
GOVDE=[a for a in SBT if not KAPAK.search(a)]
bb={a:(O.ag(a).reshape(-1,3).min(0),O.ag(a).reshape(-1,3).max(0)) for a in KOL+SBT}
def takili(a):
    s=A[a]; d=O.AD[a]['modul'].startswith('dirsek')
    if s==20: return [b for b in KOL if b!=a]+GOVDE
    if d: return [b for b in KOL if O.AD[b]['modul'].startswith('dirsek') and A[b]<=s and b!=a]
    if s==0: return [b for b in KOL if A[b]==0 and b!=a and 'dirsek' not in O.AD[b]['modul']]
    return [b for b in KOL if not O.AD[b]['modul'].startswith('dirsek') and A[b]<=s and b!=a]+GOVDE
def ilk(p,d,L,adlar,yat=(0,)):
    """p'den d yönünde ilk çarpan parça"""
    en=(1e9,None); q=p+d*L; lo=np.minimum(p,q)-1; hi=np.maximum(p,q)+1
    for b in adlar:
        if (bb[b][0]>hi).any() or (bb[b][1]<lo).any(): continue
        r=O.isin(O.ag(b),p,d); r=r[(r>1e-3)&(r<L)]
        if len(r) and r[0]<en[0]: en=(float(r[0]),b)
    return en
def yon(a):
    o,d=O.eksen(a); t=O.ag(a).reshape(-1,3); h=(t-o)@d; r=np.linalg.norm(t-o-h[:,None]*d,axis=1); m=(h.max()+h.min())/2
    if r[h>m].max()<r[h<m].max(): d=-d; h=-h
    return o,d,h.max(),r.max()
def silindir(o,d,h,R,L,ad):
    u,w=O.dik(d) if abs(d[1])<.9 else (np.array([1.,0,0]),np.cross([1.,0,0],d)); en=ilk(o+d*(h+.05),d,L,ad)
    for i in range(12):
        c=2*np.pi*i/12+.13; e=ilk(o+d*(h+.05)+R*(np.cos(c)*u+np.sin(c)*w),d,L,ad)
        if e[0]<en[0]: en=e
    return en
if __name__=='__main__':
    print('== VIDA: basin ustunden duz alet yolu (alyan yariçapi +0,3), engel ya da 120 mm serbest; vida kendi yolu (bas capi)')
    for a in sorted([a for a in KOL if re.search('civatasi|merkez vidasi',a) and A[a]>=0],key=lambda a:A[a]):
        o,d,h,R=yon(a); al={'M3':1.45,'M4':1.75,'M5':2.3}[re.search('M[345]',a)[0]]+.3
        if 'merkez vidasi' in a: al=3.3   # PH1 sap
        if 'ISO 7380' in a: al=1.5
        T=takili(a); e=silindir(o,d,h,al,120,T); v=silindir(o,d,h,R+.1,40,T)
        print(f'{A[a]:5} {a[:46]:46} yon {np.round(d,2)} alet {"serbest" if not e[1] else str(round(e[0],1))+" "+e[1][:34]:44} bas yolu {"serbest" if not v[1] else str(round(v[0],1))+" "+v[1][:30]}')
