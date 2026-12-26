# pictures: the CDN re-encodes them, so compare size and pixels
import json,sys,io,urllib.request
from PIL import Image,ImageChops,ImageStat
from concurrent.futures import ThreadPoolExecutor
t,b=sys.argv[1:3];R=[r for r in json.load(open(b)) if r[1].endswith('.webp')]
sys.path.insert(0,'v56');W=json.load(open(b.replace('.json','p.json')))
def g(r):
    try:
        d=urllib.request.urlopen(urllib.request.Request(f'https://www.neoncutlab.com/cdn/shop/t/{t}/{r[1]}?v={r[2][:10]}',headers={'User-Agent':'Mozilla/5.0','Accept':'*/*'}),timeout=30).read()
        a=Image.open(io.BytesIO(d)).convert('RGB');c=Image.open(W[r[1]]).convert('RGB')
        if a.size!=c.size:return r[1],a.size,c.size
        return r[1],round(sum(ImageStat.Stat(ImageChops.difference(a,c)).mean)/3,2)
    except Exception as e:return r[1],str(e)[:60]
with ThreadPoolExecutor(8) as e:X=list(e.map(g,R))
bad=[x for x in X if not(isinstance(x[1],float) and x[1]<4)];print(len(X),'ok',len(X)-len(bad),'max',max(x[1] for x in X if isinstance(x[1],float)));print(bad[:12])
