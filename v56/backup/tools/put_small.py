# upload the given files to the targets of the latest stagedUploadsCreate reply in the session log
import json,re,sys,subprocess
F='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8.jsonl'
last=None
for l in open(F):
    if 'stagedTargets' not in l: continue
    d=json.loads(l);m=d.get('message') or {}
    for c in (m.get('content') if isinstance(m.get('content'),list) else []):
        if c.get('type')!='tool_result': continue
        t=c.get('content');t=t if isinstance(t,str) else ''.join(x.get('text','') for x in t)
        if t.startswith('{"data":{"stagedUploadsCreate"'): last=json.loads(t)['data']['stagedUploadsCreate']['stagedTargets']
files=sys.argv[1:];assert last and len(last)==len(files),(last and len(last),len(files))
for t,f in zip(last,files):
    r=subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','--max-time','60','-X','PUT',t['url'],'-H','Content-Type: application/octet-stream','--data-binary','@'+f],capture_output=True,text=True)
    u,n=t['resourceUrl'].split('/files/')[1].split('/');print(r.stdout,f.split('/')[-1],u,n)
