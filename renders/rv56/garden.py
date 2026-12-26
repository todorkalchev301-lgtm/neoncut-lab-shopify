# The planting plan of REVIVE as a real scene seen from above, one picture a month. python garden.py <month 1-12> <abs out> [scale] [samples]
import bpy,sys,math,random,bmesh
from mathutils import Vector,noise
M=int(sys.argv[1]);OUT=sys.argv[2];K=float(sys.argv[3]) if len(sys.argv)>3 else 1;SM=int(sys.argv[4]) if len(sys.argv)>4 else 48
S='/tmp/claude-0/s/904434158125/scratchpad/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;C=sc.collection;R=random.Random(7)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
SNOW={12:.50,1:.72,2:.0}.get(M,0)
def soft(h,k):
    r,g,b=[int(h[i:i+2],16) for i in(1,3,5)];y=.3*r+.59*g+.11*b;return '#%02x%02x%02x'%tuple(int(max(0,min(255,y+(c-y)*k))) for c in(r,g,b))
def mat(n,c1,c2=None,rough=.6,nscale=0,bump=0,trans=0,snow=True,obj=True,spec=.3):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;L=t.links.new;p=t.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=spec
    r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=lin(c1);r.color_ramp.elements[1].color=lin(c2 or c1);col=r.outputs[0]
    if nscale:
        g=t.nodes.new('ShaderNodeNewGeometry');nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=nscale;nz.inputs['Detail'].default_value=6;L(g.outputs['Position'],nz.inputs['Vector']);mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.32;mr.inputs[2].default_value=.68;L(nz.outputs[0],mr.inputs[0]);L(mr.outputs[0],r.inputs[0])
        if bump:
            b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.02;L(nz.outputs[0],b.inputs['Height']);L(b.outputs[0],p.inputs['Normal'])
    else:
        a=t.nodes.new('ShaderNodeAttribute');a.attribute_name='rnd';L(a.outputs['Fac'],r.inputs[0])
    if snow and SNOW:
        g=t.nodes.new('ShaderNodeNewGeometry');nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.7;nz.inputs['Detail'].default_value=8;L(g.outputs['Position'],nz.inputs['Vector']);mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=1-SNOW-.05;mr.inputs[2].default_value=1-SNOW+.05;L(nz.outputs[0],mr.inputs[0]);mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L(mr.outputs[0],mx.inputs[0]);L(col,mx.inputs[6]);mx.inputs[7].default_value=(.86,.9,.95,1);col=mx.outputs[2]
    L(col,p.inputs['Base Color'])
    if trans:
        tr=t.nodes.new('ShaderNodeBsdfTranslucent');L(col,tr.inputs[0]);ms=t.nodes.new('ShaderNodeMixShader');ms.inputs[0].default_value=trans;L(p.outputs[0],ms.inputs[1]);L(tr.outputs[0],ms.inputs[2]);L(ms.outputs[0],t.nodes['Material Output'].inputs[0])
    return m
def mesh(n,v,f,m,rn=None,smooth=False):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m)
    if rn:
        a=me.attributes.new('rnd','FLOAT','FACE');a.data.foreach_set('value',rn)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(f))
    me.update();return me
def put(me,x,y,z=0,s=1,rz=0,sz=None):
    o=bpy.data.objects.new(me.name,me);o.location=(x,y,z);o.scale=(s,s,sz or s);o.rotation_euler=(0,0,rz);C.objects.link(o);return o
P=lambda px,py:(px/100-7,3.1-py/100)   # drawing coordinates (1400 x 620) to the scene
# ---------- leaves ----------
def leaf(v,f,c,nrm,l,w,roll,fold=.25):
    n=Vector(nrm).normalized();t=n.orthogonal().normalized();b=n.cross(t);d=math.cos(roll)*t+math.sin(roll)*b;e=n.cross(d);i=len(v);c=Vector(c)
    v+= [c-d*l*.5,c+e*w*.5+n*w*fold,c+d*l*.5-n*l*.12,c-e*w*.5+n*w*fold];f.append((i,i+1,i+2,i+3))
