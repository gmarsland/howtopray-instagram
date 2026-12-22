"""Puts the reading times and the loudness of the voice (2am.json) into the page."""
import json, pathlib
here = pathlib.Path(__file__).parent
d = json.loads((here / '2am.json').read_text())
page = (here / 'night.src.html').read_text()
env = d['env'].replace('\\', '\\\\').replace('"', '\\"')
page = page.replace('/*LINES*/[]', json.dumps(d['lines'], ensure_ascii=False)).replace('/*ENV*/', env)
(here / 'night.html').write_text(page)
