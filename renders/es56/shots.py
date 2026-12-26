def inside(x0,x1,y0,y1,z0,z1,fl=plank,wl=white,e=60,back=True,cur=None,warm='#FFD3A3'):
    """a lit room behind the glass"""
    box((x0,y0+.1,z0),(x1,y1,z0+.03),fl);box((x0,y0+.1,z1-.03),(x1,y1,z1),white)
    if back:box((x0,y1-.1,z0),(x1,y1,z1),wl)
    if e:
        for i in range(max(1,round((x1-x0)/3.5))):
            n=max(1,round((x1-x0)/3.5));area((x0+(i+.5)*(x1-x0)/n,(y0+y1)/2,z1-.08),(x0+(i+.5)*(x1-x0)/n,(y0+y1)/2,z0),e,1.6,warm)
    if cur:
        for a,b in cur:curtain(y0+.28,a,b,z0+.03,z1-.05,'y',fold=max(3,int((b-a)*4)))
def slab(x0,y0,x1,y1,z0,z1,m=white):return box((x0,y0,z0),(x1,y1,z1),m,.012)
def water(x0,y0,x1,y1,z,col='#3E6E74',deep=True,bs=.05,sc_=3.2):
    vs=[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)];me=bpy.data.meshes.new('wa');me.from_pydata(vs,[],[(0,1,2,3)]);o=bpy.data.objects.new('wa',me);sc.collection.objects.link(o);m=bpy.data.materials.new('wa');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=.03;b.inputs['IOR'].default_value=1.33;c=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=3;p=t.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=bs*4;p.inputs['Distance'].default_value=.02;t.links.new(c.outputs['Object'],n.inputs[0]);t.links.new(n.outputs[0],p.inputs['Height']);t.links.new(p.outputs[0],b.inputs['Normal']);return assign(o,m)
def hedge(x0,x1,y,h=1.4,d=.8,seed=3,c='#3C5228'):
    rr=random.Random(seed);m=plain('hd',c,.8);vs=[];fs=[]
    for i in range(int((x1-x0)*d*h*2600)):
        x=rr.uniform(x0,x1);yy=y+rr.uniform(-d/2,d/2);z=rr.uniform(.05,h)*(1 if rr.random()<.7 else 1.04);a=rr.uniform(0,6.28);b=rr.uniform(-.9,.9);s=rr.uniform(.016,.03);u=Vector((math.cos(a),math.sin(a),b)).normalized()*s;v=u.cross(Vector((rr.uniform(-1,1),rr.uniform(-1,1),1))).normalized()*s*.6;p=Vector((x,yy,z));k=len(vs);vs+=[p-u,p+v,p+u,p-v];fs.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('hd');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('hd',me);sc.collection.objects.link(o);assign(o,m);box((x0+.05,y-d/2+.12,0),(x1-.05,y+d/2-.12,h-.12),plain('hdi','#1E2A14',1))
def lounger(x,y,rz=0):
    b=set(bpy.data.objects);box((-.33,-.95,.2),(.33,.95,.26),oak,.01);box((-.31,-.93,.26),(.31,.35,.35),linen,.03);q=box((-.31,.3,.26),(.31,.95,.35),linen,.03);q.rotation_euler=(.55,0,0);q.location.z+=.16
    for sx in(-1,1):
        for sy in(-.8,.8):box((sx*.28-.03,sy-.03,0),(sx*.28+.03,sy+.03,.2),oak)
    e=bpy.data.objects.new('lo',None);sc.collection.objects.link(e)
    for o in set(bpy.data.objects)-b-{e}:o.parent=e
    e.location=(x,y,.1);e.rotation_euler=(0,0,rz)
def dining(x,y,n=3,rz=0,m=walnut,s=linen,L_=2.4):
    b=set(bpy.data.objects);box((-L_/2,-.45,.71),(L_/2,.45,.75),m,.008)
    for sx in(-1,1):box((sx*(L_/2-.35)-.04,-.36,0),(sx*(L_/2-.35)+.04,.36,.71),m,.01)
    for i in range(n):
        u=-L_/2+(i+.5)*L_/n;chair(u,-.62,math.pi,m,s);chair(u,.62,0,m,s)
    e=bpy.data.objects.new('di',None);sc.collection.objects.link(e)
    for o in set(bpy.data.objects)-b-{e}:
        if o.parent is None:o.parent=e
    e.location=(x,y,0);e.rotation_euler=(0,0,rz);return e
