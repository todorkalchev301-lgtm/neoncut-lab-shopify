import re,os
M='mirror/';T='theme/'
def rd(p):
    q=T+p if os.path.exists(T+p) else M+p
    return open(q,encoding='utf-8').read()
def wr(p,s):
    os.makedirs(os.path.dirname(T+p),exist_ok=True); open(T+p,'w',encoding='utf-8').write(s)
def sub(s,a,b,n=1,what=''):
    c=s.count(a)
    assert c>=1 and (n is None or c==n),(what,a[:80],c)
    return s.replace(a,b)
