"""Adds the Christmas film to meta.json, on 25 December in US time. Run it after words_and_calendar.py.
Scene 6 (the hoodie) gives up that day and takes scene 2's day, and scene 2 goes to the end."""
import json, os
D='media/clothing-youtube/somebody-told-me/'
m=json.load(open(D+'meta.json'))
parts=['xmas.part0','xmas.part1']
m['xmas']=dict(title='Whose birthday is it? | Happy birthday, Jesus!',
 desc="""Whose birthday is it? Sing it with us, then sign His card.

The card: https://jesusisthehealer.shop/christmas?utm_source=youtube-shop&utm_campaign=christmas

To open the shop, tap our name and then the first link.
A free prayer: https://howtoprayforthesickandexpectamiracle.com/pray

"Do not be afraid!" Luke 2:10

Send this to the one who told you.

The people and voices are made with AI, and the song is our own. The people are not real. The birthday is.
Jesus is the healer. Nothing sold here is a promise of healing. Keep seeing your doctor.

#happybirthdayjesus #christmas #jesusisthehealer #christmassong #luke2""",
 parts=parts,list='Start here: Somebody Told Me',cover='xmas.jpg',
 comment='What would you write in His card?\n\nSign it here: jesusisthehealer.shop/christmas',
 size=sum(os.path.getsize(D+p) for p in parts))
for k,day,mel in (('xmas','2026-12-25','Dec 26, 2026'),('06','2027-01-03','Jan 4, 2027'),('02','2027-01-13','Jan 14, 2027')):
    m[k]['et_day']=day; m[k]['melbourne']=mel+' 4:00 AM'
json.dump(m,open(D+'meta.json','w'),indent=1,ensure_ascii=False)
for d,k in sorted((v['et_day'],k) for k,v in m.items()): print(d,k,m[k]['melbourne'])
