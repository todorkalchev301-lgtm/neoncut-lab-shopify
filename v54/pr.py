import json,sys
d=json.load(open('bgtext.json'))
seen=set(d['sections/st-service.liquid']+d['sections/nc-bundles.liquid']);o=''
for r in sys.argv[3:]:
    l=[x for x in d[r] if x not in seen and len(x)>9]; seen.update(l); o+='## '+r+'\n'+' | '.join(l)+'\n'
print(len(o)); print(o[int(sys.argv[1]):int(sys.argv[2])])
