# Writes files.json: the sha1 of every file that the website build reads. Run it last, then commit, then put the commit and the sha1 of files.json into homes-load.mjs.
import glob, hashlib, json
fs = ['films.json', 'places.json', 'step.mjs', 'watch.css', 'watch.js'] + sorted(glob.glob('files/*'))
json.dump({f: hashlib.sha1(open(f, 'rb').read()).hexdigest() for f in fs}, open('files.json', 'w'), indent=0)
print(hashlib.sha1(open('files.json', 'rb').read()).hexdigest())
