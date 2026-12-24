// 25 December 2026: easier to read. (1) A long prayer stands upright; a Bible verse stays in italics, as the brand asks. No lonely last word. (2) Five headings say what they mean. Take the line 'plain' out of steps-load.mjs to undo it.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const READ = '<style id="plain">.prayer p,.prayer .words,.prayer .words p,.pray-it,.hold-sheet p{font-style:normal}blockquote,blockquote p,.verse p{font-style:italic}blockquote cite,blockquote .ref,blockquote footer{font-style:normal}h2+.prayers{margin-top:1.4rem}h2+p+.verse{margin-top:1rem}p,li,blockquote{text-wrap:pretty}h1,h2,h3,.lede{text-wrap:balance}@media print{.prayer,.verse{break-inside:avoid}}</style>';
const DARK = '<style id="dark-gold">@media(prefers-color-scheme:dark){.label,.pray-it b{color:#d6b668!important}}</style>'; // two pages whose gold words were too dark at night
const WORDS = { watch: [['Is it not too late?', 'Is it too late?']], pray: [['The model at a glance', 'The nine steps, on one page'], ['Prayers for healing for the moments that matter', 'Prayers for surgery, for pain and for waiting']], 'prayer-for-healing': [['Prayers for the moments that matter', 'Prayers for surgery, for pain and for waiting']], read: [['This is where the free sample ends', 'The free pages end here']], start: [['Short prayers for the moments that matter.', 'Short prayers for surgery, for pain and for waiting.']] };
export default (get, root = '') => {
  const P = root + 'public/'; let read = 0; const gone = [];
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && !/^(for-you\/|audiobook\/listen|course\/watch|church\/slides|shop)/.test(x))) {
    let t = readFileSync(P + f, 'utf8'); const old = t;
    if (!t.includes('</head>') || t.includes('id="plain"')) continue;
    if (/class=["'][^"']*\bprayer\b|class=["'](?:pray-it|verse)|hold-sheet/.test(t)) { t = t.replace('</head>', () => READ + '\n</head>'); read++; }
    t = t.replace(/<blockquote>(?=Even though I walk)/g, '<blockquote class="verse">');
    if (f === 'healing-scriptures.html' || f === 'prayer-for-healing.html') t = t.replace('</head>', () => DARK + '\n</head>');
    if (f === 'quizzes.html') t = t.replace('</head>', () => '<style>.w-wall .btn{text-shadow:none}</style>\n</head>');
    if (t !== old) writeFileSync(P + f, t);
  }
  for (const [n, list] of Object.entries(WORDS)) { const p = P + n + '.html'; let t = existsSync(p) ? readFileSync(p, 'utf8') : ''; for (const [a, b] of list) { if (!t.includes(a)) gone.push(n + ': ' + a); t = t.replaceAll(a, b); } if (t) writeFileSync(p, t); }
  console.log(`Plain: prayers stand upright on ${read} pages.${gone.length ? ' NOT FOUND: ' + gone.join(' | ') : ''}`);
};
