import sys
sys.argv=[sys.argv[0],'loft']+sys.argv[1:]
E_='/tmp/claude-0/s/904434158125/scratchpad/es56/';src_=open(E_+'home.py').read();exec(src_[:src_.index("exec(open(E+'shots.py')")])
old=tex('red_brick_03',1.5,'#A87A60',.3,.92,1.1);old.name='oldb';steel=plain('stl','#7C2E1E',.5,.2);black=plain('blk','#1A1B1C',.45,.5);W_,D_,H_=9.4,7.6,4.1
box((-.4,-6,-.2),(W_+.4,D_+.4,0),plank);box((-.4,D_,0),(W_+.4,D_+.4,H_+.4),old);box((W_,-6,0),(W_+.4,D_,H_+.4),white);box((-.4,-6,H_+.24),(W_+.4,D_+.4,H_+.5),white)
for i in range(11):box((-.2,-5.4+i*1.25,H_-.02),(W_,-5.28+i*1.25,H_+.24),plain('jst','#E9E4DA',.8),.004)
box((4.0,-6,H_-.30),(4.22,D_,H_-.02),steel,.004);box((4.02,2.4,0),(4.2,2.58,H_-.3),steel,.006)
# window wall on the left
zs,zt=.75,3.55;wins=[(-3.4,-.4),(1.0,4.0),(5.0,7.1)]
box((-.42,-6,0),(0,D_,zs),old);box((-.42,-6,zt),(0,D_,H_+.4),old);p=-6
for a,b_ in wins:box((-.42,p,zs),(0,a,zt),old);p=b_
box((-.42,p,zs),(0,D_,zt),old)
for a,b_ in wins:
    n=max(3,round((b_-a)/.5))
    for i in range(n+1):y=a+(b_-a)*i/n;box((-.24,y-.016,zs),(-.18,y+.016,zt),black)
    for i in range(6):z=zs+(zt-zs)*i/5;box((-.24,a,z-.016),(-.18,b_,z+.016),black)
    box((-.42,a-.05,zs-.03),(.06,b_+.05,zs+.012),conc,.006)
rug(1.6,.7,6.4,4.6,linen if 'linen' in globals() else white)
sofa(5.05,5.35,2.7,0,cloth('sof','#6E7468',.3),3,.98);ctable(4.4,3.3,.55,.33,walnut);ctable(5.25,2.95,.36,.42,blackw);floorlamp(6.85,5.5,1.6,10)
chair(2.45,3.3,-1.75,walnut,cloth('c1','#A2482E',.3));art(4.95,D_-.0,2.35,1.5,1.1,'y',('#C9BFA8','#7C3A26','#30363A'),3,-1)
# shelf with books, kitchen block at the right
R2=random.Random(4)
for z in(.35,.95,1.55,2.15):box((7.45,D_-.36,z),(9.35,D_,z+.035),walnut)
for x in(7.45,8.4,9.32):box((x,D_-.36,0),(x+.03,D_,2.6),black)
cs=[plain('bk%d'%i,c,.8) for i,c in enumerate(('#B9AE97','#7C3A26','#39424A','#D8D2C2','#6E7468','#A58B5E'))]
for z in(.385,.985,1.585,2.185):
    x=7.52
    while x<9.2:
        w=R2.uniform(.02,.045);h=R2.uniform(.18,.27)
        if R2.random()<.12:x+=R2.uniform(.12,.3);continue
        if not 8.38<x+w<8.46:box((x,D_-.28,z),(x+w-.002,D_-.06,z+h),R2.choice(cs))
        x+=w
try:model('pachira_aquatica_01',(1.0,6.5,0),1.25,.6)
except Exception as e:print('plant',e)
for i in range(3):pendant(2.0+i*.0+i*.75,1.9+0*i,2.35,H_,.13,black,6) if 0 else None
pano('hilly_terrain_01',200,1.7,.55,(262,27,7,'#FFE0B8'))
cam((8.3,-1.5,1.45),(3.0,5.3,1.72),24,(1600,1100))
sc.view_settings.exposure+=.7;sc.render.resolution_percentage=int(100*SC);sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