def h1():
    # long white house, timber ground floor, upper box slides over the terrace
    slab(-9.2,-.4,8.6,8.4,-.25,.0,tile);box((-10.5,-6,-.12),(9.5,-.4,.02),tile)
    seg((-9,0),(-5.6,0),0,3,white);clad((-9,-.15),(-5.6,-.15),0,3,warmw);seg((-9,0),(-9,8),0,3,white);clad((-9.15,0),(-9.15,8),0,3,warmw,side=-1);seg((8,0),(8,8),0,3,white);seg((-9,8),(8,8),0,3,white)
    glaz((-5.6,0),(8,0),.02,2.96,6);inside(-9,8,0,8,0,3,plank,white,34,cur=[(-5.5,-4.4),(6.9,7.9)])
    sofa(1.8,3.4,3.0,math.pi,sand,3);rug(.2,1.0,3.6,3.2,cloth('rg','#C8BDAA'));ctable(1.9,1.9,.5,.32);dining(-3.0,3.2,3);pendant(-3.0,3.2,1.75,3,on=8);floorlamp(4.2,3.6);art(1.8,7.88,1.6,1.6,1.1,'y',s=-1)
    slab(-6.6,-2.6,9.6,7.4,3.0,3.32);slab(-6.6,-2.6,9.6,7.4,6.1,6.45);seg((-6.45,-2.4),(-6.45,7.2),3.3,6.12,white);seg((9.45,-2.4),(9.45,7.2),3.3,6.12,white);seg((-6.4,7.2),(9.4,7.2),3.3,6.12,white)
    seg((-6.4,-1.6),(-3.6,-1.6),3.3,6.12,white,.25);glaz((-3.6,-1.6),(1.6,-1.6),3.32,6.1,3);seg((1.6,-1.6),(4.6,-1.6),3.3,6.12,white,.25);clad((1.6,-1.73),(4.6,-1.73),3.32,6.1,warmw);glaz((4.6,-1.6),(9.3,-1.6),3.32,6.1,3)
    inside(-3.6,1.6,-1.6,4,3.3,6.1,plank,white,26,cur=[(-3.5,-2.6),(.8,1.5)]);inside(4.6,9.3,-1.6,4,3.3,6.1,plank,white,26,cur=[(4.7,5.6),(8.4,9.2)])
    pane((-6.3,-2.5,3.32),(9.3,-2.5,4.3))
