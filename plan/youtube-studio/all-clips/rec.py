import json,re,sys
from datetime import datetime as D,timedelta as td
f='/tmp/claude-tool-results/a3bdac7c-1a97-5b25-b053-641c2fbde41b/mcp-Buffer-list_posts-dzrogvsesami-46d5a8b5.txt'
E=json.loads(json.load(open(f))[0]['text'])['edges'];E=[e['node'] for e in E]
print(len(E),set(e['status'] for e in E))
L=json.load(open('log/posts.json'));mp='plan/youtube-studio/meta.json';M=json.load(open(mp))
C={c['utc'][:16]:c for c in json.load(open('/tmp/w/chain.json'))}
ids={p['buffer_post_id']:p for p in L}
n=ch=0
for e in E:
    due=e['dueAt'][:16]+'Z'
    p=ids.get(e['id'])
    if p:
        if p['due_at']!=due: p['due_at']=due;ch+=1
    else:
        c=C[e['dueAt'][:16]]; k=c['key']; m=M[k]
        assert e['assets'][0]['id']==c['asset'],k
        assert 'Keep seeing your doctor.' in e['text']
        q=dict.fromkeys(L[0].keys()); q.update(key=k,channel='youtube',due_at=due,status='scheduled',buffer_post_id=e['id'],asset=c['asset'],film='',caption=e['text'],hashtags=re.findall(r'#\w+',e['text']),numbers={'48h':None,'7d':None},url=None)
        L.append(q);n+=1
        m['by']='buffer';m['desc']=e['text'];m['buffer_post_id']=e['id']
        t=D.fromisoformat(e['dueAt'][:16])+td(hours=11);m['melbourne']=t.strftime('%b %-d, %Y %-I:%M %p')
for k,v in {'s-armchair':'Jan 20, 2027 4:30 AM','ep-open':'Jan 15, 2027 6:30 PM'}.items(): M[k]['melbourne']=v
print('new',n,'changed',ch)
json.dump(L,open('log/posts.json','w'),indent=1,ensure_ascii=False);json.dump(M,open(mp,'w'),indent=1,ensure_ascii=False)
# which stay with Buffer after the trial
b=sorted((p['due_at'],p['key'],p['buffer_post_id']) for p in L if p['channel']=='youtube' and p['status']=='scheduled' and p['due_at']>'2027-01-06T14:54')
keep=[];last=None
pref={'DOWN70','FIVE','AWAKE90','real-recording-1','m-29','sf-arms','m-04'}
for d,k,i in b:
    t=D.fromisoformat(d[:16])
    if (k in pref or k.startswith('SF-') and k!='SF-story' or d>'2027-01-19T12') and (last is None or t-last>=td(hours=24,minutes=5)): keep.append((d,k));last=t
hand=[(d,k,i) for d,k,i in b if (d,k) not in keep]
print('stay',len(keep),keep);print('hand',len(hand),hand)
json.dump(dict(stay=keep,hand=hand),open('/tmp/w/after_trial.json','w'))
# whole check
import importlib;sys.path.insert(0,'/tmp/w');import slots as sl
B=[x for x in sl.busy() if x[0]>D(2026,12,26,14)]
for i,(t,k) in enumerate(B):
    w=[y for y in B if t<=y[0]<t+td(hours=24)]
    if len(w)>5: print('6:',t,[y[1] for y in w])
    if i and t-B[i-1][0]<td(hours=3): print('gap',B[i-1],t,k)
print(len(B),B[-1])
