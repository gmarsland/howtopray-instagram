"""Builds hardest.html. Every quotation is checked against the Berean Standard Bible file, in the passage named beside it."""
import html, json, re, sys
from stories import A
BSB = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dl/bsb/BSB.json'
B = {b['name']: {c['chapter']: {v['verse']: v['text'] for v in c['verses']} for c in b['chapters']} for b in json.load(open(BSB))['books']}
OURS = {'May I pray for you now?'}  # our own words, not a quotation
for a in A:
    book, ch, lo, hi, _ = a['ref']
    passage = ' '.join(B[book][ch][n] for n in range(lo, hi + 1))
    for q in re.findall('“([^”]+)”', ' '.join(a['story'] + [a['say'], a['now']])):
        if q not in OURS and q not in passage: sys.exit(f"{a['id']}: not in the passage: {q}")
e = html.escape
picks = ''.join(f'<button class="pick" data-k="{a["id"]}"><i></i>{e(a["label"])}</button>' for a in A)
stories = ''.join(f'''<section id="s-{a["id"]}" hidden><h2>{e(a["title"])}</h2>{"".join(f"<p>{e(p)}</p>" for p in a["story"])}<blockquote>{e(a["say"])}<span>{a["ref"][4]}</span></blockquote><p>{e(a["now"])}</p><div class="row"><a class="btn on" href="{a["href"]}">{e(a["go"])}</a></div></section>''' for a in A)
page = open('hardest.src.html').read()
for k, v in {'PICKS': picks, 'STORIES': stories, 'KEYS': json.dumps([a['id'] for a in A]), 'LABELS': json.dumps([a['label'] for a in A])}.items():
    page = page.replace('{{' + k + '}}', v)
open('hardest.html', 'w').write(page)
print(len(page), 'characters,', len(A), 'answers; every quotation found')