def h2():
    # black timber gable in the pines
    W=8.4;D=13;ev=3.3;rg=7.4;x0,x1=-W/2,W/2
    box((x0-.8,-4.2,-.2),(x1+4.5,.1,.06),tex('oak_wood_planks',1.6,'#5E5850',.75,.7,.5))
    for x in(x0,x1):seg((x,0),(x,D),0,ev+.1,blackw,.3);clad((x-.15 if x<0 else x+.15,0),(x-.15 if x<0 else x+.15,D),0,ev,blackw,side=-1 if x<0 else 1)
    for s in(-1,1):
        L_=math.hypot(W/2+.35,rg-ev);a=math.atan2(rg-ev,W/2);o=box((-L_/2-.1,-.55,-.12),(L_/2,D,.12),plain('roof','#222120',.55,.3));o.rotation_euler=(0,-s*a if s<0 else a,0);o.rotation_euler=(0,(-a if s<0 else a),0);o.location=(s*(W/4+.12),o.location.y,(ev+rg)/2+.12)
        for k in range(22):
            q=box((-L_/2-.1,-.55+k*.62,.12),(L_/2,-.53+k*.62,.155),plain('seam','#2B2A28',.5,.3));q.rotation_euler=o.rotation_euler;n=Vector((math.sin(a)*s,0,math.cos(a)));q.location=Vector((o.location.x,-.54+k*.62,o.location.z))+n*.137
    # glazed gable end
    glaz((x0+.15,0),(x1-.15,0),.05,2.9,5);box((x0,-.08,2.9),(x1,.08,3.08),frame)
    H=lambda x:ev+(rg-ev)*(1-abs(x)/(W/2))-.12
    for i in range(6):
        x=x0+.2+i*(W-.4)/5;box((x-.03,-.05,3.05),(x+.03,.05,max(3.1,H(x))),frame)
    vs=[(x0+.2,0,3.08),(x1-.2,0,3.08),(x1-.2,0,H(x1-.2)),(0,0,H(0)),(x0+.2,0,H(x0+.2))];me=bpy.data.meshes.new('gg');me.from_pydata(vs,[],[(0,1,2,3,4)]);o=bpy.data.objects.new('gg',me);sc.collection.objects.link(o);assign(o,gm)
    box((x0+.15,.1,0),(x1-.15,D,.05),plank);vs=[(x0+.15,8,0),(x1-.15,8,0),(x1-.15,8,ev),(0,8,rg-.1),(x0+.15,8,ev)];me=bpy.data.meshes.new('bw');me.from_pydata(vs,[],[(0,1,2,3,4)]);o=bpy.data.objects.new('bw',me);sc.collection.objects.link(o);assign(o,pale)
    for x in(x0+.16,x1-.2):box((x,0.1,0),(x+.04,8,ev),pale)
    area((0,3.5,5.6),(0,3.5,0),330,2.2,'#FFDCB4');sofa(-1.3,3.6,2.6,math.pi,linen,3);rug(-3,1.2,1,3.4,cloth('rg','#A9A294'));ctable(-1.3,2.0,.45,.32);dining(1.9,5.6,2,math.pi/2,L_=1.8);pendant(1.9,5.6,1.9,6.2,on=10);floorlamp(-3.2,3.6);box((1.2,2.1,0),(1.9,2.8,.5),frame,.02);lathe([(.09,0),(.09,6),(0,6)],(1.55,2.45,.5),frame);art(-1.4,7.9,2.1,1.5,1.9,'y',s=-1,seed=4)
def h3():
    # one storey, a long pale roof on slim walls
    box((-13,-3.4,-.15),(10,.0,.03),conc);slab(-12.6,-2.6,10.4,9.6,3.0,3.42,conc)
    seg((-12,0),(-10.6,0),0,3,conc);seg((-8.6,0),(-7,0),0,3,conc);seg((-10.6,0),(-8.6,0),0,.9,conc);seg((-10.6,0),(-8.6,0),2.4,3,conc);glaz((-10.6,0),(-8.6,0),.9,2.4,2);inside(-12,-7.2,0,5,0,3,plank,white,30,cur=[(-10.6,-10.0)]);seg((-7,-2.4),(-7,9),0,3,stone,.42);glaz((-6.8,0),(4.4,0),.03,2.98,5);seg((4.4,0),(4.4,9),0,3,stone,.42);seg((4.6,0),(9.6,0),0,3,white);clad((4.7,-.15),(9.6,-.15),0,3,warmw);seg((9.6,0),(9.6,9),0,3,conc);seg((-12,0),(-12,9),0,3,conc);seg((-12,9),(9.6,9),0,3,white)
    inside(-6.8,4.4,0,8.8,0,3,conc,pale,40,cur=[(-6.7,-5.7)]);d=box((6.4,-.24,0),(7.4,-.17,2.35),plain('door','#8E2F22',.45),.004);box((7.2,-.3,.95),(7.24,-.24,1.4),bronze)
    sofa(-2.6,3.6,3,math.pi,cloth('gr','#8C8F88'),3);rug(-4.4,1.2,-.8,3.4,cloth('rg','#C9BFAE'));ctable(-2.6,2.1,.5);dining(1.9,3.4,3,0);pendant(1.4,3.4,1.75,3);pendant(2.4,3.4,1.75,3);floorlamp(-.6,3.9);art(-2.6,8.68,1.6,1.7,1.2,'y',s=-1,seed=9)
