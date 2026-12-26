# pictures no v5.6 page asks for: absent from the crawl (tools/imgused.js) AND not named in any demo source -> v56/drop.json
import json,os,glob,re
U={re.sub(r'(-[sm])?\.\w+$','',u).removeprefix('nd-') for u in json.load(open('v56/imgused.json'))}
code='\n'.join(open(p,errors='ignore').read() for p in glob.glob('src/*/*')+glob.glob('v55/theme/**/*.*',recursive=True) if p.endswith(('.js','.css','.html','.liquid','.json')))
D=[]
for p in glob.glob('assets/img/*'):
    n=os.path.basename(p);b=re.sub(r'(-[sm])?\.\w+$','',n)
    if b in U or b.startswith(('vx-','v6-','rv-m')): continue
    if b.startswith('op-') and b!='op-art': continue
    if re.search(r'(?<![\w-])'+re.escape(b)+r'(?![\w-])',code): print('kept, named in code:',b) if '-s' not in n else 0;continue
    D.append(n)
json.dump(D,open('v56/drop.json','w'));print(len(D),sum(os.path.getsize('assets/img/'+n) for n in D)//1024,'KB dropped')
