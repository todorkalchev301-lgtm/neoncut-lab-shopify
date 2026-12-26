# compares uploaded files with what Shopify serves: vfy.py <t> <batchfile>
import json,sys,hashlib,urllib.request
from concurrent.futures import ThreadPoolExecutor
t,b=sys.argv[1:3];R=json.load(open(b))
def g(r):
    try:d=urllib.request.urlopen(urllib.request.Request(f'https://www.neoncutlab.com/cdn/shop/t/{t}/{r[1]}?v={r[2][:10]}',headers={'User-Agent':'Mozilla/5.0','Accept':'*/*'}),timeout=30).read()
    except Exception as e:return r[1],str(e)[:40]
    return r[1],hashlib.md5(d).hexdigest()==r[2] or len(d)
with ThreadPoolExecutor(12) as e:X=list(e.map(g,R))
bad=[x for x in X if x[1] is not True];print(len(X),'ok',len(X)-len(bad));print(bad[:12])