def h4():
    # timber pavilion on the water with a jetty
    dk=tex('oak_wood_planks',1.6,'#8B7760',.5,.7,.5);slab(-9.5,-2.6,9.5,9,-.02,.16,dk)
    for i in range(9):
        for y in(-2.2,3):box((-9+i*2.25-.09,y-.09,-2.5),(-9+i*2.25+.09,y+.09,0),blackw)
    box((3.2,-11,-.02),(5.4,-2.6,.14),dk)
    for y in(-10.6,-7.6,-4.6):
        for x in(3.3,5.3):box((x-.08,y-.08,-2.5),(x+.08,y+.08,.5),blackw)
    slab(-9.8,-2.2,9.8,9.2,3.05,3.35,warmw);box((-9.85,-2.25,3.05),(9.85,-2.18,3.37),bronze)
    glaz((-8.6,0),(8.6,0),.17,3.03,8,bronze);glaz((-8.6,0),(-8.6,6),.17,3.03,3,bronze);glaz((8.6,0),(8.6,6),.17,3.03,3,bronze);inside(-8.6,8.6,0,8.4,.16,3.05,plank,walnut,30,cur=[(-8.5,-7.4),(7.4,8.5)])
    slab(-6,1,5.4,8.6,3.35,3.6,warmw);clad((-6,1.0),(-2.4,1.0),3.6,6.0,warmw);seg((-6,1.1),(-2.4,1.1),3.6,6,warmw,.2);glaz((-2.4,1.1),(5.4,1.1),3.6,6.0,4,bronze);clad((-6.02,1),(-6.02,8.4),3.6,6,warmw);seg((-5.9,1),(-5.9,8.4),3.6,6,warmw,.2);seg((5.3,1),(5.3,8.4),3.6,6,warmw,.2);slab(-6.6,.0,6,9,6.0,6.28,bronze);inside(-2.4,5.4,1.1,6,3.6,6,plank,white,26,cur=[(-2.3,-1.4),(4.4,5.3)])
    sofa(-3.2,3.4,3,math.pi,linen,3);ctable(-3.2,1.9,.5);dining(3.4,3.2,3);pendant(3.0,3.2,1.85,3);pendant(3.9,3.2,1.85,3);floorlamp(-5.4,3.6);lounger(-6.6,-1.4,math.pi*.5);lounger(-3.9,-1.4,math.pi*.5)
def h5():
    # stone below, white above, water in front
    box((-13,-9,-.2),(13,.1,.04),tile);seg((-10,0),(-5.2,0),0,3.1,stone,.42);seg((-10,0),(-10,9),0,3.1,stone,.42);seg((-5.2,-3.4),(-5.2,9),0,3.1,stone,.42);seg((8,0),(8,9),0,3.1,white);seg((-10,9),(8,9),0,3.1,white)
    glaz((-5.0,0),(7.9,0),.05,3.08,6);inside(-5,7.9,0,8.8,.04,3.1,parq,white,34,cur=[(-4.9,-3.8),(6.9,7.8)])
    slab(-8,-2.4,11.4,8.4,3.1,3.45);slab(-8,-2.4,11.4,8.4,6.4,6.8);seg((-7.85,-2.2),(-7.85,8.2),3.4,6.42,white);seg((11.25,-2.2),(11.25,8.2),3.4,6.42,white);seg((-7.9,8.2),(11.3,8.2),3.4,6.42,white)
    glaz((-7.7,-1.2),(-1.4,-1.2),3.46,6.38,3);seg((-1.4,-1.2),(3.0,-1.2),3.4,6.42,white,.25);clad((-1.4,-1.33),(3.0,-1.33),3.46,6.4,warmw,w=.07,gap=.03,d=.06);glaz((3.0,-1.2),(11.1,-1.2),3.46,6.38,4)
    inside(-7.7,-1.4,-1.2,4,3.45,6.4,parq,white,30,cur=[(-7.6,-6.4),(-2.4,-1.5)]);inside(3,11.1,-1.2,4,3.45,6.4,parq,white,30,cur=[(3.1,4.2),(9.9,11.0)]);pane((-7.7,-2.3,3.46),(-1.4,-2.3,4.45));pane((3,-2.3,3.46),(11.1,-2.3,4.45))
    box((-3.4,-8.2,-.6),(9.6,-4.0,.1),tile);water(-3.1,-7.9,9.3,-4.3,.115,'#2F6C78',bs=.03);sofa(.6,3.6,3.2,math.pi,linen,3);rug(-1.4,1,2.6,3.4,cloth('rg','#BFB5A4'));ctable(.6,2,.55);dining(5.1,3.4,3);pendant(4.6,3.4,1.8,3.1);pendant(5.6,3.4,1.8,3.1);floorlamp(-1.6,3.8);floorlamp(2.8,3.9);art(.6,8.66,1.7,2.2,1.3,'y',s=-1,seed=2)
    for x in(-9.0,-7.6,-6.2):lamp((x,-.6,.25),14,'#FFB870',.05)
