# whole v5.6 theme = exact v5.5 live files + new files, without old demo pictures -> v56/theme56.zip
import json,os,re,subprocess,sys,zipfile,runpy,io,contextlib
os.chdir('/home/user/neoncut-lab-shopify')
L=json.load(open('v56/live55.json'));S=json.load(open('v56/src55.json'))
sys.argv=['push56.py','list'];src=open('v56/push56.py').read().split("if sys.argv[1]=='list'")[0];g={};exec(src,g);W=g['W']
Z={};miss=[]
for f in L:
    if f in W or f.startswith('assets/nc-restore'): continue
    if re.match(r'assets/(nd-(?!.*\.(css|js)$)|vx-.*\.(webp|jpg)$)',f): continue
    p=S.get(f) or ('v56/live/'+f if os.path.exists('v56/live/'+f) else None)
    if p:Z[f]=p
    else:miss.append(f)
Z.update(W)
with zipfile.ZipFile('v56/theme56.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f,p in sorted(Z.items()):z.write(p,f,zipfile.ZIP_STORED if f.endswith(('.webp','.woff2','.jpg','.png')) else zipfile.ZIP_DEFLATED)
code='\n'.join(open(p,errors='ignore').read() for f,p in Z.items() if f.endswith(('.liquid','.json','.css','.js')))
gone=[f for f in L if f not in Z and not f.startswith('assets/nd-')]
used=[f for f in gone if os.path.basename(f) in code or re.sub(r'(-[sm])?\.\w+$','',os.path.basename(f)) in code]
print(len(Z),'files',os.path.getsize('v56/theme56.zip')//1024,'KB; no source:',miss,'; left out but named in code:',used,'; left out',len(gone))
