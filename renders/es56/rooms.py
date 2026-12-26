S_={'sage':'#7E8A77','ink':'#3D4A52','rust':'#A4593C','oat':'#D6CAB4','stone':'#A9A297','moss':'#5F6748','snow':'#ECE8DF','plum':'#5C3F48','sky':'#8EA3AD'}
F=lambda n:cloth('c_'+n,S_[n]);tint=lambda n,c:tex('white_plaster_02',2.6,c,.85,.9,.3)
marb=plain('marb','#E9E6E0',.18,coat=.3)
def sunp(p,rot,st,exp,az,el,en=4.5,col='#FFEBD0'):pano(p,rot,st*1.15,exp+.55,(az,el,en*.8,'#FFF0DE'));area((W_[0]*.6,-2.4,2.3),(W_[0]*.45,3,.9),70,2.6,'#FFFFFF')
W_=[6]
def pach(x,y,s=1,rz=0,v='c'):
    '''one plant of the set in a plain pot'''
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=P+'pachira_aquatica_01/pachira_aquatica_01.gltf');new=[o for o in bpy.data.objects if o not in b];e=bpy.data.objects.new('pa',None);sc.collection.objects.link(e)
    for o in new:
        if '_'+v in o.name[-6:] and o.type=='MESH':o.parent=e;o.location=(0,0,0)
        else:o.hide_render=True
    e.location=(x,y,.30);e.scale=(s,)*3;e.rotation_euler=(0,0,rz);lathe([(0,0),(.13,0),(.15,.02),(.18,.34),(.165,.34),(.15,.29),(0,.29)],(x,y,0),plain('pot','#C9C2B4',.8))
def liv(w,d,h,fl,wl,sf,ar,p,n=3,back=None,win=('l',.5,4.2,0,2.6,3),arm='l',rg='snow',seed=1,bal=False,cur=True,lamp_=True,cab=False,ch=0,sp=2.9,rot2=0,cz=1.25,lens=21,cv=0):
    shell(w,d,h,fl,wl,back=back,win=win)
    if bal:rail(-.2,win[1],win[2])
    if cur and win[0]=='l':curtain(.16,win[1]-.35,win[1]+.45,0.01,h-.03,'x',fold=5);curtain(.16,win[2]-.35,win[2]+.35,0.01,h-.03,'x',fold=4)
    x=w*.56
    sofa(x,d-.68,sp,0,F(sf),n,ch=ch);rug(x-1.75,d-3.5,x+1.5,d-1.25,F(rg));ctable(x-.1,d-2.35,.52,.32);ctable(x+.62,d-2.0,.3,.44,frame);books(x-.2,d-2.4,.32,seed);vase(x+.08,d-2.15,.32,1+seed%2*3 if seed%2 else 2,.55)
    if arm=='l':lounge(x-2.0,d-2.6,math.radians(115))
    elif arm=='m':model('modern_arm_chair_01',(x-2.0,d-2.5,0),1,math.radians(75))
    if ar:art(x-.0,d-.01,1.72,1.5,.95,'y',ar,seed,-1)
    if lamp_:floorlamp(x+sp/2+.28,d-.5,1.5,5)
    pach(.68,d-.62,1.0,seed,'d' if seed%3 else 'c')
    if cab:model('modern_wooden_cabinet',(w-.28,d-3.2,0),1,-math.pi/2)
    W_[0]=w
    if cv:cam((w*.60,-.95,1.28),(w*.53,d,1.2),22,(1800,1200),shift=-.02)
    else:cam((w*.84,-.55,cz-.05),(w*.40,d,cz-.1),23,(1800,1200),shift=-.02)
    sunp(*p)
