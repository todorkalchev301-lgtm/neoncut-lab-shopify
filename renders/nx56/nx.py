# nx.py <tower|office|homes|hotel|clinic|all> <abs out> [scale] [samples]: white architectural models with lit lift shafts, own scenes
import sys,random
H='/tmp/claude-0/s/904434158125/scratchpad/sv56/hotel.py';src=open(H).read();exec(src[:src.index('EXTRA=0')])
R=random.Random(4)
card=plain('card','#E9EAEB',.75);dark=plain('dark','#C9CCCF',.7);base=plain('base','#DDDFE1',.8)
def em(n,c,s):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=s;return m
glow=em('glow','#FFD9A0',1.5);cabm=plain('cab','#16191D',.35);cabl=em('cabl','#FFFFFF',5)
gls=bpy.data.materials.new('frost');gls.use_nodes=True;b=gls.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin('#EEF2F4');b.inputs['Roughness'].default_value=.12;b.inputs['Transmission Weight'].default_value=1;b.inputs['IOR'].default_value=1.12
F=.36
def tower(x,y,w,d,n,fin,shafts,core=True,seed=1):
    """n floors of slabs, a front of fins and lit shafts cut open at the front"""
    r=random.Random(seed)
    for i in range(n+1):box((x-w/2,y-d/2,i*F-.018),(x+w/2,y+d/2,i*F+.018),card,.004)
    box((x-w/2+.04,y-d/2+.35,0),(x+w/2-.04,y+d/2-.04,n*F),dark)
    sw=.30;tot=len(shafts)*(sw+.10);x0=x-w/2+w*.5-tot/2
    fx=[x-w/2+.01+k*fin for k in range(int((w-.02)/fin)+1)]
    for q in fx:
        if x0-.05<q<x0+tot-.02:continue
        box((q-.012,y-d/2-.012,0),(q+.012,y-d/2+.05,n*F),card,.002)
    for i in range(n):
        for q in range(len(fx)-1):
            if x0-.12<(fx[q]+fx[q+1])/2<x0+tot+.05:continue
            if r.random()<.34:box((fx[q]+.012,y-d/2+.06,i*F+.02),(fx[q+1]-.012,y-d/2+.07,(i+1)*F-.02),glow if r.random()<.35 else dark)
    for q in range(int(d/fin)+1):box((x+w/2-.05,y-d/2+q*fin-.012,0),(x+w/2+.012,y-d/2+q*fin+.012,n*F),card,.002)
    for k,p in enumerate(shafts):
        a=x0+k*(sw+.10)+.05;box((a,y-d/2+.02,.02),(a+sw,y-d/2+.33,n*F-.02),dark);box((a+.02,y-d/2-.026,.02),(a+sw-.02,y-d/2-.02,n*F-.02),em('sh%d%d'%(seed,k),'#FFE9C4',2.1))
        for s in(-.02,sw):box((a+s,y-d/2-.16,0),(a+s+.02,y-d/2+.33,n*F+.05),card)
        box((a+.03,y-d/2-.15,p*F+.03),(a+sw-.03,y-d/2-.03,(p+1)*F-.03),cabm,.008);box((a+sw/2-.005,y-d/2-.156,p*F+.05),(a+sw/2+.005,y-d/2-.15,(p+1)*F-.05),cabl);box((a+sw/2-.004,y-d/2-.09,(p+1)*F),(a+sw/2+.004,y-d/2-.08,n*F),cabm)
    box((x-w/2+.2,y-d/2+.5,n*F),(x+w/2-.3,y+d/2-.4,n*F+.22),card,.004)
def tree(x,y,h=.7):
    box((x-.008,y-.008,0),(x+.008,y+.008,h*.5),dark);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=h*.32,location=(x,y,h*.7));o=bpy.context.object;assign(o,card)
BD={'tower':dict(w=3.0,d=2.4,n=19,fin=.2,shafts=[11,3,1],seed=1),'office':dict(w=4.4,d=2.6,n=7,fin=.44,shafts=[4],seed=2),'homes':dict(w=3.4,d=2.2,n=10,fin=.56,shafts=[7,0],seed=3),'hotel':dict(w=3.0,d=2.0,n=13,fin=.375,shafts=[9],seed=4),'clinic':dict(w=5.0,d=2.8,n=5,fin=.5,shafts=[2],seed=5)}
box((-60,-60,-.4),(60,60,-.14),plain('floor','#D9DCDF',.85))
w=bpy.data.worlds.new('W');w.use_nodes=True;sc.world=w;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#E6EAEE');w.node_tree.nodes['Background'].inputs[1].default_value=.34
l=bpy.data.lights.new('s','SUN');l.energy=4.2;l.color=lin('#FFF4E6')[:3];l.angle=math.radians(3);q=bpy.data.objects.new('s',l);sc.collection.objects.link(q);d=Vector((-.95,-.75,.62));q.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
w.node_tree.nodes['Background'].inputs[0].default_value=lin('#DDE2E6')
box((-80,26,-1),(80,27,60),plain('bk','#D9DCDF',.9))
sc.view_settings.exposure=.25
if SHOT=='all':
    box((-11,-2.6,-.14),(13.4,2.6,0),base,.02)
    x=-7.0
    for k,px in(('clinic',-7.6),('homes',-2.5),('tower',1.7),('hotel',5.7),('office',10.3)):
        tower(px,0,**{**BD[k]})
    for t in((-10.4,-1.9),(-4.7,-1.9),(-.4,-2.0),(3.7,-2.1),(7.7,-1.9),(-9.4,-2.3),(12.9,-1.9)):tree(*t)
    cam((-9.5,-17.5,4.6),(1.5,0,3.0),37,(1600,1200))
else:
    b=BD[SHOT];top=b['n']*F;box((-b['w']/2-1.1,-b['d']/2-1.1,-.14),(b['w']/2+1.1,b['d']/2+1.1,0),base,.02);tower(0,0,**b);tree(-b['w']/2-.7,-b['d']/2-.6);tree(b['w']/2+.6,-b['d']/2-.7,.55)
    s=max(top*1.08,4.1);cam((-s*.95,-s*1.75,top*.62+.7),(0,0,top*.50),40,(1200,900))
sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
