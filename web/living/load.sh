# writes the list of files with their marks (commit it), or the build step for one commit:  sh load.sh list > files.json   sh load.sh COMMIT > living-load.mjs
cd "$(dirname "$0")"
if [ "$1" = list ]; then
  echo '{'; for f in step.mjs everyone.mjs podcast.txt files/*.* files2/* front/*; do echo "\"$f\": \"$(sha1sum "$f" | cut -d' ' -f1)\","; done | sed '$ s/,$//'; echo '}'; exit
fi
cat <<J
// 24 December 2026: reads the small living details of the main pages, and the mending for everyone, from one fixed commit, checks each file, and puts them on the site. Leave this step out to take them all away.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const base = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/$1/web/living/';
const get = async (f, sha) => {
  const r = await fetch(base + f), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sha) { console.error('Living pages: ' + f + ' could not be read'); process.exit(1); }
  return data;
};
const list = JSON.parse(await get('files.json', '$(sha1sum files.json | cut -d' ' -f1)'));
const files = new Map(await Promise.all(Object.entries(list).map(async ([f, sha]) => [f, await get(f, sha)])));
for (const f of ['step', 'everyone']) writeFileSync(f === 'step' ? 'scripts/living-step.mjs' : 'scripts/everyone.mjs', files.get(f + '.mjs'));
(await import('./living-step.mjs')).default((f) => files.get(f));
J
