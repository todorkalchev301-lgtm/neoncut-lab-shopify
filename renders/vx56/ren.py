# ren.py <shot> <abs out> [scale] [samples]
import sys
S='/tmp/claude-0/s/904434158125/scratchpad/';H=S+'sv56/hotel.py';src=open(H).read();exec(src[:src.index('EXTRA=0')])
sys.path.insert(0,S+'vx56');import math,random,importlib
import numpy as np
sc.cycles.max_bounces=7;sc.cycles.diffuse_bounces=3
PX=100
SH={ # stage, camera, target, focal, res, sky, rot, sky strength, exposure, sun(az,el,energy,colour), lights
 's1':('1',(-38,-66,25),(21,-2,9.5),30,(2000,1125),'kloppenheim_06_puresky',PX,1.1,-.05,(247,35,5.0,'#FFDDB6'),0),
 's2':('2',(-38,-66,25),(21,-2,12.5),30,(2000,1125),'kloppenheim_06_puresky',PX,1.1,-.05,(247,35,5.0,'#FFDDB6'),0),
 's3':('3',(-38,-66,25),(21,-2,12.5),30,(2000,1125),'kloppenheim_06_puresky',PX,1.1,-.05,(247,35,5.0,'#FFDDB6'),0),
 's4':('4',(-38,-66,25),(21,-2,12.5),30,(2000,1125),'kloppenheim_06_puresky',PX,1.1,-.05,(247,35,5.0,'#FFDDB6'),0),
 'dusk':('4',(-30,-52,5),(22,-3,16.5),27,(2000,1125),'qwantani_dusk_2_puresky',40,.42,1.95,None,1.5),
 'duskp':('4',(-22,-58,7),(16,-3,19),31,(1000,1400),'qwantani_dusk_2_puresky',40,.42,1.55,None,1.5),
 'court':('4',(-3.4,-17,1.75),(30,-5.5,6.4),23,(1600,1100),'kloppenheim_06_puresky',PX,1.0,-.1,(232,40,3.4,'#FFE6C8'),.6),
 'detail':('4',(-24,-30,3.2),(4,0,12.5),52,(1200,1500),'kloppenheim_06_puresky',PX,1.1,.05,(240,38,3.6,'#FFE3C2'),.4),
 'steel':('2',(2,-32,2.2),(26,2,12.5),24,(1600,1100),'kloppenheim_06_puresky',PX,1.0,-.2,(247,35,3.4,'#FFE0BC'),0),
 'clad':('3',(-13,-21,7),(18,3,12.5),33,(1600,1100),'kloppenheim_06_puresky',PX,1.1,-.05,(247,35,5.0,'#FFDDB6'),0),
 'roof':('4',(28.5,-31,24),(50,3,18),30,(1600,1100),'belfast_sunset_puresky',150,.8,.5,(262,14,3.0,'#FFC992'),.7)}
