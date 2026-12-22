"""Builds evening.html (tonight's prayer) and the calendar files, from the list below.
The verses are read from the Berean Standard Bible file (bsb.json), never typed. Night 1 is 24 December 2026; then every 30 nights again."""
import json,re,datetime,sys,html
BSB=sys.argv[1] if len(sys.argv)>1 else '/tmp/dl/bsb/BSB.json'
B={b['name']:{c['chapter']:{v['verse']:v['text'] for v in c['verses']} for c in b['chapters']} for b in json.load(open(BSB))['books']}
SITE='https://howtoprayforthesickandexpectamiracle.com'
NAMES={'Psalm':'Psalms','1 Peter':'I Peter','3 John':'III John'}
# reference, the words to use (checked to be in the verse; '' = the whole verse), the prayer
N=[
('Luke 4:40','','Lord Jesus, it is evening, and I bring You {}. Lay Your hands on them, and heal them.'),
('Mark 2:3','','Lord Jesus, I cannot carry {} by myself. I bring them to You. Heal them.'),
('Luke 5:20','','Lord Jesus, I come to You for {} tonight. I trust You. Please heal them.'),
('Matthew 8:8','But just say the word, and my servant will be healed.','Lord Jesus, You are not too far away. Say the word over {}.'),
('Mark 1:41','','Lord Jesus, You are willing. Reach out Your hand to {} tonight.'),
('Psalm 147:3','','Father, heal what hurts in {}, the part we can see and the part we cannot.'),
('Mark 9:24','','Lord, I do believe. Help the part of me that does not. Heal {}.'),
('Isaiah 41:10','','Father, hold {} up tonight. Take the fear, and give them strength.'),
('Matthew 11:28','','Lord Jesus, {} is tired. Give them real rest tonight.'),
('Jeremiah 17:14','','Lord, heal {}, and they will be healed. You are our praise.'),
('Psalm 23:4','Even though I walk through the valley of the shadow of death, I will fear no evil, for You are with me','Lord, walk beside {} tonight. Do not let them feel alone.'),
('Acts 10:38','Jesus went around doing good and healing all who were oppressed by the devil, because God was with Him.','Lord Jesus, You went to the ones who suffered. Come to {} tonight.'),
('Hebrews 13:8','','Lord Jesus, You have not changed. What You did then, please do now, for {}.'),
('James 5:16','pray for each other so that you may be healed.','Father, I am praying for {}, as You asked. Please heal them.'),
('Psalm 41:3','','Lord, be close to {} in their bed tonight. Lift them up from it.'),
('Mark 5:36','“Do not be afraid; just believe.”','Lord Jesus, take away my fear for {}. I trust You with them.'),
('Psalm 46:1','God is our refuge and strength, an ever-present help in times of trouble.','God, be the help that {} needs tonight, in the middle of it.'),
('John 14:27','Do not let your hearts be troubled; do not be afraid.','Lord Jesus, give {} Your peace, and a quiet night.'),
('3 John 1:2','I pray that in every way you may prosper and enjoy good health','Father, I ask for good health for {}, in every part of the body.'),
('Philippians 4:6','','Father, thank You for {}. Here is what I am asking: please heal them.'),
('Isaiah 53:5','by His stripes we are healed.','Lord Jesus, You were hurt for {}. By Your wounds, heal them.'),
('Psalm 34:18','','Lord, be near to {} tonight, and near to everyone who loves them.'),
('Lamentations 3:22-23','','Father, thank You for bringing {} through today. Be kind to them again tomorrow.'),
('Luke 7:13','','Lord Jesus, You see our tears for {}. Have compassion on us, and heal them.'),
('Romans 8:26','the Spirit helps us in our weakness.','Holy Spirit, I have no words left for {}. Please pray with me.'),
('Psalm 107:20','He sent forth His word and healed them','Lord, send Your word to {} tonight, and heal them.'),
('Psalm 73:26','','God, when the body of {} is weak, be their strength.'),
('Matthew 9:36','When He saw the crowds, He was moved with compassion for them','Lord Jesus, look at {} the way You looked at them. Have compassion.'),
('Psalm 145:18','','Lord, I am calling on You for {}. Thank You that You are near.'),
('Numbers 6:24-26','','Lord, bless {} and keep them. Look on them with kindness, and give them peace.'),
]
assert len(N)==30
def verse(ref,part):
    m=re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$',ref); b=NAMES.get(m[1],m[1]); a=int(m[3]); z=int(m[4] or a)
    t=' '.join(B[b][int(m[2])][n] for n in range(a,z+1))
    if part:
        assert part in t,(ref,part,t); t=part
    t=t.strip()
    if t[0] in '‘' : t=t.strip('‘’')
    if t[0]=="“" and t[-1]=="”" and t.count("“")==1: t=t[1:-1]
    if t.count('“')<t.count('”'): t='“'+t if False else t.replace('”','')
    if t[-1] in ',;' : t=t[:-1]+'.'
    if t[-1] not in '.!?”': t+='.'
    # inside our own quotation marks, the speech marks become single
    return t.replace('“','‘').replace('”','’')
