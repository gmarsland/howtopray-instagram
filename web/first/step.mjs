// What people came for comes first (25 December 2026).
// 1. The buttons under a prayer: one to press, the others as quiet links beside it, on every page where four boxes stood in a pile. 2. /prayer-for-healing: the prayers before the film.
// 3. /cards: a button at the top that leads to the prayers, and the phone pictures as a row to swipe. 4. A little air where a list was glued to its title.
// 5. The same foot on /tell, /together and /seven/1 as everywhere.
import { readFileSync, writeFileSync } from 'node:fs';
const DO = `<style>.pr-do{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem 1.1rem;margin-top:1.1rem}.pr-do button{margin:0}.prayers .pr-do{column-gap:.7rem}.prayers .pr-do .tn-go{padding-inline:.65rem}.pr-do .hold-go,.pr-do .btn.cp{width:auto;min-height:48px;padding:.4rem 0;border:0;background:none;box-shadow:none;color:var(--ink);font:700 1.08rem Carlito,Calibri,sans-serif;text-decoration:underline;text-underline-offset:.22em}@media print{.pr-do{display:none}}</style>
<script>addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.prayer').forEach(function(p){var get=function(s){if(p.tagName==='LI')return p.querySelector(s);var n=p.nextElementSibling;while(n&&!n.matches('.prayer,h2,h3')){var f=n.matches(s)?n:n.matches('p,.acts')&&n.querySelector(s);if(f)return f;n=n.nextElementSibling}},b=[get('.tn-go'),get('.hold-go'),get('.btn.cp')].filter(Boolean);if(b.length<2)return;var d=document.createElement('div');d.className='pr-do';p.tagName==='LI'?p.append(d):p.after(d);b.forEach(function(x){var q=x.parentElement;d.append(x);if(q.tagName==='P'&&!q.children.length)q.remove()})})})</script>`;
const AIR = '<style>.stack>h2+ul,.stack>h3+ul,.stack>h2+ol,.stack>h3+ol,.stack>p+ol.week{margin-top:1rem}.stack>p+blockquote{margin-top:1rem}</style>';
const CARDS = '<style>#open52:empty{display:none}@media (max-width:39.99rem){#phone .bgs:not(#rest){display:flex;gap:.9rem;margin-inline:-1rem;padding:0 1rem .6rem;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-left:1rem}#phone .bgs:not(#rest) .bg{flex:0 0 58%;align-content:start;scroll-snap-align:start}}</style>';
export default (get, root = '') => {
  const done = [], not = [];
  const edit = (page, name, fn) => { const p = `${root}public/${page}.html`, t = readFileSync(p, 'utf8'), n = fn(t); if (n === t) not.push(`${page}: ${name}`); else { writeFileSync(p, n); done.push(page); } };
  const head = (s) => (t) => t.replace('</head>', () => s + '\n</head>');
  for (const p of ['christmas', 'someone-i-love-is-sick', 'is-it-gods-will-to-heal-me', 'prayer-for-healing', 'prayer-for-my-sick-child', 'es', 'pt']) edit(p, 'the buttons', head(DO));
  for (const p of ['someone-i-love-is-sick', 'is-it-gods-will-to-heal-me']) edit(p, 'the same button twice', (t) => t.replace(/ <a class="btn line" href="\/pray\?utm_source=(?:news-page#them|gods-will#me)">Pray it (?:slowly, )?step by step<\/a>/, '')); // "Pray it slowly" does this now
  for (const p of ['prayer-for-healing', 'healing-scriptures', 'how-to-pray-for-a-sick-friend', 'someone-i-love-is-sick', 'prayer-for-my-sick-child', 'is-it-gods-will-to-heal-me', 'quiz-what-happened-next']) edit(p, 'the air', head(AIR));
  edit('prayer-for-healing', 'the film after the prayers', (t) => t.replace(/(<section class="fh" id="film"[\s\S]*?<\/section>)(\s*)(<section class="band mist">[\s\S]*?<\/section>)/, '$3$2$1'));
  edit('cards', 'the button at the top', (t) => t.replace('and to keep on your phone.</p></div>', 'and to keep on your phone.</p><p class="acts" style="margin-top:1.2rem"><a class="btn" href="#find-h">Choose a prayer</a></p></div>'));
  edit('cards', 'the phone pictures', head(CARDS));
  // 5. three pages still had the long old foot, a list of 26 links: they get the street with its windows, as every other page has
  const film = readFileSync(`${root}public/watch/rise-up.html`, 'utf8'), street = film.match(/<nav class="onw"[\s\S]*?<\/nav>/)?.[0].replace(/<div class="ty">[\s\S]*?<\/a><\/div>\n?/, '').replace('class="on-h here"', 'class="on-h"') || '', css = film.match(/<link rel="stylesheet" href="\/films\/onward-v1\/onward\.css[^>]*>/)?.[0], js = film.match(/<script src="\/films\/onward-v1\/onward\.js[^>]*><\/script>/)?.[0];
  for (const p of ['tell', 'together', 'seven/1']) edit(p, 'the street', (t) => !street || !css || !js || t.includes('class="onw"') ? t : t.replace(/\s*<nav aria-label="Footer">[\s\S]*?<\/nav>/, '').replace(/\s*<p class="follow">(?:Prayers for|Pray in):[\s\S]*?<\/p>/g, '').replace('<footer>', () => street + '\n<footer>').replace('</head>', () => css + '\n</head>').replace('</body>', () => js + '\n</body>'));
  console.log(`First things first: ${[...new Set(done)].join(', ')}.${not.length ? ' NOT FOUND: ' + not.join('; ') : ''}`);
};
