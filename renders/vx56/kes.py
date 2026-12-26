"""KESTREL FOOTBRIDGE: 140 m inclined arch over a river"""
from kit import *
import kit
R=random.Random(2);S=70;Zd=5.2
deck=lambda t:(-S+2*S*t,0,Zd+1.5*math.sin(math.pi*t));LN=math.radians(17)
def arch(t):
    h=27*(1-(2*t-1)**2);return(-S+2*S*t,2.3+math.sin(LN)*h,Zd-1.2+math.cos(LN)*h)
n=60
for i in range(n):
    p,q=deck(i/n),deck((i+1)/n)
    for y0,w,z,h,m in((0,4.6,-.12,.14,'pave'),(0,2.0,-.5,.7,'wht')):l('4',m,(p[0],p[1]+y0,p[2]+z),(q[0]+.02,q[1]+y0,q[2]+z),w,h)
    for s in(-2.36,2.36):
        l('4','wht',(p[0],s,p[2]-.12),(q[0],s,q[2]-.12),.14,.36);l('4','wood',(p[0],s*.985,p[2]+1.14),(q[0],s*.985,q[2]+1.14),.12,.05);l('4','lite',(p[0],s*.965,p[2]+1.09),(q[0],s*.965,q[2]+1.09),.02,.02)
        for z in(.2,.42,.64,.86):l('4','galv',(p[0],s*.985,p[2]+z),(q[0],s*.985,q[2]+z),.014)
        b('4','brz',p[0]-.02,s-.05,p[2]-.1,p[0]+.02,s+.05,p[2]+1.12)
m=72
for i in range(m):
    a,e=arch(i/m),arch((i+1)/m)
    for k in range(5):                                     # round tube from turned boxes
        pass
    l('4','steel',a,(e[0]+.03,e[1],e[2]),1.15,1.15)
for i in range(4,m-3,2):
    a=arch(i/m);d=deck(i/m)
    l('4','galv',a,(d[0],2.42,d[2]-.05),.06);
    if i%4==0:l('4','wht',(d[0],-2.3,d[2]-.3),(d[0],2.3,d[2]-.3),.18,.3)
for s in(-1,1):b('4','conc',s*S-3.5,-3.6,-3,s*S+3.5,4.6,Zd-1.6);b('4','conc',s*(S+4)-1,-2.6,-3,s*(S+30),2.6,Zd-.2);b('4','pave',s*(S-1),-2.4,Zd-.25,s*(S+36),2.4,Zd-.05)
for s in(-1,1):
    for y in(-2.4,2.4):b('4','galv',s*S,y-.03,Zd+1.0,s*(S+30),y+.03,Zd+1.06)
b('1234','water',-400,-400,-1.2,400,400,-1)
def bank(sg):
    x=sg*(S-4)
    for k in range(7):b('1234','grav' if k else 'conc',x+sg*k*3.0,-260,-3,sg*380,300,-.6+k*.78)
    for i in range(34):kit.T.append(('1234',x+sg*(16+R.random()*14),-150+i*11+R.random()*4,8+R.random()*4,3.6,int(200*(sg+1))+i,3.4))
    b('1234','pave',x+sg*8.6,-260,1.4,x+sg*12,300,1.56)
bank(-1);bank(1)
for i in range(10):
    w=22+R.random()*16;nb(-30+i*0+sum(0 for _ in())+i*42-160,190+R.random()*60,w,18,5+int(R.random()*6),['nb1','nb2','nb3'][i%3],500+i*7,face='sw')
for i in range(6):nb(118+R.random()*20,-70+i*42,22,26,5+i%4,['nb3','nb2','nb1'][i%3],560+i*7,face='wse')
b('1234','grav',-400,170,-3,400,420,2.6)
