# Compresses the original Blender renders of the shop products. Missing views fall back to the front view.
import os
from PIL import Image
B='/tmp/claude-0/s/904434158125/scratchpad/v5demos/blend/out/'; I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/img/')
miss=[]
for n in 'cleanser serum oil daycream cream mask hand soap candle'.split():
    for v in 'ab':
        f=B+f'{n}_{v}.png'
        if not os.path.exists(f): miss.append(n+v); f=B+f'{n}_a.png'
        if not os.path.exists(f): f=B+'serum_a.png'
        im=Image.open(f).convert('RGB').resize((880,1100),Image.LANCZOS); im.save(I+f'au-{n}-{v}.webp',quality=80,method=5); im.resize((480,600),Image.LANCZOS).save(I+f'au-{n}-{v}-s.webp',quality=78,method=5)
im=Image.open(B+'hero_a.png').convert('RGB'); im.save(I+'au-hero.webp',quality=82,method=5); im.resize((1000,round(1000*im.height/im.width)),Image.LANCZOS).save(I+'au-hero-s.webp',quality=78)
print('missing',miss)
