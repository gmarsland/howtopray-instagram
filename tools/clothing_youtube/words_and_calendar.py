import re,json,shutil,os,sys,subprocess
from datetime import date,timedelta
M='/mnt/project-files/shop-reels/somebody-told-me/moving/'
R='/home/user/howtopray-instagram/';O=R+'media/clothing-youtube/somebody-told-me/'
END="Jesus is the healer. Nothing sold here is a promise of healing. Keep seeing your doctor.\nThe people, places and song are made with AI. The clothes and their words are the ones in the shop."
# One ask on every film (plan/strategy.md). Scene 12 already asks in its first line.
def ask(meta):
    for k,v in meta.items():
        if k=='12': continue
        a='Send this to someone who is sitting beside a bed.' if k in ('07','08','09','10') else 'Send this to the one who told you.'
        v['desc']=v['desc'].replace(END,a+'\n\n'+END)
    return meta
TAGS="#jesusisthehealer #christianclothing #christiantshirts #prayforthesick #christianstreetwear"
NAME={'01':('Christian T-shirt: It is finished','The T-shirt','tees','Who told you about Jesus? A friend, a parent, a stranger?'),
'02':('Christian hoodie: the same yesterday, today and forever','The hoodie','hoodies','What is the best thing you have read on the back of somebody\'s shirt?'),
'03':('Christian T-shirt: Taking Jesus at His word','The T-shirt','tees','Who told you? Write their name here.'),
'04':("Women's Christian T-shirt: Jesus is the healer",'The T-shirt','tees','Where would you wear yours first?'),
'05':('Christian hoodie: At the name of Jesus','The hoodie','hoodies','Which song do you always sing out loud?'),
'06':('Christian hoodie: Jesus is the healer','The hoodie','hoodies','Who would you ask to sit there?'),
'07':('Candle: Your word is a lamp to my feet','The candle','gifts','Who is awake tonight that you would send this to?'),
'08':('Card for someone who is sick: Praying for you','The card','gifts','What is the kindest thing somebody brought you when you were sick?'),
'09':('How to pray for the sick, page by page','The book','pray','Who would you pray for first?'),
'10':('When your child is sick','The podcast','pray','What would you say to a parent who is frightened tonight?'),
'11':('Five words anyone can say','The hoodie','pray','Has a stranger ever prayed for you? What happened next?'),
'12':("Women's Christian T-shirt: Moved with compassion",'The T-shirt','tees','Who came to see you? Write their name here.'),
'13':('The free audiobook','The audiobook','pray','Who would you play this for?'),
'14':('Christian jumper: Heal the sick','The jumper','hoodies','Who is the first person you would tell?'),
'15':('Christian jumper: I am willing','The jumper','hoodies','Where will you wear yours?'),
'16':('Christian hoodie: Fix our eyes on Jesus','The hoodie','hoodies','Who is coming with you?'),
'17':('Christian jumper: Greater things than these','The jumper','hoodies','What do you never get tired of saying?'),
'18':('Everything in one code','The clothes','films','Every square is somebody. Who is yours?')}
PL={'films':'Start here: Somebody Told Me','tees':'T-shirts','hoodies':'Hoodies and jumpers','gifts':'Gifts for someone who is sick','pray':'Learn to pray for someone who is sick'}
t=open(M+'posts.md').read();meta={}
for m in re.finditer(r'^## (\d+)\. (.+?)\n(.*?)(?=^## |^Notes)',t,re.S|re.M):
    n=m[1].zfill(2);g=lambda k:re.search(r'^- '+k+r': (.+)$',m[3],re.M)[1].strip()
    sub,noun,pl,q=NAME[n];free=n in('09','10','13','11')
    base=m[2].split('? Right')[0]+('?' if '? Right' in m[2] else '')
    what=g('What it shows');addr=re.sub(r'[?&]utm_.*','',g('Address').replace('?utm','?utm'))
    addr=addr.rstrip('/?')
    if n=='11': line=f"The free prayer: {addr}\nThe shop: https://jesusisthehealer.shop"
    elif n in('09','10','13'): line=f"{what}: {addr}\nThe shop: https://jesusisthehealer.shop"
    else: line=f"{what}: {addr}\nA free prayer: https://howtoprayforthesickandexpectamiracle.com/pray"
    title=f"{base} | {sub}";assert len(title)<=95,title
    meta[n]=dict(title=title,desc=f"{g('Caption')}\n\nTo open the shop, tap our name and then the first link.\n\n{line}\n\n{END}\n\n{TAGS}",
      parts=[n+'.mp4'],list=PL[pl],comment=f"{q}\n\nThe shop is the first link on our channel. Tap our name.",cover=n+'.jpg')
    subprocess.run(['cp',f'/tmp/w/cv/{n}.jpg',O+n+'.jpg'],check=True)
