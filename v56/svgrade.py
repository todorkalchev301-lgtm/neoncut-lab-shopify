# one colour world for the SOLVARA landscape photographs (grading and cropping only)
from PIL import Image,ImageEnhance
import numpy as np,colorsys,os,glob
B='v56/backup/svphotos/';D='assets/img/sv-'
def grade(im,sat,warm,lift=0,cyan=0,green=0,con=1):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255
    h=np.asarray(im.convert('HSV')).astype(np.float32);H=h[...,0]/255*360
    l=a@np.array([.3,.59,.11],np.float32);s=np.full(l.shape,sat,np.float32)
    c=np.exp(-((H-172)/22)**2);g=np.exp(-((H-95)/38)**2)
    s*=1-cyan*c;s*=1-green*g
    o=l[...,None]+(a-l[...,None])*s[...,None]
    # sea greens move toward the blue of the house pictures, greens toward olive
    o[...,2]+=.05*cyan*c;o[...,1]-=.05*cyan*c;o[...,0]+=.05*green*g
    o=(o-.5)*con+.5;o=o*(1-lift)+lift*np.array([.98,.94,.90],np.float32)
    o*=np.array([1+warm,1,1-warm],np.float32)
    return Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
P={'beach':(.72,.012,.05,.45,.1,.97),'cliff':(.74,.03,.03,0,.42,1),'boat':(.7,.03,.04,0,0,.97),'sun':(.8,.0,.03,0,0,.98),'grill':(.8,.02,.02,0,.35,.97)}
for n,p in P.items():
    i=Image.open(B+n+'.webp').convert('RGB')
    if n=='grill':i=i.crop((470,60,1130,500)).resize((1200,800),Image.LANCZOS)
    if n=='sun':w=int(i.width*.88);h=int(w*i.height/i.width);i=i.crop((0,(i.height-h)//2,w,(i.height-h)//2+h)).resize((1200,round(1200*i.height/i.width)),Image.LANCZOS)
    i=grade(i,*p)
    for x in glob.glob(D+n+'-m.webp')+glob.glob(D+n+'-s.webp'):os.remove(x)
    i.save(D+n+'.webp',quality=80,method=6);i.resize((640,round(i.height*640/i.width)),Image.LANCZOS).save(D+n+'-s.webp',quality=74,method=6)
W=Image.new('RGB',(1900,330));x=0
for n in('beach','cliff','sun','boat','grill'):
    m=Image.open(D+n+'.webp').convert('RGB');m.thumbnail((376,330));W.paste(m,(x,0));x+=380
W.save('/tmp/claude-0/s/904434158125/scratchpad/g9.png')