def dome(rng,r,h,n,l,w,tight=.72,up=.55,lob=.12):
    v=[];f=[];rn=[];ph=rng.random()*6
    for _ in range(n):
        a=rng.random()*6.2832;u=math.sqrt(rng.random());rr=r*u*(1+lob*math.sin(5*a+ph)+lob*.6*math.sin(3*a-ph));z=h*math.sqrt(max(0,1-u*u*.94))*(tight+(1-tight)*rng.random());o=Vector((math.cos(a)*u,math.sin(a)*u,up+.5*(1-u)));o+=Vector((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-.3,.6)))*.55
        leaf(v,f,(rr*math.cos(a),rr*math.sin(a),z),o,l*rng.uniform(.7,1.25),w*rng.uniform(.7,1.2),rng.random()*6.28);rn.append(rng.random())
    return v,f,rn
def spikes(rng,r,n,h,w,lean,seg=3):   # blades that arch outwards (iris, grass, lavender)
    v=[];f=[];rn=[]
    for _ in range(n):
        a=rng.random()*6.2832;b0=r*.25*math.sqrt(rng.random());L0=h*rng.uniform(.6,1.1);ln=lean*rng.uniform(.4,1.15);i=len(v);x0,y0=b0*math.cos(a),b0*math.sin(a);px,py=-math.sin(a),math.cos(a)
        for s in range(seg+1):
            t=s/seg;rad=ln*t**1.5;z=L0*(t-.42*t*t*ln/max(r,.01)*.6);ww=w*(1-t**2*.95);cx,cy=x0+rad*math.cos(a),y0+rad*math.sin(a);v+=[(cx-px*ww/2,cy-py*ww/2,z),(cx+px*ww/2,cy+py*ww/2,z)]
        q=rng.random()
        for s in range(seg):f.append((i+2*s,i+2*s+1,i+2*s+3,i+2*s+2));rn.append(q)
    return v,f,rn
def flower(v,f,rn,c,r,rng,pet=5,cup=.25,layers=1,tilt=.35):
    n=Vector((rng.uniform(-tilt,tilt),rng.uniform(-tilt,tilt),1)).normalized();t=n.orthogonal().normalized();b=n.cross(t);c=Vector(c);q=rng.random()
    for k in range(layers):
        rr=r*(1-k*.27);z0=k*r*.16
        for i in range(pet):
            a=6.2832*(i+k*.5)/pet+q*6;d=math.cos(a)*t+math.sin(a)*b;e=n.cross(d);j=len(v);w=rr*2.5/pet;v+=[c+n*z0,c+d*rr*.62+e*w*.5+n*(z0+rr*cup),c+d*rr+n*(z0+rr*cup*1.3),c+d*rr*.62-e*w*.5+n*(z0+rr*cup)];f.append((j,j+1,j+2,j+3));rn.append(min(1,max(0,q*.5+rng.random()*.5)))
def heads(rng,r,h,n,fr,pet=5,layers=1,cup=.25,lift=.03):
    v=[];f=[];rn=[]
    for i in range(n):
        a=i*2.4+rng.random()*.7;u=math.sqrt((i+.5)/n)*.92;flower(v,f,rn,(r*u*math.cos(a),r*u*math.sin(a),h*math.sqrt(max(.05,1-u*u*.94))+lift+rng.random()*.02),fr*rng.uniform(.8,1.15),rng,pet,cup,layers)
    return v,f,rn
# ---------- species: bloom months, flower colours, leaf type ----------
G={'gc':'#4a6542 #7d9668','ever':'#3f5f38 #6e8f57','box':'#355a2c #6a944a','silver':'#7f917a #b3c0a6'}
def leafcol(k):
    T={'herb':[None,None,'#8fa650 #b4c574','#6f9640 #9dbd62','#55853a #8db55c','#4a7a35 #82ab55','#477532 #7aa24f','#48732f #7b9f4b','#5f7a32 #97a350','#8a7a38 #b59c4c','#87693f #ab8b55',None],
     'shrub':[None,None,'#8b9a4c #b1bd6c','#6d9440 #9cb95e','#4f7f38 #86ad56','#44752f #7aa34e','#416f2d #749b4a','#416d2c #749848','#587330 #8f9b4c','#8c7233 #b5923f','#7d5f3a #a08050',None],
     'spring':[None,'#8fa650 #b4c574','#7f9f58 #a8c080','#6f9650 #9dbb74','#8d9d52 #b3b36c',None,None,None,None,None,None,None],
     'grass':['#b79a63 #dcc793','#b79a63 #dcc793',None,'#7f9f48 #a9bf6c','#648f3c #96b660','#5b8638 #8cad58','#5b8236 #8caa55','#678438 #98a958','#8d8f45 #bcb06a','#ae9450 #d3b978','#b79458 #dcc08a','#b79a63 #dcc793'],
     'maple':[None,None,None,'#a8a03c #c9bd5c','#8c3f28 #c0603c','#7a2c1e #a8472f','#6f281b #9c3f2a','#74291b #a04028','#93301a #c2512c','#b8330f #ea6a22','#a02a12 #cc4a20',None]}
    c=G.get(k) or T[k][M-1];return [soft(q,.72 if k!='maple' else .8) for q in c.split()] if c else None
