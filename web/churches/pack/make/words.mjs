// The forty days without dates, so that a church can begin on any day. Made from the free kit's words (church-kit.txt).
// Only lines that name a date, Lent or Easter are changed. No verse and no prayer is changed: the build stops if one is.
import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
export const SITE = 'howtoprayforthesickandexpectamiracle.com';
export const CARE = 'Keep seeing your doctor.';
const kit = {};
for (const part of readFileSync(new URL('church-kit.txt', here), 'utf8').split(/^@/m).slice(1)) {
  const nl = part.indexOf('\n');
  kit[part.slice(0, nl).trim()] = part.slice(nl + 1).trim();
}
const cells = (l) => l.split(' | ');
const swap = (s, from, to) => { if (!s.includes(from)) throw new Error('The kit changed. Not found: ' + from); return s.replace(from, to); };

// ---- the forty messages (the forty-first, for Easter, stays in the free kit) ----
const daysText = swap(kit.days, 'cannot get to church this Easter, and', 'cannot get to church, and');
export const days = daysText.split('\n').slice(0, 40).map(cells).map(([title, verse, today, ask], i) => ({
  n: i + 1, title, verse, today,
  text: [`Day ${i + 1}. ${title}`, verse, 'Today: ' + today, CARE, SITE + '/send'].join('\n'),
  second: ask ? ['A question for tomorrow', ask, "Tell your own story. Tell someone else's story only if they have said yes.", CARE].join('\n') : '',
}));

// ---- the six guides ----
let g = kit.guides;
g = swap(g, 'each morning until Easter, one verse', 'each morning, one verse');
g = swap(g, '"I am praying for the sick every day until Easter. Would you join me?"', '"I am praying for the sick every day for forty days. Would you join me?"');
g = swap(g, 'This is the last of the six guides. The forty days end on Saturday 27 March, and Easter Sunday is 28 March.', 'This is the last of the six guides. The forty days end this week. Next Sunday, make time in church to thank God together.');
g = swap(g, 'to your church on Easter Sunday, and', 'to your church next Sunday, and');
export const guides = g.split(/^= /m).slice(1).map((x) => x.trim().split('\n')).map(([top, begin, question, story, share, ...verses], i) => {
  const [, title, middle] = top.split(' |').map((x) => x.trim());
  return { n: i + 1, title, middle: !!middle, begin, question, story, share, verses };
});

// ---- the slides: the forty days (7), then Healing Sunday (9) ----
export const slides = kit.slides.split('\n').map(cells);
slides[0] = ['Forty days of praying for the sick', '%NAME%', slides[0][2], slides[0][3]];

const all = JSON.stringify([days, guides, slides]);
const dated = all.match(/Easter|Lent|Ash Wednesday|Palm Sunday|2027|February|March/);
if (days.length !== 40 || guides.length !== 6 || slides.length !== 16 || dated) throw new Error('The words are not whole, or a date is left in: ' + dated);
// every verse must still be in the kit exactly as it was
for (const v of [...days.map((d) => d.verse), ...guides.flatMap((x) => x.verses)]) if (!(kit.days + kit.guides).includes(v)) throw new Error('A verse changed: ' + v);
