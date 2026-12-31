import sys; sys.path[:0]=['sinama/blok12-arac','sinama/blok10-arac']
from kol_alet import *
from kol_bilek import har
ok=O.ag(f'On kol govdesi ({Y})'); sv=O.ag(f'Bilek servosu MG996R ({Y})'); sg=1 if Y=='sag' else -1
for z in(-6.2,3.8):
    for x0 in(170.4,219.9):
        p=np.array([sg*x0,972.,z]); r=[]
        for d in((1,0,0),(-1,0,0)):
            d=np.array(d,float)+[0,.0007,.0009]
            for n,t in(('onkol',ok),('servo',sv)):
                q=O.isin(t,p,d); q=q[q>0]
                if len(q): r.append((n,d[0],round(float(q[0]),2)))
        print('somun',x0,z,r)
print('acik arka: on kol z en az', bb[f'On kol govdesi ({Y})'][0][2])
L=[('T','^Ust kol tupu'),('c','^Kol catali'),('#','^Dirsek catali'),('v','^Bilezik')]
har(1,1112.,154,216,-44,30,1.5,L); har(0,185.,-44,30,1050,1130,1.5,L); har(2,-28.,154,216,1100,1235,2.5,L)
