# Original still life for the fictional TORQ workshop: engine, brake and suspension parts laid out on a painted bench.
# blender python: parts.py <camera> <png> [scale] [samples]
import sys,math,random
S='/tmp/claude-0/s/904434158125/scratchpad/';sys.path.insert(0,S+'blender')
import bpy
from mathutils import Vector,Matrix
from shapely.geometry import Point,Polygon,LineString,box
from shapely.ops import unary_union
from shapely import affinity
from nc3d import *
D=S+'tq56/';CAM,OUT=sys.argv[1:3];SC=float(sys.argv[3]) if len(sys.argv)>3 else 1;SM=int(sys.argv[4]) if len(sys.argv)>4 else 72
RES={'hero':(2200,1240),'heroP':(1080,1500)}.get(CAM,(1600,1100))
sc=reset((int(RES[0]*SC),int(RES[1]*SC)),samples=SM,frames=1)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.15
w=bpy.data.worlds.new('w');w.use_nodes=True;sc.world=w;nt=w.node_tree;e=nt.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(D+'ph/autoshop_01.hdr')
hs=nt.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.25;nt.links.new(e.outputs[0],hs.inputs['Color']);nt.links.new(hs.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.55
def metal(n,c,r=.3,brush=0,var=.12,metallic=1,coat=0,sc_=6):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Metallic'].default_value=metallic;b.inputs['Coat Weight'].default_value=coat
    co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc_,sc_*(1+brush*30),sc_);nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Detail'].default_value=8;nz.inputs['Scale'].default_value=2.2
    mr=t.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=max(.03,r-var);mr.inputs['To Max'].default_value=r+var
    t.links.new(co.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],nz.inputs['Vector']);t.links.new(nz.outputs[0],mr.inputs['Value']);t.links.new(mr.outputs[0],b.inputs['Roughness'])
    bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.012;bp.inputs['Distance'].default_value=.01;t.links.new(nz.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal']);return m
def turned(n,c,r=.3):   # circular machining marks around the object's own axis
    m=metal(n,c,r,var=.03);t=m.node_tree;b=t.nodes['Principled BSDF'];co=t.nodes.new('ShaderNodeTexCoord');wv=t.nodes.new('ShaderNodeTexWave');wv.wave_type='RINGS';wv.rings_direction='Z';wv.inputs['Scale'].default_value=26;wv.inputs['Distortion'].default_value=.6;t.links.new(co.outputs['Object'],wv.inputs['Vector'])
    bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.10;bp.inputs['Distance'].default_value=.01;t.links.new(wv.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal']);return m
STEEL=metal('steel','#DADDDE',.22,var=.06);FORGED=metal('forged','#7F8384',.46,var=.1);ALU=metal('alu','#D6D8D8',.34);DARK=metal('dark','#34383A',.42);DISC=turned('disc','#C2C6C8',.27);CAST=metal('cast','#5B5E60',.62)
BLACK=metal('black','#121415',.5,metallic=0);PADM=metal('pad','#2B2A29',.9,metallic=0,sc_=30);CER=material('ceramic','#F1EFEA',rough=.22,coat=.6);BRASS=metal('brass','#C9A25A',.3);PAPER=material('paper','#D8BE8C',rough=.85);RUB=material('rubber','#1B1D1E',rough=.7);SPR=material('spring','#D9DDDC',rough=.35,coat=.5);HOLE=material('hole','#0A0B0B',rough=.9)
# painted bench
pm=bpy.data.materials.new('bench');pm.use_nodes=True;t=pm.node_tree;b=t.nodes['Principled BSDF'];co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(10,)*3;t.links.new(co.outputs['UV'],mp.inputs[0])
def im(s,nc):
    i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+f'ph/{s}.jpg');i.image.colorspace_settings.name='Non-Color' if nc else 'sRGB';t.links.new(mp.outputs[0],i.inputs[0]);return i
mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.38;mx.inputs[6].default_value=lin('#587268');bw=t.nodes.new('ShaderNodeRGBToBW');t.links.new(im('rough_concrete_diff',0).outputs[0],bw.inputs[0]);cr=t.nodes.new('ShaderNodeMapRange');cr.inputs['From Min'].default_value=.1;cr.inputs['From Max'].default_value=.5;cr.inputs['To Min'].default_value=.45;t.links.new(bw.outputs[0],cr.inputs[0]);t.links.new(cr.outputs[0],mx.inputs[7]);t.links.new(mx.outputs[2],b.inputs['Base Color'])
b.inputs['Roughness'].default_value=.55;nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs[0].default_value=.10;t.links.new(im('rough_concrete_nor',1).outputs[0],nm.inputs[1]);t.links.new(nm.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=120);assign(bpy.context.object,pm)
def polyc(g,depth,bevel,mat,loc=(0,0),rz=0,z=0,res=2,name='p'):
    """flat part from a 2D outline with holes"""
    for q in (g.geoms if hasattr(g,'geoms') else [g]):
        c=bpy.data.curves.new(name,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(.001,depth/2-bevel);c.bevel_depth=bevel;c.bevel_resolution=res;c.offset=-bevel
        for ring in [q.exterior]+list(q.interiors):
            pts=list(ring.coords)[:-1];s=c.splines.new('POLY');s.points.add(len(pts)-1)
            for p,(x,y) in zip(s.points,pts):p.co=(x,y,0,1)
            s.use_cyclic_u=True
        o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.location=(loc[0],loc[1],z+depth/2);o.rotation_euler=(0,0,rz);c.materials.append(mat)
    return o
def lathe(P,mat,loc,rot=(0,0,0),seg=96,flat=False,name='l',cap=True):
    vs=[];fs=[]
    for r,z in P:
        for i in range(seg):a=2*math.pi*i/seg;vs.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(P)-1):
        for i in range(seg):a=j*seg+i;b_=j*seg+(i+1)%seg;fs.append((a,b_,b_+seg,a+seg))
    if cap:fs.append(tuple(range(seg))[::-1]);fs.append(tuple((len(P)-1)*seg+i for i in range(seg)))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs)
    for p in me.polygons:p.use_smooth=not flat
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;assign(o,mat)
    if not flat:o.modifiers.new('e','EDGE_SPLIT').split_angle=math.radians(32)
    return o
