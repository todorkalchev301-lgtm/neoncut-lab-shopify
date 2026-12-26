import json,sys,os,glob
f=sys.argv[1]; d=json.load(open(f))['data']
def g(t): return {n['filename']:n['checksumMd5'] for k,v in t.items() if isinstance(v,dict) for n in v['nodes']}
a,b=g(d['a']),g(d['b']); mine=set(json.load(open('sent.json')))
print(len(a),len(b),{k:len(v['nodes']) for k,v in d['a'].items() if isinstance(v,dict)})
print('only live',[x for x in a if x not in b]); print('only staging',[x for x in b if x not in a])
print('differ, not mine',[x for x in a if x in b and a[x]!=b[x] and x not in mine])
print('mine but equal to live',[x for x in mine if x in a and a.get(x)==b.get(x)])