SP=dict(
 hel=dict(b=[1,2,3],c='#e9dcc2 #fbf4e6',l='ever',r=.17,at=[[250,118,70,24,6],[1110,470,60,26,5]]),
 tulip=dict(b=[4],c='#d2381c #f47b3c',l='spring',r=.10,at=[[560,520,130,26,24],[760,112,90,20,18]]),
 iris=dict(b=[5],c='#4a3aa0 #8f7bd6',l='herb',r=.17,at=[[900,300,40,60,9]]),
 peony=dict(b=[5,6],c='#b82a6c #f08ab8',l='herb',r=.29,at=[[430,532,80,18,7],[640,112,66,14,6]]),
 rose=dict(b=[6,7,8,9],c='#e0708f #fbc3cf',l='shrub',r=.28,at=[[330,84,0,0,1],[440,80,0,0,1],[540,84,0,0,1],[820,82,0,0,1],[930,86,0,0,1]]),
 lav=dict(b=[6,7,8],c='#6a56b4 #a897dc',l='silver',r=.20,at=[[312,268,8,46,4],[312,398,8,40,4]]),
 phlox=dict(b=[7,8,9],c='#e0508f #fbacc9',l='herb',r=.25,at=[[720,536,100,16,11],[1005,112,64,20,7]]),
 hyd=dict(b=[7,8,9],c='#9db4e4 #e6ecfb',l='shrub',r=.38,at=[[1190,130,64,40,4]]),
 rud=dict(b=[7,8,9,10],c='#e39a0a #ffcb2e',l='herb',r=.23,at=[[905,532,84,18,11]]),
 aster=dict(b=[9,10],c='#7c44ac #b98be0',l='herb',r=.23,at=[[1080,524,64,18,8],[505,120,34,12,4]]),
 grass=dict(b=[9,10,11,12],c='#d9b98a #f4e2c2',l='grass',r=.40,at=[[1255,300,32,86,5]]),
 holly=dict(b=[11,12,1],c='#b0101c #e0303a',l='ever',r=.33,at=[[1262,486,40,34,3],[158,104,18,8,1]]),
 hosta=dict(b=[],l='herb',r=.26,at=[[1140,250,34,46,5]]),
 box=dict(b=[],l='box',r=.21,at=[[300,208,0,0,1],[300,452,0,0,1],[352,196,0,0,1],[352,462,0,0,1]]),
 gc=dict(b=[],l='gc',r=.17,at=[]),
 maple=dict(b=[],l='maple',r=1.02,at=[[1080,388,0,0,1]]))
grow={3:.55,4:.8}.get(M,1)
BARK=mat('bark','#4b392d','#6e5646',.9)
def twigs(rng,r,h,n):
    v=[];f=[];rn=[]
    def br(p,d,l,w,k):
        q=p+d*l;pe=d.cross(Vector((0,0,1)));pe=(pe if pe.length>.05 else Vector((1,0,0))).normalized();u=d.cross(pe).normalized();i=len(v)
        for c,ww in((p,w),(q,w*.6)):v.extend([c+pe*ww,c+u*ww,c-pe*ww,c-u*ww])
        for s in range(4):f.append((i+s,i+(s+1)%4,i+4+(s+1)%4,i+4+s));rn.append(rng.random())
        if k:
            for _ in range(3 if k>1 else 2):br(p+d*l*rng.uniform(.55,1),(d+Vector((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-.1,.6)))*.62).normalized(),l*rng.uniform(.55,.78),w*.55,k-1)
    for i in range(n):
        a=6.2832*i/n+rng.random()*.5;br(Vector((0,0,h*.12)),Vector((math.cos(a),math.sin(a),.75)).normalized(),r*(.52 if r>.6 else .42),r*.022,5 if r>.6 else 2)
    return v,f,rn
