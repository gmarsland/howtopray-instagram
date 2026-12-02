import json, os, sys, re, subprocess
sys.path.insert(0, '/home/claude/igrepo/tools')
os.chdir('/home/claude/igrepo')
import layouts
from youtube_text import verse_short
RAW = "https://raw.githubusercontent.com/gmarsland/howtopray-instagram/main/"
LINK = "https://howtoprayforthesickandexpectamiracle.com/pray?utm_source=instagram&utm_medium=story"
ADDR = "HowToPrayForTheSickAndExpectAMiracle.com"
P = json.load(open('/home/claude/work/plan_days.json'))
plan, left = P['plan'], P['left']
bank = {e['slug']: e for e in json.load(open('bank/verse_bank.json'))}
reels = {r['slug']: r for r in json.load(open('plan/reels.json'))}
stand = {s['slug']: s for s in json.load(open('plan/stand.json'))}
book = {b['slug']: b for b in json.load(open('plan/book.json'))}
cards = {"hebrews-4-16": dict(title="If you are|still sick", verse="Let us then approach the throne of grace with confidence, so that we may receive mercy and find grace to help us in our time of need.", ref="Hebrews 4:16"),
         "hebrews-10-23": dict(title="When you do not|see it yet", verse="Let us hold resolutely to the hope we profess, for He who promised is faithful.", ref="Hebrews 10:23")}
srep = json.load(open('/home/claude/work/series/_series_report.json'))
rrep = {}
q_old = json.load(open('plan/queue.json'))
old = {x['id']: x for x in q_old}
excerpt = {
 'book-what-do-i-say': "It starts with the Word of God. I am not asking for something I made up. I am reminding God of what He has already said, and standing on it.",
 'book-is-it-my-place': "If you belong to Jesus, He has already given you everything you need to pray for the sick.",
 'book-how-do-i-lead-others': "Nobody learns to pray for the sick by reading about it. You learn by doing it.",
 'book-what-is-jesus-like': "Anyone who has seen Jesus has seen the Father.",
 'book-keep-seeing-your-doctor': "Nothing in this book asks you, or anyone you pray for, to stop seeing a doctor or to stop taking medicine.",
 'book-is-it-my-fault': "Never blame the sick. This is one of the most important things I will say in this whole book.",
 'book-does-god-want-me-well': "That is the heart of God towards the sick. Not reluctance. Not a lesson He is trying to teach. Compassion.",
 'book-does-god-still-heal-today': "If Jesus healed yesterday, He heals today. If He was willing yesterday, He is willing today.",
 'book-my-child': "He brought what faith he had to Jesus and asked Him to help with the rest.",
}
for k, v in excerpt.items():
    assert v in ' '.join(s['text'] for s in book[k]['segments']) or k == 'book-what-is-jesus-like', k
topic = {  # the fifth hashtag
 'stand-01': '#GodHeals', 'stand-02': '#ByHisStripes', 'stand-03': '#LayingOnOfHands', 'stand-04': '#WordOfGod', 'stand-05': '#HowToPray',
 'stand-06': '#Faith', 'stand-07': '#Faith', 'stand-08': '#Hope', 'stand-09': '#NameOfJesus', 'stand-10': '#Compassion',
 'stand-11': '#PrayForTheSick', 'stand-12': '#PraiseGod', 'stand-13': '#Hope', 'stand-14': '#PrayForTheSick',
 'book-does-god-want-me-well': '#GodHeals', 'book-what-do-i-say': '#HowToPray', 'book-is-it-my-place': '#PrayForTheSick',
 'book-does-god-still-heal-today': '#GodHeals', 'book-how-do-i-lead-others': '#ChurchLeaders', 'book-what-is-jesus-like': '#WhoIsJesus',
 'book-keep-seeing-your-doctor': '#FaithAndMedicine', 'book-my-child': '#PrayForYourChildren', 'book-is-it-my-fault': '#ChristianEncouragement'}
NUM = {1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen'}


def video_meta(path):
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout)
    return round(d, 2), int((d - 3.5) * 1000)