def bedr(w,d,h,fl,wl,back,cov,thr,p,seed=1,win=('l',.4,3.4,0,2.6,3),head=walnut):
    shell(w,d,h,fl,wl,back=back,win=win);curtain(.16,win[1]-.35,win[1]+.55,0.01,h-.03,'x',fold=6);curtain(.16,win[2]-.35,win[2]+.35,0.01,h-.03,'x',fold=4)
    x=w*.55;box((x-1.6,d-.09,0),(x+1.6,d-.01,1.12),head,.01);rug(x-1.7,d-3.3,x+1.7,d-.9,F('snow'));bed(x,d-1.15,1.7,2.1,base='oak',cov=F(cov),throw=F(thr),p2=F('oat'))
    for s_ in(-1,1):
        box((x+s_*1.28-.24,d-.5,.18),(x+s_*1.28+.24,d-.1,.5),walnut,.008);lathe([(0,0),(.07,0),(.07,.01),(.05,.12),(.0,.14)],(x+s_*1.28,d-.3,.5),F('stone'));lathe([(.09,.14),(.13,.34),(.12,.34),(.08,.14)],(x+s_*1.28,d-.3,.5),emission_mat('bl','#FFE3BC',2.2)[0]);lamp((x+s_*1.28,d-.3,.74),3.5,'#FFC98F',.06)
    books(x-1.28,d-.2,.5,seed);pach(.6,d-.55,.95,seed,'c');W_[0]=w;cam((w*.9,-.5,1.25),(w*.42,d,1.1),22,(1800,1200),shift=-.03);sunp(*p)
def kit(w,d,h,fl,wl,m,top,p,seed=1,win=('l',.3,3.4,0,2.6,3),tall=1.3,isl=2.4,back=None,pen=3,splash=None):
    shell(w,d,h,fl,wl,back=back,win=win);ix,yy=kitchen(.25,w-.05,d,h,m,top,tall,isl=isl,splash=splash)
    for i in range(pen):pendant(ix-isl/2+(i+.5)*isl/pen,yy-.48,1.62,h,.15,on=5)
    model('wooden_bowl_01',(ix+.5,yy-.45,.93),1);vase(ix-.65,yy-.42,.93,4,.8);curtain(.16,win[2]-.35,win[2]+.35,0.01,h-.03,'x',fold=4);W_[0]=w;cam((w*.9,-.75,1.35),(w*.44,d,1.2),23,(1800,1200),shift=-.03);sunp(*p)