occ=[]
for k_,s_ in SP.items():
    for (cx,cy,sx,sy,n) in s_['at']:
        for i in range(n):
            t=(i+.5)/n*2-1 if n>1 else 0;occ.append((cx+(t*sx if sx>sy else 0),cy+(0 if sx>sy else t*sy),s_['r']*100))
qr=random.Random(3);g0=[]
for _ in range(6000):
    x=qr.uniform(112,1322);y=qr.choice([qr.uniform(74,158),qr.uniform(500,556),qr.uniform(150,215) if 960<x<1090 else qr.uniform(74,158)]) if x<1090 else qr.uniform(74,556)
    if x<262 and 90<y<520 or (x>1090 and 205<y<450 and x<1215):continue
    if any(math.hypot(x-a,y-b)<r*.72+9 for a,b,r in occ) or any(math.hypot(x-a,y-b)<23 for a,b in g0):continue
    g0.append((x,y))
SP['gc']['at']=[(x,y,0,0,1) for x,y in g0]
def jit(k,ci,i):q=random.Random(f'{k}{ci}{i}');return q
for k,s in SP.items():
    lc=leafcol(s['l']);r=s['r'];rg=random.Random(k);bl=M in s['b'];var=[];fv=[];tv=[]
    nv=1 if k=='maple' else 4
    LM=mat('l'+k,lc[0],lc[1],.5 if k in('holly','hosta','box') else .62,trans=.28) if lc else None
    FM=mat('f'+k,*s['c'].split(),.55,trans=.3) if bl else None
    for q in range(nv):
        g=grow if s['l'] in('herb','spring','grass','maple') else 1;rr=r*(g if k!='maple' else 1)
        if LM:
            if k=='maple':
                g_=([],[],[]);N=(330 if M>4 else 170)
                for b_ in range(58):
                    a=b_*2.4;u=math.sqrt((b_+.5)/58)*.93;rl=rg.uniform(.15,.25);cx,cy,cz=u*math.cos(a)*(1+.09*math.sin(3*a)),u*math.sin(a)*(1+.09*math.sin(3*a+1)),.62*math.sqrt(1-u*u*.9)+rg.uniform(-.05,.09);d_=dome(rg,rl,.09,N,.058,.036,.5,.9,.2);i0=len(g_[0]);g_[0].extend([v_+Vector((cx,cy,cz)) for v_ in d_[0]]);g_[1].extend([tuple(q_+i0 for q_ in f_) for f_ in d_[1]]);g_[2].extend(min(1,max(0,q_*.6+.4*((b_*7)%10)/10)) for q_ in d_[2])
            elif k=='grass':g_=spikes(rg,rr,520,.62,.012,rr*1.02,4)
            elif k=='iris':g_=spikes(rg,rr,46,.42,.028,rr*.75,3)
            elif k=='tulip':g_=spikes(rg,rr,8,.16,.045,rr*1.0,3)
            elif k=='lav':g_=spikes(rg,rr,330,.2,.011,rr*.95,2)
            elif k=='hosta':g_=dome(rg,rr,.18,70,.17,.11,.6,.9,.05)
            elif k=='box':g_=dome(rg,rr,.24,2600,.028,.02,.94,.35,0)
            elif k=='hyd':g_=dome(rg,rr,.34,620,.085,.058,.7)
            elif k=='rose':g_=dome(rg,rr,.44,900,.055,.036,.5)
            elif k=='holly':g_=dome(rg,rr,.5,1500,.055,.032,.7)
            elif k=='gc':g_=dome(rg,rr,.09,330,.05,.038,.6,.9,.2)
            elif k=='hel':g_=dome(rg,rr,.13,90,.1,.045,.6,.9,.1)
            else:g_=dome(rg,rr,{'peony':.3,'phlox':.34,'rud':.26,'aster':.28}[k],{'peony':360,'phlox':420,'rud':340,'aster':520}[k],{'peony':.09,'phlox':.075,'rud':.08,'aster':.05}[k],{'peony':.036,'phlox':.026,'rud':.036,'aster':.018}[k],.62)
            var.append(mesh('L'+k,*g_[:2],LM,g_[2]))
        if s['l'] in('shrub','maple'):t_=twigs(rg,rr*(.9 if k=='maple' else .85),.5 if k=='maple' else .3,7 if k=='maple' else 9);tv.append(mesh('T'+k,*t_[:2],BARK,t_[2]))
        if bl:
            if k=='peony':h_=heads(rg,rr,.31,9,.062,9,4,.3)
            elif k=='rose':h_=heads(rg,rr,.44,26,.034,7,3,.35)
            elif k=='hyd':
                h_=([],[],[])
                for i in range(11):
                    a=i*2.4;u=math.sqrt((i+.5)/11)*.9;cx,cy=rr*u*math.cos(a),rr*u*math.sin(a);cz=.34*math.sqrt(1-u*u*.9)
                    for j in range(60):
                        z=1-j/60*.95;q2=math.sqrt(1-z*z);b=j*2.4;flower(*h_,(cx+.085*q2*math.cos(b),cy+.085*q2*math.sin(b),cz+.07*z),.017,rg,4,.1)
            elif k=='phlox':
                h_=([],[],[])
                for i in range(12):
                    a=i*2.4;u=math.sqrt((i+.5)/12)*.9;cx,cy=rr*u*math.cos(a),rr*u*math.sin(a);cz=.35*math.sqrt(1-u*u*.9)
                    for j in range(22):
                        z=1-j/22;q2=math.sqrt(1-z*z);b=j*2.4;flower(*h_,(cx+.045*q2*math.cos(b),cy+.045*q2*math.sin(b),cz+.05*z),.018,rg,5,.1)
            elif k=='rud':h_=heads(rg,rr,.28,22,.046,12,1,-.08)
            elif k=='aster':h_=heads(rg,rr,.29,70,.022,11,1,.05)
            elif k=='tulip':h_=([],[],[]);[flower(*h_,(rg.uniform(-.04,.04),rg.uniform(-.04,.04),.2),.036,rg,6,1.1,2,.12) for _ in range(3)]
            elif k=='iris':h_=([],[],[]);[flower(*h_,(rr*.7*math.cos(i*2.4)*math.sqrt(i/7),rr*.7*math.sin(i*2.4)*math.sqrt(i/7),.45),.052,rg,6,-.15,2) for i in range(8)]
            elif k=='lav':g=spikes(rg,rr,130,.27,.02,rr*1.08,2);h_=g
            elif k=='grass':h_=spikes(rg,rr,46,.78,.036,rr*.92,4)
            elif k=='holly':h_=heads(rg,rr*.92,.5,90,.011,6,2,.6,.012)
            elif k=='hel':h_=heads(rg,rr*.85,.17,9,.034,5,1,.2)
            fv.append(mesh('F'+k,*h_[:2],FM,h_[2]))
    for ci,(cx,cy,sx,sy,n) in enumerate(s['at']):
        for i in range(n):
            q=jit(k,ci,i);col=sx>sy;t=(i+.5)/n*2-1 if n>1 else 0;j=q.uniform(-1,1);x,y=P(cx+(t if col else j)*sx,cy+(j if col else t)*sy);sc_=q.uniform(.86,1.14);rz=q.random()*6.28;w=q.randrange(nv)
            if var:put(var[w],x,y,.62 if k=='maple' else .02,sc_,rz)
            if tv:put(tv[w],x,y,0,sc_,rz,1.6 if k=='maple' else None)
            if fv:put(fv[w],x,y,.02,sc_,rz)
