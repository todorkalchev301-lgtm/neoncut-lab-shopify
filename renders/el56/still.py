# still.py <shot> <abs out> [scale] [samples] : ELORISSE, own still lifes for hands and feet
import sys
E_='/tmp/claude-0/s/904434158125/scratchpad/es56/';src_=open(E_+'home.py').read();exec(src_[:src_.index("exec(open(E+'shots.py')")])
wall=tex('white_plaster_02',.9,'#3F6A62',.94,.85,.5);wall.name='gw';table=tex('concrete_wall_008',.9,'#D9D6CE',.72,.5,.25);table.name='tb';oak=woodm('oakf','#A98962',.4,.9,.5)
cot=material('cot','#F3F1EB',.95,0,0,1.45,None,0,.55,900);clay=plain('clay','#D8D2C6',.42);clay2=plain('clay2','#6F7F77',.5);gold=material('gld','#B9925A',.26,1.0);steel=material('stl','#D5D3CE',.2,1.0);capm=woodm('cap','#2C2018',.86,.2,.4);wax=material('wax','#F1E7D6',.45);wax.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.35
gl=gm
def lacq(c):
    m=material('l'+c,c,.16,coat=1.0);return m
def bottle(x,y,c,rz=0,s=1):
    a=[]
    a.append(box((-.0145,-.0145,.0025),(.0145,.0145,.029),lacq(c),.004));a.append(box((-.0165,-.0165,0),(.0165,.0165,.033),gl,.005))
    a.append(lathe([(0,.033),(.0068,.033),(.0068,.037),(0,.037)],(0,0,0),steel));a.append(lathe([(0,.037),(.0078,.037),(.0082,.038),(.0070,.0745),(.0064,.0755),(0,.0755)],(0,0,0),capm))
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e)
    for o in a:o.parent=e
    e.location=(x,y,0);e.rotation_euler[2]=math.radians(rz);e.scale=(s,)*3;return e
def roll(x,y,z,r,L,rz=0,m=cot):
    n=26;k=90;vs=[];fs=[]
    for j in range(2):
        for i in range(k+1):
            a=i/k*2*math.pi*3.6;q=r*(.18+.82*i/k);vs.append((q*math.cos(a),(j-.5)*L,q*math.sin(a)))
    for i in range(k):fs.append((i,i+1,k+1+i+1,k+1+i))
    me=bpy.data.meshes.new('ro');me.from_pydata(vs,[],fs);me.uv_layers.new();o=bpy.data.objects.new('ro',me);sc.collection.objects.link(o);assign(o,m);[setattr(p,'use_smooth',True) for p in me.polygons]
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=r*.2;b=o.modifiers.new('b','BEVEL');b.width=r*.09;b.segments=4;d=o.modifiers.new('d','SUBSURF');d.levels=d.render_levels=2;tx=bpy.data.textures.new('n','CLOUDS');tx.noise_scale=.03;q=o.modifiers.new('q','DISPLACE');q.texture=tx;q.strength=.0035;o.location=(x,y,z+r);o.rotation_euler[2]=math.radians(rz)
def fold(x,y,z,w,d,n=3,h=.022,rz=0,m=cot):
    for i in range(n):
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(w,d,h*.96);bpy.ops.object.transform_apply(scale=True);o.location=(x,y,z+h*(i+.5));o.rotation_euler[2]=math.radians(rz+R.uniform(-1.5,1.5));assign(o,m);b=o.modifiers.new('b','BEVEL');b.width=h*.46;b.segments=6;u=o.modifiers.new('u','SUBSURF');u.subdivision_type='SIMPLE';u.levels=u.render_levels=4;tx=bpy.data.textures.new('n','CLOUDS');tx.noise_scale=.05;q=o.modifiers.new('q','DISPLACE');q.texture=tx;q.strength=.007;[setattr(p,'use_smooth',True) for p in o.data.polygons]
def candle(x,y,z,r,h,on=1.0):
    lathe([(0,0),(r-.003,0),(r,.003),(r,h-.006),(r-.006,h),(r*.75,h-.006),(0,h-.010)],(x,y,z),wax)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.005,location=(x,y,z+h+.013));o=bpy.context.object;o.scale=(1,1,2.7);assign(o,emission_mat('fl%f'%x,'#FFB45C',34*on)[0]);l=bpy.data.lights.new('c','POINT');l.energy=.42*on*(h/.12);l.color=lin('#FFA85A')[:3];l.shadow_soft_size=.012;q=bpy.data.objects.new('c',l);q.location=(x,y,z+h+.032);sc.collection.objects.link(q)
def soft(loc,tgt,en,size,c='#F3F6F4'):area(loc,tgt,en,size,c)
def petals(cx,cy,z,r,n,c,s=1):
    pm=plain('pt'+c,c,.6)
    for i in range(n):
        a=R.uniform(0,6.28);q=r*math.sqrt(R.random());vs=[];fs=[];k=7;L=.024*s*R.uniform(.7,1.2)
        for j in range(k+1):
            t=j/k;w=L*.42*math.sin(math.pi*min(1,t*.92+.06))**.7
            for g in(-1,0,1):vs.append((t*L,g*w,.18*L*(t-.5)**2*4+abs(g)*.12*L))
        for j in range(k):b=j*3;fs+=[(b,b+3,b+4,b+1),(b+1,b+4,b+5,b+2)]
        me=bpy.data.meshes.new('p');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);assign(o,pm);[setattr(p,'use_smooth',True) for p in me.polygons];o.location=(cx+q*math.cos(a),cy+q*math.sin(a),z);o.rotation_euler=(R.uniform(-.15,.15),R.uniform(-.15,.15),R.uniform(0,6.28))
