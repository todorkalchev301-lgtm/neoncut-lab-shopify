import sys,glob,os
from PIL import Image
# sheet56.py <dir> <demo> <d|m> <out> [width] [cap] [percol names]
D,k,f,o=sys.argv[1:5];w=int(sys.argv[5]);cap=int(sys.argv[6]);names=sys.argv[7].split(',') if len(sys.argv)>7 else None
F=sorted(glob.glob(f'{D}/{k}-{f}-*.png'),key=os.path.getmtime)
if names:F=[f'{D}/{k}-{f}-{n}.png' for n in names]
cols=[]
for x in F:
    i=Image.open(x).convert('RGB');i=i.resize((w,int(i.height*w/i.width)))
    y=0
    while y<i.height and y<cap*3: cols.append(i.crop((0,y,w,min(i.height,y+cap))));y+=cap
W=Image.new('RGB',(len(cols)*(w+8),cap),'#f0f');x=0
for c in cols:W.paste(c,(x,0));x+=w+8
W.save(o);print(o,W.size,[os.path.basename(x)[:-4] for x in F])