U=lambda c,p='',src='https://jesusisthehealer.shop/':f"{src}{p}{'&' if '?' in p else '?'}utm_source=youtube-shop&utm_medium=video&utm_content={c}"
meta['wide']=dict(title='Somebody Told Me | The film from JESUS is the healer.',parts=['wide.mp4'],list=PL['films'],cover='wide.jpg',
 comment="Who told you about Jesus?\n\nThe clothes in this film: https://jesusisthehealer.shop",
 desc=f"""Somebody told you about Jesus. Who will you tell?

See the clothes in this film: {U('film-wide')}

Every square of the code is somebody. Scan the one on the screen with your phone and the shop opens.

The original hoodie, navy: {U('film-wide-hoodie','shop/hoodie?g=heavyweight-hoodie--jesus-is-the-healer&c=navy')}
Women's T-shirt, pink: {U('film-wide-tee','shop/t-shirt?g=womens-relaxed-t-shirt--jesus-is-the-healer&c=pink')}
T-shirt, white, It is finished: {U('film-wide-finished','shop/t-shirt?g=heavyweight-t-shirt--it-is-finished&c=white')}
Jumper, white, I am willing: {U('film-wide-willing','shop/premium-crew-jumper?g=premium-crew-jumper--i-am-willing&c=white')}
Gifts for someone who is sick: {U('film-wide-gifts','gifts-for-someone-who-is-sick')}

If you know someone who is sick, there is a prayer you can pray with them today. It is free: https://howtoprayforthesickandexpectamiracle.com/pray?utm_source=youtube-shop&utm_medium=video&utm_content=film-wide

{END}

{TAGS}""")
short=lambda cap:f"{cap}\n\nTo open the shop, tap our name and then the first link.\n\nThe clothes in this film: https://jesusisthehealer.shop\nA free prayer: https://howtoprayforthesickandexpectamiracle.com/pray\n\n{END}\n\n{TAGS}"
meta['90']=dict(title='Who told you about Jesus? | Somebody Told Me',desc=short("One singer asks, and the choir answers. Every square of the code is somebody. Who is yours?"),parts=['90.part0','90.part1'],list=PL['films'],cover='01.jpg',comment="Who told you? Write their name here.\n\nThe shop is the first link on our channel. Tap our name.")
meta['30']=dict(title='Somebody told you. Who will you tell? | Christian clothing',desc=short("Think of the person who told you about Jesus. Now think of one who has not heard."),parts=['30.part0'],list=PL['films'],cover='15.jpg',comment="Who will you tell first?\n\nThe shop is the first link on our channel. Tap our name.")
subprocess.run(['cp','/tmp/w/wide.mp4',O],check=True);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/w/w5.png','-vf','scale=1280:720','-q:v','2',O+'wide.jpg'],check=True)
for k,v in meta.items(): v['size']=sum(os.path.getsize(O+p) for p in v['parts'])
# calendar: one a day at noon US Eastern, never on a day the same film is on another channel
q=json.load(open('/tmp/q.json'));items=q if isinstance(q,list) else sum([v for v in q.values() if isinstance(v,list)],[])
nm={'bench':'06','disco':'04','laundry':'01','prayer':'11','roses':'12','falls':'15','arcade':'02','greeting':'08','bumper':'14','stage':'16','candle':'07','balls':'03','listen':'13','pottery':'05','film-90':'90','film-30':'30'}
busy={}
for i in items:
    if str(i.get('id','')).startswith('clothing-') and i.get('day'):
        k=i['id'][9:].replace('-short','')
        if k in nm: busy.setdefault(nm[k],set()).add(str(i['day'])[:10])
busy.setdefault('wide',set()).update(busy.get('90',()))
start=date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else date(2026,12,24)
order=['wide','04','06','01','15','11','12','90','14','07','02','16','08','03','17','30','09','05','10','13','18'];cal=[];d=start
first=True;left=order[:]
while left:
    n=next((x for x in left if d.isoformat() not in busy.get(x,())),None)
    if n: left.remove(n);cal.append((d.isoformat(),n))
    if not(first and len(cal)<2): d+=timedelta(1);first=False
for d,n in cal: meta[n]['et_day']=d;meta[n]['melbourne']=(date.fromisoformat(d)+timedelta(1)).strftime('%b %-d, %Y')+' 4:00 AM'
json.dump(ask(meta),open(O+'meta.json','w'),indent=1,ensure_ascii=False)
for d,n in cal: print(d,n,meta[n]['title'],'|',meta[n]['list'],len(meta[n]['title']))
print(busy);print(meta['06']['desc'])
