"""The 90 second film goes first (Graham, 24 December 2026, 0.20 am Sydney). Run it after scenes_alone.py.
Scene 4 takes the day that the film gave up, 30 December in US time."""
import json
F='media/clothing-youtube/somebody-told-me/meta.json'
m=json.load(open(F))
for k,day,mel in (('90','2026-12-24','Dec 25, 2026'),('04','2026-12-30','Dec 31, 2026')):
    m[k]['et_day']=day; m[k]['melbourne']=mel+' 4:00 AM'
json.dump(m,open(F,'w'),indent=1,ensure_ascii=False)
print(sorted((v['et_day'],k) for k,v in m.items()))
