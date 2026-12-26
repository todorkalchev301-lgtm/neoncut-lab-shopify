"""MERIDIAN: our own fictional office campus as plain lists, used by Blender (pictures) and by the live 3D model.
box: ('b',groups,mat,(x0,y0,z0),(x1,y1,z1))  beam: ('l',groups,mat,p,q,w,h)  cylinder: ('c',groups,mat,x,y,r,z0,z1)  trees: (groups,x,y,h,r,seed)
groups is a string with the stages 1..4 in which the element is there"""
import random,math
E=[];T=[]
def b(g,m,x0,y0,z0,x1,y1,z1):E.append(('b',g,m,(min(x0,x1),min(y0,y1),min(z0,z1)),(max(x0,x1),max(y0,y1),max(z0,z1))))
def l(g,m,p,q,w,h=None):E.append(('l',g,m,tuple(p),tuple(q),w,h or w))
def c(g,m,x,y,r,z0,z1):E.append(('c',g,m,x,y,r,z0,z1))
R=random.Random(11)
LV=[0,4.8,8.6,12.4,16.2,20.0,23.8,27.4]
AX,AY=54,18                       # main block 0..54 x 0..18
BX,BY=36,-27                      # wing 36..54 x -27..0
# ---------- facade
def facade(p,q,n,orders,inst):
    """p to q along x or y; n outward normal; inst(i,order) -> groups for that bay"""
    ax=p[1]==q[1];L=abs(q[0]-p[0])+abs(q[1]-p[1]);N=round(L/3);s=L/N;o=(min(p[0],q[0]),min(p[1],q[1]))
    def bx(g,m,u0,u1,d0,d1,z0,z1):
        if ax:b(g,m,o[0]+u0,o[1]+n[1]*d0,z0,o[0]+u1,o[1]+n[1]*d1,z1)
        else:b(g,m,o[0]+n[0]*d0,o[1]+u0,z0,o[0]+n[0]*d1,o[1]+u1,z1)
    for k,(z0,z1,mid) in enumerate(orders):
        for i in range(N):
            g=inst(i,k,N);u=i*s
            bx(g,'pre',u-.2,u+.2,-.3,.55,z0+.28,z1-.28)
            bx(g,'pre',u-.2,u+s-.2 if i<N-1 else u+s+.2,-.3,.62,z1-.28,z1+.28)
            if k==0:bx(g,'pre',u-.2,u+s-.2 if i<N-1 else u+s+.2,-.3,.62,z0-.28,z0+.28)
            if i==N-1:bx(g,'pre',u+s-.2,u+s+.2,-.3,.55,z0+.28,z1-.28)
            a,e=u+.2,u+s-.2
            bx(g,'glass',a,e,-.24,-.2,z0+.28,z1-.28)
            bx(g,'brz',a,a+.07,-.26,-.02,z0+.28,z1-.28);bx(g,'brz',e-.07,e,-.26,-.02,z0+.28,z1-.28)
            v=a+(e-a)*(.34 if (i+k)%2 else .66);bx(g,'brz',v-.035,v+.035,-.26,-.02,z0+.28,z1-.28)
            bx(g,'brz',a,e,-.26,-.02,z0+.28,z0+.36);bx(g,'brz',a,e,-.26,-.02,z1-.36,z1-.28)
            if mid:bx(g,'brz',a,e,-.27,.02,mid-.42,mid+.30)
            for zz in ([z0+.28] if not mid else [z0+.28,mid+.30]):bx(g,'galv',a,e,.12,.15,zz+.78,zz+.82)
