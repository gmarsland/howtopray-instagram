"""Writes jobs-quiet.json: the quieter collection, from the label's own job list."""
import json, re
D = 'media/merchandise/label/'
LINES = ['it-is-written', 'i-am-willing', 'it-is-finished', 'by-his-stripes', 'taking-jesus', 'fix-our-eyes']
RAW = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/COMMIT/' + D + 'quiet/'
import sys
RAW = RAW.replace('COMMIT', sys.argv[1])
jobs = json.load(open(D + 'jobs-label.json'))
out = []
for k in LINES:
    for g in ['hood', 'crew', 'tee', 'womens']:
        for ink in ['dark', 'light']:
            m = [j for j in jobs if (j['key'], j['garment'], j['ink']) == (k, g, ink)]
            assert len(m) == 1, (k, g, ink, len(m))
            j = json.loads(json.dumps(m[0]))
            assert j['sides'][1]['button'] == 'Back Printed' and 'large code' in j['html'], (k, g, ink)
            j['sides'][1]['url'] = f'{RAW}{k}-quiet{"-hood" if g == "hood" else ""}-15x18-{ink}.png'
            j['html'] = j['html'].replace('above a large code that opens', 'small, with a small code near the hem that opens')
            assert 'large code' not in j['html'], j['html']
            j['name'] = j['name'].replace(': ', ', quiet: ', 1)
            j['combined'] = j['combined'].replace(': ', ', quiet: ', 1)
            out.append(j)
json.dump(out, open(D + 'jobs-quiet.json', 'w'), indent=1, ensure_ascii=False)
print(len(out))