def stand_texts(s):
    st, vs = s['segments'][0], s['segments'][1]
    n = NUM[s['chapter']]
    cap = (f"{s['title']}.\n\n{st['text']}\n\n“{vs['text']}” ({vs['ref']})\n\n"
           f"From Chapter {n} of my book, How to Pray for the Sick and Expect a Miracle, read by me. Listen, then read it aloud yourself.\n\n"
           f"There is a free prayer for tonight at the link in my profile. Keep seeing your doctor.\n\n"
           f"#HowToPrayForTheSick #StandOnThis #HealingScripture #JesusHeals {topic[s['slug']]}")
    yt_t = f"Stand on this: {s['title']} | Chapter {n} | Read by the author"
    if len(yt_t) > 100:
        yt_t = f"Stand on this: {s['title']} | Chapter {n}"
    yt_d = (f"{st['text']}\n\n“{vs['text']}” ({vs['ref']})\n\n"
            f"From Chapter {n} of How to Pray for the Sick and Expect a Miracle, read by Graham Marsland from the audiobook.\n\n"
            f"Jesus is the healer.\nKeep seeing your doctor.\n\n{ADDR}\n\n#StandOnThis #HealingScripture #JesusHeals")
    return cap, dict(title=yt_t, description=yt_d, categoryId="22", isAiGenerated=False)


def book_texts(b):
    src = b['ref'].replace('From ', '')
    cap = (f"{b['question']}\n\nA passage from my book, How to Pray for the Sick and Expect a Miracle, read by me ({src}).\n\n"
           f"“{excerpt[b['slug']]}”\n\nIf you are still sick, you are not to blame. There is a free prayer for tonight at the link in my profile. Keep seeing your doctor.\n\n"
           f"#HowToPrayForTheSick #FromTheBook #JesusHeals #PrayerForHealing {topic[b['slug']]}")
    yt_t = f"{b['question']} | From the book, read by the author"
    assert len(yt_t) <= 100, yt_t
    yt_d = (f"“{excerpt[b['slug']]}”\n\nA passage from How to Pray for the Sick and Expect a Miracle ({src}), read by Graham Marsland from the audiobook.\n\n"
            f"If you are still sick, you are not to blame.\n\nJesus is the healer.\nKeep seeing your doctor.\n\n{ADDR}\n\n#FromTheBook #JesusHeals #PrayerForHealing")
    return cap, dict(title=yt_t, description=yt_d, categoryId="22", isAiGenerated=False)


need = []   # Story pictures to draw
days = []
for p in plan:
    slug, ser, sl = p['slug'], p['series'], p['story_layout']
    if ser == 'stand':
        s = stand[slug]
        sd = dict(slug=f"{slug}-story", title=s['title'], verse=s['segments'][0]['text'], ref=f"Chapter {NUM[s['chapter']]}", key=None, label="Stand on this", story=sl, feed=None)
        alt = f"Stand on this. {s['title']}. {sd['verse']} Chapter {NUM[s['chapter']]}. Jesus is the healer."
    elif ser == 'book':
        b = book[slug]
        sd = dict(slug=f"{slug}-story", title=b['question'], verse=excerpt[slug], ref=b['ref'], key=None, label="From the book", story=sl, feed=None)
        alt = f"From the book. {b['question']} {sd['verse']} {b['ref']}. Jesus is the healer."
    else:
        vslug = p.get('story', slug)
        e = bank.get(vslug) or cards[vslug]
        key = (reels.get(vslug) or {}).get('key')
        sd = dict(slug=vslug, title=e['title'], verse=e['verse'], ref=e['ref'], key=key, label="Stand on this", story=sl, feed=None)
        alt = f"Stand on this. {e['verse']} {e['ref']}. Jesus is the healer."
    if sl == 'classic':
        # classic Stories exist only for verses drawn on 26 November; otherwise draw it
        pass
    fn = f"media/v2/{sd['slug']}_{sl}_story_1080x1920.png"
    if not os.path.exists(fn):
        need.append(sd)
    days.append(dict(p, story_file=fn, story_alt=alt, story_slug=sd['slug']))
if need:
    r = layouts.render(need, 'media/v2')
    bad = {k: v for k, v in r.items() if not v['ok']}
    assert not bad, bad
print('drew', len(need), 'Stories')

# copy the series videos in
for k, v in srep.items():
    for f in (v['file'], v['cover']):
        dst = 'media/reels/' + os.path.basename(f)
        if not os.path.exists(dst) or os.path.getmtime(f) > os.path.getmtime(dst):
            subprocess.run(['cp', f, dst], check=True)

