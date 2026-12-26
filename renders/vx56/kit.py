"""shared helpers for the VERTEX project scenes"""
import random,math
E=[];T=[]
def b(g,m,x0,y0,z0,x1,y1,z1):E.append(('b',g,m,(min(x0,x1),min(y0,y1),min(z0,z1)),(max(x0,x1),max(y0,y1),max(z0,z1))))
def l(g,m,p,q,w,h=None):E.append(('l',g,m,tuple(p),tuple(q),w,h or w))
def c(g,m,x,y,r,z0,z1):E.append(('c',g,m,x,y,r,z0,z1))
R=random.Random(5)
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
def shop(x0,y0,x1,y1,g):
    ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);N=round(L/2);o=(min(x0,x1),min(y0,y1))
    f=(lambda u0,u1,d,z0,z1,m:b(g,m,o[0]+u0,y0-d,z0,o[0]+u1,y0+d,z1)) if ax else (lambda u0,u1,d,z0,z1,m:b(g,m,x0-d,o[1]+u0,z0,x0+d,o[1]+u1,z1))
    f(0,L,.012,.1,4.4,'glass');f(0,L,.07,0,.12,'brz');f(0,L,.07,2.9,2.98,'brz')
    for i in range(N+1):f(max(0,i*L/N-.04),min(L,i*L/N+.04),.08,.1,4.4,'brz')
def rail(x0,y0,x1,y1,z,g='4',m='galv'):
    ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);N=max(1,round(L/1.5))
    if g=='4':b(g,'glass',x0-.01,y0-.01,z+.1,x1+.01,y1+.01,z+1.05)
    b(g,m,x0-.03,y0-.03,z+1.05,x1+.03,y1+.03,z+1.1)
    if g!='4':b(g,m,x0-.02,y0-.02,z+.52,x1+.02,y1+.02,z+.56)
    for i in range(N+1):u=i*L/N;x=x0+(u if ax else 0);y=y0+(0 if ax else u);b(g,m,x-.025,y-.025,z,x+.025,y+.025,z+1.05)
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

def car(x,y,rz,col,g='1234',L=4.4):
    """a quiet parked car, only for the far distance"""
    ca,sa=math.cos(rz),math.sin(rz);W=lambda u,v,w:(x+u*ca-v*sa,y+u*sa+v*ca,w-.1)
    l(g,col,W(-L/2,0,.55),W(L/2,0,.55),1.78,.5);l(g,'win',W(-L*.36,0,1.02),W(L*.2,0,1.02),1.5,.5);l(g,col,W(-L*.3,0,1.3),W(L*.1,0,1.3),1.36,.06)
    for u in(-L*.31,L*.31):
        for v in(-.8,.8):l(g,'dark',W(u-.3,v,.3),W(u+.3,v,.3),.2,.58)
def street(x0,x1,ys,yn,g='1234'):
    """asphalt between kerbs along x"""
    b(g,'asph',x0,ys,-.7,x1,yn,-.1);b(g,'kerb',x0,yn,-.6,x1,yn+.3,.06);b(g,'kerb',x0,ys-.3,-.6,x1,ys,.06)
    m=(ys+yn)/2
    for i in range(int((x1-x0)/7)):b(g,'line',x0+i*7,m-.07,-.1,x0+i*7+3,m+.07,-.09)
def lampost(x,y,h=5.2,g='1234'):b(g,'dark',x-.05,y-.05,0,x+.05,y+.05,h);b(g,'dark',x-.05,y-.9,h,x+.05,y+.05,h+.06);b(g,'lite',x-.09,y-.9,h-.05,x+.09,y-.4,h)
