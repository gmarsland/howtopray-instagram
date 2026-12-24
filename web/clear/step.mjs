// 25 December 2026. (1) On a phone set to dark, the site's colours turn over. Pages with a paper of their own (Chapter One, a part of /church) keep their paper, so they keep dark letters too; the quizzes get light letters.
// (2) Two links on night pictures were navy on navy. (3) /films said the same three things under every film; now once, at the end, and four song films stand there with a door to all of them.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const DAY = '--paper:#fff;--mist:#f3f5f9;--text:#262a31;--muted:#5a6371;--ink:#1f3a63;--title:#13233f;--gold:#a98431;--gold-soft:#d6b668;--rule:#d9c48f;--warm:#f5f0e4;--btn-bg:#1f3a63;--btn-fg:#fff;--btn-hover:#13233f;--mark:#80611c;color-scheme:light';
export default (get, root = '') => {
  const P = root + 'public/', done = [];
  const edit = (file, name, fn) => { const t = readFileSync(P + file, 'utf8'), n = fn(t); if (n === t) console.log(`Clear: ${name} NOT FOUND`); else { writeFileSync(P + file, n); done.push(name); } };
  const C = 'films/best-v1/';
  edit(C + 'read.css', 'the paper of Chapter One', (t) => `${t}\n.bk-paper{${DAY}}\n`);
  edit(C + 'quiz.css', 'the quizzes in the dark', (t) => `${t}\n@media screen and (prefers-color-scheme:dark){.q-one .q .qt{color:#f5f0e4}.q-one .q .qn{color:#d6b668}.q-all{color:#f3ead6}.q input:checked+label{color:#13233f}}\n`);
  edit('read.html', 'its number', (t) => t.replace('best-v1/read.css?1', 'best-v1/read.css?2'));
  let q = 0; for (const f of get.quizzes ?? ['finish-the-promise', 'true-or-not-quite', 'what-did-he-promise', 'what-happened-next', 'what-would-you-say', 'where-am-i-today', 'which-promise', 'who-met-jesus']) edit(`quiz-${f}.html`, `quiz ${++q}`, (t) => t.replace('best-v1/quiz.css?1', 'best-v1/quiz.css?2'));
  edit('church.html', 'the sign on /church', (t) => t.replace('</head>', `<style>.sign .plate{${DAY}}</style>\n</head>`));
  edit('send.html', 'the link on /send', (t) => t.replace('<a href="/together?utm_source=send">', '<a style="color:#f5f0e4" href="/together?utm_source=send">'));
  edit('jesus.html', 'the link on /jesus', (t) => t.replace("<p><a href='/prayer/when-you-have-doubts'>", "<p><a style='color:#f5f0e4' href='/prayer/when-you-have-doubts'>"));
  edit('films.html', 'the page of the films', (t) => {
    let n = 0;
    const CARE = /\s*<p class="film-send">[^<]*<\/p>|\s*<div class="film-care">[\s\S]*?<\/p><\/div>/g;
    let s = t.replace(/<article class="film"[\s\S]*?<\/article>/g, (a) => { const made = a.match(/\s*<p class="film-made">([\s\S]*?)<\/p>/); if (!made) return a; n++;
      const from = a.match(/\((?:from )?([^()]*?), Berean Standard Bible\)/);
      return a.replace(CARE, '').replace(made[0], `\n    <p class="film-ai">Pictures, music and voices made with AI. Words from ${from[1]}.</p>`).replace(/(<div class="tr-in">)/, `$1<p class="muted">${made[1]}</p>`); });
    if (n !== 5) return t;
    s = s.replace(/(<\/article>\n<\/div>)(\n<p class="follow-us)/, `$1\n<div class="film-care one"><p>If you are still sick, you are not to blame. There is a free prayer you can pray tonight. Please keep seeing your doctor.</p><p><a class="btn navy" href="/pray">Pray it now, free</a></p></div>$2`);
    s = s.replace(/(<section class="fs" id="songs"[\s\S]*?<ul>)([\s\S]*?)<\/ul>/, (x, head, list) => `${head}${list.split('</li>').slice(0, 4).map((l) => l.replace(/films\/watch-v1\/([a-z-]+)-v\d+\.webp" alt="" width="720" height="1280"/, 'films/covers-v1/$1.webp" alt="" width="480" height="854"')).join('</li>')}</li></ul><p class="fs-all"><a class="btn gold" href="/watch">See all the films</a></p>`);
    return s.replace('</head>', '<style>.film-ai{font-size:1rem;color:var(--muted)}.film-care.one{max-width:40rem;margin-inline:auto}.fs p.fs-all{margin:2rem auto 0;text-align:center;max-width:none}.fs-all .btn{background:#d6b668;border-color:#d6b668;color:#13233f}</style>\n</head>');
  });
  // the name of the verse on a day of the forty: gold on white was too pale to read
  let days = 0; for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const t = readFileSync(P + f, 'utf8'); if (!/class="[^"]*\bbigverse\b/.test(t)) continue; writeFileSync(P + f, t.replace('</head>', '<style>@media (prefers-color-scheme:light){.bigverse cite{color:#80611c}}</style>\n</head>')); days++; }
  console.log(`Clear: the verse on ${days} days; ${done.length} of 15 done.`);
};
