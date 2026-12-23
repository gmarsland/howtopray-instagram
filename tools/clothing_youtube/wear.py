"""Adds "What happens when you wear it" (Graham said yes on 24 December 2026) and its six scenes. Run it after ninety_first.py."""
import glob, json, os, shutil, subprocess
S='/mnt/project-files/shop-reels/wear/'
D='media/clothing-youtube/somebody-told-me/'
m=json.load(open(D+'meta.json'))
END="Jesus is the healer. Nothing sold here is a promise of healing. Keep seeing your doctor.\nThe people, places and song are made with AI. The clothes and their words are the ones in the shop."
TAGS="#jesusisthehealer #christianclothing #christiantshirts #prayforthesick #christianstreetwear"
PRAY='A free prayer: https://howtoprayforthesickandexpectamiracle.com/pray'
TOLD='Send this to the one who told you.'; BED='Send this to someone who is sitting beside a bed.'
BRAVE='Think of the last back you stood behind. Now think of what yours could say. Send this to somebody who is braver on the back than out loud.'
TAP='The shop is the first link on our channel. Tap our name.'
H,P,F='Hoodies and jumpers','Learn to pray for someone who is sick','Start here: Somebody Told Me'
def short(k,src,title,cap,ask,pl,q):
    shutil.copy(S+src,D+k+'.mp4')
    m[k]=dict(title=title,desc='\n\n'.join(x for x in (cap,'To open the shop, tap our name and then the first link.','The clothes: https://jesusisthehealer.shop\n'+PRAY,ask,END,TAGS) if x),
      parts=[k+'.mp4'],list=pl,comment=q+'\n\n'+TAP,cover=k+'.jpg',size=os.path.getsize(D+k+'.mp4'))
short('wear','what-happens-when-you-wear-it-tall-33s.mp4','What did you say? | What happens when you wear it',BRAVE,'',F,'What would you want yours to say?')
shutil.copy(S+'cover-tall.jpg',D+'wear.jpg')
short('wearwide','what-happens-when-you-wear-it-wide-33s.mp4','What happens when you wear it | JESUS is the healer.',BRAVE,'',F,'What would you want yours to say?')
shutil.copy(S+'cover-wide.jpg',D+'wearwide.jpg')
U='utm_source=youtube-shop&utm_medium=video&utm_content=wear-film'
m['wearwide']['desc']=f"{BRAVE}\n\nSee the clothes: https://jesusisthehealer.shop/?{U}\n\nPause on the code and scan it with your phone. It opens a free prayer.\n\nGifts for someone who is sick: https://jesusisthehealer.shop/gifts-for-someone-who-is-sick?{U}\n{PRAY}\n\n{END}\n\n{TAGS}"
m['wearwide']['comment']='What would you want yours to say?\n\nThe clothes: https://jesusisthehealer.shop'
for i,(t,sub,cap,ask,pl,q) in enumerate((
 ('What did you say?','You can be shy and still say it','You can be shy and still say it.',TOLD,H,'Would you find it easier to wear it than to say it?'),
 ("Who's behind you?",'Christian clothing people can read','In the queue, on the escalator, at the school gate: somebody is always behind you.',TOLD,H,'Where do you spend the most time standing in a queue?'),
 ('What does it say?','Christian jumper with a code to scan','There is one thing to read, and one thing to scan. The prayer that opens is free.',TOLD,H,'Would you scan it?'),
 ('What does it do?','The code opens a free prayer','The code opens a prayer for you, or for somebody you love who is sick. No email, no cost.',BED,P,'Who would you pray it for?'),
 ('What will you do?','When somebody reads your back','Somebody asks about your back. That is the moment to turn around.',TOLD,H,'What would you say first?'),
 ('Can I pray for you?','Five words, and a free prayer','Five words. If you do not know what comes next, the prayer is free.',BED,P,'Who asked you last?')),1):
    k=f'wear{i}'; src=os.path.relpath(glob.glob(f'{S}scenes-alone/{i}-*.mp4')[0],S)
    short(k,src,f'{t} | {sub}',cap,ask,pl,q)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','1.5','-i',D+k+'.mp4','-frames:v','1','-q:v','2',D+k+'.jpg'],check=True)
from datetime import date,timedelta
for k,d in {'wear':'2026-12-27','wearwide':'2026-12-27','wear1':'2026-12-31','15':'2027-01-02','wear3':'2027-01-05','wear6':'2027-01-06','wear2':'2027-01-09',
 '16':'2027-01-14','14':'2027-01-15','03':'2027-01-16','17':'2027-01-17','05':'2027-01-18','wear4':'2027-01-19','wear5':'2027-01-20'}.items():
    m[k]['et_day']=d; m[k]['melbourne']=(date.fromisoformat(d)+timedelta(1)).strftime('%b %-d, %Y')+' 4:00 AM'
json.dump(m,open(D+'meta.json','w'),indent=1,ensure_ascii=False)
for d,k in sorted((v['et_day'],k) for k,v in m.items()): print(d,k,m[k]['title'])
assert all(len(v['title'])<=95 and sum(os.path.getsize(D+p) for p in v['parts'])==v['size'] and os.path.exists(D+v['cover']) for v in m.values())
