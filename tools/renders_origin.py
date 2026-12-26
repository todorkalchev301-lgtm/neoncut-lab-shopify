# Compresses the original Blender renders of the ORIGIN coffee bags.
import os,sys
from PIL import Image
B=sys.argv[1]+'/'; I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/img/')
for n in 'guji huila cerrado nyeri antigua house'.split():
    for v in 'ab':
        f=B+f'{n}_{v}.png'
        if not os.path.exists(f): print('missing',n,v); f=B+f'{n}_a.png'
        if not os.path.exists(f): f=B+'huila_a.png'
        im=Image.open(f).convert('RGB'); im.save(I+f'or-b-{n}-{v}.webp',quality=80,method=5); im.resize((480,600),Image.LANCZOS).save(I+f'or-b-{n}-{v}-s.webp',quality=78,method=5)
im=Image.open(B+('hero2.png' if os.path.exists(B+'hero2.png') else 'hero_a.png')).convert('RGB').crop((0,140,2200,850)); print(im.size,'top','#%02x%02x%02x'%im.getpixel((im.width//2,2)),'#%02x%02x%02x'%im.getpixel((10,2)))
im.save(I+'or-line.webp',quality=82,method=5); im.resize((1000,round(1000*im.height/im.width)),Image.LANCZOS).save(I+'or-line-s.webp',quality=78,method=5)