A_or=[(4.8,12.4,8.6),(12.4,20.0,16.2),(20.0,23.8,None)];B_or=[(4.8,12.4,8.6),(12.4,16.2,None)]
def front(i,k,N):return '34' if (k==0 and i<8) or (k==1 and i<5) else '4'
def left(i,k,N):return '34' if k<2 else '4'
facade((0,0),(BX,0),(0,-1),A_or,front);facade((BX,0),(AX,0),(0,-1),[(20.0,23.8,None)],lambda i,k,N:'4');b('4','pre',BX,-.6,19.7,AX,.3,20.3)
facade((BX,0),(AX,0),(0,-1),[(16.6,19.7,None)],lambda i,k,N:'4')
facade((0,0),(0,AY),(-1,0),A_or,left);facade((AX,0),(AX,AY),(1,0),A_or,lambda i,k,N:'34');facade((0,AY),(AX,AY),(0,1),A_or,lambda i,k,N:'34')
facade((BX,BY),(BX,0),(-1,0),B_or,lambda i,k,N:'4');facade((BX,BY),(AX,BY),(0,-1),B_or,lambda i,k,N:'34' if k==0 and i>3 else '4');facade((AX,BY),(AX,0),(1,0),B_or,lambda i,k,N:'34')
# ---------- ground floor: colonnade and shop glazing
def shop(x0,y0,x1,y1,g):
    ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);N=round(L/2);o=(min(x0,x1),min(y0,y1))
    f=(lambda u0,u1,d,z0,z1,m:b(g,m,o[0]+u0,y0-d,z0,o[0]+u1,y0+d,z1)) if ax else (lambda u0,u1,d,z0,z1,m:b(g,m,x0-d,o[1]+u0,z0,x0+d,o[1]+u1,z1))
    f(0,L,.012,.1,4.4,'glass');f(0,L,.07,0,.12,'brz');f(0,L,.07,2.9,2.98,'brz')
    for i in range(N+1):f(max(0,i*L/N-.04),min(L,i*L/N+.04),.08,.1,4.4,'brz')
shop(2.6,3,AX-2.6,3,'4');shop(2.6,3,2.6,AY-2.6,'4');shop(BX+2.6,BY+2.6,BX+2.6,3,'4');shop(BX+2.6,BY+2.6,AX-2.6,BY+2.6,'4');shop(AX-2.6,BY+2.6,AX-2.6,AY-2.6,'4');shop(2.6,AY-2.6,AX-2.6,AY-2.6,'4')
for x in range(0,BX+1,6):c('4','pre',x+.45 if x==0 else x,.45,.32,0,4.6)
for y in (6,12):c('4','pre',.45,y,.32,0,4.6)
for y in range(BY,0,6):c('4','pre',BX+.45,y+.45,.32,0,4.6)
for x in (42,48,53.5):c('4','pre',x,BY+.45,.32,0,4.6)
b('4','wood',.1,.1,4.36,AX-.1,AY-.1,4.44);b('4','wood',BX+.1,BY+.1,4.36,AX-.1,0,4.44)
# ---------- slabs, cores, rooms
def slabs(x0,y0,x1,y1,top,prog):
    for k,z in enumerate(LV[1:top+1],1):
        g='234' if k<=prog else ('34' if k<=prog+2 else '34')
        b(g,'slab',x0+.32,y0+.32,z-.30,x1-.32,y1-.32,z)
slabs(0,0,AX,AY,6,3);slabs(BX,BY,AX,0,4,2)
b('4','roof',.3,.3,23.8,AX-.3,AY-.3,23.86);b('4','roof',BX+.3,BY+.3,16.2,AX-.3,-.3,16.26)
CO=[(21,6,33,12.4),(44,4,50,12)]
for i,(x0,y0,x1,y1) in enumerate(CO):
    b('1','conc',x0,y0,-2.4,x1,y1,1.6 if i==0 else -.4)
    for k in range(12):
        z=-.4+k*2.55
        if z>27.5:break
        b('23','conc',x0+.02*(k%2),y0+.02*(k%2),z,x1-.02*(k%2),y1-.02*(k%2),z+2.52)
    b('4','white',x0,y0,0,x1,y1,23.6)
    for q in range(int((x1-x0)/1.25)):          # climbing formwork on the first stage
        if i==0:b('1','form',x0+q*1.25+.03,y0-.12,-.9,x0+q*1.25+1.2,y0-.02,2.0);b('1','form',x0+q*1.25+.03,y1+.02,-.9,x0+q*1.25+1.2,y1+.12,2.0)
def rooms(x0,y0,x1,y1,k0,k1,cores):
    for k in range(k0,k1):
        z,t=LV[k],LV[k+1]-.32
        for i in range(int((x1-x0)/3)):
            for j,yy in enumerate([y0+2.2,y0+5.0,y1-5.0,y1-2.2] if y1-y0>12 else [y0+2.2,y1-2.2]):
                on=R.random()<.62
                b('4','lite' if on else 'liteoff',x0+i*3+.5,yy-.09,t-.10,x0+i*3+2.5,yy+.09,t-.04)
            if R.random()<.34:b('4','white',x0+i*3-.06,y0+.7,z,x0+i*3+.06,y0+R.choice([4.2,5.2]),t)
            if R.random()<.8:b('4','desk',x0+i*3+.5,y0+1.5,z+.70,x0+i*3+2.6,y0+3.0,z+.75);b('4','dark',x0+i*3+.9,y0+2.2,z+.75,x0+i*3+1.5,y0+2.25,z+1.2);b('4','dark',x0+i*3+1.8,y0+2.2,z+.75,x0+i*3+2.4,y0+2.25,z+1.2)
            if R.random()<.22:b('4','blind',x0+i*3+.25,y0+.34,t-R.choice([1.1,1.8,2.6]),x0+i*3+2.75,y0+.37,t)
