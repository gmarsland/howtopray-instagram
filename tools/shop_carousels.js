// Three-slide picture posts for the shop's Instagram, 1080 by 1350.
// Usage: node make_carousels.js PICTURES_DIR OUT_DIR   (PICTURES_DIR also holds Gel.ttf and GelI.ttf, the Gelasio fonts)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [src, out] = process.argv.slice(2).map(p => path.resolve(p));
const EM = '<svg viewBox="0 0 64 64" fill="none" stroke="#d6b668" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></svg>';
const posts = [
  { id: 'hoodie-jesus-is-the-healer', q: 'Who would you wear it for?', front: 'hoodie_g0.webp', back: 'hoodie_g5.webp', full: true, line: 'The code opens a free prayer.', name: 'Heavyweight Hoodie', sub: 'Jesus is the healer. Navy.', price: 'From US$79', note: 'It runs small. Order one size up.' },
  { id: 't-shirt-jesus-is-the-healer-pink', q: 'Who will ask you about it?', front: 'pinktee_g0.webp', back: 'pinktee_g5.webp', line: 'If they ask, the code opens a free prayer.', name: 'Women’s T-Shirt', sub: 'Jesus is the healer. Pink.', price: 'From US$45', note: 'Soft cotton, relaxed fit.' },
  { id: 't-shirt-it-is-finished', q: 'What did He say?', front: 'whitetee_p.webp', back: 'whitetee1.jpg', line: 'Three words from the cross. John 19:30.', name: 'Heavyweight T-Shirt', sub: 'It is finished. White.', price: 'From US$49', note: 'Heavy cotton, relaxed fit.' },
  { id: 'jumper-i-am-willing', q: 'Is He willing?', front: 'crew_p.webp', back: 'crew1.jpg', line: 'His own answer. Mark 1:41.', name: 'Premium Crew Jumper', sub: 'I am willing. White.', price: 'From US$69', note: 'Soft fleece, regular fit.' },
];
const css = `@font-face{font-family:G;src:url(file://${src}/Gel.ttf);font-weight:400 700}@font-face{font-family:G;font-style:italic;src:url(file://${src}/GelI.ttf);font-weight:400 700}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:G,Georgia,serif;color:#f5f0e4;text-align:center}
img.f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sh{position:absolute;left:0;right:0;bottom:0;height:520px;background:linear-gradient(#0b142400,#0b1424d9 60%,#0b1424f2)}
.q{position:absolute;left:70px;right:70px;bottom:92px;font-weight:700;font-size:104px;line-height:1.06;text-wrap:balance}
.b{background:#f5f0e4;color:#13233f}.b img.p{position:absolute;left:50%;top:20px;height:1130px;transform:translateX(-50%);mix-blend-mode:multiply}
.b .l{position:absolute;left:70px;right:70px;bottom:78px;font-style:italic;font-size:62px;line-height:1.15;text-wrap:balance}
.n{background:#13233f;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 90px}.n svg{width:150px;margin-bottom:44px}
.n h1{font-size:92px;line-height:1.06;font-weight:700;text-wrap:balance}.n .s{font-style:italic;font-size:54px;color:#d6b668;margin-top:22px}.n .pr{font-size:70px;margin-top:44px;font-weight:700}
.n p{font-family:Carlito,Calibri,sans-serif;font-size:42px;line-height:1.3;margin-top:18px}.n .a{font-family:Carlito,Calibri,sans-serif;font-weight:700;font-size:56px;margin-top:52px;color:#13233f;background:#d6b668;padding:18px 40px;border-radius:14px}`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const u = f => `file://${src}/${f}`;
  for (const x of posts) {
    const s = [
      `<body><img class="f" src="${u(x.front)}"><div class="sh"></div><div class="q">${x.q}</div>`,
      x.full ? `<body><img class="f" src="${u(x.back)}"><div class="sh" style="height:380px"></div><div class="l" style="position:absolute;left:70px;right:70px;bottom:78px;font-style:italic;font-size:62px">${x.line}</div>`
             : `<body class="b"><img class="p" src="${u(x.back)}"><div class="l">${x.line}</div>`,
      `<body class="n">${EM}<h1>${x.name}</h1><div class="s">${x.sub}</div><div class="pr">${x.price}</div><p>Made when you order it. ${x.note}</p><div class="a">JesusIsTheHealer.shop</div>`,
    ];
    for (const [i, h] of s.entries()) {
      const t = path.join(src, '_slide.html');
      fs.writeFileSync(t, `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style>${h}`);
      await p.goto('file://' + t); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(out, `${x.id}_${i + 1}.jpg`), type: 'jpeg', quality: 92 });
    }
  }
  await b.close();
})();