def h6():
    # two brick volumes with a glass hall between them
    box((-11,-4,-.12),(11,.1,.03),tile);
    def br(x0,x1,y0,y1,h,wins):
        # front wall with openings
        cuts=[box((a,y0-.6,za),(b,y0+.6,zb),brick) for a,b,za,zb in wins];o=box((x0,y0,0),(x1,y0+.38,h),brick);cut(o,cuts);seg((x0+.15,y0+.2),(x0+.15,y1),0,h,brick);seg((x1-.15,y0+.2),(x1-.15,y1),0,h,brick);seg((x0,y1),(x1,y1),0,h,brick);slab(x0-.02,y0-.02,x1+.02,y1+.2,h,h+.12,bronze)
        for a,b,za,zb in wins:
            glaz((a,y0+.26),(b,y0+.26),za,zb,max(1,round((b-a)/1.5)),bronze)
        for z in(0,3.1):inside(x0+.3,x1-.3,y0+.4,y1-.1,z+.02,z+3.0,plank,white,30,cur=[(a+.05,a+.05+(b-a)*.28) for a,b,za,zb in wins if za>=z and za<z+3 and b-a>1.5])
    br(-9.6,-2.4,0,8,6.3,[(-8.6,-4.0,.05,2.6),(-8.6,-6.6,3.7,5.7),(-5.2,-3.4,3.7,5.7)]);br(1.6,9.0,-2.2,7,6.3,[(2.8,5.0,.8,2.6),(6.0,7.9,.8,2.6),(2.8,7.9,3.6,5.7)])
    glaz((-2.4,1.0),(1.6,1.0),.05,5.6,3,bronze);slab(-2.6,.6,1.8,7,5.6,5.8,bronze);box((-2.4,1.1,0),(1.6,7,.05),tile);box((-2.4,6.9,0),(1.6,7,5.6),white);area((-.4,3.5,5.4),(-.4,3.5,0),70,1.6,'#FFC58A');pendant(-.7,3,3.2,5.6,.2);pendant(.0,3.4,2.6,5.6,.2);sofa(-6.2,4,2.8,math.pi,linen,3);floorlamp(-4.4,4.2)