# ---------- ground ----------
def poly(pts,z,m,n=''):
    return put(mesh(n,[(x,y,z) for x,y in pts],[tuple(range(len(pts)))],m,[.5]),0,0)
SOIL=mat('soil','#2b2019','#4d3b2d',.95,14,.9)
v=[];f=[];NX,NY=300,130
for j in range(NY+1):
    for i in range(NX+1):
        x=-6.1+12.5*i/NX;y=-2.6+5.14*j/NY;v.append((x,y,.035*noise.noise((x*3.1,y*3.1,1))+.018*noise.noise((x*11,y*11,4))-.01))
for j in range(NY):
    for i in range(NX):a=j*(NX+1)+i;f.append((a,a+1,a+NX+2,a+NX+1))
put(mesh('soil',v,f,SOIL,None,True),0,0)
poly([(-9,-5),(9,-5),(9,5),(-9,5)],-.06,mat('out','#8d8a6c' if M in(12,1,2) else '#8b9a5c','#a5a183' if M in(12,1,2) else '#a3ae72',.95,5),'out')
def bez(segs,n=26):
    o=[]
    for p0,p1,p2,p3 in segs:
        for i in range(n):t=i/n;u=1-t;o.append(tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3)))
    return o
lw=bez([((262,214),(300,168),(420,160),(560,162)),((560,162),(760,166),(900,176),(940,214)),((940,214),(980,262),(1040,250),(1086,214)),((1086,214),(1150,174),(1214,196),(1214,262)),((1214,262),(1214,330),(1204,420),(1150,450)),((1150,450),(1080,486),(980,470),(880,474)),((880,474),(700,482),(520,494),(400,482)),((400,482),(310,474),(262,460),(262,420))])
LP=[P(*p) for p in lw]
def inside(x,y,pl):
    r=False;j=len(pl)-1
    for i in range(len(pl)):
        a,b=pl[i],pl[j]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:r=not r
        j=i
    return r
