import json,glob,statistics as st,re
S='/tmp/claude-0/s/904434158125/scratchpad/lh56'
P=[('home','Начало'),('work','Портфолио'),('blueprint','Безплатен план'),('premium','Премиум сайт'),('origin','ORIGIN'),('torq','TORQ'),('solvara','SOLVARA'),('aurel','AUREL'),('vertex','VERTEX'),('estora','ESTORA'),('elorisse','ÉLORISSE'),('revive','REVIVE'),('care','CARE CENTER'),('optimize','OPTIMIZE'),('nexora','NEXORA')]
OLD={'home':(91,3.0),'work':(87,3.5),'blueprint':(86,3.5),'premium':(91,2.5),'origin':(98,2.4),'torq':(96,2.5),'solvara':(92,2.7),'aurel':(95,2.5),'vertex':(91,3.1),'revive':(89,3.6),'care':(86,3.5),'optimize':(88,3.7),'nexora':(89,3.1),'estora':(98,2.1),'elorisse':(94,2.2)}
def med(n,d):
    R=[]
    for f in glob.glob(f'{S}/{n}-{d}-*.json'):
        j=json.load(open(f));
        if j.get('runtimeError'):continue
        a=j['audits'];c=j['categories'];R.append((c['performance']['score']*100,a['largest-contentful-paint']['numericValue']/1000,a['cumulative-layout-shift']['numericValue'],a['total-blocking-time']['numericValue'],c['accessibility']['score']*100))
    return [st.median(x) for x in zip(*R)]+[len(R)]
b=lambda x,k=1:f'{x:.{k}f}'.replace('.',',')
T=[];M={}
for n,t in P:
    m,d=med(n,'m'),med(n,'d');M[n]=(m,d)
    T.append(f'| {t} | {m[0]:.0f} | {b(m[1])} s | {OLD[n][0]} / {b(OLD[n][1])} s | {d[0]:.0f} | {b(d[1])} s | {b(m[2],2)} / {b(d[2],2)} | {m[3]:.0f} ms | {m[4]:.0f} | {m[5]}/{d[5]} |')
if __name__=='__main__':print('\n'.join(T))
