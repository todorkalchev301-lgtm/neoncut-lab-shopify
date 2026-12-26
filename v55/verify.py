# Сравнява md5 от последните отговори на Shopify (в журнала) с локалните файлове
import re,hashlib,os,sys
t=open('/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8.jsonl',encoding='utf-8').read()[-600000:]
t=t.replace('\\"','"').replace('\\"','"')
r={}
for f,h in re.findall(r'"filename":"([^"]+)","checksumMd5":"([0-9a-f]{32})"',t): r[f]=h
ok=bad=0;miss=[]
for d,_,ff in os.walk('theme'):
    for f in ff:
        p=os.path.relpath(os.path.join(d,f),'theme'); h=hashlib.md5(open('theme/'+p,'rb').read()).hexdigest()
        if p not in r: miss.append(p)
        elif r[p]==h: ok+=1
        else: bad+=1; print('DIFF',p)
print('ok',ok,'diff',bad,'not queried',miss)
