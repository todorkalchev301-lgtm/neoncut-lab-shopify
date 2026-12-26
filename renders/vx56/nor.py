"""NORTHGATE LOGISTICS HUB: long low hall, 30 dock doors, solar roof. State 5 = inside"""
from kit import *
import kit
R=random.Random(9);L,D,H=180,96,13.6
b('4','rib2',0,0,0,L,D,H-.1);
n=int(L/.6)
for i in range(n):x=i*.6;b('4','rib' if x>30 else 'rib2',x+.08,-.10,5.6 if x>30 else 5.0,x+.52,0,H)      # ribbed sheet
for i in range(int(D/.6)):y=i*.6;b('4','rib2',-.1,y+.08,.4,0,y+.52,H)
b('4','rib',0,-.02,5.5,L,.0,H);b('4','rib2',-.2,-.2,H,L+.2,.25,H+.35);b('4','rib2',-.2,0,H,.2,D,H+.35);b('4','roof2',0,0,H-.1,L,D,H+.02);b('4','orange',30.4,-.14,12.3,L,-.1,12.62)
for i in range(30):                                        # docks
    x=33+i*4.88;b('4','dark',x-.35,-.55,1.1,x+3.35,0,4.95);b('4','rib2',x+.1,-.58,1.2,x+2.9,-.5,4.4)
    for q in range(5):b('4','rib',x+.12,-.6,1.24+q*.63,x+2.88,-.56,1.82+q*.63)
    b('4','orange',x+.1,-.8,.3,x+.35,-.5,1.1);b('4','orange',x+2.65,-.8,.3,x+2.9,-.5,1.1);b('4','lite',x+1.3,-.7,5.1,x+1.7,-.45,5.2)
    b('4','line',x-1.02,-22,-.0,x-.9,-1,.012)
def trailer(x,y,tr=0,m='trailer'):
    b('4',m,x,y-13.4,1.15,x+2.55,y,4.0);b('4','dark',x+.2,y-13.3,.95,x+2.35,y-.1,1.15);b('4','rib',x-.01,y-13.42,3.92,x+2.56,y+.01,4.02)
    for q in(1.4,2.7,4.0):
        for s in(.0,2.2):b('4','dark',x+s,y-q-.95,.02,x+s+.35,y-q,.98)
    if tr:                                                 # tractor unit
        b('4',tr,x+.02,y-18.4,1.0,x+2.53,y-16.1,3.7);b('4','win',x+.14,y-18.44,2.2,x+2.41,y-18.3,3.2);b('4','win',x-.01,y-18,2.2,x+2.56,y-17,3.1);b('4','dark',x+.1,y-18.5,.35,x+2.45,y-13,1.0);b('4',tr,x+.02,y-18.6,.5,x+2.53,y-18.3,1.6);b('4','lite',x+.2,y-18.63,1.0,x+.55,y-18.6,1.2);b('4','lite',x+2.0,y-18.63,1.0,x+2.35,y-18.6,1.2)
        for q in(14.4,15.6,17.9):
            for s in(.0,2.2):b('4','dark',x+s,y-q-.5,.0,x+s+.35,y-q+.5,1.0)
    else:
        for s in(.5,1.9):b('4','galv',x+s,y-11.2,.0,x+s+.15,y-11,1.1)
for i in (0,1,3,4,5,8,9,11,13,14,16,17,20,22,23,26,28):trailer(33.25+i*4.88,-.75,{1:'blue',5:'orange',11:'trailer',16:'blue',22:'orange'}.get(i,0),'trailer' if i not in(4,13) else 'blue')
b('4','slab',-6,-9,0,30,14,.1)                             # office corner
b('4','pre',-5,-7,8.6,29.6,12,9.1);b('4','pre',-5,-7,4.2,29.6,12,4.6);b('4','white',4,0,0,28,6,8.6);b('4','wood',-4.9,-6.9,8.5,29.5,12,8.6)
for z0,z1 in((.1,4.2),(4.6,8.5)):
    b('4','glass',-4.6,-6.6,z0,29.4,-6.57,z1);b('4','glass',-4.6,-6.6,z0,-4.57,12,z1)
    for i in range(18):x=-4.6+i*2;b('4','brz',x-.03,-6.7,z0,x+.03,-6.5,z1)
    for i in range(10):y=-6.6+i*2;b('4','brz',-4.7,y-.03,z0,-4.5,y+.03,z1)
    for i in range(8):b('4','lite',-2+i*4,-4,z1-.12,1+i*4,-3.8,z1-.05);b('4','desk',-2+i*4,-5,z0+.7,.4+i*4,-3.6,z0+.75)
b('4','brz',-5.1,-7.1,9.1,29.7,12.1,9.25)
for i in range(26):                                        # solar roof
    for j in range(12):
        if (i+j*3)%17==0:continue
        l('4','pv',(4+i*6.8,5+j*7.5,H+.55),(9.8+i*6.8,5+j*7.5,H+.55),4.6,.05)
