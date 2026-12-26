# push.py: compares wanted files with the staging theme (state.json) and PUTs the changed ones to staged slots; prints mutations of 50
import json,hashlib,os,glob,re,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)))
TR='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/'
SL=[t['url'] for f in json.load(open('slotfiles.json')) for v in json.load(open(TR+f))['data'].values() for t in v['stagedTargets']]
md=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()
st=json.load(open('state.json')) if os.path.exists('state.json') else dict(json.load(open('md5_live_spare.json'))['s'])
used=json.load(open('used.json')) if os.path.exists('used.json') else 0
W={}
W.update(json.load(open('sync_live.json')))
for d in ('theme','../dist/theme'):
    for r,_,ff in os.walk(d):
        for f in ff: W[os.path.relpath(os.path.join(r,f),d)]=os.path.join(r,f)
code=''.join(open(p,errors='ignore').read() for p in glob.glob('../src/**/*',recursive=True) if os.path.isfile(p))
fb=open('../tools/build.py').read()
for p in glob.glob('../assets/fonts/*'):
    sl=re.sub(r'-(latin|cyrillic)-(wght|400)-normal.woff2','',os.path.basename(p))
    if "'"+sl+"'" in fb: W['assets/nd-'+os.path.basename(p)]=p
skip=re.compile(r'^(sv-pot|tq-door|tq-grey|tq-side|tq-speedo)')
for p in glob.glob('../assets/img/*'):
    n=os.path.basename(p)
    if not skip.match(n): W['assets/'+(n if n.startswith('vx-') else 'nd-'+n)]=p
for p in glob.glob('../assets/shots/nw-*'):
    n=os.path.basename(p)
    if re.match(r'nw-(origin|torq|solvara|aurel|vertex|revive|care|optimize|nexora|estora|elorisse)-(en|bg)-[dm](-s)?\.webp',n): W['assets/'+n]=p
T=[(f,p,md(p)) for f,p in sorted(W.items())]; T=[x for x in T if st.get(x[0])!=x[2]]
if '-n' in sys.argv: print(len(T),used,len(SL)); import collections; print(collections.Counter(re.split('[-.]',f)[0]+'|'+f.rsplit('.',1)[-1] for f,_,_ in T)); sys.exit()
def put(a):
    i,(f,p,h)=a; u=SL[used+i]
    c=subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','--max-time','90','-X','PUT',u,'-H','Content-Type: application/octet-stream','--data-binary','@'+p],capture_output=True,text=True).stdout
    return c,f,h,u.split('?')[0].split('/files/')[1]
with ThreadPoolExecutor(12) as e: R=list(e.map(put,enumerate(T)))
assert all(r[0]=='200' for r in R),[r for r in R if r[0]!='200'][:3]
json.dump(used+len(T),open('used.json','w'))
json.dump({r[1]:r[2] for r in R},open('pending.json','w')); json.dump(R,open('batch.json','w'))
print(len(R),'uploaded, slots left',len(SL)-used-len(T))
