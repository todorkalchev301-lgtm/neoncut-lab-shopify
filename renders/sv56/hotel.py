# hotel.py <shot> <abs out> [scale] [samples] : one white hotel above the sea, own scenes. CC0 textures and models from Poly Haven.
import bpy,sys,math,random,bmesh
from mathutils import Vector,noise,Matrix
sys.path.insert(0,'/tmp/claude-0/s/904434158125/scratchpad/blender');from nc3d import *
SHOT,OUT=sys.argv[1:3];SC=float(sys.argv[3]) if len(sys.argv)>3 else 1;SM=int(sys.argv[4]) if len(sys.argv)>4 else 64
P='/tmp/claude-0/s/904434158125/scratchpad/sv56/ph/';R=random.Random(7)
sc=reset((1800,1200),SM);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.cycles.adaptive_threshold=.02;sc.cycles.max_bounces=10;sc.cycles.transmission_bounces=10;sc.cycles.transparent_max_bounces=16;sc.cycles.diffuse_bounces=5;sc.cycles.sample_clamp_indirect=6
def tex(n,s=1.0,tint=None,mix=.0,rough=None,bump=.6,rot=0,hue=None):
    m=bpy.data.materials.new(n);t=m.node_tree if m.node_tree else (setattr(m,'use_nodes',True) or m.node_tree);b=t.nodes['Principled BSDF'];L=t.links.new
    c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/s,)*3;mp.inputs['Rotation'].default_value=(0,0,rot);L(c.outputs['Object'],mp.inputs[0])
    def im(k,cs):
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(P+f'{n}_{k}.jpg',check_existing=True);i.image.colorspace_settings.name=cs;i.projection='BOX';i.projection_blend=.25;L(mp.outputs[0],i.inputs[0]);return i
    d=im('diff','sRGB');o=d.outputs[0]
    if tint:
        x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[0].default_value=mix;L(o,x.inputs[6]);x.inputs[7].default_value=lin(tint);o=x.outputs[2]
    L(o,b.inputs['Base Color']);r=im('rough','Non-Color')
    if rough is None:L(r.outputs[0],b.inputs['Roughness'])
    else:b.inputs['Roughness'].default_value=rough
    bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.01;g=t.nodes.new('ShaderNodeRGBToBW');L(d.outputs[0],g.inputs[0]);L(g.outputs[0],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal']);return m
def plain(n,c,r=.6,me=0,**k):return material(n,c,r,me,**k)
wall=tex('white_plaster_02',2.2,'#F3F1EC',.8,.9,.35);floor=tex('large_floor_tiles_02',2.4,'#D6CEC1',.62,.55,.3);oak=tex('oak_veneer_01',1.3,'#8C6A48',.62,.5,.2)
def cloth(n,c,s=.25):
    m=tex('rough_linen',s,c,.86,.95,.9);m.name=n;return m
linen=cloth('lin','#EFEAE0');sand=cloth('sand','#CDBB9C');blue=cloth('blue','#54707A');clay=cloth('clay','#A65F3C')
def box(a,b,m,bev=.0):
    a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cube_add(size=1,location=(a+b)/2);o=bpy.context.object;o.scale=b-a;bpy.ops.object.transform_apply(location=False,scale=True)
    if bev:smooth(o,bev,3)
    return assign(o,m)
def cut(o,cs):
    for c in cs:
        md=o.modifiers.new('b','BOOLEAN');md.object=c;md.operation='DIFFERENCE';md.solver='EXACT';c.hide_render=True;c.hide_viewport=False;c.display_type='WIRE'
def arch(x,y,w,h,ax='y',z=0,d=2):
    """cutter: a door shape w wide and h high with a round top"""
    bm=bmesh.new();n=36;r=w/2;pt=[(-r,z),(r,z)]+[(r*math.cos(math.pi*i/n),z+h-r+r*math.sin(math.pi*i/n)) for i in range(n+1)]
    vs=[]
    for s in(-d/2,d/2):vs.append([bm.verts.new((p[0],s,p[1]) if ax=='y' else (s,p[0],p[1])) for p in pt])
    bm.faces.new(vs[0]);bm.faces.new(vs[1][::-1]);k=len(pt)
    for i in range(k):bm.faces.new((vs[0][i],vs[1][i],vs[1][(i+1)%k],vs[0][(i+1)%k]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('a');bm.to_mesh(me);o=bpy.data.objects.new('a',me);sc.collection.objects.link(o);o.location=(x,y,0);return o
def model(n,loc,s=1,rz=0,mat=None,only=None):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{P}{n}/{n}.gltf');new=[o for o in bpy.data.objects if o not in b];rt=[o for o in new if o.parent is None]
    e=bpy.data.objects.new(n,None);sc.collection.objects.link(e)
    for i,o in enumerate(rt):
        if only is not None and i!=only:
            for c in [o]+list(o.children_recursive):c.hide_render=True
            continue
        if only is not None:o.location=(0,0,0)
        o.parent=e
    e.location=loc;e.scale=(s,)*3;e.rotation_euler=(0,0,rz)
    if mat:
        for o in new:
            if o.type=='MESH':assign(o,mat)
    return new
def frz(o):
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    for p in me.polygons:p.use_smooth=True
    return o
def sim(o,fr=45,pres=0,shrink=0,self_=False,stiff=12,mass=.3,cols=()):
    for c in cols:
        if not any(m.type=='COLLISION' for m in c.modifiers):c.modifiers.new('c','COLLISION');c.collision.thickness_outer=.02;c.collision.cloth_friction=18
    m=o.modifiers.new('cl','CLOTH');s=m.settings;s.quality=6;s.mass=mass;s.tension_stiffness=s.compression_stiffness=stiff;s.shear_stiffness=4;s.bending_stiffness=.6;s.air_damping=2
    if pres:s.use_pressure=True;s.uniform_pressure_force=pres;s.shrink_min=shrink;s.effector_weights.gravity=0
    m.collision_settings.use_self_collision=self_;m.collision_settings.distance_min=.012;m.point_cache.frame_start=1;m.point_cache.frame_end=fr
    for f in range(1,fr+1):sc.frame_set(f)
    frz(o);sub=o.modifiers.new('s','SUBSURF');sub.levels=sub.render_levels=1;sc.frame_set(1);return o
PIL={}
def pillow(loc,rot,m,w=.68,h=.44,k=None):
    key=(w,h)
    if key not in PIL:
        bm=bmesh.new();nx,ny=34,22
        g=[[[bm.verts.new((w*(i/nx-.5),h*(j/ny-.5),z)) for j in range(ny+1)] for i in range(nx+1)] for z in(-.012,.012)]
        for q,G in enumerate(g):
            for i in range(nx):
                for j in range(ny):
                    f=(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]);bm.faces.new(f if q else f[::-1])
        ed=[(i,0) for i in range(nx)]+[(nx,j) for j in range(ny)]+[(i,ny) for i in range(nx,0,-1)]+[(0,j) for j in range(ny,0,-1)]
        for a in range(len(ed)):
            p,q=ed[a],ed[(a+1)%len(ed)];bm.faces.new((g[0][p[0]][p[1]],g[0][q[0]][q[1]],g[1][q[0]][q[1]],g[1][p[0]][p[1]]))
        me=bpy.data.meshes.new('p');bm.to_mesh(me);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o
        for v in me.vertices:v.co.z+=.004*noise.noise(v.co*9)
        sim(o,34,pres=7,shrink=-.06);me=o.data;PIL[key]=me;bpy.data.objects.remove(o)
    o=bpy.data.objects.new('pil',PIL[key].copy());sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.modifiers.new('s','SUBSURF').render_levels=1;assign(o,m);return o
def sheet(w,l,loc,m,cols,fr=46,n=70,rot=0,wr=.012,stiff=10,thick=.012):
    bm=bmesh.new();ny=int(n*l/w);bmesh.ops.create_grid(bm,x_segments=n,y_segments=ny,size=.5)
    for v in bm.verts:v.co=Vector((v.co.x*w,v.co.y*l,wr*noise.noise(Vector((v.co.x*5,v.co.y*6,R.random()*.2)))*2))
    me=bpy.data.meshes.new('s');bm.to_mesh(me);o=bpy.data.objects.new('s',me);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(0,0,rot);bpy.context.view_layer.objects.active=o;bpy.context.view_layer.update()
    sim(o,fr,stiff=stiff,cols=cols);o.modifiers.clear();md=o.modifiers.new('t','SOLIDIFY');md.thickness=thick;sb=o.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=1;return assign(o,m)
def drape(d,y0,y1,m):
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(d.evaluated_get(dg));bm=bmesh.new();bm.from_mesh(me);M=d.matrix_world;bm.transform(M);bm.normal_update()
    if sum(f.normal.z for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.normal_update();e=lambda v:.03*noise.noise(Vector((v.co.x*2.2,3,0)))
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not y0+e(v)<v.co.y<y1+e(v)],context='VERTS');top=max((v.co.z for v in bm.verts),default=0)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.normal.z<-.35],context='VERTS');bm.normal_update()
    for v in bm.verts:v.co+=v.normal*(.030+.009*noise.noise(v.co*7))
    n=bpy.data.meshes.new('dr');bm.to_mesh(n);o=bpy.data.objects.new('dr',n);sc.collection.objects.link(o);[setattr(p,'use_smooth',True) for p in n.polygons];q=o.modifiers.new('t','SOLIDIFY');q.thickness=.014;q.offset=1;return assign(o,m)
