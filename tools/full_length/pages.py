"""python3 pages.py  -> /home/user/podcast-src/words/NN.json : the corrected words of each episode by chapter, its checked verses, and its film on YouTube."""
import json,re,pathlib
from words import join
YT={22:'MrSmL35sxvA',17:'OBm2hULmnfk',8:'Q_OSqPqCme0',2:'dPPlAiEBBtU',5:'67yRl6Xk1Ss',12:'wpWBb_MmySQ',11:'0VUzMLdNQ-s',7:'kH0ffYVbuWI',16:'KtmyS-cDxQY',1:'wQhS--w1B1U',14:'DCKV1sXoz1M',9:'oZoutc2Ynto',13:'o6DYhZnoZPY',10:'CA6o1hHC1aw',18:'QHpmrJ7raOo',21:'tJpWE0JcRxw',15:'xkPjH3NXo0U',23:'9lKSkBG76K8'}
f=pathlib.Path('yt.json')
if f.exists(): YT.update({int(k):v for k,v in json.load(open(f)).items()})
DAY={22:'2026-12-23',17:'2026-12-24',8:'2026-12-25',2:'2026-12-26',5:'2026-12-27',12:'2026-12-28',11:'2026-12-29',7:'2026-12-30',16:'2026-12-31',1:'2027-01-02',14:'2027-01-04',9:'2027-01-06',13:'2027-01-08',10:'2027-01-10',18:'2027-01-13',21:'2027-01-15',15:'2027-01-17',23:'2027-01-20',3:'2027-01-22',19:'2027-01-24',4:'2027-01-27',20:'2027-01-29',24:'2027-01-31',6:'2027-02-03'}
O=pathlib.Path('/home/user/podcast-src/words');O.mkdir(exist_ok=True);tot=0
for n in range(1,25):
    P=json.load(open(f'ep/{n:02d}.json'));dur,a=join(n)
    S=[(0,'Graham, in his own voice')]+[(c['t'],c['title']) for c in P['chapters']]+[(P['close'],'Graham, in his own voice')]
    out=[]
    for i,(t,h) in enumerate(S):
        t1=S[i+1][0] if i+1<len(S) else 1e9;w=[x for x in a if t<=x[0]+.02<t1] if i else [x for x in a if x[0]+.02<t1]
        ps=[];c=[]
        for k,x in enumerate(w):
            c.append(x[2]);nx=w[k+1] if k+1<len(w) else None
            if nx is None or (x[2][-1:] in '.?!”' and (len(c)>=70 or (len(c)>=45 and nx[0]-x[1]>.5))): ps.append(' '.join(c));c=[]
        if len(ps)>1 and len(ps[-1].split())<14: z=ps.pop();ps[-1]+=' '+z
        out.append({'t':round(t,1),'title':h,'words':ps})
    assert sum(len(p.split()) for c in out for p in c['words'])==len(' '.join(x[2] for x in a).split()),n
    v=[];seen=set()
    for q in P['verses']:
        if q['ref'] in seen: continue
        seen.add(q['ref']);v.append({'text':q['text'],'ref':q['ref']})
    d={'chapters':out,'verses':v}
    if YT.get(n): d['film']={'id':YT[n],'from':DAY[n]+'T04:00:00+11:00'}
    json.dump(d,open(O/f'{n:02d}.json','w'),ensure_ascii=False,indent=1);tot+=len(a)
print(tot,'words')
