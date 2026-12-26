glass=None
def pool(x0,y0,x1,y1,z,deep=1.2,night=False):
    t=tex('seaworn_stone_tiles',1.4,'#6FA7A8',.72,.5,.2);t.name='pt'
    box((x0-.02,y0-.02,z-deep-.1),(x1+.02,y1+.02,z-deep),t);box((x0-.12,y0,z-deep),(x0,y1,z-.02),t);box((x1,y0,z-deep),(x1+.12,y1,z-.02),t);box((x0,y0-.12,z-deep),(x1,y0,z-.02),t);box((x0,y1,z-deep),(x1,y1+.12,z-.045),t)
    bpy.ops.mesh.primitive_plane_add(size=1,location=((x0+x1)/2,(y0+y1)/2,z-.04));o=bpy.context.object;o.scale=(x1-x0+.2,y1-y0+.24,1);bpy.ops.object.transform_apply(scale=True)
    m=bpy.data.materials.new('w');m.use_nodes=True;T=m.node_tree;ou=T.nodes['Material Output'];g=T.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.02;tr=T.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=lin('#A9DDDC');f=T.nodes.new('ShaderNodeFresnel');f.inputs[0].default_value=1.33;x=T.nodes.new('ShaderNodeMixShader');c=T.nodes.new('ShaderNodeTexCoord');n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.4;n.inputs['Detail'].default_value=3;b=T.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.12;b.inputs['Distance'].default_value=.05
    L=T.links.new;L(c.outputs['Object'],n.inputs[0]);L(n.outputs[0],b.inputs['Height']);L(b.outputs[0],g.inputs['Normal']);L(b.outputs[0],f.inputs['Normal']);L(f.outputs[0],x.inputs[0]);L(tr.outputs[0],x.inputs[1]);L(g.outputs[0],x.inputs[2]);L(x.outputs[0],ou.inputs[0]);assign(o,m)
def lounger(x,y,rz=0):
    e=bpy.data.objects.new('lg',None);sc.collection.objects.link(e);b=set(bpy.data.objects)
    box((-.35,-.95,.2),(.35,.95,.27),oak,.01)
    for sx in(-1,1):
        for sy in(-1,1):box((sx*.29-.03,sy*.8-.03,0),(sx*.29+.03,sy*.8+.03,.2),oak)
    c=box((-.33,-.93,.275),(.33,.35,.36),linen,.03);h=box((-.33,0,-.045),(.33,.62,.045),linen,.03);h.location=(0,.60,.50);h.rotation_euler=(math.radians(32),0,0)
    for o in set(bpy.data.objects)-b:o.parent=e
    e.location=(x,y,0);e.rotation_euler=(0,0,rz)