rooms(0,0,AX,AY,1,6,CO);rooms(BX,BY,AX,0,1,4,[])
for y in range(BY+3,0,3):                       # the courtyard side of the wing
    for k in range(1,4):
        t=LV[k+1]-.32
        if R.random()<.6:b('4','lite',BX+1.6,y-2.3,t-.1,BX+1.78,y-.6,t-.04)
        if R.random()<.35:b('4','white',BX+.7,y-.06,LV[k],BX+5,y+.06,t)
for x in range(4,34,3):b('4','lite',x,5.2,4.2,x+2,5.34,4.3)
for y in range(BY+4,0,3):b('4','lite',BX+4.6,y,4.2,BX+4.74,y+2,4.3)
b('4','white',3.5,8.8,0,20.8,9,4.3);b('4','white',39.9,BY+4,0,40.1,-1,4.3)
# ---------- recessed top floor, roofs
b('4','brz',3,3,27.2,AX-3,AY-2,27.62);b('4','slab',3.4,3.4,26.9,AX-3.4,AY-2.4,27.2)
for (p,q) in (((3.6,3.6),(AX-3.6,3.6)),((3.6,3.6),(3.6,AY-2.6)),((3.6,AY-2.6),(AX-3.6,AY-2.6)),((AX-3.6,3.6),(AX-3.6,AY-2.6))):
    ax=p[1]==q[1];L=abs(q[0]-p[0])+abs(q[1]-p[1]);N=round(L/1.5)
    if ax:b('4','glass',p[0],p[1]-.015,23.86,q[0],p[1]+.015,26.9)
    else:b('4','glass',p[0]-.015,p[1],23.86,p[0]+.015,q[1],26.9)
    for i in range(N+1):
        u=i*L/N
        if ax:b('4','brz',p[0]+u-.035,p[1]-.09,23.86,p[0]+u+.035,p[1]+.09,26.9)
        else:b('4','brz',p[0]-.09,p[1]+u-.035,23.86,p[0]+.09,p[1]+u+.035,26.9)
for i in range(15):
    if R.random()<.7:b('4','lite',5+i*3,5.4,26.74,7+i*3,5.56,26.8)
def rail(x0,y0,x1,y1,z,g='4',m='galv'):
    ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);N=max(1,round(L/1.5))
    if g=='4':b(g,'glass',x0-.01,y0-.01,z+.1,x1+.01,y1+.01,z+1.05)
    b(g,m,x0-.03,y0-.03,z+1.05,x1+.03,y1+.03,z+1.1)
    if g!='4':b(g,m,x0-.02,y0-.02,z+.52,x1+.02,y1+.02,z+.56)
    for i in range(N+1):u=i*L/N;x=x0+(u if ax else 0);y=y0+(0 if ax else u);b(g,m,x-.025,y-.025,z,x+.025,y+.025,z+1.05)
rail(.5,.5,AX-.5,.5,23.9);rail(.5,.5,.5,AY-.5,23.9);rail(BX+.6,BY+.6,AX-.6,BY+.6,16.3);rail(BX+.6,BY+.6,BX+.6,-.6,16.3)
for i in range(6):
    b('4','pre',BX+2.2,BY+3+i*4,16.26,BX+5.2,BY+5.6+i*4,16.85);T.append(('4',BX+3.7,BY+4.3+i*4,1.5+.5*R.random(),1.0,40+i,16.8))
b('4','brz',20,6,27.62,36,12.6,29.6);b('4','roof',4,4,27.62,AX-4,AY-3,27.66)
for i in range(5):b('4','pv',40+i*2.3,4.6,27.9,41.9+i*2.3,13.8,27.96);b('4','pv',5+i*2.6,4.6,27.9,7.1+i*2.6,13.8,27.96)
# ---------- steel
def hc(g,x,y,z0,z1,s=.38):b(g,'steel',x-s/2,y-s/2,z0,x+s/2,y-s/2+.03,z1);b(g,'steel',x-s/2,y+s/2-.03,z0,x+s/2,y+s/2,z1);b(g,'steel',x-.012,y-s/2,z0,x+.012,y+s/2,z1)
def ib(g,x0,y0,x1,y1,z,h=.46,w=.2):
    if y0==y1:b(g,'steel',x0,y0-w/2,z-.02,x1,y0+w/2,z);b(g,'steel',x0,y0-w/2,z-h,x1,y0+w/2,z-h+.02);b(g,'steel',x0,y0-.01,z-h,x1,y0+.01,z)
    else:b(g,'steel',x0-w/2,y0,z-.02,x0+w/2,y1,z);b(g,'steel',x0-w/2,y0,z-h,x0+w/2,y1,z-h+.02);b(g,'steel',x0-.01,y0,z-h,x0+.01,y1,z)
