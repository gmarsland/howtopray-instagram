import json,sys
from datetime import datetime as D,timedelta as td
sys.path.insert(0,'/tmp/w')
import slots as sl
B=dict((k,t) for t,k in sl.busy())
BF=json.load(open('/mnt/project-files/plan/posts/schedule-2026-12-24/buffer-files.json'))
import cap
chain=[];bad=[]
d=D(2027,1,13,21,30)
while d<D(2027,3,2,3):
    c=[(abs((t-d).total_seconds()),k,t) for k,t in B.items() if abs((t-d).total_seconds())<4*3600 and t.hour in(22,)]
    if not c: print('none near',d)
    else:
        _,k,t=min(c); chain.append((k,t,d))
    d+=td(hours=24,minutes=5)
nb=dict(B)
for k,t,n in chain: nb[k]=n
al=sorted(nb.values())
w=[(s,sum(1 for a in al if s<=a<s+td(hours=24))) for s in al if s>D(2027,1,10)]
print(max(x[1] for x in w),min((b-a).total_seconds()/3600 for a,b in zip(al,al[1:]) if a>D(2027,1,10)))
def find(o,k):
    r=[]
    if isinstance(o,dict):
        for a,b in o.items():
            if a==k: r.append(b)
            else: r+=find(b,k)
    return r
out=[]
for k,t,n in chain:
    p=next((x for x in sl.L if x['key']==k and x['channel']=='youtube'),None)
    f=find(BF,k); a=cap.P[k]['asset'] if k in cap.P else None
    out.append(dict(key=k,new=n.isoformat()[:16],utc=(n-td(hours=11)).isoformat()[:16]+':00Z',post=p and p['buffer_post_id'],asset=a,bf=f,ytfile=cap.F.get(k)))
    print(k,n.isoformat()[5:16],p and p['buffer_post_id'],a,str(f)[:170], cap.F.get(k))
json.dump(out,open('/tmp/w/chain.json','w'),indent=0)
