import json
for r in json.load(open('batch.json')): print('{filename:"%s",body:{type:URL,value:"https://shopify-staged-uploads.storage.googleapis.com/tmp/104195031389/files/%s"}}'%(r[1],r[3]))
