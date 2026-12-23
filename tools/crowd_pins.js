// Eight tall Pinterest pictures (1000 by 1500), one for each person in the quiz "Where are you in the crowd?".
// Run from the repo root: node tools/crowd_pins.js [output folder]
// The drawings are the quiz's own: web/crowd/crowd-art.js on branch claude/project-thread-6wei5d.
// Needs Playwright with Chromium, the Carlito font, and the folder of the npm package @fontsource/gelasio
// (npm pack @fontsource/gelasio, then unpack it) named in GELASIO_DIR.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OUT = process.argv[2] || 'media/pins/crowd';
const FONT_DIR = process.env.GELASIO_DIR;
if (!FONT_DIR) { console.error('Set GELASIO_DIR to the unpacked @fontsource/gelasio folder.'); process.exit(1); }
const face = (weight, style) => `@font-face{font-family:Gelasio;font-weight:${weight};font-style:${style};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(FONT_DIR, 'files', `gelasio-latin-${weight}-${style}.woff2`)).toString('base64')})}`;
const FACES = face(700, 'normal') + face(400, 'italic');
const ART_REF = 'origin/claude/project-thread-6wei5d:web/crowd/crowd-art.js';

// art: the drawing's key in crowd-art.js. verse: exact Berean Standard Bible words.
const PINS = [
  { slug: 'willing', art: 'willing', head: 'He knew that Jesus could. Did He want to?', verse: '“I am willing,” He said.', ref: 'From Mark 1:41' },
  { slug: 'roof', art: 'carry', head: 'Someone you love is sick. Take a corner of the mat.', verse: '“When Jesus saw their faith…”', ref: 'From Mark 2:5' },
  { slug: 'cloak', art: 'touch', head: 'She did not ask aloud. She reached.', verse: '“Who touched My garments?”', ref: 'From Mark 5:30' },
  { slug: 'father', art: 'both', head: 'Praying for your child, and frightened too?', verse: '“I do believe; help my unbelief!”', ref: 'From Mark 9:24' },
  { slug: 'martha', art: 'evennow', head: 'When it did not go the way you prayed.', verse: '“Jesus wept.”', ref: 'John 11:35' },
  { slug: 'officer', art: 'word', head: 'He asked for someone who was at home in bed.', verse: '“But just say the word…”', ref: 'From Matthew 8:8' },
  { slug: 'ananias', art: 'sent', head: 'Nervous about praying for someone? So was he.', verse: '“Here I am, Lord.”', ref: 'From Acts 9:10' },
  { slug: 'gate', art: 'gate', head: 'You do not have to come with silver or gold.', verse: '“…but what I have I give you.”', ref: 'From Acts 3:6' },
];

const EMBLEM = '<svg class="em" viewBox="0 0 64 64" fill="none" stroke="#d6b668" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.3"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>';

const CSS = `*{margin:0;box-sizing:border-box}
body{width:1000px;height:1500px;background:radial-gradient(ellipse at 50% 52%,#1d3560 0,#13233f 62%);color:#f5f0e4;text-align:center;position:relative;overflow:hidden}
.fr{position:absolute;inset:26px;border:2px solid #d6b668;border-radius:8px}
.in{position:absolute;inset:26px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:44px 56px 46px}
.em{width:76px;height:76px}
h1{font:700 70px/1.12 Gelasio,Georgia,serif;text-wrap:balance}
.art{width:700px;height:700px;display:block}
.v{font:italic 400 48px/1.2 Gelasio,Georgia,serif;color:#f3e2ae}
.r{font:400 30px/1 Carlito,Calibri,sans-serif;margin-top:14px;color:#f5f0e4}
.f{font:700 29px/1 Carlito,Calibri,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#d6b668}`;

(async () => {
  const art = execFileSync('git', ['show', ART_REF], { encoding: 'utf8' });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 } });
  const problems = [];
  for (const p of PINS) {
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${FACES}${CSS}</style><body><div class="fr"></div><div class="in">${EMBLEM}<h1>${p.head}</h1><div id="a"></div><div><p class="v">${p.verse}</p><p class="r">${p.ref}</p></div><p class="f">Where are you in the crowd?</p></div>`);
    await page.addScriptTag({ content: art });
    await page.evaluate((k) => {
      const A = window.CrowdArt;
      document.getElementById('a').innerHTML = '<svg class="art" viewBox="0 0 360 360">' + A.DEFS + A.resultInner(k) + '</svg>';
      return document.fonts.ready.then(() => 0);
    }, p.art);
    const fit = await page.evaluate(async () => {
      const loaded = async (f) => (await document.fonts.load(f)).length > 0;
      const box = document.querySelector('.in');
      return { over: box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth, serif: await loaded('700 70px Gelasio') && await loaded('italic 400 48px Gelasio') };
    });
    if (fit.over || !fit.serif) problems.push(p.slug + ' ' + JSON.stringify(fit));
    await page.screenshot({ path: path.join(OUT, `crowd-${p.slug}_pin_1000x1500.png`) });
  }
  await browser.close();
  console.log('PROBLEMS:', problems.length ? problems.join('; ') : 'none');
})();
