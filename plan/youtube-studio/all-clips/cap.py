import json,re
F=json.load(open('/tmp/w/ytfiles.json'));L=json.load(open('log/posts.json'))
P={}
for p in L:
    if p['channel']=='instagram' and p['key'] in F and p['status'] in('sent','scheduled'): P[p['key']]=p