def frame(x0,y0,x1,y1,top,cutx):
    xs=list(range(x0,x1+1,6));ys=list(range(y0,y1+1,6)) if (y1-y0)%6==0 else [y0+(y1-y0)*i/round((y1-y0)/6) for i in range(round((y1-y0)/6)+1)]
    inside=lambda x,y:any(a-.2<x<c_+.2 and b_-.2<y<d+.2 for a,b_,c_,d in CO)
    for k in range(top):
        z0,z1=LV[k],LV[k+1]
        for x in xs:
            if x>cutx[k]:continue
            e=lambda v,a,c_:v+.5 if v==a else v-.5 if v==c_ else v
            for y in ys:
                if not inside(x,y):hc('23',e(x,x0,x1),e(y,y0,y1),z0,min(z1+.9,LV[top]) if k<top-1 else z1)
        for y in ys:
            for x in xs[:-1]:
                if x+6<=cutx[k]:ib('23',x+.4,e(y,y0,y1),x+5.8,e(y,y0,y1),z1-.3)
        for x in range(x0,x1+1,3):
            if x<=cutx[k]:ib('23',e(x,x0,x1),y0+.5,e(x,x0,x1),y1-.5,z1-.3,.38,.16)
frame(0,0,AX,AY,6,[99,99,99,99,48,30]);frame(BX,BY,AX,0,3,[99,99,99])
for k in range(5):
    z0,z1=LV[k],LV[k+1]-.3
    l('23','steel',(12.4,.5,z0),(17.6,.5,z1),.12);l('23','steel',(17.6,.5,z0),(12.4,.5,z1),.12)
for k,z in enumerate(LV[1:4],1):rail(.4,.35,AX-.4 if k>1 else BX,.35,z,'2');rail(.35,.4,.35,AY-.4,z,'2');rail(.4,.35,BX,.35,LV[k+1],'3') if k==3 else 0
for z in (LV[1],LV[2]):rail(BX+.35,BY+.4,BX+.35,-.4,z,'23');rail(BX+.4,BY+.35,AX-.4,BY+.35,z,'23')
for (x,y,k) in ((6,8,3),(38,5,2),(43,-12,2),(8,10,2),(16,4,3)):          # material on the decks
    for q in range(3):b('2','form' if q%2 else 'galv',x+q*1.6,y,LV[k],x+q*1.6+1.2,y+2.4,LV[k]+.5+.25*q)
# ---------- scaffold on the wing
for y in range(BY,1,3):
    for d in (.9,1.9):b('3','galv',BX-d-.03,y-.03,0,BX-d+.03,y+.03,17.4)
    for k in range(8):b('3','galv',BX-1.93,y-.025,1.9+k*2.1,BX-.87,y+.025,1.95+k*2.1)
for k in range(8):
    z=1.95+k*2.1;b('3','plank',BX-1.86,BY,z,BX-.95,0,z+.05)
    for h in (.5,1.0):b('3','galv',BX-1.93,BY,z+h,BX-1.88,0,z+h+.04)
for i in range(0,9,2):
    for k in range(4):l('3','galv',(BX-1.92,BY+i*3,1.9+k*4.2),(BX-1.92,BY+i*3+3,1.9+k*4.2+4.2),.05)
# ---------- tower crane behind the block
CX,CY=12,23.5;H=39
def lattice(p,q,s,n,m='crane',g='123'):
    """square lattice mast or jib from p to q"""
    vert=abs(q[2]-p[2])>1
    off=[(-s/2,-s/2),(s/2,-s/2),(s/2,s/2),(-s/2,s/2)]
    P=lambda t,o:(p[0]+(q[0]-p[0])*t+o[0],p[1]+(q[1]-p[1])*t+o[1],p[2]+(q[2]-p[2])*t) if vert else (p[0]+(q[0]-p[0])*t-DY*o[0],p[1]+(q[1]-p[1])*t+DX*o[0],p[2]+(q[2]-p[2])*t+o[1]+s/2)
    for o in off:l(g,m,P(0,o),P(1,o),.13 if vert else .1)
    for i in range(n):
        for j in range(4):
            a,b_=off[j],off[(j+1)%4];l(g,m,P(i/n,a),P((i+1)/n,b_) if i%2 else P((i+1)/n,b_),.055);l(g,m,P((i+1)/n,a),P((i+1)/n,b_),.05)