path=[P(*p) for p in bez([((262,330),(420,322),(500,392),(640,380)),((640,380),(790,366),(830,300),(940,322))],50)]
def pd(x,y):return min((x-a)**2+(y-b)**2 for a,b in path)**.5
pond=P(1010,330)
LC='#9a9a6a #b9b384 #7f8a50,#9a9a6a #b9b384 #7f8a50,#8d9a56 #aab86c,#6f9a3e #a2c25e,#5f9036 #94bb54,#588734 #8ab04e,#5d8334 #93aa50,#64813a #9aa656,#5f8538 #92aa54,#758c3f #a5ac60,#7d8248 #a49c62,#8b8c5c #adaa7c'.split(',')[M-1].split();LC=[soft(q,.66) for q in LC]
poly(LP,.015,mat('lawnbase','#%02x%02x%02x'%tuple(int(int(LC[0][i:i+2],16)*.62) for i in(1,3,5)),LC[0],.95,9),'lawn')
GM=mat('blade',LC[0],LC[1],.6,trans=.25);tu=[]
for q in range(5):
    v=[];f=[];rn=[]
    for _ in range(900):
        x,y=R.uniform(-.13,.13),R.uniform(-.13,.13);a=R.random()*6.28;h=R.uniform(.03,.055);l=R.uniform(.005,.03);i=len(v);w=.0042;px,py=-math.sin(a)*w,math.cos(a)*w;v+=[(x-px,y-py,0),(x+px,y+py,0),(x+l*math.cos(a),y+l*math.sin(a),h)];f.append((i,i+1,i+2));rn.append(R.random())
    tu.append(mesh('tuft',v,f,GM,rn))
y=-1.95
while y<1.7:
    x=-4.5
    while x<5.4:
        X,Y=x+R.uniform(-.05,.05),y+R.uniform(-.05,.05)
        if inside(X,Y,LP) and pd(X,Y)>.30 and ((X-pond[0])/.98)**2+((Y-pond[1])/.66)**2>1:put(R.choice(tu),X,Y,.015,1,R.random()*6.28)
        x+=.165
    y+=.165
# path: stone slabs in gravel
STO=mat('stone','#8f8573','#b5aa95',.8,16,.35);v=[];f=[]
n=len(path)
for i,(x,y) in enumerate(path):
    a=path[max(0,i-1)];b=path[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);nx,ny=-dy/l,dx/l;v+=[(x+nx*.25,y+ny*.25,.03),(x-nx*.25,y-ny*.25,.03)]
