# turn saved theme queries (tool-results/*.txt) into an exact local mirror of the live v5.3 theme
import json,glob,hashlib,os,sys
R='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/'
out='mirror';n=bad=0;more=[]
for f in sys.argv[1:]:
    q=json.load(open(R+f))['data']['theme']['files']
    pi=q.get('pageInfo') or {}
    if pi.get('hasNextPage'): more.append((f,pi['endCursor'],q['nodes'][-1]['filename']))
    for x in q['nodes']:
        c=(x.get('body') or {}).get('content')
        if c is None: continue
        b=c.encode();p=f"{out}/{x['filename']}";os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(b);n+=1
        if hashlib.md5(b).hexdigest()!=x['checksumMd5']: bad+=1
print(n,'files, md5 mismatch',bad,'more:',more)
