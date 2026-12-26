# home.py <shot> <abs out> [scale] [samples] : ESTORA, our own houses and rooms. Helpers from hotel.py, sky and land from CC0 panoramas.
import sys
H='/tmp/claude-0/s/904434158125/scratchpad/sv56/hotel.py';src=open(H).read();exec(src[:src.index('EXTRA=0')])
E='/tmp/claude-0/s/904434158125/scratchpad/es56/'
white=tex('white_plaster_02',2.6,'#F1EFEA',.85,.9,.3);white.name='w2'
stone=tex('rustic_stone_wall_02',2.2,'#A79C8C',.35,.95,1.2);brick=tex('brick_wall_003',2.0,'#B79C86',.3,.95,1.1);conc=tex('concrete_wall_008',3.2,'#BDB9B1',.45,.85,.6)
parq=tex('herringbone_parquet',2.2,'#A98864',.35,.42,.25);plank=tex('laminate_floor_02',2.4,'#B39A7A',.45,.42,.2)
def woodm(n,c,mix=.6,s=1.3,rough=.6):
    m=tex('oak_veneer_01',s,c,mix,rough,.25,rot=0);m.name=n;return m
warmw=woodm('warmw','#8A5F3C',.5);blackw=woodm('blackw','#1D1B1A',.9,1.0,.75);walnut=woodm('walnut','#4E3524',.72,1.1,.45);pale=woodm('pale','#B99B76',.5)
frame=plain('frame','#1B1A19',.42,.6);bronze=plain('bronze','#4A3B2C',.4,.7);tile=tex('large_floor_tiles_02',2.0,'#B9B2A6',.55,.7,.4);tile.name='t2'
gm=bpy.data.materials.new('glz');gm.use_nodes=True;t=gm.node_tree;lw=t.nodes.new('ShaderNodeFresnel');lw.inputs[0].default_value=1.45;tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.93,.95,.94,1);gl=t.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.0;x=t.nodes.new('ShaderNodeMixShader');g=t.nodes.new('ShaderNodeNewGeometry');mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY_ADD';mu.inputs[1].default_value=1.5;mu.inputs[2].default_value=.02
t.links.new(lw.outputs[0],mu.inputs[0]);t.links.new(mu.outputs[0],x.inputs[0]);t.links.new(tr.outputs[0],x.inputs[1]);t.links.new(gl.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],t.nodes['Material Output'].inputs[0])
def pane(a,b):
    """one sheet of glass, a flat quad"""
    (x0,y0,z0),(x1,y1,z1)=a,b;vs=[(x0,y0,z0),(x1,y1,z0),(x1,y1,z1),(x0,y0,z1)];me=bpy.data.meshes.new('g');me.from_pydata(vs,[],[(0,1,2,3)]);o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);return assign(o,gm)
def seg(p,q,z0,z1,m,t=.3):
    """wall from p to q (axis aligned) with thickness t, centred"""
    (x0,y0),(x1,y1)=p,q;h=t/2
    return box((min(x0,x1)-(h if x0==x1 else 0),min(y0,y1)-(h if y0==y1 else 0),z0),(max(x0,x1)+(h if x0==x1 else 0),max(y0,y1)+(h if y0==y1 else 0),z1),m)
def glaz(p,q,z0,z1,n,fr=frame,w=.05,d=.09):
    (x0,y0),(x1,y1)=p,q;ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);s=1 if (x1-x0)+(y1-y0)>0 else -1
    P=lambda u:(x0+s*u,y0) if ax else (x0,y0+s*u)
    def bar(u0,u1,za,zb):
        a,b=P(u0),P(u1);e=d/2;box((min(a[0],b[0])-(0 if ax else e),min(a[1],b[1])-(e if ax else 0),za),(max(a[0],b[0])+(0 if ax else e),max(a[1],b[1])+(e if ax else 0),zb),fr)
    bar(0,L,z0,z0+w);bar(0,L,z1-w,z1)
    for i in range(n+1):c=min(max(L*i/n,w/2),L-w/2);bar(c-w/2,c+w/2,z0+w,z1-w)
    a,b=P(0),P(L);pane((a[0],a[1],z0),(b[0],b[1],z1))
def clad(p,q,z0,z1,m,w=.11,gap=.012,d=.035,side=-1):
    """vertical boards in front of a wall"""
    (x0,y0),(x1,y1)=p,q;ax=y0==y1;L=abs(x1-x0)+abs(y1-y0);n=round(L/(w+gap));st=L/n;vs=[];fs=[]
    for i in range(n):
        u0=i*st+gap/2;u1=(i+1)*st-gap/2;dd=d*(1+.18*R.random())
        for z in(z0,z1):
            for u,e in((u0,0),(u1,0),(u1,dd),(u0,dd)):
                vs.append((min(x0,x1)+u,y0+side*e,z) if ax else (x0+side*e,min(y0,y1)+u,z))
        k=i*8;fs+=[(k,k+1,k+2,k+3),(k+4,k+7,k+6,k+5),(k,k+4,k+5,k+1),(k+1,k+5,k+6,k+2),(k+2,k+6,k+7,k+3),(k+3,k+7,k+4,k)]
    me=bpy.data.meshes.new('cl');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('cl',me);sc.collection.objects.link(o);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);return assign(o,m)
