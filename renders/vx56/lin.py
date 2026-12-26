"""LINDEN RESIDENCES: long narrow brick block on a street, shops below, deep precast balconies"""
from kit import *
import kit
R=random.Random(4);L,D,F=84,14,3.1;Z0=4.6;N=7;st=6.0
b('4','brk',0,0,Z0,L,D,Z0+N*F+1.1);b('4','pre',-.12,-.12,Z0+N*F+1.1,L+.12,D+.12,Z0+N*F+1.35);b('4','pre',-.1,-.1,Z0-.55,L+.1,D+.1,Z0)
b('4','brk',4,2.6,Z0+N*F,L-4,D-1,Z0+N*F+3.5);b('4','pre',3.8,2.4,Z0+N*F+3.5,L-3.8,D-.8,Z0+N*F+3.8)
b('4','dark',.6,.9,0,L-.6,D-.9,Z0-.5);b('4','lite',2,1.0,3.6,L-2,1.1,3.7)
def win(u0,u1,z0,z1,y,s,lit=.2,x=None):
    """window recessed .22 m in the wall at y, s outward direction -1/1"""
    f=lambda m,a,e,za,zb,d0,d1:b('4',m,a,y+s*d0,za,e,y+s*d1,zb)
    m='winon' if R.random()<lit else 'win'
    f('dark',u0-.02,u1+.02,z0-.02,z1+.02,.0,.004);f(m,u0,u1,z0,z1,.004,.02)
    f('brz',u0,u1,z1-.06,z1,.02,.06);f('brz',u0,u1,z0,z0+.06,.02,.06);
    for u in(u0,u1-.06):f('brz',u,u+.06,z0,z1,.02,.06)
    if u1-u0>1.6:f('brz',(u0+u1)/2-.04,(u0+u1)/2+.04,z0,z1,.02,.06)
    if m=='win' and R.random()<.45:w=(u1-u0)*R.uniform(.15,.4);f('blind',u0+.06,u0+w,z0+.06,z1-.06,.021,.024)
    f('pre',u0-.1,u1+.1,z0-.1,z0-.02,0,.12);
    for u in(u0-.13,u1):f('brk',u,u+.13,z0-.02,z1+.1,0,.10)
    f('brk',u0-.13,u1+.13,z1,z1+.24,0,.10)
def balcony(u0,z,w=3.5,d=2.0,y=0,s=-1):
    f=lambda m,a,e,za,zb,d0,d1:b('4',m,a,y+s*d0,za,e,y+s*d1,zb)
    f('pre',u0,u0+w,z-.24,z,0,d);
    for u in(u0,u0+w-.16):f('pre',u,u+.16,z,z+F-.24,0,d) if False else None
    f('brz',u0+.03,u0+w-.03,z+1.06,z+1.12,d-.09,d-.03)
    for u in(u0+.03,u0+w-.09):f('brz',u,u+.06,z+1.06,z+1.12,0,d-.03)
    n=round(w/.115)
    for i in range(n+1):u=u0+.04+i*(w-.1)/n;f('brz',u,u+.018,z,z+1.06,d-.07,d-.05)
    for i in range(int(d/.115)):
        for u in(u0+.04,u0+w-.06):f('brz',u,u+.018,z,z+1.06,.06+i*.115,.078+i*.115)
    k=R.random()
    if k<.5:                                                # life on the balcony
        q=u0+R.uniform(.4,w-1.2)
        if k<.25:f('wood',q,q+.7,z+.68,z+.72,.7,1.4);f('dark',q+.32,q+.38,z,z+.68,1.02,1.08);f('dark',q-.6,q-.15,z+.4,z+.44,.8,1.25);f('dark',q-.6,q-.56,z,z+.85,.8,1.25)
        else:f('pre',q,q+.4,z,z+.38,d-.6,d-.2);kit.T.append(('4',q+.2,y+s*(d-.4),1.4,.4,int(q*10)%97,z+.35))
