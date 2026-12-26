import json,subprocess,os,sys,hashlib
S='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/toolu_01XdiBx2xmWXupDWzPdSaqFC.txt'
T=[t['url'] for t in json.load(open(S))['data']['stagedUploadsCreate']['stagedTargets']]
S2='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8/tool-results/toolu_01SKU4EAHpt4NM3tP29CzARh.txt'
T+=[t['url'] for t in json.load(open(S2))['data']['stagedUploadsCreate']['stagedTargets'][2:]]
mp=json.load(open('slots.json')) if os.path.exists('slots.json') else {}
done=json.load(open('sent.json')) if os.path.exists('sent.json') else {}
fs=[os.path.relpath(os.path.join(d,f),'theme') for d,_,ff in os.walk('theme') for f in ff]
out=[]
for f in sorted(fs):
    b=open('theme/'+f,'rb').read(); h=hashlib.md5(b).hexdigest()
    if done.get(f)==h and '-a' not in sys.argv: continue
    if f not in mp: mp[f]=len(mp)
    u=T[mp[f]]
    c=subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','--max-time','90','-X','PUT',u,'-H','Content-Type: text/plain','--data-binary','@theme/'+f],capture_output=True,text=True).stdout
    assert c=='200',(f,c)
    done[f]=h; p=u.split('?')[0].split('/files/')[1]
    out.append('{filename:"%s",body:{type:URL,value:"%s"}}'%(f,'https://shopify-staged-uploads.storage.googleapis.com/tmp/104195031389/files/'+p))
json.dump(mp,open('slots.json','w')); json.dump(done,open('sent.json','w'))
print(len(out),'slots left',len(T)-len(mp)); print('mutation { themeFilesUpsert(themeId:"gid://shopify/OnlineStoreTheme/212766720349", files:['+','.join(out)+']) { job { id } userErrors { filename message } } }')
