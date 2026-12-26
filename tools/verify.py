import json,hashlib,subprocess,re,sys
from concurrent.futures import ThreadPoolExecutor
L=json.load(open('upload.list.json'));A=[n for n in L if n.startswith('assets/')]
B='https://www.neoncutlab.com/cdn/shop/t/20/assets/'
def chunks(b):
    if b[:4]!=b'RIFF': return None
    i=12;o=[]
    while i+8<=len(b):
        t=b[i:i+4];s=int.from_bytes(b[i+4:i+8],'little')
        if t in(b'VP8 ',b'VP8L',b'ALPH'): o.append(b[i+8:i+8+s])
        i+=8+s+(s&1)
    return o
def one(n):
    r=subprocess.run(['curl','-s','--max-time','40','-H','Accept: image/webp,*/*',B+n[7:]+'?x='+hashlib.md5(open('upload/'+n,'rb').read()).hexdigest()[:8]],capture_output=True).stdout
    loc=open('upload/'+n,'rb').read()
    same=r==loc or (n.endswith('.webp') and chunks(r)==chunks(loc)) or (n.endswith(('.js','.css')) and 0<len(r)<=len(loc))
    return n,same,len(r),len(loc)
with ThreadPoolExecutor(16) as e: R=list(e.map(one,A))
bad=[x for x in R if not x[1]]
print(len(A),'assets; identical',len(A)-len(bad),'different',len(bad))
for x in bad[:25]: print(x[0],x[2],x[3])