w=bpy.data.worlds.new('W');w.use_nodes=True;sc.world=w;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.5,.48,1);w.node_tree.nodes['Background'].inputs[1].default_value=.34
SH=SHOT
if SH=='polish':
    box((-1,.34,-.2),(1,.4,1.2),wall);box((-1,-.6,-.04),(1,.335,0),table,.004)
    for x,y,c,rz in((-.112,.035,'#B4685B',8),(-.062,.052,'#E2C5B4',-10),(-.012,.030,'#7E2F2E',14),(.040,.050,'#5F7467',-6),(.090,.028,'#D9A79A',20),(-.036,-.030,'#C98F6E',-18)):bottle(x,y,c,rz)
    fold(.235,.085,0,.17,.12,3,.017,-12);lathe([(0,.002),(.034,.002),(.045,.012),(.047,.0125),(.036,.0),(0,0)],(-.165,-.045,0),clay);lathe([(0,.0),(.0022,0),(.0022,.09),(0,.09)],(0,0,0),steel)
    o=sc.collection.objects[-1];o.rotation_euler=(math.radians(84),0,math.radians(60));o.location=(-.215,-.035,.015);candle(-.225,.16,0,.036,.115);candle(-.300,.10,0,.030,.075)
    soft((.9,-.7,.95),(0,.05,.03),13,.8);soft((-.9,-.8,.7),(0,.05,.03),1.6,1.2,'#FFE6CC');cam((.045,-.62,.225),(.0,.055,.044),62,(1600,1067),4.5,(-.01,.03,.03))
elif SH=='bowl':
    box((-1,.44,-.2),(1,.5,1.2),wall);box((-1,-.6,-.04),(1,.435,0),oak,.004)
    pr=[(0,.006),(.05,.006),(.088,.028),(.104,.060),(.108,.062),(.110,.058),(.095,.022),(.055,0),(0,0)];lathe(pr,(0,.03,0),clay2);lathe([(0,.044),(.0965,.044)],(0,.03,0),gm);petals(0,.03,.047,.075,9,'#F2EDE4');petals(0,.03,.047,.07,5,'#E3B9A6')
    roll(.235,.12,0,.036,.17,-28);roll(.215,.205,0,.036,.17,-20);roll(.262,.155,.056,.035,.17,-26)
    box((-.21,-.075,0),(-.115,-.04,.014),oak if 0 else walnut,.006)
    g=random.Random(3);vs=[]
    for i in range(150):x=-.205+g.random()*.085;y=-.072+g.random()*.029;lathe([(0,.013),(.0008,.013),(.0006,.030),(0,.030)],(x,y,0),wax) if i<150 else None
    candle(-.215,.17,0,.034,.10);candle(-.145,.215,0,.03,.065);soft((.85,-.45,1.05),(0,.05,.03),17,.8);soft((-.9,-.8,.7),(0,.05,.03),1.8,1.2,'#FFE6CC');cam((.07,-.60,.44),(.012,.065,.035),50,(1600,1067),4.5,(0,.0,.05))
elif SH=='bath':
    box((-3,1.2,-.2),(3,1.4,3),wall);box((-3,-3,-.04),(3,1.2,0),plank);box((-3,1.17,0),(3,1.2,.10),plain('sk','#2C4842',.5),.004)
    pr=[(0,.02),(.16,.02),(.225,.07),(.25,.155),(.256,.160),(.262,.155),(.238,.062),(.17,0),(0,0)];lathe(pr,(0,.1,0),clay);lathe([(0,.115),(.234,.115)],(0,.1,0),gm);petals(-.03,.1,.118,.18,16,'#F2EDE4',1.7);petals(.03,.1,.118,.17,8,'#E3B9A6',1.7)
    model('wooden_stool_01',(.62,.50,0),1,20);z=bpy.context.scene and .0
    dg=bpy.context.evaluated_depsgraph_get();bpy.context.view_layer.update();h_=max((o.matrix_world@Vector(c)).z for o in sc.objects if o.type=='MESH' and abs((o.matrix_world@Vector(o.bound_box[0])).x-.6)<.4 and abs((o.matrix_world@Vector(o.bound_box[0])).y-.5)<.4 and (o.matrix_world@Vector(o.bound_box[6])).z<.9 for c in o.bound_box)
    fold(.62,.50,h_,.30,.24,4,.036,14);fold(-.02,-.42,0,.62,.36,1,.022,3);candle(-.55,.62,0,.05,.22);candle(-.42,.74,0,.045,.14);candle(-.66,.80,0,.04,.30)
    soft((2.2,-1.2,2.4),(0,.1,.1),95,1.4);soft((-2,-1.8,1.6),(0,.1,.1),9,2,'#FFE6CC');cam((.12,-1.55,1.0),(.06,.22,.17),42,(1600,1067),5,(0,-.1,.12))
sc.view_settings.exposure=.25;sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