SUN=(247,35,5.0,'#FFDDB6');SK='kloppenheim_06_puresky';MOD='mer'
SC2={ # module, state, ...
 'linden':('lin','4',(2,-31,2.3),(44,2,14.2),22,(2000,1125),SK,40,1.1,-.05,(218,33,5.4,'#FFDCB2'),1.2),
 'linden2':('lin','4',(9,-19,2.2),(22,0,14),34,(1200,1500),SK,40,1.1,-.05,(228,36,5.4,'#FFDCB2'),1.0),
 'linden3':('lin','4',(74,46,5),(38,14,9),27,(1600,1100),SK,100,1.2,.2,(330,38,4.6,'#FFE2BE'),.3),
 'northgate':('nor','4',(-22,-50,15),(58,6,4),27,(2000,1125),SK,40,1.0,-.1,(232,22,5.4,'#FFD0A0'),.8),
 'northgate2':('nor','5',(31.6,-2,2.1),(31.6,80,5.4),22,(1600,1100),SK,100,1.6,1.0,(200,60,3,'#FFF0DC'),1.6),
 'kestrel':('kes','4',(-30,-104,4.2),(2,0,15.5),29,(2000,1125),'belfast_sunset_puresky',250,.7,.1,(262,15,4.6,'#FFBE86'),.8),
 'kestrel2':('kes','4',(-52,-.6,2.95),(30,1.4,11),22,(1200,1500),SK,100,1.1,.1,(225,34,4.8,'#FFDDB6'),.3),
 'fbefore':('fou','1',(-9,-35,2.3),(27,2,10.8),23,(2000,1125),SK,220,1.0,.75,None,0),
 'fafter':('fou','4',(-9,-35,2.3),(27,2,10.8),23,(2000,1125),'qwantani_dusk_2_puresky',40,.42,1.5,None,1.5),
 'aster':('astr','4',(-11,-31,2.1),(24,2,10),24,(2000,1125),SK,70,1.1,-.02,(226,34,5.2,'#FFDFB8'),1.2),
 'aster2':('astr','4',(4,-13,1.8),(14,0,10),30,(1200,1500),SK,70,1.1,.05,(238,40,5.2,'#FFDDB6'),.4)}
if SHOT in SC2:MOD,*z=SC2[SHOT];SH[SHOT]=tuple(z)
st,cl,ct,fl,res,hd,hr,hs,ex,sun,lit=SH[SHOT];mer=importlib.import_module(MOD)
def glassm():
    m=bpy.data.materials.new('gl');m.use_nodes=True;t=m.node_tree;L=t.links.new;f=t.nodes.new('ShaderNodeFresnel');f.inputs[0].default_value=1.7;tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.80,.85,.84,1);g=t.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.015;g.inputs[0].default_value=(.93,.96,1,1);x=t.nodes.new('ShaderNodeMixShader')
    L(f.outputs[0],x.inputs[0]);L(tr.outputs[0],x.inputs[1]);L(g.outputs[0],x.inputs[2]);L(x.outputs[0],t.nodes['Material Output'].inputs[0]);return m
def em(n,c,e):
    r=emission_mat(n,c,e);return r[0] if isinstance(r,tuple) else r
