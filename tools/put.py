import json,glob,subprocess,re
from concurrent.futures import ThreadPoolExecutor
D='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/'
L=json.load(open('upload.list.json'));T=[]
for f in ('itryttbnllyz','okqlgemmasyv','xytegadbouus'):
    d=json.load(open(D+'mcp-Shopify-graphql_mutation-'+f+'.txt'))['data']['stagedUploadsCreate'];assert not d['userErrors'];T+=d['stagedTargets']
assert len(T)==len(L)==298
def put(i):
    t=T[i];h=['-H','Content-Type: application/octet-stream']
    r=subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','--max-time','60','-X','PUT',t['url'],*h,'--data-binary','@upload/'+L[i]],capture_output=True,text=True)
    return r.stdout
with ThreadPoolExecutor(12) as e: R=list(e.map(put,range(298)))
import collections;print(collections.Counter(R))
json.dump([t['resourceUrl'] for t in T],open('upload.res.json','w'))
print([p['name'] for p in T[0]['parameters']]); print(T[0]['resourceUrl']); print(T[1]['resourceUrl'])