HO={'h5':(-13,-9,13,9),'h1':(-10.5,-6,9.5,8),'h2':(-5,-4.2,8.7,12),'h3':(-13,-3.4,10,9),'h6':(-11,-4,11,8)}
EXT={'h1':dict(f=h1,pano=('meadow_2',60,.9,.15),sun=(-128,34,3.2,'#FFF0DC'),cam=((-13,-17.5,1.75),(-.2,1,2.9),26),gr=dict(c1='#4F6A2C',c2='#86944C')),
'h2':dict(f=h2,pano=('sunset_forest',0,1.5,.55),cam=((-8.5,-14,1.7),(.6,1,3.0),27),gr=dict(c1='#3F4428',c2='#6B6B3E',h=.06)),
'h3':dict(f=h3,pano=('golf_course_sunrise',0,1.0,.3),cam=((-11,-16.5,1.65),(-1,1,1.9),24),gr=dict(c1='#6B6A38',c2='#9A9256')),
'h4':dict(f=h4,pano=('small_harbor_01',0,1.0,.2),cam=((-15,-19,1.5),(0,0,2.1),27),wat=1),
'h5':dict(f=h5,pano=('steinbach_field',0,1.0,.45),cam=((-11.5,-19,1.8),(.6,0,2.8),25),gr=dict(c1='#4B5A2C',c2='#717F45')),
'h6':dict(f=h6,pano=('hilly_terrain_01',0,.95,.3),sun=(-140,22,2.6,'#FFDDB0'),cam=((-10.5,-18,1.7),(.2,0,2.7),26),gr=dict(c1='#47592F',c2='#77854F'))}
CB={'h1':((11.5,-9.5,1.6),(1.5,0,2.4),24),'h2':((7.6,-9,1.6),(.4,0,2.6),24),'h3':((9.6,-8.5,1.5),(-1,1,1.8),22),'h4':((4.3,-13.4,1.75),(0,0,2.6),24),'h5':((13.5,-12,1.6),(1.0,0,2.8),21),'h6':((-3.6,-10.5,1.6),(.6,1,2.7),23)}
k,_,v=SHOT.partition('-')
if SHOT in('hero','herop'):
    q=EXT['h5']
    if SHOT=='hero':cam((-14,-22,1.8),(-3.6,0,2.8),26,(2200,1180),shift=.105)
    else:cam((-13,-26,1.8),(.3,0,2.8),30,(1000,1400),shift=.10)
    sc.camera.rotation_euler.x=math.radians(90);h5();r=q['pano'];pano(*r);grass(-45,45,-27,30,n=20000,holes=[HO['h5']],**q['gr'])
if k in EXT and v in('a','b'):
    q=EXT[k];c0=q['cam'] if v=='a' else CB[k];cam(c0[0],c0[1],c0[2]*(1.16 if v=='a' else 1),(1800,1200),shift=.06);sc.camera.rotation_euler.x=math.radians(90)
    q['f']();r=q['pano'];ex=globals().get('PR',{}).get(k);pano(r[0],r[1] if ex is None else ex,r[2],r[3],q.get('sun'))
    if q.get('gr'):grass(-45,45,-24,30,n=17000,holes=[HO.get(k,(-10.6,-3.6,9.6,8))],**q['gr'])
    if q.get('wat'):water(-300,-200,300,400,-1.1,'#24464F',bs=.06,sc_=.8)

def wallw(x,y0,y1,z0,z1,y2,h,m,n,fr=frame,sill=0):
    # side wall x=const with one opening y0..y1
    seg((x,0-1.2),(x,y0),0,h,m,.3);seg((x,y1),(x,y2),0,h,m,.3)
    if z0>0:seg((x,y0),(x,y1),0,z0,m,.3)
    if z1<h:seg((x,y0),(x,y1),z1,h,m,.3)
    glaz((x-.06,y0),(x-.06,y1),z0,z1,n,fr)
def shell(w,d,h,fl,wl,cl=white,back=None,win=('l',.8,3.9,0,2.6,3),fr=frame,wm=None):
    box((-.2,-3,-.1),(w+.2,d+.2,0),fl);box((-.2,-3,h),(w+.2,d+.2,h+.1),cl);wm=wm or wl
    s_,a,b,z0,z1,n=win
    if s_=='l':wallw(-.15,a,b,z0,z1,d,h,wm,n,fr);seg((w+.15,-3),(w+.15,d),0,h,wm,.3);box((-.2,d,0),(w+.2,d+.2,h),back or wl)
    else:
        seg((-.15,-3),(-.15,d),0,h,back or wl,.3);seg((w+.15,-3),(w+.15,d),0,h,wm,.3);y=d+.1
        seg((-.2,y),(a,y),0,h,wm,.2);seg((b,y),(w+.2,y),0,h,wm,.2)
        if z0>0:seg((a,y),(b,y),0,z0,wm,.2)
        if z1<h:seg((a,y),(b,y),z1,h,wm,.2)
        glaz((a,y-.04),(b,y-.04),z0,z1,n,fr)
    box((-.2,-3.2,0),(w+.2,-3,h),wm)
    for q in((0,.02,-3,d),(w-.02,w,-3,d)):
        pass
