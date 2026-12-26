import json,os
s=json.load(open('state.json'));s.update(json.load(open('pending.json')));json.dump(s,open('state.json','w'));print(len(s))