for i in range(8):b('4','rib',10+i*22,46,H,13+i*22,49,H+1.4)
b('1234','asph2',-20,-62,-.7,220,0,-.0);b('1234','asph2',-40,-62,-.7,0,110,-.01);b('1234','kerb',-20,-62.4,-.6,220,-62,.14)
b('1234','grav',-260,-260,-.8,420,-62.4,.05);b('1234','grav',-260,110,-.8,420,420,.05);b('1234','grav',-260,-62.4,-.8,-40,110,.05);b('1234','grav',220,-62,-.8,420,110,.05)
b('1234','asph',-260,-96,-.8,420,-86,.07)
for i in range(60):b('1234','line',-200+i*9,-91.1,.07,-196+i*9,-90.9,.085)
for i in range(16):b('4','line',-36,-8+i*3,-.0,-31,-7.9+i*3,.012)
for i,(p,q) in enumerate(((0,'trailer'),(2,'dark'),(3,'blue'),(5,'galv'),(7,'trailer'),(8,'awn'),(10,'dark'),(12,'trailer'))):car(-33.5,-6.5+p*3,0,q,'4')
for i in range(6):lampost(20+i*30,-34,9,'4');b('4','line',4+i*30,-34.6,0,30+i*30,-34.45,.012)
trailer(70,-40);trailer(74,-40);trailer(78,-40,'blue')
for i in range(26):kit.T.append(('1234',-60+i*13,-67-(i%3)*3,8+R.random()*3,3.2,i,0))
for i in range(30):kit.T.append(('1234',-70+i*12,116+(i%4)*5,9+R.random()*3,3.8,40+i,0))
for i in range(9):kit.T.append(('1234',-47-(i%2)*5,-52+i*17,9+R.random()*2,3.6,80+i,0))
for i in range(90):kit.T.append(('4',-260+i*7.5+R.random()*4,190+R.random()*60,10+R.random()*4,4.4,200+i,0))
for i in range(40):kit.T.append(('4',-170-R.random()*40,-60+i*7,10+R.random()*4,4.4,300+i,0))
for i in range(5):nb(-240+i*75,300,50,26,3+i%3,['nb3','nb2'][i%2],900+i*3,face='s')
for i in range(4):b('4','grav',-40+0,-62.4,0,-20,-62+0,.0) if 0 else None
b('4','kerb',36,-44,0,176,-43,.16);b('4','lawn',36.2,-43.9,.1,175.8,-43.1,.2)
# ---- inside
b('5','polish',0,-6,-.3,64,140,0);b('5','rib',-.2,-6,0,0,140,13);b('5','rib',64,-6,0,64.2,140,13);b('5','rib',0,140,0,64,140.2,13);b('5','rib',0,-6.2,0,64,-6,13)
for i in range(13):                                        # roof beams, rooflights
    y=-4+i*12;b('5','rib2',0,y-.12,11.5,64,y+.12,11.55);b('5','rib2',0,y-.12,12.7,64,y+.12,12.75)
    for k in range(26):l('5','rib2',(k*2.5,y,11.5 if k%2 else 12.7),((k+1)*2.5,y,12.7 if k%2 else 11.5),.09)
    for q in range(4):x=8+q*16;b('5','rib',x-7.9,y,13,x+4.6,y+12,13.1);b('5','lite',x+5.6,y+1.5,12.85,x+7,y+10.5,12.9);b('5','rib',x+8,y,13,x+8.1,y+12,13.1)
    b('5','rib',56,y,13,64,y+12,13.1);b('5','rib2',31.45,y-.2,0,31.75,y+.2,11.5) if False else None
def rack(x,y0,y1):
    ys=int((y1-y0)/2.8)
    for k in range(ys+1):
        y=y0+k*2.8
        for dx in(0,1.1):b('5','blue',x+dx-.05,y-.05,0,x+dx+.05,y+.05,10.4)
        for q in range(8):l('5','blue',(x,y,.3+q*1.25),(x+1.1,y,.9+q*1.25 if q%2 else .3+q*1.25),.03)
        if k==ys:break
        for z in(1.9,3.7,5.5,7.3,9.1):
            for dx in(0,1.1):b('5','orange',x+dx-.03,y+.05,z-.12,x+dx+.03,y+2.75,z)
        for li,z in enumerate((.02,1.9,3.7,5.5,7.3,9.1)):
            for q in range(3):
                if R.random()<.13:continue
                a=y+.12+q*.9;h=R.choice([.9,1.15,1.35]);b('5','wood',x-.05,a,z,x+1.15,a+.8,z+.13);m=R.choice(['carton','carton','film','white','carton']);b('5',m,x,a+.03,z+.13,x+1.1,a+.77,z+h)
                if m=='carton':b('5','film',x-.004,a+.37,z+.13,x+1.104,a+.43,z+h+.003)
for x in(3,8,9.4,14.4,15.8,20.8,22.2,27.2,28.4,33.7,34.9,39.9,41.3,46.3,47.7,52.7,54.1,59.1):rack(x,2,130)
for s in(29.75,33.4):b('5','orange' if 0 else 'line',s-.05,-6,0,s+.05,140,.006)
