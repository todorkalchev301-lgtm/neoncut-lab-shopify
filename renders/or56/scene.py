import sys,math,random
S='/tmp/claude-0/s/904434158125/scratchpad/';sys.path.insert(0,S+'blender')
import bpy,mathutils
from mathutils import noise,Vector
from nc3d import *
D=S+'or56/'
N,V,OUT=sys.argv[1:4];SC=float(sys.argv[4]) if len(sys.argv)>4 else 1
R={'hero':(2400,1350),'duo':(1600,1100),'trio':(1100,1500)}.get(N,(1000,1250))
sc=reset((int(R[0]*SC),int(R[1]*SC)),samples=int(72 if SC>.9 else 32),frames=1)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.25
w=bpy.data.worlds.new('w');w.use_nodes=True;bpy.context.scene.world=w;nt=w.node_tree;e=nt.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(D+'ph/brown_photostudio_02.hdr');nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.42
def tex(n,scale,rough=1,nor=.6,tint=None,rot=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,)*3;mp.inputs['Rotation'].default_value=(0,0,rot);t.links.new(co.outputs['UV'],mp.inputs[0])
    def im(s,nc):
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+f'ph/{n}_{s}.jpg')
        if nc:i.image.colorspace_settings.name='Non-Color'
        t.links.new(mp.outputs[0],i.inputs[0]);return i
    d=im('diff',0).outputs[0]
    if tint:
        x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MIX';x.inputs[0].default_value=tint[1];t.links.new(d,x.inputs[6]);x.inputs[7].default_value=lin(tint[0]);d=x.outputs[2]
    t.links.new(d,b.inputs['Base Color']);t.links.new(im('rough',1).outputs[0],b.inputs['Roughness'])
    nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs[0].default_value=nor;t.links.new(im('nor',1).outputs[0],nm.inputs[1]);t.links.new(nm.outputs[0],b.inputs['Normal']);return m
bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,0));fl=bpy.context.object;assign(fl,tex('oak_veneer_01',9,rot=math.pi/2))
bpy.ops.mesh.primitive_plane_add(size=30,location=(0,3.0,10),rotation=(math.pi/2,0,0));assign(bpy.context.object,tex('beige_wall_001',5,nor=.9,tint=('#C9B8A4',.62)))
def bagmat(k):
    m=bpy.data.materials.new(k);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+k+'.png');i.extension='EXTEND';t.links.new(i.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62
    co=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.4;n.inputs['Detail'].default_value=2;n.inputs['Distortion'].default_value=.5;v=t.nodes.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=130;t.links.new(co.outputs['Object'],n.inputs['Vector']);t.links.new(co.outputs['Object'],v.inputs['Vector'])
    a=t.nodes.new('ShaderNodeBump');a.inputs['Strength'].default_value=.3;a.inputs['Distance'].default_value=.09;c=t.nodes.new('ShaderNodeBump');c.inputs['Strength'].default_value=.10;c.inputs['Distance'].default_value=.01;t.links.new(n.outputs[0],a.inputs['Height']);t.links.new(v.outputs[0],c.inputs['Height']);t.links.new(a.outputs[0],c.inputs['Normal']);t.links.new(c.outputs[0],b.inputs['Normal']);return m
def bag(k,x=0,y=0,rz=0,s=1.0,seed=1):
    H,W,DP=2.62,1.62,.88;nu,nv=200,190;vs=[];fs=[];uvv=[]
    for j in range(nv+1):
        v=j/nv;z=v*H;t=max(0,(v-.60)/.31);t=min(1,t);t=t*t*(3-2*t);d=DP*(1-t)+.035*t;ww=W*(1+.03*t)
        fold=0.0
        for i in range(nu):
            a=2*math.pi*i/nu;c,sn=math.cos(a),math.sin(a);n=6.5-3.4*t;r=(abs(c)**n+abs(sn)**n)**(-1/n);px=r*c*ww/2;py=r*sn*d/2
            puff=math.sin(math.pi*min(1,v/.9))**.7;py*=1+.13*puff*(1-abs(px/(ww/2))**2)
            g=abs(px)/(ww/2)
            if g>.94:px*=1-.12*(1-t*.6)*max(0,1-abs(py)/(d/2+1e-4))*min(1,v*5)
            q=Vector((px*1.6+seed*7.3,py*1.5+(3 if sn>0 else 0),z*1.25));e=noise.noise(q)*.05+abs(noise.noise(q*2.6+Vector((0,0,seed))))*.045*(.25+t);k2=1-abs(2*v-1)**8;py+=math.copysign(e,sn)*k2*.8;px+=noise.noise(q+Vector((9,9,9)))*.016*k2
            if v>.93:py+=.012*math.sin((v-.93)*260)
            vs.append((px*s,py*s,z*s));uvv.append((min(.998,max(.002,px/(W*1.02)+.5)) if sn<0 else .03,v if sn<0 else .97*v*.2))
    for j in range(nv):
        for i in range(nu):
            a=j*nu+i;b=j*nu+(i+1)%nu;fs.append((a,b,b+nu,a+nu))
    fs.append(tuple(range(nu))[::-1]);fs.append(tuple(nv*nu+i for i in range(nu)));me=bpy.data.meshes.new(k);me.from_pydata(vs,[],fs);uv=me.uv_layers.new()
    for l in me.loops:uv.data[l.index].uv=uvv[l.vertex_index]
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(k,me);bpy.context.collection.objects.link(o);o.location=(x,y,0);o.rotation_euler=(0,0,rz);assign(o,bagmat(k));return o
bm=material('Bean','#3B2115',rough=.38,coat=.35)
def mkbean(sd):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=22,radius=1);o=bpy.context.object
    for v in o.data.vertices:
        c=v.co;c.x*=.088;c.y*=.063;c.z*=.044
        if c.z<0:c.z*=.55
        g=math.exp(-((c.y-.008*math.sin(c.x*34+sd))/.0085)**2)
        if c.z>0:c.z-=.024*g
        c.z+=noise.noise(c*38+Vector((sd,0,0)))*.0025
    for p in o.data.polygons:p.use_smooth=True
    assign(o,bm);o.location=(0,-60,0);return o
def beans(n,pos,avoid,seed=3):
    random.seed(seed);P=[mkbean(i) for i in range(4)];put=[];tr=0
    while len(put)<n and tr<n*80:
        tr+=1;x,y=pos(random)
        if any(((x-a)/ra)**2+((y-b)/rb)**2<1 for a,b,ra,rb in avoid) or any((x-a)**2+(y-b)**2<.125**2 for a,b in put):continue
        put.append((x,y));o=bpy.data.objects.new('b',random.choice(P).data);bpy.context.collection.objects.link(o);s=random.uniform(.9,1.12);o.scale=(s,)*3;up=random.random()<.62;o.location=(x,y,.024 if up else .04);o.rotation_euler=(random.uniform(-.25,.25)+(0 if up else math.pi),random.uniform(-.2,.2),random.uniform(0,6.28))
def lathe(P,name,mat,loc,seg=96):
    vs=[];fs=[]
    for r,z in P:
        for i in range(seg):a=2*math.pi*i/seg;vs.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(P)-1):
        for i in range(seg):a=j*seg+i;b=j*seg+(i+1)%seg;fs.append((a,b,b+seg,a+seg))
    fs.append(tuple(range(seg))[::-1]);me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.location=loc;assign(o,mat);m=o.modifiers.new('s','SUBSURF');m.levels=1;m.render_levels=1;return o