def bed(x,y,w=1.7,l=2.1,rz=0,base='plaster',cov=linen,throw=None,p2=sand,z=0,head=True):
    """head towards +y, lies along y"""
    if base=='plaster':b=box((x-w/2-.35,y-l/2-.12,z),(x+w/2+.35,y+l/2,z+.3),wall,.03)
    else:b=box((x-w/2-.06,y-l/2-.06,z+.12),(x+w/2+.06,y+l/2,z+.3),oak,.02);[box((x+sx*(w/2-.1)-.04,y+sy*(l/2-.15)-.04,z),(x+sx*(w/2-.1)+.04,y+sy*(l/2-.15)+.04,z+.13),oak,.005) for sx in(-1,1) for sy in(-1,1)]
    mt=box((x-w/2,y-l/2,z+.3),(x+w/2,y+l/2,z+.54),linen,.07)
    d=sheet(w+.62,l*.86,(x,y-l*.10,z+.62),cov,[mt,b],fr=48,n=72)
    if throw:drape(d,y-l/2-.3,y-l/2+.62,throw)
    for i,sx in enumerate((-1,1)):
        px=x+sx*w*.245;pillow((px,y+l/2-.17,z+.75),(math.radians(62),0,R.uniform(-.05,.05)),linen);pillow((px+.02*sx,y+l/2-.36,z+.72),(math.radians(48),0,R.uniform(-.09,.09)),p2)
    pillow((x+.04,y+l/2-.55,z+.67),(math.radians(42),0,.06),throw or blue,.52,.34)
