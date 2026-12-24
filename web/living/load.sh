# writes scripts/living-load.mjs for one commit: sh load.sh COMMIT > living-load.mjs
cd "$(dirname "$0")"
echo "// 24 December 2026: reads the small living details of the main pages from one fixed commit, checks each file, and puts them on the site. Leave this step out to take them all away."
echo "import { createHash } from 'node:crypto';"
echo "import { writeFileSync } from 'node:fs';"
echo "const base = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/$1/web/living/';"
echo "const files = new Map(await Promise.all(["
for f in step.mjs everyone.mjs podcast.txt files/*.* files2/* front/*; do echo "  ['$f', '$(sha1sum "$f" | cut -d' ' -f1)'],"; done
cat <<'J'
].map(async ([f, sha]) => {
  const r = await fetch(base + f), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sha) { console.error('Living pages: ' + f + ' could not be read'); process.exit(1); }
  return [f, data];
})));
writeFileSync('scripts/living-step.mjs', files.get('step.mjs')); writeFileSync('scripts/everyone.mjs', files.get('everyone.mjs'));
(await import('./living-step.mjs')).default((f) => files.get(f));
J
