import sys,json,re,csv
sys.path.insert(0,'/tmp/w')
from cap import *
import slots as sl
from datetime import datetime,timedelta as td
mp='/home/claude/ig/plan/youtube-studio/meta.json'
M=json.load(open(mp))
for k in list(M):
    if M[k].get('batch')=='all-clips' and not M[k].get('id'): del M[k]
M.pop('_x',None)
if M['l-rain'].get('id') is None: M['l-rain']['melbourne']=None
sl.M=M
FF=dict(F); 
TITLE={
'k-seesaw':'Feeling alone? A prayer for somebody who is lonely','ep-1879':'Carrie Judd, Sarah Mix and one letter: a prayer for healing in 1879','ep-425':'Healing in the early church: Paulus could not stand still',
'ep-700':'He had never said a word. Then a bishop prayed for him','y-gate':'A prayer for a sick daughter, small or grown (Mark 5)','y-catch':'So where is the catch? A fair question about Jesus',
'd-shadows':'The thief on the cross had only hours left, and he asked','d-digger':'He has dug graves all his life. Now he grows tomatoes','ep-rome':'She whispers it through a window. Then look at the street',
'ep-203':'Perpetua, in the year 203: a young mother in prison','o-phones':'Who do I ask to pray for me? A whole wall of telephones','o-whale':'Can these bones live? He dusts the same ones every night',
'd-lunch':'Jesus and the girl who got up: he thought of her lunch (Mark 5)','sf-ear':'Malchus and the ear: who heals what a friend of His cut off?','sf-jar':'The woman at the well: who brought the whole town out?',
'sf-ticket':'Will Jesus turn me away? How long do I have to wait here?','sf-sheep':'Moses and the burning bush: did he want to go? Not at all','b-dawn':'Where does the light come from? Not from the book',
'd-source':'Blood and water: where does the stream come from? (John 19:34)','k-trees':'Is it too late now? They were thrown out with the rubbish','sf-officer':'Somebody you love is sick? So was his (Matthew 8:5)'}
SENT={'k-seesaw':('Alone after Christmas? A prayer for somebody who is lonely.','A prayer for somebody who is lonely.')}
def words(k):
    c=P[k]['caption']; 
    for a,b in [SENT[k]] if k in SENT else []: c=c.replace(a,b)
    ps=c.strip().split('\n\n'); tags=ps[-1].split() if ps[-1].startswith('#') else []
    if tags: ps=ps[:-1]
    first=ps[0]; t=TITLE.get(k) or first.rstrip('.').strip()
    if first.endswith('?') : t=TITLE.get(k) or first
    if '. ' in t and False: pass
    body='\n\n'.join(ps if k in TITLE else ps[1:])
    body=re.sub(r'\nUS\$25 until[^\n]*','',body)
    body=body.replace('Tag them.','Send it to them.').replace(' this week?','?').replace(' this week:',':').replace('ask your small group:','ask your small group:')
    body=re.sub(r' (one person) this week\.',r' \1 today.',body).replace('Tell them this week.','Tell them today.')
    out=[]
    for ln in body.split('\n'):
        out.append(ln)
        if re.search(r'\.(shop|com)(/\S*)?$',ln) and 'type this' not in ln.lower() and 'findahelpline' not in ln: out.append('(A link does not open in a Short, so please type it in.)')
    body='\n'.join(out)
    if 'Keep seeing your doctor' not in body: body+=' Keep seeing your doctor.' if body.endswith('AI.') else '\n\nKeep seeing your doctor. Film made with AI.'
    tg=[x for x in tags if 'christmas' not in x.lower() and x.lower() not in('#jesus','#reels')][:3]
    return t,body+'\n\n'+' '.join(tg)
if __name__=='__main__':
    old={v['title'].lower() for v in M.values()}
    import collections
    seen=collections.Counter(words(k)[0].lower() for k in FF)
    for k in FF:
        t,d=words(k)
        if len(t)>95 or t.lower() in old or seen[t.lower()]>1 or re.search('christmas|US\\$|this week',t+d,re.I): print(k,len(t),t,[l for l in d.split('\n') if re.search('christmas|US\\$|this week',l,re.I)])
    for k in ('e-tea','ep-1879','l-bird','h-24','k-seesaw','b-rail'): print('##',k,*words(k),sep='\n')
    for k in 'd-lunch o-whale ep-203 sf-jar sf-sheep sf-officer d-source sf-ear'.split(): print('..',k,P[k]['caption'].split('\n\n')[:3])