def curtain(x,y0,y1,z0,z1,ax='x',m=None,am=.045,fold=9):
    if m is None:
        m=bpy.data.materials.get('sheer')
        if not m:
            m=bpy.data.materials.new('sheer');m.use_nodes=True;t=m.node_tree;ou=t.nodes['Material Output'];a=t.nodes.new('ShaderNodeBsdfTranslucent');b=t.nodes.new('ShaderNodeBsdfDiffuse');c=t.nodes.new('ShaderNodeBsdfTransparent');[setattr(q.inputs[0],'default_value',lin('#F4EEE2')) for q in(a,b)];p=t.nodes.new('ShaderNodeMixShader');q=t.nodes.new('ShaderNodeMixShader');p.inputs[0].default_value=.5;q.inputs[0].default_value=.22
            t.links.new(a.outputs[0],p.inputs[1]);t.links.new(b.outputs[0],p.inputs[2]);t.links.new(p.outputs[0],q.inputs[1]);t.links.new(c.outputs[0],q.inputs[2]);t.links.new(q.outputs[0],ou.inputs[0])
    n,k=220,26;vs=[];fs=[]
    for i in range(n+1):
        u=i/n
        for j in range(k+1):
            v=j/k;d=am*(.55+.45*v)*math.sin(u*fold*6.283+.8*math.sin(u*7)+.35*math.sin(v*2.2+u*9))+.02*noise.noise(Vector((u*6,v*2,x)));q=y0+(y1-y0)*u;z=z1+(z0-z1)*v
            vs.append((x+d,q,z) if ax=='x' else (q,x+d,z))
    for i in range(n):
        for j in range(k):a=i*(k+1)+j;fs.append((a,a+1,a+k+2,a+k+1))
    me=bpy.data.meshes.new('c');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('c',me);sc.collection.objects.link(o);[setattr(p,'use_smooth',True) for p in me.polygons];return assign(o,m)
def lathe(pr,loc,m,s=1):
    me=bpy.data.meshes.new('l');n=64;vs=[];fs=[]
    for r,z in pr:
        for i in range(n):a=6.28318*i/n;vs.append((r*math.cos(a)*s,r*math.sin(a)*s,z*s))
    for k in range(len(pr)-1):
        for i in range(n):fs.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    me.from_pydata(vs,[],fs);_g=bmesh.new();_g.from_mesh(me);bmesh.ops.remove_doubles(_g,verts=_g.verts,dist=1e-6);bmesh.ops.recalc_face_normals(_g,faces=_g.faces);_g.to_mesh(me);o=bpy.data.objects.new('l',me);sc.collection.objects.link(o);o.location=loc;[setattr(p,'use_smooth',True) for p in me.polygons];return assign(o,m)
