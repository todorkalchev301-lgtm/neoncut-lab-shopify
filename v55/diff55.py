import json,hashlib,os,sys,collections
F='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/mcp-Shopify-graphql_query-abvwmzgvfofo.txt'
d=json.load(open(F))['data'];M={}
for t in 'ls':
    M[t]={n['filename']:n['checksumMd5'] for k in 'abcdefghijklmnopq' for n in d[t][k]['nodes']}
L,S=M['l'],M['s'];print(len(L),len(S))
df=[f for f in sorted(L) if S.get(f)!=L[f]]; ex=[f for f in S if f not in L]
md=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()
src={}
import glob
have=collections.defaultdict(list)
for r in ('theme','base','../v54/theme','../v54/mirror','../dist/theme','../assets/img','../assets/shots','../assets'):
    for p in glob.glob(r+'/**/*',recursive=True):
        if os.path.isfile(p): have[os.path.basename(p)].append(p)
no=[]
for f in df:
    c=[p for p in have.get(os.path.basename(f),[]) if md(p)==L[f]]
    if c: src[f]=c[0]
    else: no.append(f)
print('differ',len(df),'have source',len(src),'extra on spare',ex)
print('no exact source',no)
json.dump(src,open('sync_live.json','w'),indent=0); json.dump(M,open('md5_live_spare.json','w'))