def exterior(h):
    global HZ
    night=h=='night'
    # paving, pool, house on the left with arches, low wall, olive tree
    box((-16,-9,-.4),(-2.1,16.5,0),floor);box((7.6,-9,-.4),(16,16.5,0),floor);box((-2.1,-9,-.4),(7.6,1.2,0),floor)
    pool(-2.1,1.2,7.6,16.5,0);box((-2.1,16.5,-1.3),(7.6,16.75,-.045),wall)
    house=box((-15,-6,0),(-6.2,14.5,4.1),wall,.05)
    cs=[arch(-6.2,y,1.9,3.0,'x') for y in(-.6,2.7,6.0,9.3,12.4)]
    inn=box((-14.6,-5.6,.02),(-6.75,14.1,3.7),wall);inn.hide_render=True;cut(house,cs+[inn])
    house2=box((-15,1.5,4.1),(-9.2,14.5,7.4),wall,.05);cut(house2,[arch(-9.2,y,1.3,2.3,'x',4.12,2) for y in(4,8,12)]+[box((-14.6,2,4.3),(-9.7,14,7.1),wall)]);[setattr(o,'hide_render',True) for o in sc.objects if o.type=='MESH' and o.name.startswith('Cube') and o.dimensions.x>4.8 and abs(o.location.z-5.7)<.01]
    box((7.9,-9,0),(8.25,16.5,.55),wall,.03);box((-6.2,16.4,0),(-2.4,16.75,.55),wall,.03)
    # pergola in front of the house
    for y in(-.0+1.05,4.35,7.65,10.85):box((-3.4,y-.07,0),(-3.26,y+.07,2.85),oak,.006)
    box((-3.42,-.5,2.85),(-3.24,13.2,3.02),oak,.006)
    for i in range(34):box((-6.3,-.4+i*.4,3.02),(-2.9,-.34+i*.4,3.10),oak)
    for y in(3.3,5.4):lounger(-1.0-2.0,y+.0,math.radians(-90)) if 0 else None
    for x in(9.6,11.2):lounger(x,6.2,0)
    model('island_tree_01',(10.4,12.4,-.1),1.0,.4);lathe([(0,0),(1.0,0),(1.05,.35),(.95,.36),(.9,.25),(0,.25)],(10.4,12.4,0),wall)
    pt=plain('terra','#B4714A',.85,bump=.3,bump_scale=30)
    for x,y,s in((-5.5,1.05,1.0),(-5.55,4.35,1.15),(-5.5,7.65,.9)):
        lathe([(0,0),(.2,0),(.3,.28),(.33,.5),(.31,.52),(.28,.46),(0,.44)],(x,y,0),pt,s);model('potted_plant_04',(x,y,.30*s),2.6,y)
    HZ={'dawn':.9,'noon':1.5,'dusk':.36,'night':.05}[h]
    land(470,980,1000,800,104,seed=2,hz=.4,hc={'dawn':'#B7A6B4','noon':'#A9C0D2','dusk':'#8D7A8C','night':'#16273A'}[h],rot=.3);land(-900,2300,1700,800,150,seed=6,hz=.72,hc={'dawn':'#CBB3BC','noon':'#B4CBDC','dusk':'#B08C90','night':'#1A2C40'}[h],rot=-.2)
    sea()
    if h=='dawn':sky(4,62,.16,.9,.35,'#F2B7A0')
    if h=='noon':sky(52,150,.085,.15,.35,'#FFFFFF')
    if h=='dusk':sky(3.2,-14,.2,.55,.45,'#F0965E')
    if h=='night':
        sky(-3,-20,.12,1.7,.0,night=.09,disc=False)
        for y in(-.6,2.7,6.0,9.3,12.4):lamp((-7.6,y,2.3),70);lamp((-6.0,y+1.6,2.2),7)
        for y in(4,8,12):lamp((-10.4,y,6),45)
        for x in(.2,5.2):
            for y in(3,7,11,15):lamp((x,y,-.75),16,'#8FD8D4',.3)
    if h in('dusk','dawn'):
        for y in(-.6,2.7,6.0,9.3,12.4):lamp((-7.6,y,2.3),30 if h=='dusk' else 8)
    cam((3.3,-4.6,1.72),(1.5,14,1.55),24,(2000,1250),shift=.0)
if SHOT in('dawn','noon','dusk','night'):exterior(SHOT)

def grp(fn,loc,rz):
    b=set(bpy.data.objects);fn();e=bpy.data.objects.new('g',None);sc.collection.objects.link(e)
    for o in set(bpy.data.objects)-b:
        if o.parent is None and o is not e:o.parent=e
    e.location=loc;e.rotation_euler=(0,0,rz)
def shell(w,l,h,cuts,wm=None,t=.42,ceil='beams'):
    wm=wm or wall
    a=box((-w/2-t,-t,0),(w/2+t,l+t,h+.3),wm);cut(a,[box((-w/2,0,-.5),(w/2,l,h),wm)]+cuts)
    box((-w/2-4,-4,-.2),(w/2+7,l+7,0),floor)
    if ceil=='beams':
        for i in range(int(l/.62)):box((-w/2,.35+i*.62,h-.17),(w/2,.47+i*.62,h),oak,.01)
