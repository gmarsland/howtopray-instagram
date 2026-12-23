"""Puts the scenes that make sense on their own (Graham, 23 December 2026) into the calendar. Run it after christmas.py.
Scene 7 is never alone: its film is the candle and the card together, so scene 8 waits ten days."""
import glob, json, os, shutil, subprocess
S='/mnt/project-files/shop-reels/somebody-told-me/moving/scenes-alone/'
D='media/clothing-youtube/somebody-told-me/'
KEEP=('02','14','17')   # their older covers show the front of the piece better
m=json.load(open(D+'meta.json'))
for i in range(1,19):
    n='%02d'%i; f=glob.glob(S+n+'-*.mp4')[0]
    shutil.copy(f,D+n+'.mp4'); m[n]['size']=os.path.getsize(D+n+'.mp4')
    if n not in KEEP:
        subprocess.run(['ffmpeg','-v','error','-y','-ss','8.7' if n=='07' else '1.5','-i',D+n+'.mp4','-frames:v','1','-q:v','2',D+n+'.jpg'],check=True)
old='For the house where somebody is awake at two in the morning. Scan the code and a free prayer is waiting.'
new='Somebody you love is sick, and you want to bring something. Bring a light, and bring a prayer you can read with her. The code opens it, and it is free.'
if old in m['07']['desc']:
    m['07']['desc']=m['07']['desc'].replace(old,new).replace('\nA free prayer:','\nCard: Praying for you: https://jesusisthehealer.shop/shop/greeting-card\nA free prayer:')
m['07']['title']='Is she still sick? Bring her a prayer. | A candle and a card'
for k,day,mel in (('13','2027-01-04','Jan 5, 2027'),('08','2027-01-11','Jan 12, 2027')):
    m[k]['et_day']=day; m[k]['melbourne']=mel+' 4:00 AM'
json.dump(m,open(D+'meta.json','w'),indent=1,ensure_ascii=False)
print(m['07']['title'],'\n'+m['07']['desc']); print({k:(v['et_day'],v['size'],sum(os.path.getsize(D+p) for p in v['parts'])==v['size']) for k,v in m.items()})