ME=('meadow_2',150,.9,.55,-118,30);EV=('evening_meadow',20,1.0,.6,-112,28);HI=('hilly_terrain_01',90,1.0,.6,-105,16,5,'#FFD9A8');FO=('sunset_forest',30,1.6,.7,-115,24,3,'#FFE2B8');LA=('small_harbor_01',60,1.1,.6,-108,18,4.5,'#FFDDB0');GO=('golf_course_sunrise',60,1.2,.7,-104,14,4,'#FFD2A0');ST=('steinbach_field',60,1.1,.8,-108,16,3,'#FFDDB8')
RM={
'h1-c':lambda:liv(7.2,5.4,2.9,plank,white,'oat',('#C9BFA9','#66745F','#B8734C'),ME,seed=1,cab=True,win=('l',.2,4.7,0,2.7,4)),
'h2-c':lambda:liv(6.2,5.0,2.7,plank,white,'stone',None,FO,back=pale,seed=3,arm='l',win=('l',.2,4.4,0,2.5,4),rg='oat'),
'h3-c':lambda:liv(7.0,5.0,2.8,plain('scr','#B9B3A8',.35),white,'ink',('#E3D9C6','#A4593C','#3D4A52'),GO,back=conc,seed=5,arm='m',win=('l',.2,4.5,0,2.65,3)),
'h4-c':lambda:liv(7.4,5.4,2.8,plank,white,'snow',('#8EA3AD','#D9CDB6','#3D4A52'),LA,back=walnut,seed=7,win=('l',-.4,4.9,0,2.7,4),rg='sky',ch=1),
'h5-c':lambda:liv(8.0,5.8,3.1,parq,white,'snow',('#5F6748','#D9D2C4','#A4593C'),ST,seed=2,win=('l',-.2,5.2,0,2.95,4),sp=3.3,ch=1,cab=True),
'h6-c':lambda:liv(6.4,5.0,2.8,plank,tint('t1','#DAD6CB'),'moss',('#D9D2C4','#B99B76','#5F6748'),HI,seed=9,arm='m',win=('l',.9,4.0,0,2.5,2),cab=True),
'a1-a':lambda:liv(6.2,4.8,2.75,plank,white,'sky',('#8EA3AD','#E9E4DA','#C08A5A'),EV,seed=11,bal=True,win=('l',.4,4.2,0,2.55,3)),
'a2-a':lambda:liv(5.6,4.8,3.3,parq,tint('t2','#D5D9CF'),'rust',('#A4593C','#E3D9C6','#3D4A52'),ME,back=tint('b2','#6E7B68'),seed=13,arm='m',win=('l',1.4,3.4,.5,3.0,2),rg='oat'),
'a3-a':lambda:liv(5.8,4.6,2.7,plank,white,'sage',('#7E8A77','#D9D2C4','#C9A15F'),HI,back=pale,cv=1,seed=15,bal=True,win=('l',.0,4.2,0,2.6,3)),
'a4-a':lambda:liv(6.8,5.0,2.8,parq,tint('t3','#E4DACB'),'oat',('#B8734C','#D9D2C4','#5C3F48'),GO,back=walnut,seed=17,ch=-1,bal=True,win=('l',-.4,4.6,0,2.65,4),cab=True,arm='l'),
'a5-a':lambda:liv(4.9,4.4,3.0,parq,white,'snow',('#D9D2C4','#C9A15F','#3D4A52'),EV,back=tint('b5','#54707F'),n=2,sp=2.1,seed=19,arm='',win=('l',1.0,2.9,0,2.6,2),bal=True),
'a6-a':lambda:liv(4.6,4.2,2.65,plank,white,'stone',('#C9A15F','#E3D9C6','#7E8A77'),ME,back=tint('b6','#CFA967'),cv=1,n=2,sp=2.0,seed=21,arm='m',win=('l',1.0,3.2,.55,2.35,2)),
'h1-d':lambda:kit(6.6,4.8,2.9,plank,white,white,marb,ME,splash=marb),
'h4-d':lambda:bedr(5.6,4.6,2.7,plank,white,walnut,'snow','sky',LA,win=('l',-.4,4.2,0,2.6,4)),
'h5-d':lambda:kit(7.4,5.2,3.1,parq,white,walnut,marb,ST,isl=3.0,tall=1.4,win=('l',-.2,4.4,0,2.95,4)),
'a1-b':lambda:kit(5.2,4.4,2.75,plank,white,plain('kb','#5E7079',.45),marb,EV,isl=1.9,pen=2),
'a2-b':lambda:bedr(4.8,4.5,3.3,parq,white,tint('b2','#6E7B68'),'oat','rust',ME,win=('l',1.0,2.9,.5,3.0,2)),
'a3-b':lambda:kit(5.0,4.4,2.7,plank,white,pale,plain('blk','#1B1B1C',.25),HI,isl=1.8,pen=2),
'a4-b':lambda:bedr(5.0,4.6,2.8,parq,white,tint('b8','#8A6570'),'snow','plum',GO),
'a5-b':lambda:kit(4.6,4.3,3.0,parq,white,plain('kg','#6B7A62',.45),marb,EV,isl=1.6,pen=2,win=('l',.6,2.6,0,2.6,2),tall=1.2),
'a6-b':lambda:bedr(4.3,4.2,2.65,plank,white,tint('b6','#CFA967'),'stone','ink',ME,win=('l',.8,3.0,.55,2.35,2)),
}
if SHOT in RM:RM[SHOT]();sc.cycles.diffuse_bounces=6
