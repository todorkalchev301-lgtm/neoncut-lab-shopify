"""FOUNDRY LANE LOFTS: brick foundry of the 1920s with a saw tooth roof. State 1 before, 4 after"""
from kit import *
import kit
R=random.Random(13);L,D=60,24;st=5.0;F=4.3;N=3;H=N*F+1.4
for g,mt in(('1','old'),('4','oldc')):
    b(g,mt,0,0,-.2,L,D,H)
    for i in range(13):b(g,mt,i*st-.45,-.32,0,i*st+.45,0,H+.5)
    for i in range(5):b(g,mt,-.32,i*6-.45,0,0,i*6+.45,H+.5)
    b(g,'pre' if g=='4' else 'conc',-.42,-.42,H+.5,L+.42,.3,H+.75);b(g,'pre' if g=='4' else 'conc',-.42,-.42,H+.5,.3,D,H+.75);b(g,'conc',-.36,-.36,0,L+.3,0,.55);b(g,mt,-.12,-.12,H-.6,L,0,H-.3)
    def win(u,z,w,h,ax,ground=False):
        f=(lambda m,a,e,za,zb,d0,d1:b(g,m,a,-d1,za,e,-d0,zb)) if ax=='x' else (lambda m,a,e,za,zb,d0,d1:b(g,m,-d1,a,za,-d0,e,zb))
        k=R.random();brd=g=='1' and k<.42
        f('dark',u-.02,u+w+.02,z,z+h,.0,.004)
        if brd:
            for q in range(6):f('board',u+q*w/6+.01,u+(q+1)*w/6-.01,z+R.uniform(0,.1),z+h-R.uniform(0,.15),.01,.05)
        else:
            f('winon' if g=='4' and k<.55 else 'win',u,u+w,z,z+h,.004,.012);nx,nz=6,6 if h>2.6 else 5
            fr='rust' if g=='1' else 'dark'
            for q in range(nx+1):f(fr,u+q*w/nx-.02,u+q*w/nx+.02,z,z+h,.012,.05)
            for q in range(nz+1):f(fr,u,u+w,z+q*h/nz-.02,z+q*h/nz+.02,.012,.05)
            if g=='1':
                for q in range(5):a=int(R.random()*nx);e=int(R.random()*nz);f('dark',u+a*w/nx+.02,u+(a+1)*w/nx-.02,z+e*h/nz+.02,z+(e+1)*h/nz-.02,.013,.016)
        f('conc' if g=='1' else 'pre',u-.12,u+w+.12,z-.16,z-.02,0,.2)
        for q in range(int((w+.4)/.115)):f(mt,u-.2+q*.115+.006,u-.2+(q+1)*.115-.006,z+h+.0,z+h+.34,0,.07)
        for a in(u-.12,u+w):f(mt,a,a+.12,z,z+h,0,.09)
    for k in range(N):
        for i in range(12):
            if k==0 and i==5:continue
            win(i*st+.95,k*F+1.15,st-1.9,2.75,'x')
        for i in range(4):win(i*6+1.2,k*F+1.15,3.6,2.75,'y')
    for i in range(10):                                    # saw tooth roof
        x=i*6
        for q in range(12):t=q/12;b(g,'rust' if g=='1' else 'roof',x+t*6,.4,H+.2,x+t*6+.52,D-.4,H+.35+2.6*t)
        b(g,'win' if g=='1' else 'winon',x+5.98,.8,H+.5,x+6.03,D-.8,H+2.8)