L=[]
for ref,part,pr in N: L.append([ref.replace('-','–'),verse(ref,part),pr])
# the calendar files: 30 events, each one coming back every 30 nights, at a time without a time zone, so it is the phone's own evening
def esc(s): return s.replace('\\','\\\\').replace(';','\\;').replace(',','\\,').replace('\n','\\n')
def fold(l):
    out=[];b=l.encode()
    while len(b)>73:
        k=73
        while (b[k]&0xC0)==0x80: k-=1
        out.append(b[:k]); b=b' '+b[k:]
    out.append(b); return b'\r\n'.join(out)
D0=datetime.date(2026,12,24)
# Off since 23 December 2026: the prayers in N wait for Graham's yes. Until then the calendar files carry the Bible verse only,
# and the page has no calendar buttons (they are in evening.src.html before commit d5c0caa3). True puts the prayers back.
PRAYERS=False
def ics(hm):
    x=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//How to Pray for the Sick//Evening prayer//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Evening prayer for someone sick','NAME:Evening prayer for someone sick','X-APPLE-CALENDAR-COLOR:#d6b668','COLOR:goldenrod','REFRESH-INTERVAL;VALUE=DURATION:P7D']
    for i,(ref,v,p) in enumerate(L):
        d=(D0+datetime.timedelta(days=i)).strftime('%Y%m%d'); pr=p.replace('{}','the one I love')
        h,m=int(hm[:2]),int(hm[2:]); e=h*60+m+5
        x+=['BEGIN:VEVENT',f'UID:evening-{i+1:02d}-{hm}@howtoprayforthesickandexpectamiracle.com','DTSTAMP:20261223T010000Z','SEQUENCE:1',f'DTSTART:{d}T{hm}00',f'DTEND:{d}T{e//60:02d}{e%60:02d}00','RRULE:FREQ=DAILY;INTERVAL=30','SUMMARY:'+esc('Pray for them: '+(pr.split('. ')[0].rstrip('.')+'.' if PRAYERS else ref)),
            'DESCRIPTION:'+esc(f'“{v}”\n{ref}'+(f'\n\nSay it out loud, with their name:\n{pr}\nAmen.\n\nTonight on the page: {SITE}/evening' if PRAYERS else f'\n\n{SITE}/evening')),f'URL:{SITE}/evening','TRANSP:TRANSPARENT','CLASS:PRIVATE','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Pray for them','END:VALARM','END:VEVENT']
    x.append('END:VCALENDAR'); return b'\r\n'.join(fold(l) for l in x)+b'\r\n'
TIMES=['1800','1900','2000','2030','2100','2200']
for t in TIMES: open(f'{t}.ics','wb').write(ics(t))
s=open('evening.src.html').read()
for k,v in {'/*NIGHTS*/':json.dumps(L,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')}.items():
    assert s.count(k)==1,k; s=s.replace(k,v)
open('evening.html','w').write(s)
for r in L: print(r[0],'|',r[1],'|',r[2])