for i in range(n-1):f.append((2*i,2*i+1,2*i+3,2*i+2))
put(mesh('gravel',v,f,mat('gravel','#7d6d55','#b3a285',.95,60,1.0)),0,0)
def slab(x,y,w,h,rz,z=.05,m=STO,th=.05,bev=.012):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,h,th),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=2,affect='EDGES');me=bpy.data.meshes.new('slab');bm.to_mesh(me);bm.free();me.materials.append(m);o=put(me,x,y,z);o.rotation_euler=(0,0,rz);return o
d=0;last=path[0];nxt=.12
for i in range(1,n):
    d+=math.hypot(path[i][0]-last[0],path[i][1]-last[1]);last=path[i]
    if d>=nxt:
        a=path[i-1];b=path[min(n-1,i+1)];slab(last[0],last[1],R.uniform(.25,.31),R.uniform(.36,.42),math.atan2(b[1]-a[1],b[0]-a[0])+R.uniform(-.05,.05),.035);nxt+=.37
# terrace
for i in range(8):
    for j in range(4):
        c=R.choice(['#a39a88 #bdb3a0','#968d7b #b1a793','#aca391 #c4bba9']).split();slab(-6.08+.255+j*.505,1.92-.25-i*.47,.49,.455,0,.03,mat('t',*c,.75,12,.12),.08,.008)
# pond with a stone rim
W=bpy.data.materials.new('w');W.use_nodes=True;p=W.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=lin('#1c3a38');p.inputs['Roughness'].default_value=.03;nz=W.node_tree.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=7;b=W.node_tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.06;W.node_tree.links.new(nz.outputs[0],b.inputs['Height']);W.node_tree.links.new(b.outputs[0],p.inputs['Normal'])
poly([(pond[0]+.8*math.cos(a*.1047),pond[1]+.48*math.sin(a*.1047)) for a in range(60)],.045,W,'water')
BO=mat('boulder','#8f887b','#bdb5a6',.85,9,.5)
def boulder(x,y,s,z=0):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);o=R.random()*50
    for q in bm.verts:q.co*=1+.28*noise.noise(q.co*1.3+Vector((o,0,0)))
    me=bpy.data.meshes.new('bo');bm.to_mesh(me);bm.free();me.materials.append(BO);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));b=put(me,x,y,z,1);b.scale=(s*R.uniform(.9,1.4),s*R.uniform(.7,1),s*.6);b.rotation_euler=(0,0,R.random()*6)
for i in range(34):
    a=i/34*6.2832+R.uniform(-.05,.05);boulder(pond[0]+.86*math.cos(a),pond[1]+.54*math.sin(a),R.uniform(.05,.1),.03)
LI=mat('lily','#4f7f3a','#86ab5a',.4)
if 4<=M<=10:
    for i in range(9):
        a=R.uniform(2.2,4.6);u=R.uniform(.35,.8);r=R.uniform(.045,.075);cx,cy=pond[0]+.8*u*math.cos(a),pond[1]+.48*u*math.sin(a);st=R.random()*6;poly([(cx,cy)]+[(cx+r*math.cos(st+.3+t*.36),cy+r*math.sin(st+.3+t*.36)) for t in range(17)],.05,LI,'lily')
# fence, roof, furniture
FE=mat('fence','#6d5745','#8f755e',.8,20,.3)
def box(x0,y0,x1,y1,z0,z1,m):o=slab((x0+x1)/2,(y0+y1)/2,abs(x1-x0),abs(y1-y0),0,(z0+z1)/2,m,z1-z0,.004);return o
for y in(2.5,-2.58):
    for i in range(76):box(-6+i*.164,y,-6+i*.164+.15,y+.035,0,.62,FE)
for i in range(31):box(6.38,-2.55+i*.164,6.415,-2.55+i*.164+.15,0,.62,FE)
RO=[mat('r%d'%i,c,d,.8,18,.3) for i,(c,d) in enumerate([('#8a4630','#b0654a'),('#94503a','#bd7256'),('#7c3d2a','#a25a42')])]
tm=[]
for m in RO:
    v=[];f=[]
    for i in range(9):
        a=math.pi*i/8
        for x in(0,.36):v.append((x,-.066*math.cos(a),.04*math.sin(a)+x*.0-.10*x))
    for i in range(8):f.append((2*i,2*i+1,2*i+3,2*i+2))
    tm.append(mesh('tile',v,f,m,None,True))
for r_ in range(4):
    for j in range(48):
        o=put(R.choice(tm),-6.36-r_*.3+R.uniform(-.006,.006),-3.15+j*.134,.9+r_*.13);o.rotation_euler=(0,.30,0)
