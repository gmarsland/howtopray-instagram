import sys,json,csv,collections
sys.path.insert(0,'/tmp/w')
from build199 import *
CAP=int(sys.argv[1]) if len(sys.argv)>1 else 5
G=lambda k: 'c' if k in('cchair','chospital','ckitchen','clock','cpews') or k.startswith('cb') or k in('cduel','croster','cturn') else k.split('-')[0].lower()
rank={r['key']:int(r['place']) for r in csv.DictReader(open('/mnt/project-files/plan/film-map/ranking.csv'))}
S=json.load(open('/mnt/project-files/plan/posts/shop-youtube/calendar-2026-12-24.json'))
shop=collections.defaultdict(list)
for d,k in S['from_7_january'].items(): shop[k].append(datetime.fromisoformat(d))
for b in S['booked']: shop[b['key'][0]].append(datetime.fromisoformat(b['due_utc'][:16])+td(hours=11))
CHILD={'d-lunch','k-hen','y-gate','parent-bus','SF-parent','u-stone','sf-wallmen','k-rain'}-{'k-rain'}
GRIEF={'h-24','j-kerb','y-station'}
SELL={'l','i','sp','e','b','press'}
PAIR={'k-boy':'visit-bring','l-rain':'visit-ask','s-alps':'visit-say','s-liftdoors':'parent-bus'}
todo=[k for k in FF if k!='k-trees']+['l-rain','k-elephant']
sl.SKIP={'k-elephant','k-trees'}
_b=sl.busy; sl.busy=lambda:sorted(_b()+[(datetime(2027,1,3,18,15),'k-trees')])
B=sl.busy(); place=dict((k,t) for t,k in B)
new=sl.slots(len(todo)+10,CAP,3,datetime(2026,12,26,16,0))
line=sorted([(t,k) for t,k in B]+[(t,None) for t in new])
total=collections.Counter(G(k) for k in todo); left=collections.defaultdict(list)
for k in todo: left[G(k)].append(k)
for g in left: left[g].sort(key=lambda k:rank.get(k,150))
EARLY=['ep-nan','n-letters','ep-open','ep-willing','n-sea','ep-blind','ep-1904','n-birds']
res={'k-trees':datetime(2027,1,3,18,15)}
def ok(k,i):
    t=line[i][0]
    pv=[line[j][1] for j in(i-1,i-2) if j>=0 and line[j][1]]; nx=[line[j][1] for j in(i+1,) if j<len(line) and line[j][1]]
    if any(G(x)==G(k) for x in pv[:1]+nx): return False
    if len(pv)>1 and G(pv[1])==G(k): return False
    if any(abs((t-d).total_seconds())<7*86400 for d in shop.get(k,[])): return False
    if k in CHILD and any(abs((t-place[c]).total_seconds())<5*86400 for c in CHILD if c in place): return False
    if k in PAIR and PAIR[k] in place and abs((t-place[PAIR[k]]).total_seconds())<14*86400: return False
    if k in GRIEF and any(G(x) in SELL for x in pv[:1]+nx): return False
    if G(k) in SELL and any(x in GRIEF for x in pv[:1]): return False
    if k in GRIEF and any(abs((t-place[c]).total_seconds())<7*86400 for c in GRIEF if c in place): return False
    if k=='k-trees' and t>datetime(2027,1,12): return False
    if k in PAIR.values(): pass
    return True
def night(t): return 12.9<=t.hour+t.minute/60<=17 or t.hour>=21 or t.hour<5
for i,(t,k) in enumerate(line):
    if k: continue
    if not any(left.values()): break
    ch=None
    for e in EARLY:
        if e in res: continue
        if ok(e,i): ch=e;break
    if not ch:
        def score(g):
            r=len(left[g])/total[g]
            if g=='s': r+=.12 if night(t) else -.12
            if g in('l','i','p','sp') and 11<=t.hour<=14: r+=.05
            return r
        for g in sorted([g for g in left if left[g]],key=score,reverse=True):
            c=[k for k in left[g] if ok(k,i)]
            if c: ch=c[0];break
    if not ch: continue
    left[G(ch)].remove(ch); res[ch]=t; place[ch]=t; line[i]=(t,ch)
print('left',{g:v for g,v in left.items() if v}); print(len(res),min(res.values()),max(res.values()))
if __name__=='__main__':
    seq=[(t,k) for t,k in line if k and t>=datetime(2026,12,26,12)]
    day=collections.defaultdict(list)
    for t,k in seq: day[t.strftime('%m-%d')].append(t.strftime('%H:%M')+' '+('*' if k in res else '')+k)
    for d in sorted(day): print(d,' '.join(day[d]))
    json.dump({k:t.isoformat() for k,t in res.items()},open('/tmp/w/place199.json','w'),indent=0)
