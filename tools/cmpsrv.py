# Compare theme file checksums returned by GraphQL (read from the session log) with the local upload set
import json,re,hashlib,os,sys
L='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8.jsonl'
srv={}
for line in open(L,encoding='utf-8',errors='replace').read().splitlines()[-int(sys.argv[1]):]:
    for m in re.finditer(r'\{\\*"filename\\*":\\*"([^"\\]+)\\*",\\*"checksumMd5\\*":\\*"([0-9a-f]{32})',line):
        srv[m.group(1)]=m.group(2)
h=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()
bad=[];ok=0
for f,c in sorted(srv.items()):
    for root in ('upload','theme-live','theme-orig'):
        p=os.path.join(root,f)
        if os.path.exists(p):
            if h(p)==c: ok+=1
            else: bad.append((f,root,[r for r in ('theme-orig','theme-live','upload','dist/theme','site/theme') if os.path.exists(os.path.join(r,f)) and h(os.path.join(r,f))==c]))
            break
print(len(srv),'server files read,',ok,'match,',len(bad),'differ')
for f,r,m in bad: print(f,'expected',r,'server equals',m)
missing=[f for f in (os.path.relpath(os.path.join(d,n),'upload') for d,_,ns in os.walk('upload') for n in ns) if f not in srv]
print('upload files not listed:',len(missing),[m for m in missing if not m.endswith(('.webp','.woff2'))][:20])