def vase(x,y,z,s=.5,n='ceramic_vase_02',m=None):model(n,(x,y,z),s,R.random()*6,m)
clayv=plain('clayv','#7C5746',.85,bump=.25,bump_scale=40);cer=plain('cer','#EEE8DB',.35,coat=.2);ratt=plain('ratt','#B79A74',.7,bump=.6,bump_scale=120)
def pend(x,y,z,top,s=1):
    lathe([(.05,.26),(.2,.22),(.31,.1),(.34,0),(.325,0),(.3,.09),(.19,.2),(.04,.24)],(x,y,z),ratt,s);box((x-.005,y-.005,z+.24*s),(x+.005,y+.005,top),plain('cord','#3A332B'))
def rug(x0,y0,x1,y1,c='#D8CBB2'):
    m=cloth('rug'+c,c,.5);box((x0,y0,0),(x1,y1,.012),m,.004)
def books(x,y,z,rz=.3):
    for i,(c,w) in enumerate((('#D9D1BF',.2),('#54707A',.18),('#A65F3C',.16))):
        o=box((-w/2,-.12,0),(w/2,.12,.026),plain('bk%d'%i,c,.8));o.location=(x,y,z+.013+i*.027);o.rotation_euler=(0,0,rz+i*.2)
def stool(x,y,s=1):lathe([(0,0),(.15,0),(.12,.2),(.16,.42),(.2,.46),(0,.46)],(x,y,0),oak,s)
def tub(x,y,rz=0):
    o=lathe([(0,.06),(.3,.0),(.36,.02),(.43,.3),(.47,.6),(.455,.615),(.44,.6),(.39,.28),(.3,.12),(0,.1)],(x,y,0),cer);o.scale=(1.0,1.85,1);o.rotation_euler=(0,0,rz);bpy.ops.mesh.primitive_circle_add(vertices=64,radius=.43,fill_type='NGON',location=(x,y,.47));q=bpy.context.object;q.scale=(1,1.85,1);q.rotation_euler=(0,0,rz);assign(q,plain('tw','#9CC4C2',.03,transmission=.6,ior=1.33))
    s=.6
def tubfix():pass
def bayview(day,flip=1,exp=0,az=None):
    global HZ
    HZ={'am':1.1,'noon':1.4,'pm':.42}[day];hc={'am':'#C9BBC0','noon':'#A9C0D2','pm':'#957F8C'}[day]
    land(620,900,1000,800,104,seed=2,hz=.45,hc=hc,rot=.3);land(-700,2300,1700,800,150,seed=6,hz=.72,hc=hc,rot=-.2);land(1500,350,900,1300,150,seed=4,hz=.6,hc=hc)
    sea()