an=math.radians(-34);DX,DY=math.cos(an),math.sin(an)
b('123','conc',CX-3,CY-3,-3.2,CX+3,CY+3,.4);lattice((CX,CY,.4),(CX,CY,H),1.9,22)
b('123','crane',CX-1.3,CY-1.3,H,CX+1.3,CY+1.3,H+1.0);b('123','white',CX+1.1,CY-2.6,H-1.2,CX+2.8,CY-1.0,H+1.2);b('123','glass',CX+1.05,CY-2.65,H-.5,CX+2.85,CY-2.2,H+.7)
J=42;lattice((CX+DX*1.2,CY+DY*1.2,H+1.2),(CX+DX*J,CY+DY*J,H+1.2),1.3,26);lattice((CX-DX*1.2,CY-DY*1.2,H+1.2),(CX-DX*14,CY-DY*14,H+1.2),1.3,8)
l('123','crane',(CX,CY,H+1),(CX,CY,H+8.6),.5)
for t in (18,38):l('123','dark',(CX,CY,H+8.5),(CX+DX*t,CY+DY*t,H+2.5),.07)
l('123','dark',(CX,CY,H+8.5),(CX-DX*12.5,CY-DY*12.5,H+2.5),.07)
for i in range(3):l('123','conc',(CX-DX*(10.6+i*1.1),CY-DY*(10.6+i*1.1),H-1.6),(CX-DX*(11.5+i*1.1),CY-DY*(11.5+i*1.1),H-1.6),1.6,3.2)
tr=24;hx,hy=CX+DX*tr,CY+DY*tr;zc=30
for s in (-.25,.25):l('123','dark',(hx+s,hy,H+1),(hx+s,hy,zc+3),.035)
b('123','crane',hx-.4,hy-.25,zc+2.2,hx+.4,hy+.25,zc+3.1)
for s in (-2.6,2.6):l('123','dark',(hx,hy,zc+2.2),(hx+s,hy,zc+.45),.035)
b('2','steel',hx-4,hy-.11,zc+.4,hx+4,hy+.11,zc+.43);b('2','steel',hx-4,hy-.11,zc,hx+4,hy+.11,zc+.03);b('2','steel',hx-4,hy-.012,zc,hx+4,hy+.012,zc+.43)
b('3','pre',hx-3,hy-.3,zc-1.2,hx+3,hy+.3,zc+.4);b('1','form',hx-2.6,hy-1.1,zc-.1,hx+2.6,hy+1.1,zc+.4)
# ---------- ground
PX0,PX1,PY0,PY1=-4,58,-31,22              # edge of the excavation
def ring(g,m,z0,z1,x0=-30,x1=80,y0=-36,y1=48):
    b(g,m,x0,y0,z0,x1,PY0,z1);b(g,m,x0,PY1,z0,x1,y1,z1);b(g,m,x0,PY0,z0,PX0,PY1,z1);b(g,m,PX1,PY0,z0,x1,PY1,z1)
ring('123','mud',-.6,0,-12);b('23','mud',PX0,PY0,-.6,PX1,PY1,0);ring('4','pave',-.6,.02,-12);b('4','pave',PX0,PY0,-.6,PX1,PY1,.02)
b('1','mud',PX0-1,PY0-1,-4,PX1+1,PY1+1,-3.2)
for (x0,y0,x1,y1) in ((PX0-.3,PY0-.3,PX1+.3,PY0),(PX0-.3,PY1,PX1+.3,PY1+.3),(PX0-.3,PY0,PX0,PY1),(PX1,PY0,PX1+.3,PY1)):b('1','conc',x0,y0,-3.2,x1,y1,.25)
for i in range(31):                       # sheet pile ribs along the pit
    x=PX0+i*2.03;b('1','galv',x,PY1-.25,-3.2,x+.3,PY1,.35);b('1','galv',x,PY0,-3.2,x+.3,PY0+.25,.35)
for i in range(27):
    y=PY0+i*2.0;b('1','galv',PX1-.25,y,-3.2,PX1,y+.3,.35);b('1','galv',PX0,y,-3.2,PX0+.25,y+.3,.35)
