"""What each Etsy draft gets: section, materials, number of pictures, video, and the margin its price was made with -> jobs.json"""
import glob, json
from pathlib import Path

HERE = Path(__file__).parent
S = {p['k']: p for p in json.load(open(HERE / 'shop.json'))}
H, T, HM, PZ, WA, GF = 'Hoodies and jumpers', 'T-shirts', 'For the home', 'Puzzles', 'Wall art and calendar', 'Mugs, bags and gifts'
TEE = {'Materials': ['Cotton'], 'Sleeve length': 'Short sleeve', 'Neckline': 'Crew'}
HOOD = {'Closure': 'Pullover', 'Materials': ['Cotton', 'Polyester'], 'Sleeve length': 'Long sleeve'}
CREW = {**HOOD, 'Neckline': 'Crew'}
BLANKET = {'Materials': ['Cotton', 'Polyester']}
J = [('w-tee-light', T, TEE), ('w-tee-navy', T, TEE), ('tee-navy', T, TEE), ('tee-light', T, TEE), ('tee-written', T, TEE),
     ('hoodie-light', H, HOOD), ('kids-children-navy', H, HOOD),
     ('crew-light', H, CREW), ('crew-same-navy', H, CREW), ('crew-same-light', H, CREW), ('knit-navy', H, CREW),
     ('cushion', HM, {'Shape': 'Square', 'Indoor/Outdoor': 'Indoor'}), ('sign', HM, {'Materials': ['Plastic', 'Metal']}),
     ('hem', HM, BLANKET), ('blessing', HM, BLANKET), ('candle', HM, {'Materials': ['Soy wax', 'Glass']}),
     ('mug', GF, {'Materials': ['Ceramic']}), ('camp-mug', GF, {'Materials': ['Enamel']}), ('bowl', GF, {'Materials': ['Stainless steel']}),
     ('bottle', GF, {'Materials': ['Stainless steel']}), ('tote', GF, {'Materials': ['Cotton']}), ('journal-book', GF, {'Materials': ['Paper']}),
     ('socks', GF, {'Materials': ['Recycled polyester']}),
     *[(k, PZ, {}) for k in ('last-piece', 'mark', 'scan', 'sight', 'sheep', 'map', 'pastures')],
     ('calendar', WA, {'Materials': ['Paper']}),
     *[(k, WA, {'Materials': ['Paper']}) for k in ('poster-diseases', 'poster-willing', 'poster-heals', 'poster-love')]]

out = [dict(k=k, title=S[k]['title'], section=s, attr=a, n=len(glob.glob(str(HERE / f'pictures/{k}-?.jpg'))), video=k, margin=S[k].get('margin'))
       for k, s, a in J]
json.dump(out, open(HERE / 'jobs.json', 'w'), ensure_ascii=False, indent=0)
print(len(out), [j['k'] for j in out if not j['n']])
