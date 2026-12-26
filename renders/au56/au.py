# au.py <shot> <abs out> [scale] [samples] : AUREL, coloured glass in low sun. Everything here is our own model.
import bpy,sys,math,random,bmesh
from mathutils import Vector,Matrix
sys.path.insert(0,'/tmp/claude-0/s/904434158125/scratchpad/blender');from nc3d import *
SHOT,OUT=sys.argv[1:3];SC=float(sys.argv[3]) if len(sys.argv)>3 else 1;SM=int(sys.argv[4]) if len(sys.argv)>4 else 80
D='/tmp/claude-0/s/904434158125/scratchpad/au56/'
sc=reset((1200,1500),SM);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.cycles.max_bounces=14;sc.cycles.transmission_bounces=12;sc.cycles.transparent_max_bounces=24;sc.cycles.adaptive_threshold=.03;sc.cycles.sample_clamp_indirect=8
SH={'#F2B53A':'#FFDC7E','#EE9A93':'#FFA79E','#E8632F':'#FFA05C','#8DC3DC':'#93D2F2','#B9A2DA':'#C6AFF0','#8FAE4C':'#C4DC6A','#9B3F63':'#E07FA6','#C2476A':'#F08CAA'}
def glass(n,col,sh=None,ior=1.46,rough=.0,dens=1):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;L=t.links.new;ou=t.nodes['Material Output'];b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=tuple(v**.42 for v in lin(col)[:3])+(1,);b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=rough;b.inputs['IOR'].default_value=ior
    tr=t.nodes.new('ShaderNodeBsdfTransparent');lw=t.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.3;mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';c=lin(SH.get(col,col));mx.inputs[6].default_value=tuple(max(v,.02)**.29 for v in c[:3])+(1,);mx.inputs[7].default_value=tuple(max(v,.02)**.48*.95 for v in c[:3])+(1,);L(lw.outputs[1],mx.inputs[0]);L(mx.outputs[2],tr.inputs[0])
    lp=t.nodes.new('ShaderNodeLightPath');x=t.nodes.new('ShaderNodeMixShader');L(lp.outputs['Is Shadow Ray'],x.inputs[0]);L(b.outputs[0],x.inputs[1]);L(tr.outputs[0],x.inputs[2]);L(x.outputs[0],ou.inputs[0]);return m
def lathe(pr,m,n=128):
    vs=[];fs=[];me=bpy.data.meshes.new('l')
    for r,z in pr:
        for i in range(n):a=2*math.pi*i/n;vs.append((r*math.cos(a),r*math.sin(a),z))
    for k in range(len(pr)-1):
        for i in range(n):fs.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    me.from_pydata(vs,[],fs);g=bmesh.new();g.from_mesh(me);bmesh.ops.remove_doubles(g,verts=g.verts,dist=1e-6);bmesh.ops.recalc_face_normals(g,faces=g.faces);g.to_mesh(me);o=bpy.data.objects.new('l',me);sc.collection.objects.link(o);[setattr(p,'use_smooth',True) for p in me.polygons];return assign(o,m)
def rc(r,z0,z1,b=.004,k=8,b2=None):
    """outer profile of a rounded cylinder from the axis at the bottom to the axis at the top"""
    b2=b2 or b;p=[(0,z0)]
    for i in range(k+1):a=math.pi/2*i/k;p.append((r-b+b*math.sin(a),z0+b-b*math.cos(a)))
    for i in range(k+1):a=math.pi/2*i/k;p.append((r-b2+b2*math.cos(a),z1-b2+b2*math.sin(a)))
    p.append((0,z1));return p