b('1','slab',-.8,-.8,-3.2,AX+.8,AY+.8,-2.4);b('1','slab',BX-.8,BY-.8,-3.2,AX+.8,-.8,-2.4)
for x in range(0,AX+1,6):
    for y in (list(range(0,19,6))+([-6,-12,-18,-24] if x>=BX else [])):
        if any(a-1<x<c_+1 and b_-1<y<d+1 for a,b_,c_,d in CO):continue
        b('1','conc',x-.4,y-.4,-2.4,x+.4,y+.4,-1.5 if (x+y)%4 else -.9)
        for dx in(-.28,0,.28):
            for dy in(-.28,0,.28):
                if dx or dy:b('1','rebar',x+dx-.018,y+dy-.018,-1.6,x+dx+.018,y+dy+.018,-.1 if (x+y)%4 else .5)
for i in range(38):b('1','rebar',2+i*.5,1,-2.36,2.03+i*.5,17.5,-2.33)
for i in range(33):b('1','rebar',2,1+i*.5,-2.33,20.6,1.03+i*.5,-2.30)
b('1','mud',4,-29,-3.2,30,-14,-3.1)
for i in range(9):b('1','rebar',8+i*.14,-24,-3.1,8.1+i*.14,-13,-2.95+.02*(i%3))
for i in range(4):b('1','plank',14,-24+i*2.2,-3.1,20,-22.4+i*2.2,-2.6+.2*(i%2))
def digger(x,y,z,rz,g):
    ca,sa=math.cos(rz),math.sin(rz);W=lambda u,v,w:(x+u*ca-v*sa,y+u*sa+v*ca,z+w)
    for s in(-1.1,1.1):l(g,'dark',W(-1.9,s,.45),W(1.9,s,.45),.6,.9)
    l(g,'crane',W(-2.2,0,1.75),W(1.0,0,1.75),2.5,1.3);l(g,'dark',W(-2.4,0,1.7),W(-2.0,0,1.7),2.4,1.1);l(g,'glass',W(.0,.75,2.7),W(1.4,.75,2.7),1.0,1.6);l(g,'crane',W(.0,.75,3.55),W(1.4,.75,3.55),1.1,.1)
    l(g,'crane',W(1.0,-.4,1.9),W(3.6,-.4,4.7),.4,.62);l(g,'crane',W(3.5,-.4,4.75),W(6.4,-.4,3.4),.36,.5);l(g,'crane',W(6.4,-.4,3.6),W(6.9,-.4,.9),.32,.42);l(g,'dark',W(6.4,-.4,.7),W(7.2,-.4,.5),1.3,.9);l(g,'galv',W(1.8,-.4,2.2),W(3.4,-.4,4.0),.14);l(g,'galv',W(3.8,-.4,5.0),W(6.0,-.4,4.0),.13)
digger(9,-18,-3.1,2.4,'1');digger(66,-14,0,1.9,'2')
# cabins, hoarding, street
for i in range(3):
    for k in range(2):
        x=62+i*0;y=2+i*7;b('123','cabin',x,y,.2+k*2.75,x+2.6,y+6.4,2.85+k*2.75);b('123','dark',x-.02,y+1,1.2+k*2.75,x+.02,y+2.4,2.2+k*2.75);b('123','dark',x-.02,y+4,1.2+k*2.75,x+.02,y+5.4,2.2+k*2.75)
for i in range(46):
    x=-8+i*1.9
    if 12<=i<=15:continue
    b('123','hoard',x,-34.06,.1,x+1.86,-34,2.3);b('123','dark',x-.05,-34,0,x+.05,-33.85,2.4)