tx=lambda n,s,c,mix,r,bmp,nm:(lambda m:(setattr(m,'name',nm),m)[1])(tex(n,s,c,mix,r,bmp))
def water():
    m=bpy.data.materials.new('wa');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=lin('#27424A');p.inputs['Roughness'].default_value=.06;p.inputs['IOR'].default_value=1.33
    c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,1.3,1);n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.8;n.inputs['Detail'].default_value=5;b_=t.nodes.new('ShaderNodeBump');b_.inputs['Strength'].default_value=.22;b_.inputs['Distance'].default_value=.4
    t.links.new(c.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector']);t.links.new(n.outputs[0],b_.inputs['Height']);t.links.new(b_.outputs[0],p.inputs['Normal']);return m
M=dict(water=water(),brk=tx('brick_wall_003',2.6,'#B08A6C',.35,.92,.9,'brk'),old=tx('red_brick_03',3.0,'#7A5B4C',.35,.95,1.0,'old'),oldc=tx('red_brick_03',3.0,'#A06A50',.18,.9,.9,'oldc'),rib=plain('rib','#D9DBD8',.45,.3),rib2=plain('rib2','#2B333A',.45,.3),blue=plain('blue','#28506E',.5),orange=plain('orange','#C75B22',.5),carton=plain('carton','#B08A5E',.85),film=plain('film','#C9CED0',.25),polish=tx('concrete_pavement',9,'#A9A79F',.6,.16,.1,'polish'),
 trailer=plain('trailer','#E9EAE8',.4),awn=plain('awn','#7A3526',.85),awn2=plain('awn2','#2F4A40',.85),board=tx('oak_wood_planks',2.0,'#8B7A60',.6,.9,.5,'board'),weed=plain('weed','#5E6335',.95),rust=plain('rust','#5B3A28',.85,.2),fin=tx('oak_wood_planks',3.2,'#A58E6E',.72,.6,.4,'fin'),bark2=plain('b2','#5B4D40',.95),grav=tx('aerial_grass_rock',9,'#59683A',.5,.95,.8,'grav'),wht=plain('wht','#ECEAE4',.45,.1),
 pre=tx('concrete_wall_008',5,'#D8D2C6',.72,.82,.5,'pre'),conc=tx('concrete_wall_008',4.2,'#A9A59D',.35,.88,.9,'conc'),slab=tx('concrete_wall_008',6,'#B4B0A8',.5,.8,.4,'slab'),glass=glassm(),brz=plain('brz','#3A2E24',.38,.75),
 galv=plain('galv','#9DA3A6',.42,.8),steel=plain('steel','#8E3322',.55,.1),lite=em('lite','#FFD9A6',14*lit if lit else .6),liteoff=plain('lo','#E8E6E0',.5),white=plain('white','#E9E6DF',.85),desk=plain('desk','#B59A78',.6),dark=plain('dark','#23262A',.6),blind=plain('blind','#CFC9BC',.9),
 wood=tx('oak_wood_planks',2.6,'#A5774A',.45,.55,.4,'wood'),roof=plain('roof','#8D8B86',.95),roof2=plain('roof2','#8A8883',.9),pv=plain('pv','#141B29',.2,.3),plank=tx('oak_wood_planks',2.2,'#B08C5E',.5,.8,.4,'plank'),form=plain('form','#C49A4A',.7),asph2=plain('a2','#6B6A67',.9),rebar=plain('rebar','#6A4636',.7,.5),
 crane=plain('crane','#D9A21C',.45),hoard=plain('hoard','#E3E1DB',.6),cabin=plain('cabin','#D7DAD9',.5),mud=tx('brown_mud_03',7,'#9A8468',.45,.95,1.2,'mud'),pave=tx('large_floor_tiles_02',3.6,'#B7B2A8',.55,.75,.5,'pave'),asph=tx('asphalt_02',6,'#5A5957',.35,.9,.6,'asph'),kerb=plain('kerb','#B9B6AE',.85),line=plain('line','#E6E4DE',.8),
 track=tx('concrete_pavement',5,'#A39A8B',.4,.9,.6,'track'),cont=plain('cont','#3E5A66',.5,.2),fence=plain('fence','#C8542C',.5),ground=tx('concrete_pavement',9,'#9A978F',.6,.9,.3,'ground'),soil=plain('soil','#4A3A2C',.95),lawn=plain('lawn','#4E6A2C',.95),nb1=tx('red_brick_03',3.4,'#A98A76',.45,.9,.6,'nb1'),nb2=tx('white_plaster_02',5,'#CFC8BA',.7,.9,.3,'nb2'),nb3=tx('concrete_wall_008',5,'#A7A49D',.55,.9,.4,'nb3'),win=plain('win','#1C242B',.06,.2),winon=em('winon','#FFBE78',.95 if lit>1.3 else .12) if lit else plain('winon','#26303A',.06,.2))
F=np.array([[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])
V={};Q={}
def add(m,vs,fs):
    v=V.setdefault(m,[]);n=sum(len(a) for a in v);v.append(np.array(vs,float));Q.setdefault(m,[]).append(np.array(fs)+n)
cnt={}
def push(m,vs,fs):
    n=cnt.get(m,0);V.setdefault(m,[]).append(np.array(vs,float));Q.setdefault(m,[]).extend([[i+n for i in f] for f in fs]);cnt[m]=n+len(vs)
for e in mer.E:
    if st not in e[1]:continue
    if e[0]=='b':
        (a,b_,c),(d,f,g)=e[3],e[4];push(e[2],[(a,b_,c),(d,b_,c),(d,f,c),(a,f,c),(a,b_,g),(d,b_,g),(d,f,g),(a,f,g)],F.tolist())
    elif e[0]=='l':
        p,q=Vector(e[3]),Vector(e[4]);d=(q-p).normalized();u=d.cross(Vector((0,0,1)));u=u.normalized() if u.length>1e-3 else Vector((1,0,0));w=u.cross(d);u=u*e[5]/2;w=w*e[6]/2
        push(e[2],[tuple(x) for x in(p-u-w,p+u-w,p+u+w,p-u+w,q-u-w,q+u-w,q+u+w,q-u+w)],F.tolist())
    else:
        _,_,m,x,y,r,z0,z1=e;n=20;push(m,[(x+r*math.cos(i*2*math.pi/n),y+r*math.sin(i*2*math.pi/n),z) for z in(z0,z1) for i in range(n)],[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]+[list(range(n))[::-1],list(range(n,2*n))])
for m in V:
    me=bpy.data.meshes.new(m);me.from_pydata(np.concatenate(V[m]).tolist(),[],Q[m]);me.materials.append(M[m]);o=bpy.data.objects.new(m,me);sc.collection.objects.link(o)
# trees: trunk, branches, leaves as instanced sprigs
def leafmat(n,c1,c2):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;L=t.links.new;p=t.nodes['Principled BSDF'];oi=t.nodes.new('ShaderNodeObjectInfo');r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=lin(c1);r.color_ramp.elements[1].color=lin(c2);L(oi.outputs['Random'],r.inputs[0]);L(r.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.55
    tl=t.nodes.new('ShaderNodeBsdfTranslucent');L(r.outputs[0],tl.inputs[0]);x=t.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=.35;L(p.outputs[0],x.inputs[1]);L(tl.outputs[0],x.inputs[2]);L(x.outputs[0],t.nodes['Material Output'].inputs[0]);return m
lf=[leafmat('l1','#33491F','#6B8038'),leafmat('l2','#41542A','#8A9247')];bark=plain('bark','#5B4D40',.95);sp=[]
rr=random.Random(3)
for mi in range(2):
    for k in range(3):
        vs=[];fs=[]
        for i in range(26):
            a=[rr.gauss(0,1) for _ in range(3)];n=math.sqrt(sum(q*q for q in a))or 1;d=rr.random()**.5*.42;c0=Vector([q/n*d for q in a]);u=Vector([rr.gauss(0,1) for _ in range(3)]).normalized();v=u.cross(Vector([rr.gauss(0,1) for _ in range(3)])).normalized();s=rr.uniform(.075,.12);q=len(vs)
            vs+=[tuple(c0-u*s*1.35),tuple(c0-v*s*.62),tuple(c0+u*s*1.35),tuple(c0+v*s*.62)];fs.append((q,q+1,q+2,q+3))
        me=bpy.data.meshes.new('sp');me.from_pydata(vs,[],fs);me.materials.append(lf[mi]);sp.append(me)
NN=[0]
def tree(x,y,h,r,sd,z):
    g=random.Random(sd);tr=h*.30;tv=[];tf=[]
    def limb(p,q,a,b_):
        d=(q-p).normalized();u=d.cross(Vector((.3,.2,1))).normalized();w=u.cross(d);n=len(tv)
        for c_,s in((p,a),(q,b_)):
            for i in range(6):t_=i*math.pi/3;tv.append(tuple(c_+u*math.cos(t_)*s+w*math.sin(t_)*s))
        for i in range(6):tf.append((n+i,n+(i+1)%6,n+6+(i+1)%6,n+6+i))
    b0=Vector((x,y,z));t0=b0+Vector((0,0,tr));limb(b0,t0,h*.016,h*.012);cen=b0+Vector((0,0,h*.64))
    lob=[]
    for i in range(9):
        a=i*2.4+g.random();e=g.uniform(-.55,1);R_=r*g.uniform(.55,.78);p=cen+Vector((math.cos(a)*R_*math.sqrt(max(0,1-e*e*.8)),math.sin(a)*R_*math.sqrt(max(0,1-e*e*.8)),e*h*.25));limb(t0,p,h*.007,h*.002);lob.append((p,r*g.uniform(.34,.5)))
    lob.append((cen,r*.55));m0=3*(sd%2)
    if h<3:lob=[(b0+Vector((g.uniform(-.7,.7),g.uniform(-.7,.7),h*.35)),.6) for _ in range(5)];tv.clear();tf.clear()
    for p,q in lob:
        far=SHOT=='northgate' and math.hypot(x-cl[0],y-cl[1])>95
        for i in range(int((210 if y>-60 else 90)*(1 if h>3 else .35)*(.16 if far else 1))):
            a=[g.gauss(0,1) for _ in range(3)];n=math.sqrt(sum(k*k for k in a));d=q*(g.random()**.33);NN[0]+=1;o=bpy.data.objects.new('s%d'%NN[0],sp[m0+i%3]);o.location=p+Vector((a[0]/n*d,a[1]/n*d,a[2]/n*d*.8));o.rotation_euler=[g.uniform(0,6.28) for _ in range(3)];s=g.uniform(.8,1.35)*(h/9 if h>3 else .5)*(2.3 if far else 1);o.scale=(s,s,s);sc.collection.objects.link(o)
    if tv:
        me=bpy.data.meshes.new('tr');me.from_pydata(tv,[],tf);me.materials.append(bark);sc.collection.objects.link(bpy.data.objects.new('tr',me))
for t in mer.T:
    if st in t[0]:tree(*t[1:])
# lawn blades near the courtyard camera
w=bpy.data.worlds.new('W');w.use_nodes=True;sc.world=w;t=w.node_tree;bg=t.nodes['Background'];e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(S+'vx56/h/'+hd+'.hdr');c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(hr));t.links.new(c.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=hs;sc.view_settings.exposure=ex
if SHOT in('dusk','duskp','fafter','court2'):    # blue hour: a clear gradient with a little of the photographed sky in it
    sx=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(c.outputs['Generated'],sx.inputs[0]);rp=t.nodes.new('ShaderNodeValToRGB');t.links.new(sx.outputs[2],rp.inputs[0]);cr=rp.color_ramp;cr.elements[0].position=0;cr.elements[0].color=lin('#E9BE9C');cr.elements[1].position=1;cr.elements[1].color=lin('#1D3158')
    for q_,k_ in((.09,'#C3AFB4'),(.24,'#7188B2'),(.5,'#3C5688')):cr.elements.new(q_).color=lin(k_)
    mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['Factor'].default_value=.14;t.links.new(rp.outputs[0],mx.inputs['A']);t.links.new(e.outputs[0],mx.inputs['B']);t.links.new(mx.outputs['Result'],bg.inputs[0]);bg.inputs[1].default_value=.30
if sun:
    az,el,en,col=sun;q=bpy.data.lights.new('s','SUN');q.energy=en;q.color=lin(col)[:3];q.angle=math.radians(.9);o=bpy.data.objects.new('s',q);sc.collection.objects.link(o);d=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el))));o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('c');cd.lens=fl;cd.sensor_width=36;cd.sensor_fit='HORIZONTAL';cd.clip_end=900;o=bpy.data.objects.new('c',cd);o.location=cl;v=Vector(ct)-Vector(cl);o.rotation_euler=v.to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o
if SHOT in('dusk','duskp','detail','court','steel','clad') or (SHOT in SC2 and SHOT!='northgate'):    # keep verticals straight
    pit=math.atan2(v.z,math.hypot(v.x,v.y));o.rotation_euler=Vector((v.x,v.y,0)).to_track_quat('-Z','Y').to_euler();cd.shift_y=math.tan(pit)*fl/36
bpy.context.scene.cycles.use_denoising=True
sc.render.resolution_x,sc.render.resolution_y=res;sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