def person():pass
def room(k,d):
    global EXTRA;EXTRA=.45
    A=math.radians
    if k=='salt':
        w,l,h=4.4,4.9,2.85;shell(w,l,h,[arch(w/2+.2,2.55,1.7,2.35,'x',0,1.4),arch(-1.95,l,.62,.95,'y',1.05,.5)])
        bed(-.25,3.75,1.6,2.1,throw=blue,p2=sand);vase(-1.95,l+.08,1.05,.34,'ceramic_vase_04',clayv);stool(.98,4.3);books(.98,4.3,.46);pend(1.3,4.25,1.75,h,.8)
        curtain(w/2-.06,1.45,1.95,.02,2.6);curtain(w/2-.06,3.15,3.85,.02,2.6);rug(-1.4,1.7,1.0,2.8,'#C9BBA0');box((w/2+.42,-2,0),(w/2+4,.0,.02),floor);box((w/2+3.4,-3,0),(w/2+3.65,l+6,.62),wall,.03);model('potted_plant_04',(w/2+2.7,3.9,0),1.7,1)
        bayview('am');sky(17,72,.12,.95,.25,'#FFE3CC');EXTRA=.8;area((-.4,.6,2.6),(0,4,.6),26,1.8,'#FFF3E2')
        if d=='a':cam((-1.75,.25,1.42),(.72,4.3,.93),21)
        if d=='b':cam((-1.85,1.75,1.3),(.75,4.3,.82),27,fs=4,foc=(.2,3.9,.7))
    if k=='dusk':
        w,l,h=5.2,5.4,2.95;shell(w,l,h,[arch(.75,l+.2,2.9,2.6,'y',0,1.4),arch(-w/2,1.9,.6,.9,'x',1.1,.5)])
        grp(lambda:bed(0,0,1.8,2.1,base='oak',throw=clay,p2=sand),(-1.35,2.9,0),A(90));box((-w/2,1.7,.3),(-w/2+.07,4.1,1.15),oak,.02);stool(-2.2,4.5);lathe([(0,0),(.07,0),(.08,.03),(.02,.05),(.015,.3),(0,.3)],(-2.2,4.5,.46),clayv);lathe([(.13,0),(.09,.2),(.085,.2),(.125,0)],(-2.2,4.5,.72),cloth('shade','#EADFC8'));lamp((-2.2,4.5,.82),5,'#FFB870',.05)
        curtain(l-.07,-1.0,-.35,.02,2.75,'y');curtain(l-.07,1.95,2.55,.02,2.75,'y');rug(-1.6,.9,1.7,4.5,'#CDBD9F');model('modern_arm_chair_01',(1.75,3.5,.012),1,A(-130));pend(1.0,2.4,1.95,h,1.15);vase(2.25,5.0,0,1.0,'ceramic_vase_02',clayv)
        box((-3,l+4.6,0),(5,l+4.85,.6),wall,.03);model('island_tree_01',(3.2,l+3.3,-.1),.75,2);lounger(.5,l+2.9,A(0))
        bayview('pm');sky(6,12,.19,.72,.4,'#F2A070')
        if d=='a':cam((1.95,-.0+.15,1.4),(-.62,4.9,1.0),21)
        if d=='b':cam((-.4,1.1,1.3),(1.3,5.2,1.0),30,fs=4,foc=(1.6,3.6,.7))
    if k=='loft':
        wb=tex('whitewashed_brick',1.7,'#F1EADD',.62,.9,.9);w,l,h=5.8,6.2,3.5;shell(w,l,h,[arch(w/2+.2,3.4,1.5,2.75,'x',.35,1.4),arch(-1.0,l+.2,1.1,2.3,'y',.6,1.4)],wb,ceil='')
        for i in range(6):box((-w/2,.5+i*1.05,h-.3),(w/2,.68+i*1.05,h-.05),oak,.015)
        box((-w/2,3.0,h-.52),(w/2,3.2,h-.3),oak,.015)
        bed(.75,4.95,1.8,2.1,base='oak',throw=sand,p2=clay)
        box((-w/2,1.5,0),(-w/2+.95,4.3,.38),wall,.04);box((-w/2+.03,1.55,.38),(-w/2+.93,4.25,.52),linen,.05);[pillow((-w/2+.23,y,.74),(A(66),0,A(90)+R.uniform(-.1,.1)),m_,.56,.44) for y,m_ in((2.0,clay),(2.6,sand),(3.8,blue))];stool(2.1,5.5);books(2.1,5.5,.46);rug(-.9,2.2,2.5,4.3,'#C8B694');model('wicker_basket_02',(-2.35,5.4,0),1.1,.6);pend(-.3,3.5,2.15,h-.5,1.25);vase(-1.0,l+.12,.6,.55,'ceramic_vase_02',cer)
        model('modern_arm_chair_01',(1.75,2.2,.012),1,A(-70));box((w/2+3.4,-3,0),(w/2+3.65,l+6,.62),wall,.03)
        bayview('noon');sky(38,78,.1,.85,.3,'#FFFFFF');EXTRA=1.0;area((0,1.2,3.0),(0,4,0),60,2.4,'#FFF3E2')
        if d=='a':cam((-1.1,.2,1.55),(.55,5.2,1.15),20)
        if d=='b':cam((1.9,3.6,1.25),(-2.3,3.0,.75),26,fs=4,foc=(-1.8,2.6,.6))
    if k=='bay':
        w,l,h=6.6,5.0,3.0;shell(w,l,h,[arch(-1.55,l+.2,2.3,2.55,'y',0,1.4),arch(1.55,l+.2,2.3,2.55,'y',0,1.4)])
        box((-w/2,1.1,0),(-w/2+.95,l-.35,.38),wall,.04);box((-w/2+.03,1.15,.38),(-w/2+.93,l-.4,.52),linen,.05)
        for y,m in((1.55,sand),(2.15,blue),(3.9,sand)):pillow((-w/2+.23,y,.74),(A(66),0,A(90)+R.uniform(-.1,.1)),m,.56,.44)
        lathe([(0,0),(.3,0),(.3,.03),(.08,.06),(.07,.33),(.42,.35),(.43,.39),(0,.39)],(-.85,2.6,.012),oak,1.0);books(-.95,2.7,.4);lathe([(0,0),(.1,.01),(.15,.08),(.145,.085),(.09,.02),(0,.015)],(-.68,2.45,.402),cer)
        rug(-2.2,1.1,1.6,4.1,'#D3C5A9');model('modern_arm_chair_01',(1.0,2.0,.012),1,A(-115));model('modern_arm_chair_01',(1.05,3.35,.012),1,A(-65));pend(-.85,2.6,1.9,h,1.3)
        vase(2.75,4.5,0,1.15,'ceramic_vase_02',clayv);model('potted_plant_04',(2.7,3.4,0),2.0,1)
        for a,b in((-2.95,-2.55),(-.55,-.2),(.2,.55),(2.55,2.95)):curtain(l-.07,a,b,.02,2.75,'y',fold=6)
        box((-5,l+4.6,0),(5,l+4.85,.6),wall,.03);model('island_tree_02',(4.6,l+3.6,-.1),.8,1);[lounger(x,l+2.6) for x in(-.9,.2)]
        bayview('noon');sky(34,38,.1,.75,.3,'#FFFFFF')
        if d=='a':cam((.9,-.0+.2,1.45),(-.45,5,1.12),20)
        if d=='b':cam((.9,1.0,1.15),(-3.0,3.4,.6),30,fs=3.5,foc=(-2.4,3,.6))
    if k=='bath':
        w,l,h=3.6,3.8,2.8;shell(w,l,h,[arch(.2,l+.2,1.5,2.2,'y',.55,1.4)]);tub(.2,2.55,A(90));curtain(l-.06,-.95,-.55,.02,2.5,'y',fold=5);stool(-1.15,2.4);box((-1.3,2.28,.46),(-1.0,2.5,.52),linen,.025);box((-1.28,2.3,.52),(-1.02,2.48,.58),blue,.025);vase(1.4,3.3,0,.95,'ceramic_vase_02',clayv);rug(-.6,1.0,1.0,1.8,'#D8CBB2')
        bayview('pm');sky(8,14,.18,.8,.35,'#F2B088');cam((-.55,.1,1.35),(.2,3.8,.95),22)
