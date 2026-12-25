import json
from datetime import datetime,timedelta as td
L=json.load(open('/home/claude/ig/log/posts.json')); M=json.load(open('/home/claude/ig/plan/youtube-studio/meta.json'))
SKIP=set()
O=td(hours=11)
def busy():
    b=[]
    for p in L:
        if p['channel']=='youtube' and p['status'] in('scheduled','sent'): b.append((datetime.fromisoformat(p['due_at'].replace('Z','')[:16])+O,p['key']))
    for k,v in M.items():
        if v.get('melbourne') and v.get('by')!='buffer' and not k.startswith("wide") and k not in SKIP: b.append((datetime.strptime(v['melbourne'],'%b %d, %Y %I:%M %p'),k))
    return sorted(set(b))
def slots(n,cap=5,gap=3.0,start=datetime(2026,12,26,12,0)):
    B=[t for t,_ in busy()]; new=[]
    d=datetime(2026,12,26)
    pref=['12:30','18:15','22:30','7:30','10:00','15:15','9:15','13:30','11:20','14:15','19:15','21:15','6:00','4:30','16:30','17:15','20:15','8:15','23:30']
    while len(new)<n:
        for t in pref:
            h,m=map(int,t.split(':'));x=d+td(hours=h,minutes=m)
            if x<start: continue
            if any(abs((x-b).total_seconds())<gap*3600 for b in B): continue
            al=sorted(B+[x])
            if any(sum(1 for a in al if s<=a<s+td(hours=24))>cap for s in al if x-td(hours=24)<s<=x): continue
            B.append(x);new.append(x)
        d+=td(days=1)
    return sorted(new)[:n]
if __name__=='__main__':
    from collections import Counter
    for cap,gap in((5,3),(6,3),(7,2.5),(8,2.5)):
        s=slots(199,cap,gap);c=Counter(x.date() for x in s);print(cap,gap,s[0],s[-1]);
        if cap==5: print({str(k)[5:]:v for k,v in sorted(c.items())})
