# MERIDIAN as a compact binary for the live model: columns of int16, base64 in a module
import mer,struct,base64,gzip,numpy as np
SK={'rebar'} 
MAT='pre conc slab glass brz galv steel lite liteoff white desk dark blind wood roof roof2 pv plank form rebar crane hoard cabin mud pave asph kerb line ground soil lawn nb1 nb2 nb3 win winon track cont fence'.split()
B=[];L=[];C=[]
u=lambda v:int(round(v*100))
for e in mer.E:
    g=e[1];s=(int(g[0])-1)*4+int(g[-1])-1;m=MAT.index(e[2])
    if e[0]=='b':
        a,d=e[3],e[4];q=[max(-32000,min(32000,u(v))) for v in a+d];B.append((m,s,q[0],q[1],q[2],max(1,q[3]-q[0]),max(1,q[4]-q[1]),max(1,q[5]-q[2])))
    elif e[0]=='l':L.append((m,s,*[u(v) for v in e[3]+e[4]],u(e[5]),u(e[6])))
    else:C.append((m,s,*[u(v) for v in e[3:]]))
B.sort(key=lambda r:(r[0],r[1],r[4],r[3],r[2]));L.sort();C.sort()
out=b''
for A in(B,L,C):
    a=np.array(A,dtype=np.int32);n=len(A);out+=struct.pack('<I',n)
    for k in range(a.shape[1]):
        c=a[:,k]
        out+=(c.astype(np.int16) if k<5 or A is not B else c.astype(np.uint16).view(np.int16)).tobytes()
T=[(int(t[0][0])*10+int(t[0][-1]),round(t[1],1),round(t[2],1),round(t[3],1),round(t[4],1),t[5],round(t[6],1)) for t in mer.T]
js='export const MAT='+repr(MAT).replace(' ','')+';export const TREES='+repr(T).replace(' ','').replace('(','[').replace(')',']')+';export const DATA="'+base64.b64encode(out).decode()+'";\n'
open('/home/user/neoncut-lab-shopify/src/vertex/assets__vx-model.js','w').write(js);print(len(B),len(L),len(C),len(out),len(js),len(gzip.compress(js.encode())))
