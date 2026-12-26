# cur.py <json map file or -> : prints a query and variables that list one theme without gaps
import json,sys,base64
def cur(n): return base64.b64encode(json.dumps(n).replace('/','\\/').encode()).decode()
def q(themeid,names,step=60):
    n=sorted(names);c=[n[i] for i in range(step,len(n),step)]
    v={'c%d'%i:cur(x) for i,x in enumerate(c)}
    s='query('+','.join('$%s:String'%k for k in v)+'){t:theme(id:"gid://shopify/OnlineStoreTheme/%s"){z:files(first:100){...F}'%themeid+''.join('%s:files(first:100,after:$%s){...F}'%(k,k) for k in v)+'}}\nfragment F on OnlineStoreThemeFileConnection{nodes{filename checksumMd5}}'
    return s,v
if __name__=='__main__':
    m=json.load(open('md5_live_spare.json'))['l'] if sys.argv[2]=='l' else json.load(open('state.json'))
    s,v=q(sys.argv[1],m,int(sys.argv[3]) if len(sys.argv)>3 else 60);print(s);print(json.dumps(v))
