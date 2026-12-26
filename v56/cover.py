# finds an exact local copy (same md5) of every file of the live theme
import json,hashlib,os,re,glob
L=json.load(open('v56/live55.json'))
for l in open('/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8.jsonl',encoding='utf-8'):
    if '_content-without-appearance.liquid' in l and 'ayout/nd-elorisse' in l:
        for f,h in re.findall(r'filename\\*":\\*"([^"\\]+)\\*",\\*"checksumMd5\\*":\\*"([0-9a-f]{32})',l): L[f]=h
json.dump(L,open('v56/live55.json','w'));print('names',len(L),flush=True)
by={}
for r in ('v54','v55','v56/backup','assets','dist','src'):
    for d,dd,ff in os.walk(r):
        dd[:]=[x for x in dd if x not in('node_modules','blender-env','.git','out','before','after')]
        for f in ff:
            p=os.path.join(d,f)
            if os.path.splitext(f)[1] in('.liquid','.json','.css','.js','.svg','.webp','.jpg','.png','.woff2','.md','.ts','.txt','.mp4','.webm','') and os.path.getsize(p)<8e6:
                by.setdefault(hashlib.md5(open(p,'rb').read()).hexdigest(),p)
src={f:by[h] for f,h in L.items() if h in by};no=[f for f in L if f not in src]
json.dump(src,open('v56/src55.json','w'));print(len(L),'live files,',len(src),'found locally, missing',len(no));print(no[:400])