for i in range(30):y=-34+i*1.9;b('123','hoard',-8.06,y,.1,-8,y+1.86,2.3)
b('1234','kerb',-12,-36.3,-.6,92,-36,.14);b('1234','kerb',-12.3,-36.3,-.6,-12,48,.14)
b('1234','asph',-60,-48,-.7,130,-36.3,-.1);b('1234','asph',-24,-36.3,-.7,-12.3,70,-.1);b('1234','kerb',-60,-48.3,-.6,130,-48,.06);b('1234','pave',-60,-56,-.6,130,-48.3,.02);b('1234','pave',-60,-36,-.6,-24.3,-30,.02)
for i in range(24):b('1234','line',-44+i*7,-42.2,-.1,-41+i*7,-42.05,-.09)
for i in range(9):b('1234','line',-18.1,-30+i*9,-.1,-17.95,-26+i*9,-.09)
for i in range(7):b('1234','line',-13.2-i*1.5,-35.6,-.1,-13.9-i*1.5,-32.4,-.09)
for g_ in((-260,-260,300,-32),(-260,23,300,300),(-260,-32,-5,23),(59,-32,300,23)):b('1234','ground',g_[0],g_[1],-1.2,g_[2],g_[3],-.68)
# ---------- courtyard
b('4','soil',2,-13,.02,30,-4.5,.1);b('4','lawn',2.2,-12.8,.06,29.8,-4.7,.16)
for (x0,y0,x1,y1) in ((2,-13.3,30,-13),(2,-4.5,30,-4.2),(1.7,-13.3,2,-4.2),(30,-13.3,30.3,-4.2)):b('4','pre',x0,y0,.02,x1,y1,.46)
for i in range(4):b('4','wood',4+i*6.6,-14.0,.42,8+i*6.6,-13.35,.5);b('4','pre',4.3+i*6.6,-13.9,.02,4.7+i*6.6,-13.4,.42);b('4','pre',7.3+i*6.6,-13.9,.02,7.7+i*6.6,-13.4,.42)
b('4','pre',4,-28.4,.0,24,-19.4,.12);b('4','brz',2.6,-29.8,3.95,25.4,-18.0,4.35);b('4','wood',2.8,-29.6,3.88,25.2,-18.2,3.96)
for (x0,y0,x1,y1) in ((4.6,-27.8,23.4,-27.8),(4.6,-20,23.4,-20),(4.6,-27.8,4.6,-20),(23.4,-27.8,23.4,-20)):
    ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);N=round(L/1.7);b('4','glass',x0-.012,y0-.012,.12,x1+.012,y1+.012,3.9)
    for i in range(N+1):u=i*L/N;x=x0+(u if ax else 0);y=y0+(0 if ax else u);b('4','brz',x-.04,y-.05,.12,x+.04,y+.05,3.9)
b('4','wood',9,-23.4,.12,17,-22.6,1.2);b('4','white',9,-21.4,.12,17,-21.2,3.2)
for i in range(5):b('4','lite',7+i*3.4,-25.6,3.5,8+i*3.4,-25.5,3.6)
for i in range(4):x=6+i*4.6;c('4','desk',x,-26,.4,.80,.84);c('4','dark',x,-26,.04,.12,.8)
for x,y in ((28,-20),(31,-28),(-3,-20),(-3,-8),(-3,4)):b('4','dark',x-.05,y-.05,0,x+.05,y+.05,4.2);b('4','lite',x-.12,y-.12,4.2,x+.12,y+.12,4.5)
for i,(x,y,h) in enumerate(((6,-8.8,9),(13,-8,10.5),(20.5,-9.2,9.4),(27,-8.4,8.2),(29.5,-22,8.6),(-5.5,-14,9),(-5.5,-27,9.6),(-5.5,0,9.2),(-5.5,13,8.8),(30,-32.5,8),(18,-33,8.6))):T.append(('4',x,y,h,h*.36,i,.1))
for i in range(6):T.append(('1234',-30+(i%3)*3.2,-34+i*13,9+R.random()*3,3.6,20+i,0))
for i in range(5):T.append(('1234',42+i*13,-52.4,8+R.random()*3,3.2,60+i,0))
# ---------- neighbours
def nb(x,y,w,d,n,m,sd,fh=3.5,face='sw'):
    r=random.Random(sd);h=n*fh+1.4;b('1234',m,x,y,-.6,x+w,y+d,h);b('1234','kerb',x-.18,y-.18,h,x+w+.18,y+d+.18,h+.35)
    b('1234','roof2',x+w*.2,y+d*.25,h,x+w*.55,y+d*.7,h+2.4);b('1234','galv',x+w*.62,y+d*.3,h+.3,x+w*.72,y+d*.5,h+1.5);b('1234','galv',x+w*.76,y+d*.3,h+.3,x+w*.83,y+d*.42,h+1.2)
    k0=sd%3
    def f(u0,u1,z0,z1,d0,d1,mt,s):
        if s=='s':b('1234',mt,x+u0,y-d1,z0,x+u1,y-d0,z1)
        elif s=='n':b('1234',mt,x+u0,y+d+d0,z0,x+u1,y+d+d1,z1)
        elif s=='w':b('1234',mt,x-d1,y+u0,z0,x-d0,y+u1,z1)
        else:b('1234',mt,x+w+d0,y+u0,z0,x+w+d1,y+u1,z1)
    for s in face:
        L=w if s in 'sn' else d;W=lambda:'win' if r.random()<.86 else 'winon'
        f(.6,L-.6,.3,3.1,-.1,.03,'win',s)                        # shop fronts
        q=max(2,round((L-1.2)/4))
        for i in range(q+1):u=.6+i*(L-1.2)/q;f(u-.22,u+.22,-.2,3.4,0,.14,m,s)
        f(0,L,3.35,3.6,0,.22,'kerb',s)
        if k0==0:                                               # punched pairs of tall windows
            N=round((L-1.4)/2.35);st=(L-1.4)/N
            for k in range(1,n):
                for i in range(N):
                    u=.7+i*st+(st-1.15)/2;z=.5+k*fh+.55;f(u,u+1.15,z,z+2.15,-.1,.03,W(),s);f(u-.06,u+1.21,z-.13,z-.02,0,.12,'kerb',s);f(u+.55,u+.6,z,z+2.15,.03,.05,'kerb',s)
        elif k0==1:                                             # ribbons
            for k in range(1,n):
                z=.5+k*fh+.75;N=round((L-1)/1.9);st=(L-1)/N
                for i in range(N):f(.5+i*st+.04,.5+(i+1)*st-.04,z,z+1.75,-.1,.03,W(),s)
                f(0,L,z-.16,z-.04,0,.16,'kerb',s)
        else:                                                   # piers
            N=round(L/3.3);st=L/N
            for i in range(N+1):f(max(0,i*st-.25),min(L,i*st+.25),3.6,h,0,.35,m,s)
            for k in range(1,n):
                for i in range(N):
                    z=.5+k*fh+.35;f(i*st+.3,i*st+st/2-.04,z,z+2.6,-.1,.03,W(),s);f(i*st+st/2+.04,(i+1)*st-.3,z,z+2.6,-.1,.03,W(),s)