def plate(x,y,z,r=.13,c=None):lathe([(0,.004),(.6*r,.004),(.66*r,.012),(r,.022),(r,.027),(.64*r,.017),(0,.01)],(x,y,z),c or cer)
def fake(n,c='#FFFFFF',a=.0):
    m=bpy.data.materials.new(n);m.use_nodes=True;T=m.node_tree;ou=T.nodes['Material Output'];g=T.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.01;tr=T.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=lin(c);l=T.nodes.new('ShaderNodeLayerWeight');l.inputs[0].default_value=.22;x=T.nodes.new('ShaderNodeMixShader');T.links.new(l.outputs[1],x.inputs[0]);T.links.new(tr.outputs[0],x.inputs[1]);T.links.new(g.outputs[0],x.inputs[2]);T.links.new(x.outputs[0],ou.inputs[0]);return m
gl=fake('gl','#F4F8F6');wn=fake('wn','#E8C878')
def wineglass(x,y,z):
    lathe([(0,0),(.036,.001),(.036,.003),(.006,.008),(.004,.06),(.004,.1),(.02,.112),(.038,.14),(.04,.17),(.033,.215),(.032,.215),(.0385,.17),(.0365,.141),(.019,.115),(0,.108)],(x,y,z),gl);lathe([(0,.1085),(.0185,.1155),(.036,.1415),(.0372,.155),(0,.155)],(x,y,z),wn)