def rail(x,y0,y1,fr=frame):
    box((x-1.5,y0-.6,-.12),(x-.05,y1+.6,-.02),tile);box((x-1.45,y0-.5,1.0),(x-1.4,y1+.5,1.05),fr)
    for i in range(int((y1-y0+1)/.11)):box((x-1.43,y0-.5+i*.11,0),(x-1.415,y0-.49+i*.11,1.0),fr)
def panels(y,x0,x1,h,m,w=.6):
    n=round((x1-x0)/w);s=(x1-x0)/n
    for i in range(n):box((x0+i*s+.003,y-.035,.0),(x0+(i+1)*s-.003,y,h),m,.002)
def vase(x,y,z,k=2,s=1):model('ceramic_vase_0%d'%k,(x,y,z),s)
def plant(x,y,s=1,rz=0,k=4):model('potted_plant_0%d'%k,(x,y,0),s,rz)
def lounge(x,y,rz):model('mid_century_lounge_chair',(x,y,0),1,rz)
def books(x,y,z,seed=1):
    r=random.Random(seed);zz=z
    for c in r.sample(['#D8CDB8','#6E7C78','#A65A3E','#2F3A44','#E9E4DA','#8B8F74'],3):
        h=r.uniform(.02,.035);o=box((x-.14,y-.1,zz),(x+.14,y+.1,zz+h),plain('bk'+c+str(seed),c,.7),.002);o.rotation_euler=(0,0,r.uniform(-.2,.2));zz+=h
def kitchen(x0,x1,y,h,m,top,tall=1.3,iy=1.9,isl=2.6,splash=None,st=3,ix=None):
    # cabinets along the back wall y, an island in front
    d=.62;tx=x1-tall;n=max(2,round((tx-x0)/.6));s=(tx-x0)/n
    box((x0,y-d+.05,0),(tx,y,.1),frame)
    for i in range(n):
        box((x0+i*s+.003,y-d,.1),(x0+(i+1)*s-.003,y,.88),m,.003);box((x0+i*s+.003,y-.36,1.5),(x0+(i+1)*s-.003,y,h-.02),m,.003)
    box((x0-.01,y-d-.02,.88),(tx,y,.92),top,.004);box((x0,y-.03,.92),(tx,y,1.5),splash or top);box((x0+.1,y-.34,1.488),(tx-.1,y-.30,1.499),emission_mat('led','#FFE2B8',9)[0]);area(((x0+tx)/2,y-.3,1.47),((x0+tx)/2,y-.35,.9),6,(tx-x0)*.8,'#FFE2B8',.1)
    for i in range(2):box((tx+i*tall/2+.003,y-d,.02),(tx+(i+1)*tall/2-.003,y,h-.02),m,.003)
    q=box((tx+tall/2+.05,y-d-.005,.95),(tx+tall-.05,y-d+.02,1.5),plain('oven','#0C0C0D',.12,.2),.004)
    ix=(x0+x1)/2-.3 if ix is None else ix;yy=y-d-1.15
    box((ix-isl/2,yy-.95,.88),(ix+isl/2,yy,.93),top,.006);box((ix-isl/2,yy-.95,0),(ix-isl/2+.05,yy,.88),top,.004);box((ix+isl/2-.05,yy-.95,0),(ix+isl/2,yy,.88),top,.004);box((ix-isl/2+.06,yy-.62,0),(ix+isl/2-.06,yy-.02,.88),m,.004)
    lathe([(.012,0),(.012,.3),(0,.3)],(tx-1.0,y-.14,.92),bronze)
    for i in range(st):
        u=ix-isl/2+(i+.5)*isl/st;lathe([(0,.62),(.17,.62),(.175,.635),(.17,.66),(0,.665)],(u,yy-1.2,0),walnut)
        for a in range(4):an=.78+a*1.57;o=box((-.011,-.011,0),(.011,.011,.64),frame);o.location=(u+.12*math.cos(an),yy-1.2+.12*math.sin(an),.31)
        lathe([(.115,.24),(.125,.24),(.125,.255),(.115,.255)],(u,yy-1.2,0),frame)
    return ix,yy
exec(open(E+'rooms.py').read())