brass=material('brass','#C6A15B',.22,1.0);ivory=material('ivory','#F0EADD',.38,coat=.3);rub=material('rub','#2A2326',.5);steel=material('st','#D8D6D2',.25,1.0)
def label(txt,r,z,w,inv=False,h=None,flat=None,ry=0):
    W=1000;H=700
    fn=D+'lab-'+txt[0].replace(' ','')+('i' if inv else '')+'.png'
    h=h or w*H/W;n=40;vs=[];fs=[];uv=[]
    for a in range(n+1):
        for b in(0,1):
            u=a/n
            if flat is None:t=(u-.5)*w/r-math.pi/2;vs.append(((r+.00025)*math.cos(t),(r+.00025)*math.sin(t),z+(b-.5)*h))
            else:vs.append(((u-.5)*w,flat,z+(b-.5)*h))
    for a in range(n):fs.append((2*a,2*a+2,2*a+3,2*a+1))
    me=bpy.data.meshes.new('lab');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices:v=me.loops[li].vertex_index;ul.data[li].uv=(v//2/n,v%2)
        p.use_smooth=True
    o=bpy.data.objects.new('lab',me);sc.collection.objects.link(o);m=bpy.data.materials.new('lab');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];x=t.nodes.new('ShaderNodeTexImage');x.image=bpy.data.images.load(fn);t.links.new(x.outputs[0],b.inputs['Base Color']);t.links.new(x.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.5
    if not inv:b.inputs['Emission Color'].default_value=(1,1,1,1);b.inputs['Emission Strength'].default_value=.12
    return assign(o,m)
def shell(r,h,neck,nz,col,wall=.0045,base=.008,shoulder=None,fill=.86,liq=None,sh=None):
    """thick glass bottle with liquid. returns top z"""
    s=shoulder or .012;k=10;o=[(0,0),(r-.004,0)]+[(r-.004+.004*math.sin(math.pi/2*i/6),.004-.004*math.cos(math.pi/2*i/6)) for i in range(1,7)]
    o+=[(neck+(r-neck)*math.cos(math.pi/2*i/k),h-s+s*math.sin(math.pi/2*i/k)) for i in range(k+1)]+[(neck,nz)]
    ri=r-wall;ni=neck-.002;inn=[(ni,nz)]+[(ni+(ri-ni)*math.cos(math.pi/2*i/k),h-s-.002+(s-.002)*math.sin(math.pi/2*i/k)) for i in range(k,-1,-1)]+[(ri,base+.004),(ri-.004,base),(0,base)]
    g=glass('g'+col,col,sh);lathe(o+inn,g);z=base+(h-base)*fill;q=ri-.0002
    lathe([(0,base+.0003),(q-.004,base+.0003),(q,base+.0043),(q,min(z,h-s)),(0,min(z,h-s))],glass('q'+col,liq or col,liq or col,1.36));return nz
def pump(z,r):
    lathe(rc(r,z-.012,z+.010,.0015),brass);lathe(rc(.0055,z+.010,z+.034,.001),brass);lathe(rc(.0125,z+.034,z+.046,.003),brass);bpy.ops.mesh.primitive_cylinder_add(radius=.0042,depth=.044,location=(.022,0,z+.0405),rotation=(0,math.pi/2,0));o=bpy.context.object;assign(o,brass);smooth(o,.0008,2);bpy.ops.mesh.primitive_cylinder_add(radius=.0034,depth=.010,location=(.041,0,z+.036));assign(bpy.context.object,brass)
def dropper(z,r,hh,g=True):
    lathe(rc(r,z-.012,z+.006,.0012),brass);bl=[(0,z+.006),(r*.72,z+.006),(r*.74,z+.012),(r*.60,z+.02),(r*.60,z+.034),(r*.5,z+.043),(r*.25,z+.047),(0,z+.048)];lathe(bl,ivory);lathe([(0,.016),(.0012,.016),(.0026,.026),(.0026,z)],glass('pip','#F6F3EE'))
def rbox(a,b,c,m,bev):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(scale=True);o.location.z=c/2;md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=10;[setattr(p,'use_smooth',True) for p in o.data.polygons];return assign(o,m)
COL={'cleanser':'#F2B53A','serum':'#EE9A93','daycream':'#8DC3DC','oil':'#9B3F63','cream':'#B9A2DA','mask':'#8FAE4C','hand':'#F08A5C','soap':'#D9617A','candle':'#E8632F'}
def make(k,v=0):
    c=COL[k]
    if k=='cleanser':z=shell(.034,.150,.014,.163,c,base=.011);pump(z,.0165);label(['cleanser','200 ml'],.034,.074,.052)
    if k=='serum':z=shell(.0205,.066,.0095,.077,c,base=.010);dropper(z,.0125,.03);label(['serum','30 ml'],.0205,.035,.033)
    if k=='daycream':
        z=shell(.021,.098,.016,.104,c,base=.010,shoulder=.006,liq='#CFE6F0');lathe(rc(.021,z-.002,z+.036,.0025),brass);label(['day cream','50 ml'],.021,.052,.034)
    if k=='oil':
        r=.031;g=glass('go',c);o=[(0,0),(.016,0),(.019,.001)]+[(r*math.sin(a),.030-r*math.cos(a)) for a in[.72+i*(2.42-.62)/26 for i in range(27)]]+[(.0095,.062),(.0095,.074),(.0078,.074),(.0078,.060)]+[((r-.004)*math.sin(a),.0305-(r-.0045)*math.cos(a)) for a in[2.55-i*(2.0)/22 for i in range(23)]]+[(0,.0085)]
        lathe(o,g);q=r-.0043;lathe([(0,.0088)]+[(q*math.sin(a),.0305-(q-.0003)*math.cos(a)) for a in[.55+i*1.45/18 for i in range(19)]]+[(0,.0305-(q-.0003)*math.cos(2.0))],glass('qo','#9B3F63',None,1.4));dropper(.074,.0125,.03);label(['night oil','30 ml'],.0312,.031,.036)
    if k=='cream':z=shell(.036,.044,.031,.050,c,wall=.006,base=.011,shoulder=.005,liq='#EDE6F5');lathe(rc(.0365,.046,.066,.003),brass);label(['velvet cream','50 ml'],.036,.024,.043,h=.0300)
    if k=='mask':z=shell(.042,.036,.037,.041,c,wall=.006,base=.009,shoulder=.004,liq='#A9BF72');lathe(rc(.0425,.037,.049,.003),ivory);label(['clay mask','75 ml'],.042,.0195,.040,h=.0280)
    if k=='hand':
        n=96;K=40;vs=[];fs=[];H=.118
        for i in range(K+1):
            u=i/K;e=u**1.5;a=.0195*(1-e)+.0305*e;b=.0195*(1-u**1.25)+.0006
            for j in range(n):t=2*math.pi*j/n;vs.append((a*math.cos(t),b*math.sin(t),.030+u*H))
        for i in range(K):
            for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        me=bpy.data.meshes.new('tb');me.from_pydata(vs,[],fs);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('tb',me);sc.collection.objects.link(o);tm=material('tube',c,.32,coat=.25);tm.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.0;assign(o,tm)
        q=rbox(.061,.0016,.012,tm,.0006);q.location.z=.030+H+.004;lathe(rc(.0185,0,.031,.002),brass);l=label(['hand balm','75 ml'],1,.088,.040,flat=-.0165);l.rotation_euler=(math.radians(-7.2),0,0);l.location=(0,-.0055-.0055,.0)
    if k=='soap':
        a=rbox(.086,.054,.030,glass('sf','#C2476A','#E27C93',1.34,.12),.010);b=rbox(.086,.054,.030,material('ss','#F4EEE4',.42,coat=.2),.010);a.location=(0,.0,.045);a.rotation_euler=(0,0,.32)
    if k=='candle':
        r=.040;h=.094;w=.005;o=[(0,0),(r-.006,0),(r-.002,.0016),(r,.006),(r,h-.0015),(r-.0025,h),(r-w,h-.0015),(r-w,.018),(r-w-.004,.014),(0,.014)];lathe(o,glass('gc',c));wx=material('wax','#FBEFE0',.5);wx.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.4;wx.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(.02,.012,.008);q=r-w-.0003;lathe([(0,.0143),(q-.004,.0143),(q,.0183),(q,.066),(q-.002,.0645),(0,.064)],wx);lathe([(0,.064),(.0012,.064),(.0012,.077),(0,.0775)],material('wk','#3A2A22',.9));label(['candle','40 h'],.040,.042,.050)
def put(k,x,y,rz=0,s=1,tilt=None,z=0):
    b=set(bpy.data.objects);make(k);e=bpy.data.objects.new(k,None);sc.collection.objects.link(e)
    for o in set(bpy.data.objects)-b:
        if o is not e and o.parent is None:o.parent=e
    e.location=(x,y,z);e.scale=(s,)*3;e.rotation_euler=tilt or (0,0,rz);return e
def block(a,b,m,bev=.002):
    a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cube_add(size=1,location=(a+b)/2);o=bpy.context.object;o.scale=b-a;bpy.ops.object.transform_apply(scale=True);smooth(o,bev,3);return assign(o,m)
def stage(col='#F1EFEC',sun=6.5,el=24,az=-142,sc_='#FFE9CF',fill=.9,wc='#DCE6F0',back=9):
    m=material('ground',col,.85,bump=.02,bump_scale=420);n=60;vs=[];fs=[]
    P=[(-6,0)]+[(back-.35+.35*math.sin(math.pi/2*i/16),.35-.35*math.cos(math.pi/2*i/16)) for i in range(17)]+[(back,4)]
    for x in(-6,6):vs+=[(x,y,z) for y,z in P]
    k=len(P);fs=[(i,i+k,i+k+1,i+1) for i in range(k-1)];me=bpy.data.meshes.new('g');me.from_pydata(vs,[],fs);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);assign(o,m);o.visible_shadow=False
    l=bpy.data.lights.new('s','SUN');l.energy=sun;l.color=lin(sc_)[:3];l.angle=math.radians(.9);q=bpy.data.objects.new('s',l);sc.collection.objects.link(q);d=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el))));q.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    world(wc,fill)
    a=area((-1.2,.2,1.1),(0,0,.08),5*fill,.5,'#FFFFFF',1.4);area((.9,-.7,1.3),(0,0,.05),2.2*fill,.6,'#FFFFFF')
def cam(loc,tgt,f=70,res=(1200,1500),fs=None,foc=None,shift=0):
    c=bpy.data.cameras.new('C');o=bpy.data.objects.new('C',c);sc.collection.objects.link(o);o.location=loc;look_at(o,tgt);c.lens=f;c.clip_start=.01;c.shift_y=shift;sc.camera=o;sc.render.resolution_x,sc.render.resolution_y=res
    if fs:c.dof.use_dof=True;c.dof.aperture_fstop=fs;c.dof.focus_distance=(Vector(foc)-Vector(loc)).length
exec(open(D+'shots.py').read());sc.view_settings.exposure=.28
sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