def cup(x,y,s=1.0,col='#E9E2D6'):
    g=material('Glaze',col,rough=.32,coat=.5,bump=.25,bump_scale=14);P=[(.001,.0),(.24,.0),(.26,.02),(.31,.10),(.36,.26),(.385,.44),(.39,.56),(.375,.57),(.362,.55),(.355,.44),(.33,.27),(.28,.12),(.001,.09)]
    o=lathe(P,'cup',g,(x,y,0));o.scale=(s,)*3;c=lathe([(.001,.0),(.345,.0),(.35,.006)],'cof',material('Coffee','#1E0D06',rough=.06,coat=1),(x,y,.44*s));c.scale=(s,)*3
sun=bpy.data.lights.new('sun','SUN');sun.energy=5.2;sun.angle=.022;sun.color=lin('#FFE9CF')[:3];so=bpy.data.objects.new('sun',sun);bpy.context.collection.objects.link(so)
# window: the sun comes in from the left front through panes, so the wall keeps a soft patch of light
el,az=math.radians(38),math.radians(-52);so.rotation_euler=(math.radians(90)-el,0,az)
dirv=(so.rotation_euler.to_matrix()@Vector((0,0,1)))
def bar(u,v,wu,wv,c0=Vector((0,.5,1.3))):
    z=dirv;x=Vector((0,0,1)).cross(z).normalized();y=z.cross(x);bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.matrix_world=mathutils.Matrix.Translation(c0+z*9+x*u+y*v)@mathutils.Matrix((x,y,z)).transposed().to_4x4()@mathutils.Matrix.Diagonal((wu,wv,.05,1));o.visible_camera=False;o.visible_glossy=False;o.visible_diffuse=False
WX,WY=(5.2,2.9) if N in('hero','trio') else (2.0,2.3)
for s_ in(-1,1):bar(s_*(WX+10),0,20,60);bar(0,s_*(WY+10),60,20)
for u in ((-WX/3,WX/3) if N=='hero' else (.55,)):bar(u,0,.16,60)
bar(0,WY*.32,60,.14)
if N=='hero':
    X=[('cerrado',-4.45,.30,.12),('guji',-2.70,-.02,.05),('huila',-.95,.34,-.03),('nyeri',.82,.0,.03),('antigua',2.58,.32,-.07),('house',4.32,-.02,-.13)]
    for i,(k,x,y,r) in enumerate(X):bag(k,x,y,r,1,i+1)
    beans(110,lambda R:(R.gauss(3.5,.7),R.gauss(-1.45,.28)),[(x,y,1.0,.72) for _,x,y,_ in X]+[(2.2,-1.5,.45,.45)]);cup(2.2,-1.5,1.05)
    camera((0,-17.4,2.9),(0,0,2.72),lens=56)
elif N=='trio':
    bag('antigua',-1.5,.75,.14,1,5);bag('guji',1.55,.7,-.14,1,2);bag('huila',.02,-.25,.02,1,3);beans(60,lambda R:(R.gauss(-1.0,.35),R.gauss(-1.0,.2)),[(.02,-.25,1,.72)]);cup(1.25,-.95);camera((0,-11.2,2.5),(.05,0,2.0),lens=57)
elif N=='duo':
    bag('huila',-.9,.3,.16,1,3);bag('antigua',.95,.05,-.10,1,5);beans(70,lambda R:(R.gauss(-.2,.5),R.gauss(-1.1,.2)),[(.95,-1.15,.5,.5)]);cup(.95,-1.15);camera((-.6,-8.2,2.3),(0,0,1.15),lens=52)
else:
    if V=='a':bag(N,0,.15,.05,1,len(N));beans(34,lambda R:(R.gauss(.78,.34),R.gauss(-.95,.2)),[(0,.15,.98,.7)],len(N)+5);camera((0,-9.4,1.75),(0,0,1.29),lens=78)
    else:bag(N,.15,.2,-.5,1,len(N));beans(60,lambda R:(R.gauss(-.55,.34),R.gauss(-.85,.22)),[(.15,.2,1.05,.85),(.75,-1.0,.46,.46)],len(N)+5);cup(.75,-1.0);camera((-1.9,-6.0,2.9),(.1,-.1,1.0),lens=60)
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('WROTE',OUT)