# ---------- sky, sea, land
def sky(el,az,st=.12,exp=0,cloud=.0,ccol='#FFD9B8',disc=True,night=0):
    w=bpy.data.worlds.new('W');w.use_nodes=True;sc.world=w;t=w.node_tree;bg=t.nodes['Background'];L=t.links.new
    s=t.nodes.new('ShaderNodeTexSky')
    for k in('MULTIPLE_SCATTERING','NISHITA'):
        try:s.sky_type=k;break
        except Exception:pass
    s.sun_elevation=math.radians(el);s.sun_rotation=math.radians(az);s.sun_disc=disc;s.sun_size=math.radians(1.1);s.altitude=30
    for k,v in(('air_density',1.0),('aerosol_density',1.4),('dust_density',1.4),('ozone_density',1.6)):
        if hasattr(s,k):setattr(s,k,v)
    o=s.outputs[0]
    if cloud:
        c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.1,2.6,9);mp.inputs['Rotation'].default_value=(.05,.08,.5);n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.5;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;n.inputs['Distortion'].default_value=.5
        r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.5;r.color_ramp.elements[1].position=.78;L(c.outputs['Generated'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);L(n.outputs[0],r.inputs[0])
        mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=cloud;L(r.outputs[0],mu.inputs[0]);x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';L(mu.outputs[0],x.inputs[0]);L(o,x.inputs[6]);cc=lin(ccol);x.inputs[7].default_value=tuple(v/st*.9 for v in cc[:3])+(1,);o=x.outputs[2]
    if night:
        x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[0].default_value=1;x.blend_type='ADD';L(o,x.inputs[6]);x.inputs[7].default_value=tuple(v*night/st for v in lin('#27466E')[:3])+(1,);o=x.outputs[2]
    L(o,bg.inputs[0]);bg.inputs[1].default_value=st;sc.view_settings.exposure=exp
def sea(z=-30,col='#0E3B48'):
    bpy.ops.mesh.primitive_plane_add(size=16000,location=(0,7600,z));o=bpy.context.object;m=bpy.data.materials.new('sea');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=.12;b.inputs['IOR'].default_value=1.33
    c=t.nodes.new('ShaderNodeTexCoord');prev=None
    for s,d,st in((.018,3,.55),(.09,.9,.5),(.45,.22,.35)):
        mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(s,s*2.4,s);mp.inputs['Rotation'].default_value=(0,0,.35*s*20);n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1;n.inputs['Detail'].default_value=5;L(c.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);p=t.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=st;p.inputs['Distance'].default_value=d;L(n.outputs[0],p.inputs['Height'])
        if prev:L(prev.outputs[0],p.inputs['Normal'])
        prev=p
    L(prev.outputs[0],b.inputs['Normal']);assign(o,m)
    # the horizon dissolves in haze
    m2=bpy.data.materials.new('haze');return o
def land(x,y,w,l,h,z=-34,rot=0,seed=0,hz=.25,hc='#B9C4CA'):
    n=150;vs=[];fs=[]
    for i in range(n+1):
        for j in range(n+1):
            u,v=i/n*2-1,j/n*2-1;e=max(0,1-(abs(u)**2.2+abs(v)**2.2));q=Vector((u*2.2+seed,v*2.2,seed));f=noise.fractal(q*1.1,1.15,2.1,7)*.34+noise.ridged_multi_fractal(q*.8,1.3,2,6,1,2)*.07
            vs.append((u*w/2,v*l/2,h*(e**.42)*(.62+f)+ (0 if e>0 else -8)))
    for i in range(n):
        for j in range(n):a=i*(n+1)+j;fs.append((a,a+n+1,a+n+2,a+1))
    me=bpy.data.meshes.new('land');me.from_pydata(vs,[],fs);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('land',me);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,rot)
    m=tex('aerial_grass_rock',60,'#6E6B4E',.45,.95,1);m.name='land';t=m.node_tree;b=t.nodes['Principled BSDF'];ou=t.nodes['Material Output'];e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin(hc);x=t.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=hz;e.inputs[1].default_value=HZ;t.links.new(b.outputs[0],x.inputs[1]);t.links.new(e.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],ou.inputs[0]);return assign(o,m)
HZ=.6
def cam(loc,tgt,f=24,res=(1800,1200),fs=None,foc=None,shift=0):
    c=bpy.data.cameras.new('C');o=bpy.data.objects.new('C',c);sc.collection.objects.link(o);o.location=loc;look_at(o,tgt);c.lens=f;c.clip_end=20000;c.shift_y=shift;sc.camera=o;sc.render.resolution_x,sc.render.resolution_y=res
    if fs:c.dof.use_dof=True;c.dof.aperture_fstop=fs;c.dof.focus_distance=(Vector(foc)-Vector(loc)).length
def lamp(loc,e,c='#FFB56B',s=.06):
    l=bpy.data.lights.new('l','POINT');l.energy=e;l.color=lin(c)[:3];l.shadow_soft_size=s;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc
EXTRA=0
exec(open('/tmp/claude-0/s/904434158125/scratchpad/sv56/shots.py').read())
sc.view_settings.exposure+=EXTRA;sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
