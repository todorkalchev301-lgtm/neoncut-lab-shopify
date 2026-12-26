import json,re,sys
T='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8.jsonl'
m=json.load(open('state_try.json'))
lines=open(T,encoding='utf8').read().splitlines()[-90:]
for l in lines:
    for f,c in re.findall(r'\{\\*"filename\\*":\\*"([^"\\]+)\\*",\\*"checksumMd5\\*":\\*"([0-9a-f]{32})',l): m[f]=c
p=json.load(open('pending.json'))
bad=[f for f in p if m.get(f)!=p[f]]
print(len(m),len(bad),bad[:40]); json.dump(m,open('state_try.json','w'))
