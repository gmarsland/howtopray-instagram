import sys;sys.argv=['x','5']
sys.path.insert(0,'/tmp/w')
import itertools
from assign import *
end=[datetime(2027,3,1,12,30),datetime(2027,3,1,18,15),datetime(2027,3,1,22,30),datetime(2027,3,2,4,30)]
tail=['sf-ticket','y-station','b-steps','h-23']
cur={k:t for k,t in place.items() if k not in tail}
def setl(d):
    line[:]=sorted((t,k) for k,t in d.items()); place.clear(); place.update(d)
def good(d,ks):
    setl(d)
    for k in ks:
        t=d[k]; me=place.pop(k); r=ok(k,line.index((t,k))); place[k]=me
        if not r: return False
    return True
best=[]
end=[e for e in end+[datetime(2027,3,2,7,30),datetime(2027,3,2,12,30),datetime(2027,3,2,18,15)] if e not in cur.values()]
free=list(end)
for k in tail:
    done=False
    for x in [None]+sorted((x for x in res if x not in tail and res[x]>datetime(2027,1,28)),key=lambda x:-res[x].timestamp()):
        for e in free:
            d=dict(cur)
            if x: d[k]=d[x];d[x]=e
            else: d[k]=e
            if good(d,[k]+([x] if x else [])):
                cur=d;free.remove(e);best.append((d[k],k));done=True
                if x: best.append((e,x)); res[x]=e
                res[k]=d[k]; break
        if done: break
    assert done,k
for t,k in best: res[k]=t
for k in list(res): res[k]=cur[k]
print(len(res),len(set(res.values())),max(res.values()))
good(cur,list(res)) or print('CHECK',[k for k in res if not good(cur,[k])],[(k,t) for k,t in res.items() if list(res.values()).count(t)>1])
al=sorted([t for t,k in B if k not in res]+list(res.values()))
print('max24',max(sum(1 for a in al if s<=a<s+td(hours=24)) for s in al if s>datetime(2026,12,27)),'mingap',min((b-a).total_seconds()/3600 for a,b in zip(al,al[1:]) if a>datetime(2026,12,26,12)))
rel=lambda k: 'eOH8rtU05f4' if G(k) in('l','i') else 'INw7RxGXO6E'
n=0
for k,t in res.items():
    t_=t.strftime('%b %-d, %Y %-I:%M %p')
    if k in M and k in('k-elephant','l-rain'):
        M[k]['melbourne']=t_;continue
    ti,d=words(k)
    assert 'US$' not in ti+d and 'Keep seeing your doctor' in d and len(ti)<=100
    M[k]=dict(title=ti,desc=d,melbourne=t_,file=FF[k],by='studio',related=rel(k),id=None,batch='all-clips');n+=1
ts=[v['title'].lower().strip('.?! ') for v in M.values() if v.get('title')]
print('added',n,'dupe',[x for x in ts if ts.count(x)>1])
import os
print('missing files',[k for k in res if not os.path.exists('/home/claude/ig/'+M[k]['file'])][:5])
json.dump(M,open(mp,'w'),indent=1,ensure_ascii=False)
