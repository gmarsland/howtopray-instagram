import json,sys
sys.path.insert(0,'/tmp/w')
from datetime import datetime as D,timedelta as td
import slots as sl
C=json.load(open('/tmp/w/chain.json'))
B=dict((k,t) for t,k in sl.busy())
for c in C:
    if c['key']=='s-armchair': c.update(key='m-04',post=next(x['buffer_post_id'] for x in sl.L if x['key']=='m-04' and x['channel']=='youtube'),asset=None,ytfile=None)
for c in C: B[c['key']]=D.fromisoformat(c['new'])
B['s-armchair']=D(2027,1,20,4,30);B['parent-bus']=D(2027,1,14,18,15);B['ep-open']=D(2027,1,15,18,30)
al=sorted((t,k) for k,t in B.items() if t>D(2027,1,6))
for t,k in al:
    w=[(str(a)[5:16],b) for a,b in al if t<=a<t+td(hours=24)]
    if len(w)>5: print('6:',w)
for (a,x),(b,y) in zip(al,al[1:]):
    if (b-a)<td(hours=3): print('gap',x,y,a,b)
S=json.load(open('/mnt/project-files/plan/posts/shop-youtube/calendar-2026-12-24.json'))
for d,k in S['from_7_january'].items():
    if k in B and abs((B[k]-D.fromisoformat(d)).total_seconds())<6.9*86400: print('shop near',k,d,B[k])
json.dump(C,open('/tmp/w/chain.json','w'),indent=0)
print(len(C),len([c for c in C if not c['post']]),[ (c['key'],c['utc'],c['post']) for c in C if c['post']])