for k in range(N):
    z=Z0+k*F
    for i in range(int(L/st)):
        u=i*st;o=(k+i)%2
        win(u+(.75 if o else 3.55),u+(2.45 if o else 5.25),z+.75,z+2.55,0,-1);x=u+(3.1 if o else .55)
        win(x+.3,x+2.5,z+.05,z+2.5,0,-1,.25);balcony(x-.25,z+.04,3.2,1.9)
        win(u+.8,u+2.4,z+.75,z+2.55,D,1);win(u+3.2,u+5.4,z+.05,z+2.5,D,1);balcony(u+2.8,z+.04,3.0,1.8,D,1)
    for v in(3,8.6):                                       # gable windows
        b('4','win',-.03,v,z+.75,.02,v+1.7,z+2.55);b('4','pre',-.12,v-.1,z+.64,0,v+1.8,z+.74);b('4','brz',-.06,v+.8,z+.75,-.02,v+.88,z+2.55)
        for q in(v-.13,v+1.7):b('4','brk',-.1,q,z+.7,0,q+.13,z+2.65)
for i in range(int(L/st)):                                 # shops
    u=i*st;b('4','pre',u-.3,-.12,0,u+.3,.9,Z0-.55);b('4','glass',u+.3,.55,.45,u+st-.3,.58,3.3);b('4','brz',u+.3,.5,0,u+st-.3,.62,.45);b('4','brz',u+.3,.48,3.3,u+st-.3,.64,3.95)
    for q in(1.9,3.1,4.4):b('4','brz',u+q-.03,.5,.45,u+q+.03,.62,3.3)
    m=['awn','awn2','pre','awn2','awn','dark'][i%6]
    if i%3!=2:l('4',m,(u+.45,-.55,3.12),(u+st-.45,-.55,3.12),1.5,.05);b('4',m,u+.45,-1.32,2.86,u+st-.45,-1.29,3.1)
    b('4','lite',u+1,1.5,3.0,u+5,1.6,3.06);b('4','white',u+.8,2.6,.4,u+2.6,3.0,2.4);b('4','wood',u+3.2,1.9,.4,u+5.0,2.5,1.2)
    for q in range(6):b('4',['carton','awn','awn2','white','orange','blue'][(q+i)%6],u+.95+q*.27,2.45,1.0+.5*(q%3),u+1.15+q*.27,2.62,1.32+.5*(q%3))
    b('4','dark',u+.32,3.6,0,u+st-.32,3.7,3.6)
b('4','brz',L,0,0,L+.02,D,Z0-.5);b('4','brk',L-.3,0,0,L,D,Z0);b('4','brk',0,1,0,.3,D,Z0-.5)
b('1234','pave',-60,-5.2,-.6,140,70,.0);street(-90,170,-13.5,-5.2);b('1234','pave',-90,-60,-.6,170,-13.8,.0);b('1234','ground',-240,-240,-1.4,300,300,-.72)
for i in range(9):kit.T.append(('1234',3+i*10,-3.7,6.6+R.random(),2.1,i,0));b('1234','dark',2.3+i*10,-4.4,0,3.7+i*10,-3.0,.02)
for i in range(5):lampost(8+i*20,-4.6)
b('4','grav',4,24,0,92,46,.12)
for i in range(9):kit.T.append(('4',8+i*9.5,30+(i%3)*5,7+R.random()*2,2.9,30+i,.1))
b('4','pave',4,33.5,.1,92,35.4,.16)
for i in range(4):b('4','wood',14+i*16,32.6,.45,17+i*16,33.1,.52);b('4','pre',14.3+i*16,32.7,.1,14.6+i*16,33,.45);b('4','pre',16.3+i*16,32.7,.1,16.6+i*16,33,.45)
for i,(x,y,w,d,n,m) in enumerate(((-40,0,36,15,5,'nb2'),(92,0,30,15,6,'nb3'),(128,0,30,16,5,'nb1'),(-72,0,34,16,6,'nb1'),(-20,56,34,16,6,'nb3'),(22,58,40,16,7,'nb2'),(70,58,34,16,6,'nb1'),(112,40,24,30,6,'nb2'))):nb(x,y,w,d,n,m,300+i*2+(i%3),face='swe' if i<4 else 'sw')
for i in range(4):nb(-70+i*46,-62,40,16,5+i%3,['nb3','nb1','nb2','nb1'][i],340+i*5,face='n')

for i in range(3):nb(66+i*42,-37,38,16,5+i%2,['nb2','nb1','nb3'][i],360+i*4,face='nw')
for i in range(6):kit.T.append(('1234',46+i*11,-16.6,7+R.random(),2.2,70+i,0))
