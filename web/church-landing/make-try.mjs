// Makes files/try.htm, (.htm, because the later steps of the website change every .html page) the walk through the app on /church, from the demo that "Find the best sales strategy" keeps.
// node make-try.mjs /mnt/project-files/overview/demo/index.html > files/try.htm . Change the walk there. The prices and promises of the demo stay out: they stand on /church only.
import { readFileSync } from 'node:fs';
let s = readFileSync(process.argv[2], 'utf8');
const once = (from, to) => { const n = s.split(from).length; if (n !== 2) { console.error('expected once: ' + String(from).slice(0, 60) + ' ' + (n - 1)); process.exit(1); } s = s.replace(from, () => to); };
const drop = (from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) { console.error('not found: ' + from); process.exit(1); } s = s.slice(0, a) + s.slice(b); };
s = s.replace(/@font-face\{[^}]*\}\n?/g, '');
s = s.replace(/<meta name="claude:search"[^>]*>\n?/, '');
once('<html lang="en">', '<html lang="en" data-theme="dark" class="inside">');
once('<title>Prayer app demo</title>', '<title>A walk through the prayer app</title>\n<meta name="robots" content="noindex">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400&family=Carlito:wght@0,400;0,700&display=swap">'.replace('Carlito:wght@0,400;0,700', 'Carlito:wght@400;700'));
drop('<header class="top">', '<main>');
drop('<div class="after" id="after">', '</main>');
once('</style>', `.inside .stage{padding:14px 0 26px}.made{color:var(--soft);font-size:16px;margin:0;padding:6px 60px 10px 0}h1.made{font-family:inherit;font-weight:400}
@media(max-width:860px){.inside .say{position:sticky}.inside .scr{height:min(650px,max(480px,calc(100svh - 268px)))}.yours{padding-bottom:12px}.yours span{display:none}.yours label{font-size:16px}}
</style>`);
once('<div class="yours">', '<h1 class="made" style="grid-column:1/-1">A walk through the app. Tap the gold ring, or press Next. The people are made up.</h1><div class="yours">');
once("$('cn').addEventListener('input',draw);", "try{$('cn').value=sessionStorage.getItem('church')||''}catch(e){}\n$('cn').addEventListener('input',draw);");
once("if(location.hash==='#inside')document.documentElement.classList.add('inside');", '');
if (/A\$|US\$|__QR__/.test(s)) { console.error('a price or an empty code is left'); process.exit(1); }
process.stdout.write(s);