# before
b('1','board',5*st+.8,-.06,.1,5*st+4.2,0,3.6);b('1','rust',5*st+.8,-.1,1.6,5*st+4.2,-.05,1.75)
for i in range(3):b('1','rust',14+i*18,-.45,.4,14.12+i*18,-.33,H)
for i in range(18):b('1','rust',-14+i*4.6,-8.03,0,-13.94+i*4.6,-7.97,2.1);b('1','galv',-14+i*4.6,-8,.3,-9.4+i*4.6,-7.99,.34);b('1','galv',-14+i*4.6,-8,1.1,-9.4+i*4.6,-7.99,1.14);b('1','galv',-14+i*4.6,-8,1.95,-9.4+i*4.6,-7.99,2.0)
for i in range(60):kit.T.append(('1',R.uniform(-6,62),R.choice([-7.4,-.8,-1.2])+R.uniform(-.5,.4),R.uniform(1.0,2.2),.5,300+i,-.35))
for i in range(26):x,y=R.uniform(2,58),R.uniform(-6.5,-2);s=R.uniform(.2,.6);b('1',R.choice(['conc','old','board']),x,y,0,x+s*2,y+s,s*.7)
b('1','mud',-40,-8.4,-.5,110,30,.0)
# after: new storey of glass, set back
z=H+2.4
b('4','brz',3.6,3.2,z+.6,L-3.6,D-3,z+.9);b('4','brz',2.6,2.4,z+4.4,L-2.6,D-2,z+4.85);b('4','wood',2.8,2.6,z+4.32,L-2.8,D-2.2,z+4.42)
for x0,y0,x1,y1 in((4,3.6,L-4,3.6),(4,3.6,4,D-3.4)):
    ax=y0==y1;Ln=abs(x1-x0)+abs(y1-y0);n=round(Ln/1.6);b('4','glass',x0-.012,y0-.012,z+.9,x1+.012,y1+.012,z+4.4)
    for i in range(n+1):u=i*Ln/n;x=x0+(u if ax else 0);y=y0+(0 if ax else u);b('4','brz',x-.035,y-.07,z+.9,x+.035,y+.07,z+4.4)
for i in range(12):b('4','lite',6+i*4.4,5.4,z+4.1,8.4+i*4.4,5.55,z+4.2);b('4','white',8.2+i*4.4,3.9,z+.9,8.35+i*4.4,D-4,z+4.3) if i%2 else None
b('4','white',5,9.6,z+.9,L-5,9.8,z+4.3);rail(1.2,1.0,L-1.2,1.0,z+.6)
b('4','dark',5*st+.9,-.02,0,5*st+4.1,.0,3.7);b('4','winon',5*st+1.0,-.05,.1,5*st+4.0,-.02,3.6);b('4','brz',5*st+.2,-2.4,3.8,5*st+4.8,0,4.0);
for q in(1.0,2.5,4.0):b('4','brz',5*st+q-.04,-.12,0,5*st+q+.04,-.04,3.7)
b('4','pave',-40,-8.4,-.5,110,30,.0);b('4','pre',4,-6.2,0,22,-3.6,.45);b('4','lawn',4.2,-6.0,.4,21.8,-3.8,.5);b('4','pre',34,-6.2,0,54,-3.6,.45);b('4','lawn',34.2,-6.0,.4,53.8,-3.8,.5)
for i,x in enumerate((7,13,19,37,44,51)):kit.T.append(('4',x,-4.9,6.6+R.random()*1.6,2.0,i+2,.45))
for i in range(3):b('4','wood',24+i*0+i*3.2,-5.6,.42,26.4+i*3.2,-5.1,.5);b('4','brz',24.3+i*3.2,-5.5,0,24.4+i*3.2,-5.2,.42);b('4','brz',26+i*3.2,-5.5,0,26.1+i*3.2,-5.2,.42)
for i in range(4):lampost(-6+i*20,-7.6,4.6,'4')
street(-90,150,-16.5,-8.7);b('1234','pave',-90,-80,-.6,150,-16.8,0);b('1234','ground',-240,-240,-1.4,300,300,-.72)
for i,(x,y,w,d,n,m) in enumerate(((70,0,26,20,5,'nb3'),(100,2,30,20,6,'nb2'),(-38,2,28,20,4,'nb2'),(-76,0,30,22,6,'nb3'),(10,52,30,16,6,'nb1'),(60,50,34,16,7,'nb2'),(-30,50,30,16,5,'nb3'))):nb(x,y,w,d,n,m,700+i*4+i%3,face='swe')
for i in range(5):nb(-80+i*42,-92,36,18,4+i%3,['nb1','nb3','nb2'][i%3],740+i*5,face='n')

for i in range(3):nb(54+i*42,-40,38,16,4+i%2,['nb2','nb3','nb1'][i],760+i*4,face='nw')
