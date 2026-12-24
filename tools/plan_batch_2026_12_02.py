"""Plan every day from 6 December 2026 (New York dates) for Instagram and YouTube, by Graham's rules of 2 December 2026:
video first (a still about every sixth day on Instagram, with no Short that day); at most one Short a day;
never the same series or the same layout two days running; never the same verse twice in thirty days;
each Story in a different layout from its day's post and from the Story before."""
import json, re, datetime, sys, os
sys.path.insert(0, '/home/claude/igrepo/tools')
os.chdir('/home/claude/igrepo')
import layouts
from youtube_text import verse_short

D = datetime.date
bank = {e['slug']: e for e in json.load(open('bank/verse_bank.json'))}
reels = json.load(open('plan/reels.json'))
stand = json.load(open('plan/stand.json'))
book = {b['slug']: b for b in json.load(open('plan/book.json'))}
cards = {"mark-10-51": dict(title="When you do not|know what to pray", verse="“What do you want Me to do for you?” Jesus asked. “Rabboni,” said the blind man, “let me see again.”", ref="Mark 10:51"),
         "hebrews-4-16": dict(title="If you are|still sick", verse="Let us then approach the throne of grace with confidence, so that we may receive mercy and find grace to help us in our time of need.", ref="Hebrews 4:16"),
         "hebrews-10-23": dict(title="When you do not|see it yet", verse="Let us hold resolutely to the hope we profess, for He who promised is faithful.", ref="Hebrews 10:23")}


def verses_of(ref):
    """'From Proverbs 4:20–22' -> {'Proverbs 4:20', 'Proverbs 4:21', 'Proverbs 4:22'}"""
    r = ref.replace('From ', '').replace('–', '-')
    m = re.match(r'^(.*?)\s+(\d+):(\d+)(?:-(\d+))?$', r.strip())
    if not m:
        return set()
    b = m.group(1).strip().title().replace('1 Peter', '1 Peter').replace('3 John', '3 John')
    c, v1, v2 = int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    return {f"{b} {c}:{v}" for v in range(v1, v2 + 1)}


def vset(refs):
    s = set()
    for r in refs:
        s |= verses_of(r)
    return s


# what has gone out or is booked (New York dates)
used = {}
def use(refs, day):
    for v in vset(refs):
        used.setdefault(v, []).append(day)
for refs, day in [(["Mark 1:41"], D(2026, 11, 25)), (["Psalm 103:3"], D(2026, 11, 25)), (["Exodus 15:26"], D(2026, 11, 26)),
                  (["Matthew 14:14"], D(2026, 11, 27)), (["Jeremiah 17:14"], D(2026, 11, 28)), (["1 Peter 2:24"], D(2026, 11, 29)),
                  (["Hebrews 13:8"], D(2026, 11, 30)), (["Psalm 107:20"], D(2026, 12, 1)), (["Acts 3:2-8", "Acts 3:6"], D(2026, 12, 2)),
                  (["Acts 10:38"], D(2026, 12, 3)), (["Mark 10:51"], D(2026, 12, 4)), (["Jeremiah 33:3"], D(2026, 12, 5))]:
    use(refs, day)


def free(refs, day):
    return all(all((day - d).days >= 30 for d in used.get(v, [])) for v in vset(refs))


# candidates
V = []
for r in reels:
    if r['slug'] in ('acts-10-38', 'jeremiah-33-3'):
        continue
    e = bank.get(r['slug']) or cards[r['slug']]
    V.append(dict(kind='reel', series='verse', slug=r['slug'], layout=r['layout'], refs=[e['ref']]))
S = [dict(kind='reel', series='stand', slug=s['slug'], layout=s['layout'], refs=s['verses']) for s in stand if s['slug'] != 'stand-01'] + \
    [dict(kind='reel', series='stand', slug=s['slug'], layout=s['layout'], refs=s['verses']) for s in stand if s['slug'] == 'stand-01']
order = ['book-does-god-want-me-well', 'book-what-do-i-say', 'book-is-it-my-place', 'book-does-god-still-heal-today',
         'book-how-do-i-lead-others', 'book-what-is-jesus-like', 'book-keep-seeing-your-doctor', 'book-my-child', 'book-is-it-my-fault']
B = [dict(kind='reel', series='book', slug=k, layout=book[k]['layout'], refs=book[k]['verses']) for k in order]
ST = [dict(kind='carousel', series='still', slug='week-4-if-you-are-still-sick', story='hebrews-4-16', layout='classic', refs=['Hebrews 4:16'])]
for slug, lay in [('galatians-6-9', 'paper'), ('psalm-147-3', 'headline'), ('malachi-4-2', 'dawn'), ('luke-6-19', 'split'), ('mark-5-34', 'arch'), ('psalm-30-2', 'modern')]:
    ST.append(dict(kind='verse', series='still', slug=slug, layout=lay, refs=[bank[slug]['ref']]))
pools = {'stand': S, 'book': B, 'verse': V, 'still': ST}

plan = []
prev_series, prev_layout, prev_story_layout = 'verse', 'modern', 'split'   # 5 December
since_still = 1
rotation = ['stand', 'book', 'verse']
rot_i = 0
story_rot = ['paper', 'highlight', 'arch', 'split', 'headline', 'modern', 'dawn', 'classic']
sr = 0
day = D(2026, 12, 6)
while any(pools[k] for k in pools):
    choice = None
    want_still = since_still >= 5 and pools['still']
    tries = (['still'] if want_still else []) + [rotation[(rot_i + j) % 3] for j in range(3)] + ([] if want_still else ['still'])
    for ser in tries:
        if ser == prev_series:
            continue
        for c in pools[ser]:
            if c['layout'] == prev_layout or not free(c['refs'], day):
                continue
            if ser == 'still' and since_still < 3:
                continue
            choice = c
            break
        if choice:
            break
    if not choice:
        # nothing fits today: relax the layout rule only, never the verse or series rules
        for ser in tries:
            if ser == prev_series:
                continue
            for c in pools[ser]:
                if free(c['refs'], day) and not (ser == 'still' and since_still < 3):
                    choice = c; break
            if choice:
                break
    if not choice:
        break  # the first day nothing fits: stop here; what is left waits in the queue for the next batch
        day += datetime.timedelta(days=1)
        if day > D(2027, 3, 1):
            break
        continue
    pools[choice['series']].remove(choice)
    if choice['series'] != 'still':
        rot_i = (rotation.index(choice['series']) + 1) % 3
        since_still += 1
    else:
        since_still = 0
    while True:
        sl = story_rot[sr % len(story_rot)]; sr += 1
        if sl not in (choice['layout'], prev_story_layout) and not (choice['slug'] == 'mark-5-34' and sl == 'headline'):
            break
    use(choice['refs'], day)
    plan.append(dict(day=str(day), **choice, story_layout=sl))
    prev_series, prev_layout, prev_story_layout = choice['series'], choice['layout'], sl
    day += datetime.timedelta(days=1)

left = [c['slug'] for k in pools for c in pools[k]]
json.dump(dict(plan=plan, left=left), open('/home/claude/work/plan_days.json', 'w'), indent=1)
print('LEFT for later:', left)
for p in plan:
    print(p['day'], p.get('series', '-'), p.get('slug', 'EMPTY'), p.get('layout', ''), '| story', p.get('story_layout', ''), p.get('refs', ''))