def pano(n,rot,st=1,exp=0,sun=None):
    w=bpy.data.worlds.new('W');w.use_nodes=True;sc.world=w;t=w.node_tree;bg=t.nodes['Background'];e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(E+n+'.hdr');c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(rot));t.links.new(c.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=st;sc.view_settings.exposure=exp
    if sun:
        az,el,en,col=sun;l=bpy.data.lights.new('s','SUN');l.energy=en;l.color=lin(col)[:3];l.angle=math.radians(1.2);q=bpy.data.objects.new('s',l);sc.collection.objects.link(q);d=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el))));q.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
def grass(x0,x1,y0,y1,n=26000,c1='#4C6A2A',c2='#7C8C45',h=.07,holes=(),seed=1):
    """short lawn: flat ground plus instanced clumps"""
    gmt=plain('gr0','#%02x%02x%02x'%tuple(int(int(c1[i:i+2],16)*.72) for i in(1,3,5)),.95);bpy.ops.mesh.primitive_plane_add(size=1,location=((x0+x1)/2,(y0+y1)/2,-.01));o=bpy.context.object;o.scale=(x1-x0,y1-y0,1);bpy.ops.object.transform_apply(scale=True);assign(o,gmt)
    m=bpy.data.materials.new('gr');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];oi=t.nodes.new('ShaderNodeObjectInfo');rp=t.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=lin(c1);rp.color_ramp.elements[1].color=lin(c2);t.links.new(oi.outputs['Random'],rp.inputs[0]);t.links.new(rp.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.7
    cl=[];rr=random.Random(seed)
    for k in range(4):
        vs=[];fs=[]
        for i in range(70):
            a=rr.uniform(0,6.28);r=.16*math.sqrt(rr.random());x,y=r*math.cos(a),r*math.sin(a);hh=h*rr.uniform(.6,1.25);b_=rr.uniform(0,6.28);w=.0035;dx,dy=math.cos(b_)*w,math.sin(b_)*w;lx,ly=rr.uniform(-.5,.5)*hh,rr.uniform(-.5,.5)*hh;q=len(vs);vs+=[(x-dx,y-dy,0),(x+dx,y+dy,0),(x+lx*.4+dx*.7,y+ly*.4+dy*.7,hh*.6),(x+lx*.4-dx*.7,y+ly*.4-dy*.7,hh*.6),(x+lx,y+ly,hh)];fs+=[(q,q+1,q+2,q+3),(q+3,q+2,q+4)]
        me=bpy.data.meshes.new('gc');me.from_pydata(vs,[],fs);me.materials.append(m);cl.append(me)
    c=bpy.data.collections.new('grass');sc.collection.children.link(c);cx=sc.camera.location if sc.camera else Vector((0,-20,2))
    i=0;tries=0
    while i<n and tries<n*6:
        tries+=1;x=rr.uniform(x0,x1);y=rr.uniform(y0,y1);d=math.hypot(x-cx.x,y-cx.y)
        if rr.random()>min(1,(9/max(d,3))**1.5) or any(a<=x<=b_ and c_<=y<=d_ for a,c_,b_,d_ in holes):continue
        g=bpy.data.objects.new('g',cl[i%4]);s=rr.uniform(.9,1.3)*(1+min(d,40)/28);g.scale=(s,s,rr.uniform(.8,1.2)*(1+min(d,40)/90));g.location=(x,y,-.01);g.rotation_euler=(0,0,rr.uniform(0,6.28));c.objects.link(g);i+=1
def sofa(x,y,w=2.6,rz=0,m=linen,n=3,d=.95,ch=0,base=walnut):
    """low modern sofa, back towards +y before rotation. ch: 1 chaise on the right, -1 on the left"""
    b=set(bpy.data.objects);box((-w/2+.08,-d/2+.08,.05),(w/2-.08,d/2-.08,.13),base,.01);box((-w/2+.03,-d/2+.02,.12),(w/2-.03,d/2-.03,.29),m,.02)
    s=(w-.44)/n
    for i in range(n):
        q=-w/2+.22+i*s;box((q+.008,-d/2-.01,.28),(q+s-.008,d/2-.24,.46),m,.055);o=box((q+.012,d/2-.40,.44),(q+s-.012,d/2-.16,.82),m,.075);o.rotation_euler=(-.14,0,0)
    for e in(-1,1):box((e*w/2-(.21 if e>0 else 0),-d/2,.13),(e*w/2+(.21 if e<0 else 0),d/2,.62),m,.06)
    box((-w/2,d/2-.2,.13),(w/2,d/2,.72),m,.06)
    if ch:box((ch*(w/2-.22)-(s-.01 if ch>0 else 0),-d/2-.75,.13),(ch*(w/2-.22)+(s-.01 if ch<0 else 0),-d/2,.46),m,.055)
    e=bpy.data.objects.new('sofa',None);sc.collection.objects.link(e)
    for o in set(bpy.data.objects)-b-{e}:o.parent=e
    e.location=(x,y,0);e.rotation_euler=(0,0,rz);return e
def rug(x0,y0,x1,y1,m):box((x0,y0,0),(x1,y1,.018),m,.006)
def ctable(x,y,r=.5,h=.34,m=walnut):lathe([(0,h-.05),(r-.02,h-.05),(r,h-.03),(r,h-.012),(r-.012,h),(0,h)],(x,y,0),m);lathe([(0,0),(r*.42,0),(r*.42,.02),(r*.2,h*.5),(r*.36,h-.05),(0,h-.05)],(x,y,0),m)
def floorlamp(x,y,h=1.55,on=8):
    lathe([(0,0),(.14,0),(.14,.02),(.012,.025),(.012,h),(0,h)],(x,y,0),frame);sh=emission_mat('ls','#FFE3BC',1.6 if on else .2)[0];lathe([(.13,h-.05),(.2,h-.34),(.195,h-.34),(.125,h-.05)],(x,y,0),sh)
    if on:lamp((x,y,h-.2),on,'#FFC387',.09)
def pendant(x,y,z,top,r=.24,m=None,on=12):
    lathe([(0,.16),(r*.35,.15),(r*.9,.05),(r,0),(r*.97,0),(r*.86,.045),(r*.3,.14),(0,.15)],(x,y,z),m or frame);box((x-.004,y-.004,z+.15),(x+.004,y+.004,top),frame);lathe([(0,.0),(.05,.01),(.055,.05),(0,.09)],(x,y,z+.02),emission_mat('bulb','#FFE0B0',14)[0])
    if on:lamp((x,y,z-.02),on,'#FFC387',.06)
def chair(x,y,rz=0,m=walnut,s=linen):
    b=set(bpy.data.objects)
    for q in(-1,1):
        for w in(-1,1):box((q*.2-.016,w*.2-.016,0),(q*.2+.016,w*.2+.016,.44 if w<0 else .80),m,.006)
    box((-.23,-.23,.43),(.23,.23,.49),s,.02)
    n=14;vs=[];fs=[]
    for i in range(n+1):
        a=-1+2*i/n
        for z in(.62,.82):vs+=[(a*.235,.2+.05*(1-a*a),z),(a*.235,.222+.05*(1-a*a),z)]
    for i in range(n):k=i*4;fs+=[(k,k+4,k+6,k+2),(k+1,k+3,k+7,k+5),(k+2,k+6,k+7,k+3),(k,k+1,k+5,k+4)]
    me=bpy.data.meshes.new('cb');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('cb',me);sc.collection.objects.link(o);assign(o,m)
    e=bpy.data.objects.new('ch',None);sc.collection.objects.link(e)
    for o in set(bpy.data.objects)-b-{e}:o.parent=e
    e.location=(x,y,0);e.rotation_euler=(0,0,rz)
def art(x,y,z,w,h,ax='y',cols=('#D9D2C4','#7D8A7E','#B8734C'),seed=1,s=1):
    """a framed abstract print on a wall. ax: normal axis, s: side"""
    r=random.Random(seed);t=.03
    f=lambda u0,v0,u1,v1,d0,d1,m,b=0:box(((u0,min(d0*s,d1*s),v0) if ax=='y' else (min(d0*s,d1*s),u0,v0)),((u1,max(d0*s,d1*s),v1) if ax=='y' else (max(d0*s,d1*s),u1,v1)),m,b)
    b=set(bpy.data.objects);f(-w/2,-h/2,w/2,h/2,0,t,walnut,.003);f(-w/2+.02,-h/2+.02,w/2-.02,h/2-.02,t-.006,t+.002,plain('pap','#EFEBE2',.8))
    y0=-h*.32
    for i,c in enumerate(cols):
        hh=h*r.uniform(.12,.3);u=r.uniform(-.1,.1)*w;ww=w*r.uniform(.35,.62);f(u-ww/2,y0,u+ww/2,y0+hh,t+.002,t+.003+.0008*i,plain('a%d%d'%(seed,i),c,.9));y0+=hh*r.uniform(.7,1.0)
    for o in set(bpy.data.objects)-b:o.location+=Vector((x,y,z))
exec(open(E+'shots.py').read())
sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