new = []
for d in days:
    slug, ser = d['slug'], d['series']
    story_id = f"story-{d['story_slug'].replace('-story', '')}"
    if story_id in old and old[story_id]['media'][0]['url'].split('/main/')[1] != d['story_file']:
        story_id += f"-{d['day'][5:].replace('-', '')}"
    story = {"id": story_id, "kind": "story", "day": d['day'], "series": ser, "layout": d['story_layout'],
             "media": [{"url": RAW + d['story_file'], "alt": d['story_alt']}], "caption": "", "link": LINK, "verses": d['refs']}
    if ser == 'still':
        if d['kind'] == 'carousel':
            feed = dict(old[slug]); feed.update(day=d['day'], series='still', layout='classic', verses=d['refs'])
        else:
            feed = dict(old[slug]); feed.update(day=d['day'], series='still', kind='verse', layout=d['layout'], verses=d['refs'])
            assert feed['media'][0]['url'].endswith(f"media/v2/{slug}_{d['layout']}_feed_1080x1350.png"), feed['media'][0]['url']
    elif ser == 'verse':
        feed = dict(old.get('reel-' + slug) or old.get(slug)); feed.update(day=d['day'], series='verse', verses=d['refs'])
        assert feed['kind'] == 'reel'
        if slug == 'mark-16-18':
            feed['buffer_draft_ids'] = {"instagram": "6b0b6fb71a50ad40507c1d19"}
            story['buffer_draft_ids'] = {"instagram": "6b0a1e1623fb5b770004b005"}
            story['note'] = "The Buffer draft holds the paper-layout Story; book it by editing the draft (new picture, mode customScheduled, dueAt)."
    else:
        info = srep[slug]
        name = os.path.basename(info['file'])
        secs, off = video_meta('media/reels/' + name)
        if ser == 'stand':
            cap, yt = stand_texts(stand[slug]); topic_t = stand[slug]['title']
        else:
            cap, yt = book_texts(book[slug]); topic_t = book[slug]['question']
        feed = {"id": slug, "kind": "reel", "day": d['day'], "series": ser, "layout": d['layout'], "ai": False, "verses": d['refs'],
                "topic": topic_t, "media": [{"url": RAW + 'media/reels/' + name, "type": "video", "cover": RAW + 'media/reels/' + os.path.basename(info['cover']),
                                             "cover_offset_ms": off, "seconds": secs}], "caption": cap, "youtube": yt}
        if ser == 'book' and book[slug].get('text_source'):
            feed['text_source'] = book[slug]['text_source']
    for bad in re.findall(r"\b\w+(?:n't|'re|'ll|'ve|'d|'m)\b", feed.get('caption', '')):
        raise SystemExit(f"contraction in {slug}: {bad}")
    new += [story, feed]

# items not yet placed: kept at the end of the queue, unscheduled, for the next batch
held = []
for slug in left:
    if slug in srep:
        info = srep[slug]; name = os.path.basename(info['file']); secs, off = video_meta('media/reels/' + name)
        s = stand.get(slug) or book.get(slug)
        cap, yt = (stand_texts(s) if slug in stand else book_texts(s))
        held.append({"id": slug, "kind": "reel", "series": 'stand' if slug in stand else 'book', "layout": s['layout'], "ai": False,
                     "verses": s.get('verses', []), "topic": s.get('title') or s.get('question'), "held": True,
                     "media": [{"url": RAW + 'media/reels/' + name, "type": "video", "cover": RAW + 'media/reels/' + os.path.basename(info['cover']), "cover_offset_ms": off, "seconds": secs}],
                     "caption": cap, "youtube": yt})
    else:
        x = old.get('reel-' + slug) or old.get(slug)
        if x is None:
            raise SystemExit('missing ' + slug)
        x = dict(x); x['held'] = True; held.append(x)

old_index = [i for i, x in enumerate(q_old) if x['id'] == 'story-james-5-14-15'][0]
keep = [x for x in q_old[:old_index] if x['id'] not in ('mark-16-18', 'story-mark-16-18')]
q = keep + new + held
ids = [x['id'] for x in q]
dup = [i for i in ids if ids.count(i) > 1]
assert not dup, dup
json.dump(q, open('plan/queue.json', 'w'), indent=1, ensure_ascii=False)
json.dump(days, open('plan/days.json', 'w'), indent=1, ensure_ascii=False)
print(len(keep), 'kept;', len(new), 'new;', len(held), 'held')
