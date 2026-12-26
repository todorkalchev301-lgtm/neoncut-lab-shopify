import sys
from PIL import Image
n=sys.argv[2:];a=[Image.open(f't-{h}.png').convert('RGB') for h in n];w,h=a[0].size;W=Image.new('RGB',(w*2+6,(h+6)*((len(a)+1)//2)))
for i,x in enumerate(a):W.paste(x.resize((w,h)),(i%2*(w+6),i//2*(h+6)))
W.save(sys.argv[1])
