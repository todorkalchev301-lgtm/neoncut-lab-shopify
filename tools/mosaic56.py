# mosaic56.py out.png lang demo[,demo] d|m width cap cols : all routes of a demo side by side
import sys,glob,os
from PIL import Image
o,l,ds,v,w,cap,cols=sys.argv[1:8];w,cap,cols=int(w),int(cap),int(cols)
F=[f for d in ds.split(',') for f in sorted(glob.glob(f'qa/v56/after/{l}/{d}-{v}-*.png'),key=lambda p:('-home' not in p,p))]
I=[]
for f in F:
    i=Image.open(f).convert('RGB');i=i.resize((w,int(i.height*w/i.width)),Image.LANCZOS);I.append(i.crop((0,0,w,min(cap,i.height))))
H=[0]*cols;P=[]
for i in I:
    c=H.index(min(H));P.append((c*(w+8),H[c]));H[c]+=i.height+8
W=Image.new('RGB',(cols*(w+8),max(H)),'#777')
for i,p in zip(I,P):W.paste(i,p)
W.save(o);print(len(F),W.size)