box(-7.6,-3.2,-6.2,3.3,.0,.78,mat('wall','#ddd3c2','#e9e1d3',.9,8));box(-6.12,-3.2,-6.02,3.3,.80,.86,mat('gut','#5f5a55','#6f6a64',.5,8))
WD=mat('teak','#8a5a38','#b98458',.6,22,.2);tx,ty=P(170,338)
def disc(x,y,r,z,h,m,n=48):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=h);me=bpy.data.meshes.new('d');bm.to_mesh(me);bm.free();me.materials.append(m);return put(me,x,y,z)
WH=mat('cloth','#e6ddcb','#f5eee0',.9,6);disc(tx,ty,.40,.40,.03,WD);disc(tx,ty,.03,.2,.4,WD)
CU=mat('cush','#5d6f52','#73866a',.9,30)
for i in range(4):
    a=i*math.pi/2+.35;cx,cy=tx+.58*math.cos(a),ty+.58*math.sin(a);o=slab(cx,cy,.30,.30,a,.24,WD,.03,.02);slab(cx,cy,.26,.26,a,.27,CU,.04,.03)
    for q in range(-6,7):
        b=a+q*.13;disc(tx+.58*math.cos(a)+.18*math.cos(b),ty+.58*math.sin(a)+.18*math.sin(b),.011,.33,.22,WD,8)
if M not in(12,1,2):
    for i,(x,y) in enumerate([(-.08,.06),(.12,-.1)]):disc(tx+x,ty+y,.06,.425,.012,mat('pl','#ece8df','#ffffff',.3,3))
    disc(tx+.02,ty+.17,.035,.46,.08,mat('jug','#b8c7cc','#d5e0e2',.2,3))
for x,y,r in((90+16,176,.13),(118+118,164,.10)):   # pots on the terrace
    X,Y=P(x,y);disc(X,Y,r,.12,.2,mat('pot','#a9603f','#c67f5b',.8,14));
    if leafcol('shrub') or 1:
        g_=dome(R,r*1.35,.2,420,.045,.02,.6);put(mesh('ol',*g_[:2],mat('olive','#6f7f5a','#a9b48e',.6,trans=.2),g_[2]),X,Y,.22)
# fallen leaves in autumn
if M in(10,11):
    lc=leafcol('maple');v=[];f=[];rn=[]
    for _ in range(900 if M==11 else 420):
        a=R.random()*6.28;u=R.random()**.6*1.9;x,y=P(1080,388);x+=u*math.cos(a);y+=u*math.sin(a)*.8
        if abs(y)<2.4 and x<6.3:leaf(v,f,(x,y,.07),(R.uniform(-.3,.3),R.uniform(-.3,.3),1),.06,.045,R.random()*6);rn.append(R.random())
    put(mesh('fall',v,f,mat('fall',*lc,.7),rn),0,0)
# ---------- light and camera ----------
el={12:17,1:18,2:25,3:36,4:46,5:53,6:56,7:55,8:49,9:40,10:30,11:21}[M]
su=bpy.data.lights.new('s','SUN');su.energy={12:3.4,1:3.6,2:3.8,11:3.6}.get(M,4.3);su.angle=.012;su.color=lin('#FFE2BC' if M in(10,11,12,1,2) else '#FFF0D8')[:3];o=bpy.data.objects.new('s',su);C.objects.link(o);o.rotation_euler=(math.radians(90-el)*.72,math.radians(90-el)*.72,0)
w=bpy.data.worlds.new('W');w.use_nodes=True;sc.world=w;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#BFD4EA');w.node_tree.nodes['Background'].inputs[1].default_value=.85
cm=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cm);C.objects.link(co);sc.camera=co;cm.sensor_width=36;cm.lens=60;H=12.6*60/36;tl=math.radians(9);co.location=(-.12,-H*math.sin(tl)-.05,H*math.cos(tl));co.rotation_euler=(tl,0,0)
sc.render.engine='CYCLES';sc.cycles.samples=SM;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.cycles.transparent_max_bounces=4;sc.render.use_persistent_data=False
sc.render.resolution_x=int(2000*K);sc.render.resolution_y=int(860*K);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.42 if M in(12,1) else .5
sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