def tumbler(x,y,z,c=None,h=.09):
    lathe([(0,0),(.032,0),(.036,h),(.0345,h),(.031,.006),(0,.006)],(x,y,z),gl)
    if c:lathe([(0,.0065),(.0305,.0065),(.0337,h*.8),(0,h*.8)],(x,y,z),c)
def ball(x,y,z,r,m,sq=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=r,location=(x,y,z));o=bpy.context.object;o.scale=(1,1,sq);o.rotation_euler=(R.random(),R.random(),R.random()*6);[setattr(p,'use_smooth',True) for p in o.data.polygons];return assign(o,m)
def fork(x,y,z,rz=0,kind=0):
    st=plain('steel%d'%kind,'#C9C2B4',.28,1.0);o=box((-.0045,-.1,0),(.0045,.04,.003),st,.001);q=box((-.011,.04,0),(.011,.1 if kind else .09,.0028),st,.004)
    for a in(o,q):a.location=Vector((x,y,z+.002))+Matrix.Rotation(rz,3,'Z')@a.location;a.rotation_euler=(0,0,rz)
def napkin(x,y,z,m=None,rz=0):
    for i in range(3):o=box((-.06+i*.003,-.1,i*.005),(.06,.1-i*.002,i*.005+.0045),m or sand,.002);o.location+=Vector((x,y,z));o.rotation_euler=(0,0,rz)
def candle(x,y,z,h=.12,on=1):
    lathe([(0,0),(.05,0),(.055,h+.05),(.0525,h+.05),(.047,.006),(0,.006)],(x,y,z),gl);lathe([(0,.007),(.03,.007),(.03,h*.7),(0,h*.7)],(x,y,z),plain('wax','#F2E8D2',.6,emission='#FFC27A',strength=.35*on))
    if on:
        m,_=emission_mat('fl','#FFB65C',22);o=ball(x,y,z+h*.7+.022,.006,m);o.scale=(1,1,2.6);o.rotation_euler=(0,0,0);lamp((x,y,z+h*.7+.03),1.3,'#FFA850',.01)
def table(x0,x1,y0,y1,z=.76,cl=None):
    box((x0,y0,z-.045),(x1,y1,z),oak,.008)
    for x in(x0+.08,x1-.08):
        for y in(y0+.08,y1-.08):box((x-.035,y-.035,0),(x+.035,y+.035,z-.045),oak,.005)