UP=(-math.pi/2,0,0)   # axis along +y, lying on the bench
def helix(r,wire,length,turns,mat,loc,rot,closed=1.4):
    c=bpy.data.curves.new('h','CURVE');c.dimensions='3D';c.bevel_depth=wire;c.bevel_resolution=6;n=int(turns*40);s=c.splines.new('POLY');s.points.add(n)
    for i in range(n+1):
        u=i/n;k=min(1,u*turns/closed,(1-u)*turns/closed);z=wire+(length-2*wire)*u;a=u*turns*2*math.pi;s.points[i].co=(r*math.cos(a),r*math.sin(a),z,1)
    o=bpy.data.objects.new('h',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;c.materials.append(mat);return o
C=lambda x,y,r,q=48:Point(x,y).buffer(r,quad_segs=q)
def hexbolt(x,y,rz=0,l=.95,r=.13):
    M=Matrix.Rotation(rz,4,'Z')
    th=[(r*.8,0),(r*.98,.03)]
    z=.03
    while z<l*.72:th+=[(r*1.0,z),(r*.86,z+.022)];z+=.044
    th+=[(r,l*.74),(r,l)]
    a=lathe(th,STEEL,(0,0,0),UP,48);h=lathe([(r*1.55,l),(r*1.9,l+.03),(r*1.9,l+.2),(r*1.6,l+.24)],STEEL,(0,0,0),UP,6,True);f=lathe([(r*2.05,l-.04),(r*2.1,l-.02),(r*2.05,l)],STEEL,(0,0,0),UP,48)
    for o in(a,h,f):o.matrix_world=Matrix.Translation((x,y,r*2.05))@M@o.rotation_euler.to_matrix().to_4x4()
# 1 brake disc
X,Y=-.1,3.35;R0=2.45
ring=C(0,0,R0,96).difference(C(0,0,1.28,64));hs_=[]
for k in range(12):
    for j,r in enumerate((1.5,1.78,2.06,2.28)):
        a=2*math.pi*k/12+j*.16;hs_.append(C(r*math.cos(a),r*math.sin(a),.062,10))
face=ring.difference(unary_union(hs_));polyc(face,.12,.012,DISC,(X,Y),z=.44);polyc(ring,.12,.012,DISC,(X,Y),z=0)
for k in range(40):
    a=2*math.pi*k/40;polyc(affinity.rotate(affinity.translate(box(-.42,-.028,.42,.028),1.86,0),math.degrees(a),origin=(0,0)),.32,.004,CAST,(X,Y),z=.12)
bell=[(1.36,.40),(1.36,.60),(1.30,.66),(1.24,.68),(1.20,.98),(1.12,1.06),(.62,1.06),(.58,1.03),(.58,.4)];lathe(bell,FORGED,(X,Y,0),seg=128)
for k in range(5):
    a=2*math.pi*k/5+.3;lathe([(.115,0),(.115,.012)],HOLE,(X+.88*math.cos(a),Y+.88*math.sin(a),1.06),seg=32);lathe([(.15,0),(.15,.006),(.115,.012)],STEEL,(X+.88*math.cos(a),Y+.88*math.sin(a),1.055),seg=32)
lathe([(.575,0),(.575,.004)],HOLE,(X,Y,1.03),seg=64)
# 2 head gasket
gk=box(-3.85,-1.22,3.85,1.22).buffer(.12);h=[C(x,0,.80) for x in(-2.73,-.91,.91,2.73)]+[C(x,y,.13,12) for x in(-3.64,-1.82,0,1.82,3.64) for y in(-1.05,1.05)]+[affinity.scale(C(x,y,.1,10),1.7,1) for x in(-2.73,-.91,.91,2.73) for y in(-1.06,1.06)]
G=gk.difference(unary_union(h));polyc(G,.045,.008,DARK,(7.35,4.72))
for x in(-2.73,-.91,.91,2.73):polyc(C(0,0,.89).difference(C(0,0,.80)),.07,.012,STEEL,(7.35+x,4.72))
# 3 pistons and rods
def piston(x,y,rz=0):
    r=.66;L=1.18;Rz=Matrix.Rotation(rz,4,'Z');ob=[]
    P=[(.001,L),(.50,L),(.52,L-.03),(r-.03,L-.03),(r,L-.06)]
    for g in(.17,.30,.43):P+=[(r,L-g),(r-.05,L-g-.005),(r-.05,L-g-.055),(r,L-g-.06)]
    P+=[(r,.30),(r-.012,.02),(r-.03,0),(r-.10,0),(.001,.02)]
    ob.append(lathe(P,ALU,(0,0,r),UP,128))
    for g in(.17,.30):ob.append(lathe([(r-.045,L-g-.052),(r+.006,L-g-.05),(r+.006,L-g-.01),(r-.045,L-g-.008)],STEEL,(0,0,r),UP,128))
    for q,mt,hh in((.215,ALU,.03),(.15,HOLE,.034)):ob.append(lathe([(q,0),(q,hh)],mt,(0,.42,2*r-.03),(0,0,0),48))
    sh=unary_union([C(0,-1.55,.50),Polygon([(-.17,.05),(.17,.05),(.27,-1.35),(-.27,-1.35)]).buffer(.05)]).buffer(.12).buffer(-.12).difference(C(0,-1.55,.335));ends=C(0,-1.55,.50).difference(C(0,-1.55,.335));ear=unary_union([box(-.68,-1.70,-.40,-1.36),box(.40,-1.70,.68,-1.36)]).buffer(.04)
    ob.append(polyc(sh,.20,.03,FORGED,(0,0),z=.56));ob.append(polyc(ends,.34,.02,STEEL,(0,0),z=.49));ob.append(polyc(ear,.30,.03,FORGED,(0,0),z=.51)) if False else None
    for g in ear.geoms:ob.append(polyc(g,.30,.03,FORGED,(0,0),z=.51))
    ob.append(polyc(Polygon([(-.09,-.1),(.09,-.1),(.15,-1.0),(-.15,-1.0)]).buffer(.03),.012,.004,DARK,(0,0),z=.752))
    for o in ob:
        if o:o.matrix_world=Matrix.Translation((x,y,0))@Rz@Matrix.Translation(o.location)@o.rotation_euler.to_matrix().to_4x4()
for i,x in enumerate((4.05,5.75,7.45,9.15)):piston(x,1.62)
# 4 valves and springs
for i in range(8):
    x=3.62+i*.80;ex=i%2;r=.27 if ex else .32
    lathe([(.001,0),(r-.03,0),(r,.03),(r,.07),(.14,.20),(.07,.40),(.058,.6),(.058,2.05),(.045,2.07),(.045,2.11),(.058,2.13),(.058,2.24),(.04,2.27)],FORGED if ex else STEEL,(x,-3.0,r),UP,64)
    helix(.215,.038,.92,6.2,SPR,(x,-4.32,.253),UP)
# 5 timing set
BX,B1,B2,ra,rb=11.05,1.55,-2.35,1.0,.52
def sprocket(r,n,loc):
    pts=[]
    for i in range(n*6):
        a=2*math.pi*i/(n*6);k=i%6;q=r+(.10 if k in(0,1) else .02 if k in(2,5) else -.05);pts.append((q*math.cos(a),q*math.sin(a)))
    g=Polygon(pts);hl=[C(0,0,r*.24)]+([affinity.rotate(affinity.translate(affinity.scale(C(0,0,.17),1,.8),r*.6,0),60*k,origin=(0,0)) for k in range(6)] if r>.7 else [])
    polyc(g.difference(unary_union(hl)),.18,.018,STEEL,loc,z=.12);polyc(C(0,0,r*.42).difference(C(0,0,r*.24)),.34,.02,FORGED,loc,z=.04)
sprocket(ra,30,(BX,B1));sprocket(rb,15,(BX,B2))
d=B1-B2;al=math.asin((ra-rb)/d);pth=[]
def arc(cx,cy,r,a0,a1):
    n=40;return[(cx+r*math.cos(a0+(a1-a0)*i/n),cy+r*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
belt=LineString(arc(BX,B1,ra+.03,-al,math.pi+al)+arc(BX,B2,rb+.03,math.pi+al,2*math.pi-al)+[(BX+(ra+.03)*math.cos(-al),B1+(ra+.03)*math.sin(-al))])
N=2*round(belt.length/.205/2);lk=unary_union([C(-.1,0,.075,10),C(.1,0,.075,10),box(-.1,-.045,.1,.045)])
PT=[belt.interpolate(i/N,normalized=True) for i in range(N+1)]
for i in range(N):
    a,b_=PT[i],PT[i+1];an=math.atan2(b_.y-a.y,b_.x-a.x);mid_=((a.x+b_.x)/2,(a.y+b_.y)/2)
    for z in((.03,.34) if i%2 else (.075,.295)):polyc(lk,.04,.008,DARK if i%2 else FORGED,mid_,an,z=z)
    lathe([(.045,0),(.045,.38),(.03,.40)],STEEL,(a.x,a.y,.02),seg=20)
# 6 shock absorber
sy=.05
def lay(P,m,x0,seg=96):return lathe(P,m,(x0,sy,.62),(0,math.pi/2,0),seg)
lay([(.26,0),(.30,.03),(.30,2.6),(.24,2.66),(.11,2.67),(.11,4.35),(.07,4.38)],BLACK,-2.25);lay([(.105,2.66),(.105,4.1)],STEEL,-2.25)
lay([(.60,1.02),(.62,1.05),(.62,1.12),(.34,1.18),(.31,1.18)],FORGED,-2.25);lay([(.11,3.86),(.60,3.9),(.62,3.94),(.62,4.02),(.3,4.1),(.14,4.12)],FORGED,-2.25)
helix(.51,.075,2.82,7,SPR,(-2.25+1.1,sy,.62),(0,math.pi/2,0));polyc(C(0,0,.27).difference(C(0,0,.13)),.46,.03,BLACK,(-2.5,sy),z=.39);polyc(C(0,0,.13).difference(C(0,0,.07)),.52,.01,STEEL,(-2.5,sy),z=.36)
# 7 brake pads
for k,x in enumerate((-1.60,1.42)):
    a=C(0,-2.6,3.35,96).difference(C(0,-2.6,2.35,96)).intersection(Polygon([(0,-2.6),(-1.55,1.6),(1.55,1.6)]));pl=unary_union([a.buffer(.10).buffer(-.03),box(-1.32,-.20,1.32,.10).buffer(.05)]);polyc(pl,.10,.015,DARK,(x,-1.85));polyc(a.buffer(-.10).difference(box(-.03,-1,.03,1.2)),.34,.035,PADM,(x,-1.85),z=.10)
# 8 spark plugs
for i in range(4):
    x=-2.0+i*1.27;y=-5.55;z=.24
    lathe([(.001,.10),(.09,.10),(.12,.12)]+[(.125 if j%2 else .108,.12+j*.022) for j in range(26)]+[(.19,.70),(.19,.76)],STEEL,(x,y,z),UP,64);lathe([(.21,.76),(.235,.79),(.235,1.0),(.21,1.03)],STEEL,(x,y,z),UP,6,True)
    lathe([(.16,1.03),(.165,1.12),(.13,1.16),(.12,1.20)]+[(.12 if j%2 else .105,1.22+j*.05) for j in range(10)]+[(.10,1.74),(.085,1.78)],CER,(x,y,z),UP,64);lathe([(.055,1.78),(.075,1.80),(.075,1.92),(.05,1.96)],BRASS,(x,y,z),UP,32);lathe([(.03,.02),(.035,.10)],CER,(x,y,z),UP,24)
    c=bpy.data.curves.new('g','CURVE');c.dimensions='3D';c.bevel_depth=.022;s=c.splines.new('POLY');s.points.add(3)
    for p,q in zip(s.points,((.09,.12),(.09,-.03),(.05,-.05),(-.03,-.05))):p.co=(q[0],q[1],0,1)
    o=bpy.data.objects.new('g',c);bpy.context.collection.objects.link(o);o.location=(x,y,z);c.materials.append(STEEL)
# 9 combination spanner
hx=lambda r,a=0:Polygon([(r*math.cos(a+k*math.pi/3),r*math.sin(a+k*math.pi/3)) for k in range(6)])
sp=unary_union([C(-3.0,0,.62),box(-2.7,-.21,2.5,.21),C(2.95,0,.52)]).buffer(.25).buffer(-.25).difference(unary_union([affinity.rotate(affinity.translate(box(-1.1,-.33,.30,.33),0,0),14,origin=(.0,0)).buffer(.001)]).buffer(0) if False else affinity.translate(affinity.rotate(unary_union([box(-1.2,-.31,0,.31),hx(.355)]),-15,origin=(0,0)),-3.08,0)).difference(affinity.translate(unary_union([hx(.33),hx(.33,math.pi/6)]),2.95,0))
polyc(sp,.20,.045,STEEL,(6.35,-5.55),z=.02,res=4);polyc(box(-1.9,-.085,1.9,.085).buffer(.05),.012,.004,FORGED,(6.35,-5.55),z=.212)
# 10 oil filter cartridge, bolts
n=44;st=[]
for i in range(n*2):a=math.pi*i/n;q=.80 if i%2 else .50;st.append((q*math.cos(a),q*math.sin(a)))
polyc(Polygon(st).buffer(.018).difference(C(0,0,.40)),1.0,.004,PAPER,(11.05,-4.95));polyc(C(0,0,.44).difference(C(0,0,.36)),1.04,.01,STEEL,(11.05,-4.95))
for k in range(5):hexbolt(3.30+0*k,-9,0) if False else None

# 11 wheel, 12 battery: off to the side, only for their own pictures
WX,WY=0,34
g=[(2.12,.15),(2.16,.02),(2.5,-.02),(3.0,.08),(3.18,.26)]
for z0 in(.55,1.0,1.45):g+=[(3.24,z0-.07),(3.12,z0-.05),(3.12,z0+.05),(3.24,z0+.07)]
g+=[(3.18,1.78),(3.0,1.98),(2.72,2.03),(2.70,2.01),(2.5,2.02),(2.16,1.94),(2.12,1.8)]
lathe(g,RUB,(WX,WY,.02),seg=192,cap=False)
for k in range(72):
    for z0,q in((.34,0),(1.62,.5)):
        a=2*math.pi*(k+q)/72;bpy.ops.mesh.primitive_cube_add(size=1,location=(WX+3.2*math.cos(a),WY+3.2*math.sin(a),z0+.02),rotation=(.35 if q else -.35,0,a));o=bpy.context.object;o.scale=(.16,.035,.36);assign(o,HOLE)
lathe([(2.02,.1),(2.12,.1),(2.12,1.9),(2.06,1.93),(2.02,1.88),(1.92,1.5),(1.9,.1)],ALU,(WX,WY,.02),seg=160,cap=False)
sp_=[]
for k in range(5):
    a=360*k/5
    for q in(-11,11):sp_.append(affinity.rotate(Polygon([(.35,-.17),(1.98,-.13),(1.98,.13),(.35,.17)]),a+q,origin=(0,0)))
fc=unary_union(sp_+[C(0,0,.68),C(0,0,2.03,64).difference(C(0,0,1.86,64))]).buffer(-.05).buffer(.10).buffer(-.05);fc=fc.difference(unary_union([C(.44*math.cos(2*math.pi*k/5+.63),.44*math.sin(2*math.pi*k/5+.63),.085,12) for k in range(5)]+[C(0,0,.22)]))
polyc(fc,.34,.06,ALU,(WX,WY),z=1.42,res=4);lathe([(.24,0),(.24,.06),(.2,.09),(.001,.09)],DARK,(WX,WY,1.70),seg=64);lathe([(1.5,0),(1.5,.1),(.5,.12)],DISC,(WX,WY,.9),seg=128)
for k in range(5):
    a=2*math.pi*k/5+.63;lathe([(.075,0),(.075,.12)],DARK,(WX+.44*math.cos(a),WY+.44*math.sin(a),1.6),seg=6,flat=True)
def rbox(x,y,z,lx,ly,lz,m,bev=.06):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+lz/2));o=bpy.context.object;o.scale=(lx,ly,lz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4;assign(o,m)
    for p in o.data.polygons:p.use_smooth=False
    return o
BXX,BYY=0,-34;GREY=material('lid','#3A4042',rough=.5);LBL=material('lbl','#E6E8E4',rough=.5)
rbox(BXX,BYY,.02,4.6,2.6,2.5,BLACK,.10);rbox(BXX,BYY,2.52,4.7,2.7,.42,GREY,.09);rbox(BXX,BYY-.30,2.94,3.9,1.2,.09,GREY,.03)
for k in range(6):lathe([(.17,0),(.17,.05),(.13,.07),(.001,.07)],BLACK,(BXX-1.55+k*.62,BYY-.30,3.03),seg=48)
for q in(-1,1):lathe([(.30,0),(.30,.05),(.17,.06),(.155,.42),(.13,.44),(.001,.44)],FORGED,(BXX+q*1.8,BYY+.82,2.94),seg=64)
rbox(BXX,BYY-1.31,.55,3.6,.03,1.35,LBL,.01);rbox(BXX-.9,BYY-1.33,1.42,1.5,.02,.13,DARK,.004);rbox(BXX-1.1,BYY-1.33,.75,1.1,.02,.07,DARK,.004);rbox(BXX-1.1,BYY-1.33,.92,1.1,.02,.07,DARK,.004);rbox(BXX+1.15,BYY-1.33,.78,.85,.02,.55,PAPER,.004)
helix(.05,.0001,.1,1,BLACK,(0,60,0),UP)
# light
su=bpy.data.lights.new('sun','SUN');su.energy=2.1;su.angle=.05;su.color=lin('#FFF1DC')[:3];so=bpy.data.objects.new('sun',su);bpy.context.collection.objects.link(so);so.rotation_euler=(math.radians(-26),math.radians(-34),0)
area((-9,7,11),(3,0,0),1000,6.5,color='#FFF3E4');area((15,-4,9),(5,0,0),420,5,color='#DCE9F2');area((4,10,8),(4,0,0),380,9,size_y=2)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);sc.camera=cam
if CAM in('hero','heroP'):
    cd.type='ORTHO';cd.ortho_scale=25.6 if CAM=='hero' else 21.6;cam.location=(-.35,-.1,30) if CAM=='hero' else (4.35,3.55,30)
else:
    off=dict(wheel=34,battery=-34).get(CAM,0)
    if off:
        for q in((-9,7+off,11,1000,6.5),(12,off-6,9,420,5)):area(q[:3],(0,off,1),q[3],q[4],color='#FFF3E4')
    K=dict(wheel=((-4.4,34-7.2,5.4),(.1,33.9,.9),46),battery=((-4.6,-34-7.6,4.7),(.1,-34,1.35),50),brakes=((-2.6,-3.6,4.6),(-.1,2.5,.3),46),engine=((2.6,-4.4,4.4),(6.2,1.2,.4),50),care=((9.0,-9.6,3.6),(10.2,-4.4,.4),52),electric=((-3.6,-9.0,2.7),(-.4,-4.7,.25),52),valve=((2.0,-6.4,2.3),(5.6,-2.4,.2),52),chain=((8.0,-5.6,4.2),(10.9,-.3,.2),46),susp=((-4.6,-3.0,2.6),(-.2,.1,.5),50),disc=((-3.6,.4,2.6),(-.1,3.4,.5),50),tools=((1.6,-8.6,2.4),(6.0,-5.4,.1),50),gasket=((3.2,-.2,4.6),(7.4,4.4,0),46))[CAM]
    cam.location=K[0];look_at(cam,K[1]);cd.lens=K[2];cd.dof.use_dof=True;cd.dof.focus_distance=(Vector(K[1])-Vector(K[0])).length;cd.dof.aperture_fstop=.9/ (1) *1.2
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('WROTE',OUT)
