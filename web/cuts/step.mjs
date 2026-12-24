// New cuts of films that already have a page (25 December 2026): the page stays, the file changes. A new cut takes a new number, because browsers keep the old file for a year.
// In FILMS: the name, the number that stands on the pages now, the new number. Only a file that lies in files/ is changed; the words (.vtt) stay the old ones where the words did not change.
import { writeFileSync, readFileSync, readdirSync, mkdirSync } from 'node:fs';
const FILMS = [['one-two-three-pray', 2, 4], ['downhill', 1, 3], ['downhill', 2, 3], ['what-do-i-bring', 1, 3], ['rise-up', 1, 2], ['how-do-i-pray-for-them', 1, 2], ['who-pays', 1, 3], ['what-will-you-get-him', 1, 2], ['ask-him-now', 1, 2], ['a-new-year', 1, 2], ['rise-up', 2, 3], ['ask-him-now', 2, 3], ['a-new-year', 2, 3], ['press-play', 1, 2]], AT = '/films/watch-v1/';
export default (get, root = '') => {
  const P = root + 'public/', T = P + AT.slice(1); mkdirSync(T, { recursive: true });
  const have = get.all.filter((f) => f.startsWith('files/')).map((f) => f.slice(6)); for (const f of have) writeFileSync(T + f, get('files/' + f));
  const swap = FILMS.flatMap(([n, a, b]) => ['.mp4', '-first.mp4', '.webp', '.vtt'].filter((e) => have.includes(`${n}-v${b}${e}`)).map((e) => [`${AT}${n}-v${a}${e}`, `${AT}${n}-v${b}${e}`]));
  if (have.includes('open-the-book-v2.mp4')) swap.push(['/films/front-v3/open-the-book-v1.mp4', `${AT}open-the-book-v2.mp4`]); // the film of the book: the same pictures, sung by the choir
  const seen = new Set(); let pages = 0;
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const old = readFileSync(P + f, 'utf8'); let t = old; for (const [a, b] of swap) if (t.includes(a)) { t = t.replaceAll(a, b); seen.add(a); } if (t !== old) { writeFileSync(P + f, t); pages++; } }
  const done = new Set([...seen].map((a) => a.replace(/-v\d+(?=[.-])/, ''))), not = swap.filter(([a]) => !done.has(a.replace(/-v\d+(?=[.-])/, ''))).map(([a]) => a); console.log(`New cuts: ${new Set(FILMS.map(([n]) => n)).size} films on ${pages} pages.${not.length ? ' NOT FOUND: ' + not.join(' ') : ''}`);
};
