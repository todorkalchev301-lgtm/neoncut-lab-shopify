# push56.py list            : files that differ from the live v5.5 theme (referenced pictures only)
# push56.py put <slots.txt> : uploads them to staged slots (tool-result json files) and prints the mutations
import json,hashlib,os,glob,re,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
os.chdir('/home/user/neoncut-lab-shopify');TR='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/'
md=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()
st=json.load(open('v56/live55.json'))
if os.path.exists('v56/done.json'): st.update(json.load(open('v56/done.json')))
W={}
for d in('v55/theme','dist/theme'):
    for r,_,ff in os.walk(d):
        for f in ff: W[os.path.relpath(os.path.join(r,f),d)]=os.path.join(r,f)
code='\n'.join(open(p,errors='ignore').read() for p in W.values() if not p.endswith(('.woff2','.webp')))
fb=open('tools/build.py').read()
for p in glob.glob('assets/fonts/*'):
    n='nd-'+os.path.basename(p)
    if n in code: W['assets/'+n]=p
from functools import lru_cache
TK=set(re.findall(r'[A-Za-z0-9_-]+',code))|{t[3:] for t in re.findall(r'nd-[A-Za-z0-9_-]+',code)}
@lru_cache(None)
def need(c):
    x=re.sub(r'-(bg|en)$','',c)
    return c in TK or 'vx-'+c in TK or c.startswith('vx-') and c in TK or x!=c and x in TK or (re.sub(r'-?[a-z0-9]+$','',c)+"-'") in code
DROP=set(json.load(open('v56/drop.json')))
for p in glob.glob('assets/img/*'):
    if os.path.basename(p) in DROP: continue
    n=os.path.basename(p);k=n if n.startswith('vx-') else 'nd-'+n
    b=re.sub(r'(-(s|m))?\.(webp|jpg|png)$','',k); c=b[3:]
    if n.startswith(('cc-','es-')) or (b in TK if k.startswith('vx-') else need(c)): W['assets/'+k]=p
for p in glob.glob('assets/shots/nw-*'):
    n=os.path.basename(p)
    if re.match(r'nw-(origin|torq|solvara|aurel|vertex|revive|care|optimize|nexora|estora|elorisse)-(en|bg)-[dm](-s)?\.webp',n): W['assets/'+n]=p
for x in('locales/bg.json','locales/en.default.json'):W.pop(x,None)
T=[(f,p,md(p)) for f,p in sorted(W.items())];T=[x for x in T if st.get(x[0])!=x[2]]
if os.environ.get('SKIP'): T=[x for x in T if not re.search(os.environ['SKIP'],x[0])]
if sys.argv[1]=='list':
    import collections;print(len(W),'wanted,',len(T),'to send,',sum(os.path.getsize(p) for _,p,_ in T)//1024,'KB');print(collections.Counter(re.split('[-.]',f)[0]+'|'+f.rsplit('.',1)[-1] for f,_,_ in T));print([f for f,_,_ in T if not f.endswith('.webp')]);sys.exit()
SL=[t['url'] for f in sys.argv[2:] for v in json.load(open(TR+f))['data'].values() for t in v['stagedTargets']]
used=json.load(open('v56/used.json')) if os.path.exists('v56/used.json') else 0
def put(a):
    i,(f,p,h)=a;u=SL[used+i]
    c=subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','--max-time','90','--retry','2','-X','PUT',u,'-H','Content-Type: application/octet-stream','--data-binary','@'+p],capture_output=True,text=True).stdout
    return c,f,h,u.split('?')[0].split('/files/')[1]
with ThreadPoolExecutor(12) as e:R=list(e.map(put,enumerate(T)))
assert all(r[0]=='200' for r in R),[r[:2] for r in R if r[0]!='200'][:3]
json.dump(used+len(T),open('v56/used.json','w'));json.dump(R,open('v56/batch.json','w'))
print(len(R),'uploaded, slots left',len(SL)-used-len(T))
