// So that everyone can use every page: words that can be read by weak eyes, large text that still fits, and names for a screen reader. No word a visitor sees changes.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const CSS = `
/* everyone: small gold words are a deeper gold on white and cream; large text never pushes a page sideways */
:root { --gold-ink: #80611c; }
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) { --gold-ink: #d6b668; } }
:root[data-theme='dark'] { --gold-ink: #d6b668; }
.pagehead .eyebrow, main .bigverse cite, .band .qn, .band .label, .band .pc-flag, .pagehead .pc-lensname a, .pray-it b, .daylist i, main .pc-at span, .edprice { color: var(--gold-ink) !important; }
.printset > *, .pcard > *, .pcard .in, .pc-list a > *, .pc-choose > * { min-width: 0; max-width: 100%; }
.printset, .pcard, .pc-list { overflow-wrap: break-word; }
.btn { max-width: 100%; }
main p, main li, main dd { overflow-wrap: break-word; }
.pair > img, main figure { min-width: 0; }
main figcaption { flex-wrap: wrap; }
.bgs > * { min-width: 0; }
@media (max-width: 39.99rem) { .bgs { grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); } }
.pod-eps a { background: var(--paper); }
.band h1 { font-family: var(--serif); }
`;
export default function everyone(dir, fail) {
  const css = `${dir}/site.css`; writeFileSync(css, readFileSync(css, 'utf8') + CSS);
  const page = (name, swaps) => {
    const file = `${dir}/${name}.html`; let t = readFileSync(file, 'utf8');
    for (const [from, to, many] of swaps) { const k = t.split(from).length - 1; if (many ? !k : k !== 1) fail(`everyone: expected ${many ? 'some' : 'one'} on /${name}, found ${k}: ${from}`); t = t.split(from).join(to); }
    writeFileSync(file, t);
  };
  // a link that is chosen says so in the way a link may
  page('pray', [['aria-pressed', 'aria-current', 1]]);   // the podcast pages are made elsewhere (tools of the podcast), and only read site.css from here
  // the first screen of these pages is a named place, not loose words
  page('night', [['<div class="room" id="room">', '<div class="room" id="room" role="region" aria-label="How to Pray for the Sick, in the night">']]);
  page('hand', [['<div class="room" id="room">', '<div class="room" id="room" role="region" aria-label="Pray for them by name">']]);
  page('evening', [['<div class="top">', '<div class="top" role="region" aria-label="One prayer for this evening">']]);
  page('healings', [['role="img" aria-label="A small town of paper houses beside a lake at night"', 'role="group" aria-label="A small town of paper houses beside a lake at night"', 1]]);
}
