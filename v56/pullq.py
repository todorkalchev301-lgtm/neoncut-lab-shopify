# bodies from the last saved theme queries -> v56/live/ (exact copies, md5 checked)
import json,glob,os,hashlib,base64
R='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/'
n=bad=0
for f in sorted(glob.glob(R+'mcp-Shopify-graphql_query-*.txt'),key=os.path.getmtime)[-8:]:
    try:d=json.load(open(f))['data']['theme']
    except Exception:continue
    for k in d:
        for x in (d[k].get('nodes') or []):
            b=x.get('body') or {}
            c=b['content'].encode() if 'content' in b else base64.b64decode(b['contentBase64']) if 'contentBase64' in b else None
            if c is None: continue
            if hashlib.md5(c).hexdigest()!=x['checksumMd5']: bad+=1;print('md5',x['filename'])
            p='v56/live/'+x['filename'];os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(c);n+=1
print(n,bad)
