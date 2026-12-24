// The heads of three pages: /christmas (the light of the star runs from window to window) and /give (one book turns out to be two), which move once, and /free, whose button now stands on the first screen of a phone. And six pages answer who pays for the free things.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const V = '2', DIR = 'films/heads-v1/';
export default (get, root = '') => {
  const pub = root + 'public/';
  mkdirSync(pub + DIR, { recursive: true });
  for (const f of ['heads.css', 'heads.js', 'christmas-v1.mp4', 'christmas-v1s.mp4']) writeFileSync(pub + DIR + f, get(f));
  const change = (page, pairs) => {
    const file = pub + page + '.html';
    let html = readFileSync(file, 'utf8');
    for (const [from, to] of pairs) {
      if (html.split(from).length !== 2) throw new Error('Heads: /' + page + ' does not have this once: ' + from.slice(0, 60));
      html = html.replace(from, () => to);
    }
    writeFileSync(file, html);
  };
  const css = ['</head>', `<link rel="stylesheet" href="/${DIR}heads.css?${V}">\n</head>`];
  const picture = '<img src="/link/christmas-prayer.jpg" width="1200" height="630" alt="">';
  change('christmas', [css, ['<section class="xm">' + picture, `<section class="xm"><div class="sky">${picture}</div>`], ['</body>', `<script src="/${DIR}heads.js?${V}" defer></script>\n</body>`]]);
  change('give', [css, ['<div class="pair"', '<div class="pair two"']]);
  // Graham, 24 December 2026: "Who pays for the audiobook that it's free? Refer to Jesus." The true facts about money stay beside it.
  const paid = (margin) => `<p style="font:italic 1.15rem/1.4 Gelasio,Georgia,serif;text-wrap:balance;margin:${margin}">Who pays for it? Jesus. He paid for it all.</p>`;
  change('index', [['<form class="gf-form"', paid('.9rem 0 0') + '\n      <form class="gf-form"']]);
  change('free', [css, ['<p class="note">Free. You will get the book now', paid('.8rem 0 .5rem') + '\n      <p class="note">Free. You will get the book now']]);
  const listen = '<p>The whole audiobook is free. Enter your first name and email, and it opens';
  change('audiobook', [[listen, paid('0 0 .5rem') + '\n    ' + listen]]);
  const sample = '<nav class="toc" aria-label="In this sample">';
  change('read', [[sample, paid('.7rem 0 .4rem') + '\n    ' + sample]]);
  change('home', [['</head>', '<style>@media (prefers-color-scheme:dark){.pod-title{color:#f5f0e4!important}}</style>\n</head>'], ['<p>I sell the printed book and the Kindle edition. That is how this work is paid for.</p>', '<p>Who pays for what is free? Jesus. He paid for it all, and He gives through His body, the church. I sell the printed book and the Kindle edition, and each one helps to pay for this work.</p>']]);
  change('church', [['<p><strong>The churches that take a year carry the cost for everyone.</strong></p>', '<p><strong>Who pays for it? Jesus. He paid for it all.</strong> He gives through His body, the church. The churches that take a year carry the cost of the app for everyone.</p>']]);
  console.log('Heads: /christmas and /give move once; /free has its button on the first screen; who pays: Jesus.');
};
