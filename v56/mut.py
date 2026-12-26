# mutations for the uploaded files, 50 per call: python3 v56/mut.py <part>
import json,sys
R=json.load(open('/home/user/neoncut-lab-shopify/v56/batch.json'));k=int(sys.argv[1]);n=int(sys.argv[2]) if len(sys.argv)>2 else 50
print(len(R));print(''.join('{f:"%s",u:"%s"}'%(r[1].replace('assets/',''),r[3].replace('/f','|f')) if 0 else '%s %s\n'%(r[1],r[3]) for r in R[k*n:k*n+n]))
