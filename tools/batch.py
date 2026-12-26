import json,sys
L=json.load(open('upload.list.json'));R=json.load(open('upload.res.json'));O=json.load(open('upload.order.json'))
for i in O[int(sys.argv[1]):int(sys.argv[2])]:
    u,n=R[i].split('/files/')[1].split('/'); print(L[i].replace('assets/','a/'),u,n[1:])