for i,(x,y,w,d,n,m) in enumerate(((-8,54,24,16,5,'nb1'),(18,55,24,18,7,'nb2'),(46,53,26,16,5,'nb3'),(76,44,22,26,7,'nb1'),(74,2,24,30,6,'nb2'),(76,-32,26,28,5,'nb3'),(-52,-24,22,24,5,'nb2'),(-52,4,22,24,6,'nb1'),(-52,32,22,24,7,'nb3'),(-46,62,30,20,5,'nb2'),(108,0,24,40,8,'nb1'),(20,84,40,18,8,'nb3'),(-20,86,30,18,7,'nb1'),(66,82,34,20,9,'nb2'))):nb(x,y,w,d,n,m,100+i*4,face='swe' if x<-20 else 'sw')
for i,(x,y,w,d,n,m) in enumerate(((-80,-150,40,20,6,'nb1'),(-36,-152,36,22,8,'nb3'),(4,-150,30,20,6,'nb2'),(38,-152,36,22,7,'nb1'),(78,-150,40,20,8,'nb3'))):nb(x,y,w,d,n,m,200+i*2,face='n')
# site: haul road, stores, waste, fresh panels
b('123','track',44,-34,.0,51,-29,.05);b('123','track',-3.5,-33.6,0,52,-29.4,.04)
for i in range(5):
    for k in range(2+i%2):b('23','steel',2+i*1.1,-26,.25+k*.42,2.3+i*1.1,-15,.55+k*.42)
for i in range(4):b('3','pre',12+i*1.0,-26,.3,12.45+i*1.0,-18,3.1)
b('3','galv',11.6,-24.6,.1,16.2,-24.4,.3);b('3','galv',11.6,-19.6,.1,16.2,-19.4,.3)
for i in range(3):
    b('23','cont',22+i*0,-12+i*0,0,28,-9.6,2.5) if i==0 else None
    b('123','plank',20+i*2.4,-27.5,0,22+i*2.4,-25.8,.9+.3*(i%2))
b('23','cont',22,-15,0,28,-12.6,2.5)
for i in range(6):b('23','galv',5+i*1.5,-8.5,.0,6.2+i*1.5,-6.2,.7+.2*(i%3))
for i in range(12):b('123','fence',-3+i*3.0,-28.6,1.0,-.2+i*3.0,-28.56,1.06);b('123','fence',-3+i*3,-28.63,0,-2.95+i*3,-28.55,1.1);b('123','fence',-3+i*3.0,-28.6,.5,-.2+i*3.0,-28.56,.55)
if __name__=='__main__':
    from collections import Counter;print(len(E),len(T));print(Counter(e[2] for e in E).most_common());print({s:sum(s in e[1] for e in E) for s in '1234'})