def branch(x,y,z,s=.5,n=2):model('shrub_04',(x,y,z),s,1,only=n)
def scene(k):
    global EXTRA,HZ;A=math.radians
    if k in('dinner','dinner2'):
        box((-9,-6,-.3),(9,9,0),floor);box((-9,5.2,0),(9,5.45,.6),wall,.03);box((-9,-6,0),(-3.4,2.2,3.2),wall,.05)
        table(-.5,.5,-1.2,2.4);run=box((-.2,-1.35,.7605),(.2,2.5,.763),linen)
        for y in(-.75,.05,.85,1.65):
            for sx in(-1,1):plate(sx*.33,y,.76,.135);plate(sx*.33,y,.772,.09,plain('pl2','#8AA09C',.4,coat=.3));napkin(sx*.33,y+.0,.795,sand,.1*sx) if sx>0 else napkin(-.33,y,.795,linen,-.1);wineglass(sx*.2,y+.2,.763);tumbler(sx*.27,y+.25,.76);fork(sx*.33,y-.17,.76,A(90));fork(sx*.33,y+.165,.76,A(90),1)
        for y in(-.4,.45,1.25,2.05):candle(.02*math.sin(y*9),y,.763)
        vase(0,.86,.763,.3,'ceramic_vase_04',clayv);branch(0,.86,.95,.55)
        for y in(-.75,.05,.85,1.65):
            for sx in(-1,1):model('modern_arm_chair_01' if 0 else 'wooden_stool_01',(sx*.86,y,0),1.0,y*3)
        for x in(-3.0,3.0):
            for y in(-1.5,3.2):box((x-.06,y-.06,0),(x+.06,y+.06,2.6),oak,.006)
        for y in(-1.5,3.2):box((-3.3,y-.06,2.6),(3.3,y+.06,2.74),oak)
        for i in range(17):box((-3.2+i*.4,-2,2.74),(-3.14+i*.4,3.7,2.82),oak)
        for y in(-.4,1.4):pend(0,y,1.95,2.6,1.0);lamp((0,y,2.0),7,'#FFB46A',.06)
        model('island_tree_01',(3.6,4.2,-.1),.85,2);bayview('pm');sky(3.0,6,.2,.75,.45,'#F0965E');EXTRA=.1
        if k=='dinner':cam((1.5,-2.75,1.62),(-.25,1.6,.86),26)
        else:cam((.62,-1.05,1.22),(-.12,.35,.80),42,(1200,1500),fs=2.4,foc=(-.1,.05,.8))
    if k=='breakfast':
        box((-9,-6,-.3),(9,9,0),floor);box((-9,3.2,0),(9,3.45,.62),wall,.03);table(-.75,.75,-.5,.5);oj=plain('oj','#E39A3A',.25);or_=material('orange','#D9731A',.42,bump=.35,bump_scale=260);hon=plain('hon','#A85F12',.1);yog=plain('yog','#F6F2EA',.35);fig=material('fig','#4C2B3B',.55,bump=.2,bump_scale=80);cof=plain('cof','#2A1509',.08)
        for sx in(-1,1):
            plate(sx*.36,-.17,.76,.14);napkin(sx*.36+.21,-.17,.76,linen if sx>0 else sand,.08);fork(sx*.36+.2,-.17,.777,.08);fork(sx*.36+.225,-.17,.777,.05,1);tumbler(sx*.36+.12,.08,.76,oj,.11)
            lathe([(0,0),(.028,0),(.04,.03),(.043,.065),(.0405,.065),(.037,.03),(0,.008)],(sx*.36-.16,.03,.775),cer);plate(sx*.36-.16,.03,.76,.08);lathe([(0,.052),(.0405,.052)],(sx*.36-.16,.03,.775),cof)
            lathe([(0,0),(.04,0),(.075,.05),(.078,.055),(.071,.05),(.038,.006),(0,.006)],(sx*.36,-.17,.775),plain('bl','#7F9A98',.35,coat=.4));lathe([(0,.046),(.066,.043)],(sx*.36,-.17,.775),yog)
            for i in range(3):a=i*2.1+sx;ball(sx*.36+.03*math.cos(a),-.17+.03*math.sin(a),.826,.013,fig)
        lathe([(0,0),(.09,0),(.16,.07),(.165,.075),(.15,.07),(.085,.008),(0,.008)],(.03,.28,.76),clayv)
        for x,y,z in((-.05,.27,.82),(.05,.22,.82),(.07,.33,.82),(-.02,.36,.82),(.02,.29,.88)):ball(x+.03,y,z,.042,or_,.94)
        lathe([(0,0),(.035,0),(.036,.06),(.03,.07),(.029,.07),(.034,.058),(.033,.004),(0,.004)],(-.18,.2,.76),gl);lathe([(0,.005),(.0325,.005),(.0335,.05),(0,.05)],(-.18,.2,.76),hon)
        brd=box((-.17,-.09,0),(.17,.09,.018),oak,.006);brd.location=(-.02,-.02,.769);brd.rotation_euler=(0,0,.25);crust=material('crust','#A5672F',.75,bump=.8,bump_scale=38)
        for i in range(4):b=ball(-.11+i*.06,-.045+i*.017,.815,.05,crust,.78);b.scale=(.34,1.15,.8);b.rotation_euler=(0,.12*i,.25)
        vase(.36,.34,.76,.24,'ceramic_vase_02',cer);branch(.36,.34,.86,.42,1)
        for sx in(-1,1):model('modern_arm_chair_01',(sx*.36,-1.05,0),1,A(180))
        box((-4,-2,2.7),(4,-1.9,2.8),oak);bayview('am');sky(20,-62,.1,.95,.25,'#FFE9D2');EXTRA=.1;cam((-.72,-.98,1.42),(.05,.07,.76),34,fs=5,foc=(-.02,.0,.8))
    if k=='massage':
        w,l,h=4.0,4.4,2.75;shell(w,l,h,[arch(w/2+.2,2.7,1.15,2.2,'x',.35,1.4),arch(-.75,l,.5,.8,'y',1.0,.5),arch(0,l,.5,.8,'y',1.0,.5),arch(.75,l,.5,.8,'y',1.0,.5)])
        box((-.95,1.55,0),(.95,2.3,.62),wall,.04);mt=box((-.92,1.58,.62),(.92,2.27,.72),linen,.03);sheet(1.1,.95,(.2,1.93,.8),blue,[mt],fr=44,n=60)
        for i in range(3):o=lathe([(0,0),(.065,0),(.07,.015),(.07,.335),(.065,.35),(0,.35)],(-.62+.02*i,1.76+(i%2)*.15 if i<2 else 1.835,.79 if i<2 else .905),[linen,sand,linen][i]);o.rotation_euler=(A(0),A(90),0);o.location.x-=.12
        for x in(-.75,0,.75):candle(x,l+.1,1.0,.13)
        candle(-.86,2.05,.62,.1) if 0 else None;stool(1.35,1.3);lathe([(0,0),(.1,.01),(.15,.08),(.145,.085),(.09,.02),(0,.015)],(1.35,1.3,.46),clayv);vase(-1.55,3.7,0,1.0,'ceramic_vase_02',clayv);curtain(w/2-.06,3.2,3.65,.02,2.55,fold=4);rug(-1.2,.55,1.2,1.35,'#C9BBA0')
        bayview('am');sky(26,82,.11,.85,.2,'#FFE9D2');EXTRA=.5;cam((-1.35,-.1+.2,1.4),(.12,2.7,.85),23)
    if k=='court':
        box((-9,-6,-.3),(9,12,0),floor);a=box((-9,6,0),(9,6.4,4.4),wall,.04);cut(a,[arch(x,6.2,1.6,2.7,'y',-.01,1.4) for x in(-2.9,0,2.9)]);b=box((-4.6,-6,0),(-4.2,6,4.4),wall,.04);cut(b,[arch(-4.4,2.6,1.5,2.6,'x',-.01,1.4)]);box((-9,9.0,0),(9,9.3,4.4),wall);box((-9,6.2,4.1),(9,9.3,4.4),wall);box((4.2,-6,0),(4.6,6,4.4),wall,.04)
        lathe([(0,0),(1.35,0),(1.35,.42),(1.05,.42),(1.0,.3),(0,.3)],(.7,3.0,0),wall);model('island_tree_01',(.7,3.0,.2),1.0,1.2);box((-4.2,.2,0),(-3.6,1.6,.42),wall,.03);box((-4.18,.24,.42),(-3.64,1.56,.5),linen,.03)
        for y,m in((.55,blue),(1.2,sand)):pillow((-4.05,y,.7),(A(66),0,A(90)),m,.5,.4)
        lounger(-2.0,2.2,A(18));vase(-3.6,5.4,0,1.25,'ceramic_vase_02',clayv);vase(3.6,5.3,0,1.0,'ceramic_vase_04',cer);vase(3.1,5.55,0,.7,'ceramic_vase_02',clayv);model('potted_plant_04',(-3.6,4.4,0),2.2,1)
        for x in(-2.9,0,2.9):lamp((x,7.6,2.2),10)
        HZ=1;sky(48,118,.09,.55,.3,'#FFFFFF');EXTRA=0;cam((-.6,-3.4,1.6),(.1,6,1.75),24,(1300,1560))
if SHOT in('dinner','dinner2','breakfast','massage','court'):scene(SHOT)
if SHOT.split('-')[0] in('salt','dusk','loft','bay','bath') and '-' in SHOT:room(*SHOT.split('-'))
