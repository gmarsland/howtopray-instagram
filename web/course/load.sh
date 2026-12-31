#!/bin/sh
# Writes the loader for the website, course-load.mjs, for one pushed commit: sh load.sh <commit> > course-load.mjs
# Before the website is built, each file is read from that commit and checked by its number (SHA-1).
cd "$(dirname "$0")"
row() { printf "  ['%s', '%s', '%s'],\n" "$1" "$2" "$(git show "$C:./$1" | sha1sum | cut -c1-40)"; }
C=$1
cat <<X
// The course: reads its pages, pictures and functions from one fixed commit, checks each one, and puts them on the site.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/$C/web/course/';
for (const d of ['public/films/course-v1', 'public/course/sheets', 'api/course', 'lib', 'scripts/course']) mkdirSync(d, { recursive: true });
await Promise.all([
X
row lib/course.js lib/course.js
row lib/course-letters.js lib/course-letters.js
for f in checkout open send-link status letters; do row api/$f.js api/course/$f.js; done
for f in step.mjs closed.mjs films.json film.json hall.html page.html page.js watch.html watch.js common.css gift.js listen.js; do row $f scripts/course/$f; done
for f in $(git ls-tree --name-only $C files/); do row $f public/films/course-v1/${f#files/}; done
for f in $(git ls-tree --name-only $C sheets/); do row $f public/course/sheets/${f#sheets/}; done
cat <<X
].map(async ([from, to, sha]) => {
  const r = await fetch(base + from), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sha) { console.error('Course: ' + from + ' could not be read'); process.exit(1); }
  writeFileSync(to, data);
}));
await import('./course/step.mjs');
X
# The result is committed too (course-load.mjs), and the website holds only a few lines that fetch it from that second commit.
