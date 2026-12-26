# thin line elevations of our own models, for the project pages
import sys,importlib,kit
from PIL import Image,ImageDraw,ImageFont
F='/tmp/claude-0/s/904434158125/scratchpad/dl/fin/s/package/files/'
J={'mer':('mer','4',(-10,64),(-2,33),lambda y:-36<y<21,'54.0 m',(0,54),[0,6,12,18,24,30,36,42,48,54],'32.4'),
 'lin':('lin','4',(-6,90),(-2,31),lambda y:-6<y<20,'84.0 m',(0,84),list(range(0,85,12)),'29.7'),
 'nor':('nor','4',(-10,188),(-3,21),lambda y:-24<y<100,'180.0 m',(0,180),list(range(0,181,20)),'13.6'),
 'kes':('kes','4',(-84,84),(-4,34),lambda y:-9<y<12,'140.0 m',(-70,70),list(range(-70,71,20)),'31.0'),
 'fou':('fou','4',(-6,66),(-2,22),lambda y:-7<y<26,'60.0 m',(0,60),list(range(0,61,10)),'20.2'),
 'astr':('astr','4',(-8,60),(-2,21),lambda y:-10<y<22,'52.0 m',(0,52),list(range(0,53,13)),'16.9')}
SKIP={'ground','nb1','nb2','nb3','asph','line','mud','grav','track','lite','liteoff','desk','win_','blind','water','lawn','soil','winon_'}
def run(k,W=2600,SS=3):
    mod,st,(x0,x1),(z0,z1),ok,dim,(a,b),ax,ht=J[k];m=importlib.import_module(mod);s=W/(x1-x0)*SS;pad=150*SS;H=int((z1-z0)*s)+pad
    im=Image.new('L',(W*SS,H),255);d=ImageDraw.Draw(im);X=lambda x:(x-x0)*s;Z=lambda z:(z1-z)*s;lw=max(1,int(1.05*SS))
    q=[]
    for e in m.E:
        if st not in e[1] or e[2] in SKIP:continue
        if e[0]=='b':
            p,r=e[3],e[4]
            if not ok(p[1]) or not ok(min(r[1],99)) or r[0]-p[0]>200:continue
            if e[1]=='1234' and (p[0]<a-7 or r[0]>b+7):continue
            if r[2]<.05:continue
            q.append((-p[1],0,e[2],p[0],r[0],p[2],r[2]))
        elif e[0]=='l':
            p,r=e[3],e[4]
            if ok(p[1]):q.append((-min(p[1],r[1]),1,e[2],p,r,e[5]))
        else:
            if ok(e[4]):q.append((-e[4]+e[5],0,e[2],e[3]-e[5],e[3]+e[5],e[6],e[7]))
    for t in m.T:
        if st in t[0] and ok(t[2]) and a-7<t[1]<b+7 and t[3]>2.5:q.append((-t[2],2,t))
    q.sort(key=lambda t:t[0])
    for t in q:
        if t[1]==0:
            _,_,mt,u,v,p,r=t;w,h=(v-u)*s/SS,(r-p)*s/SS
            f={'glass':232,'win':226,'winon':226,'dark':205,'rib2':238,'brz':215,'pv':190}.get(mt,255);o=None if min(w,h)<2.2 else 70
            if o is None:d.rectangle((X(u),Z(r),X(v),Z(p)),fill=105 if max(w,h)>4 else 170)
            else:d.rectangle((X(u),Z(r),X(v),Z(p)),fill=f,outline=o,width=lw)
        elif t[1]==1:
            _,_,mt,p,r,w=t;pp=(X(p[0]),Z(p[2]),X(r[0]),Z(r[2]));big=w*s>7*SS;d.line(pp,fill=70,width=int(w*s) if big else lw)
            if big:d.line((pp[0]-3*SS,pp[1],pp[2]+3*SS,pp[3]),fill=240,width=int(w*s)-2*lw)
        else:
            _,x,y,h,r,sd,z=t[2];import random,math;g=random.Random(sd);pts=[]
            for i in range(46):an=i*2*math.pi/46;rr=1+.10*math.sin(an*5+sd)+.07*g.uniform(-1,1);pts.append((X(x+math.cos(an)*r*1.05*rr),Z(z+h*.64+math.sin(an)*h*.36*rr)))
            d.line((X(x),Z(z),X(x),Z(z+h*.55)),fill=110,width=lw*2);d.line(pts+[pts[0]],fill=120,width=lw,joint='curve')
    d.line((0,Z(0),W*SS,Z(0)),fill=20,width=4*SS)
    f=ImageFont.truetype(FT,30*SS);yb=Z(0)+62*SS
    d.line((X(a),yb,X(b),yb),fill=90,width=lw)
    for x in ax:d.line((X(x),yb-9*SS,X(x),yb+9*SS),fill=90,width=lw)
    d.text(((X(a)+X(b))/2,yb+22*SS),dim,font=f,fill=60,anchor='ma')
    im=im.resize((W,H//SS),Image.LANCZOS);im.save(f'draw-{k}.png');o=f'/home/user/neoncut-lab-shopify/assets/img/vx-el-{k}.webp';im.save(o,quality=60,method=6);t=im.resize((1200,int(im.height*1200/W)),Image.LANCZOS);t.save(o[:-5]+'-s.webp',quality=62,method=6)
    import os;print(k,im.size,os.path.getsize(o),os.path.getsize(o[:-5]+'-s.webp'))
from fontTools.ttLib import TTFont
FT='/tmp/claude-0/s/904434158125/scratchpad/vx56/fin.ttf';f=TTFont(F+'finlandica-latin-400-normal.woff2');f.flavor=None;f.save(FT)
if __name__=='__main__':
    import subprocess
    if len(sys.argv)>1:run(sys.argv[1])
    else:
        for k in J:subprocess.run([sys.executable,'draw.py',k])
