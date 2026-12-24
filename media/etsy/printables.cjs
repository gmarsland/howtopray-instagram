// Pictures (2000 x 1500) and short silent videos (1080 x 1440) for the five things to print.
// node printables.cjs <folder with cards/, hj-NNN.jpg, fonts/> <folder for the results>
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process');
const [IN, OUT] = process.argv.slice(2), only = process.argv.slice(4);
const b64 = f => fs.readFileSync(f).toString('base64');
const card = (s, n) => `data:image/jpeg;base64,${b64(`${IN}/cards/${s}_${String(n).padStart(2, '0')}.jpg`)}`;
const page = n => `data:image/jpeg;base64,${b64(`${IN}/hj-${String(n).padStart(3, '0')}.jpg`)}`;
const face = (w, st) => `@font-face{font-family:Gelasio;font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64(`${IN}/fonts/gelasio-latin-${w}-${st}.woff2`)})}`;
const FONTS = [[400, 'normal'], [400, 'italic'], [600, 'normal'], [500, 'normal']].map(a => face(...a)).join('');
const EM = (c, s) => `<svg viewBox="-50 -50 100 100" width="${s}" height="${s}" style="display:block"><g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><circle r="21"/>${[...Array(12)].map((_, i) => `<path d="M0 -30V-${i % 3 ? 37 : 43}" transform="rotate(${i * 30})"/>`).join('')}<path d="M0 -12V12M-7 -4H7"/></g></svg>`;
const S = {
  hospital: { name: '16 hospital prayer cards', sub: 'For the operation, the waiting and the night', show: [1, 2, 5, 13, 8, 15], close: 1, give: 15 },
  caregiver: { name: '16 prayer cards for caregivers', sub: 'For the long days of looking after somebody', show: [1, 2, 3, 4, 5, 15], close: 1, give: 15 },
  team: { name: '20 cards for prayer teams', sub: 'To pray together, visit, and leave a card behind', show: [1, 2, 3, 4, 5, 13], close: 2, give: 13 },
  full: { name: '52 prayers for the sick', sub: 'One for each hard day, with a gap for a name', show: [5, 14, 18, 22, 32, 35], close: 32, give: 57 },
  journal: { name: '40 days of praying for the sick', sub: 'A page to read, and a page to write', journal: true },
};
const CSS = `${FONTS}*{box-sizing:border-box;margin:0}html,body{width:100%;height:100%}body{font-family:Carlito;color:#262a31;position:relative;overflow:hidden}
.dk{background:radial-gradient(circle at 30% 32%,#2b4670,#13233f 74%);color:#f5f0e4}.lt{background:linear-gradient(160deg,#faf7ef,#efe7d5)}
h1{font:600 96px/1.1 Gelasio;color:#13233f;text-wrap:balance}.dk h1{color:#f5f0e4}p{font-size:46px;line-height:1.35}
.lb{font:700 32px Carlito;letter-spacing:.17em;text-transform:uppercase;color:#a98431}.dk .lb{color:#d6b668}
img{display:block}.c{position:absolute;border-radius:16px;box-shadow:0 22px 50px rgba(20,30,50,.30),0 3px 8px rgba(20,30,50,.18);background:#fff}
.a{position:absolute}`;
const doc = (cl, body) => `<!doctype html><meta charset=utf-8><style>${CSS}</style><body class="${cl}">${body}</body>`;
const at = (src, x, y, w, r = 0) => `<img class=c src="${src}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg)">`;

function pictures(k) {
  const s = S[k], o = {};
  const steps = doc('dk', `<div class=a style="left:0;right:0;top:130px;text-align:center"><h1>On your table today</h1></div>
   ${[['1', 'Buy it once', 'Nothing is posted. It is a file, so there is nothing to wait for.'], ['2', 'Download the PDF', `${s.journal ? 'Pages of 6 by 9 inches. They fit US Letter and A4 paper.' : 'For US Letter and for A4 paper.'} Etsy keeps it in your purchases.`], ['3', s.journal ? 'Print it' : 'Print, and cut', s.journal ? 'At home, or at a print shop. Hold the pages with a clip, a ring or a thread.' : 'Thick paper is best. Cut along the small marks.']]
    .map(([n, h, t], i) => `<div class=a style="left:${130 + i * 600}px;top:440px;width:540px;height:760px;background:#1a2b49;border:3px solid #d6b668;border-radius:26px;padding:60px 50px;text-align:center"><div style="font:600 150px/1 Gelasio;color:#d6b668">${n}</div><div style="font:600 62px/1.15 Gelasio;margin:50px 0 34px">${h}</div><p style="font-size:42px">${t}</p></div>`).join('')}
   <div class="a lb" style="left:0;right:0;bottom:120px;text-align:center">Print as many as you need for your own home</div>`);
  if (s.journal) {
    o['1'] = doc('dk', `<div class=a style="left:120px;top:250px;width:800px">${EM('#d6b668', 130)}<h1 style="margin-top:34px;font-size:112px">40 days of praying for the sick</h1><p style="color:#d6b668;margin-top:34px">One verse, one prayer and one person, each day.</p><div class=lb style="margin-top:60px;color:#f5f0e4;border-top:3px solid #d6b668;padding-top:30px;display:inline-block">A prayer journal to print</div></div>${at(page(1), 1050, 130, 820, 2)}`);
    const spread = (h, a, b, l) => doc('lt', `<div class=a style="left:0;right:0;top:80px;text-align:center"><h1 style="font-size:84px">${h}</h1><div class=lb style="margin-top:22px">${l}</div></div>${at(page(a), 215, 330, 770)}${at(page(b), 1015, 330, 770)}`);
    o['2'] = spread('A page to read, and a page to write', 11, 12, 'Every day for forty days');
    o['3'] = spread('A day of rest, each week', 17, 18, 'Look back, and write what you saw God do');
    o['4'] = spread('It tells you how to begin', 5, 6, 'Made for people who do not know what to say');
    o['5'] = steps;
    return o;
  }
  const C = n => card(k, n);
  o['1'] = doc('dk', `<div class=a style="left:110px;top:230px;width:800px">${EM('#d6b668', 130)}<h1 style="margin-top:34px;font-size:116px">${s.name}</h1><p style="color:#d6b668;margin-top:34px">${s.sub}</p><div class=lb style="margin-top:60px;color:#f5f0e4;border-top:3px solid #d6b668;padding-top:30px;display:inline-block">Print them at home today</div></div>
    ${at(C(s.show[1]), 930, 90, 500, -8)}${at(C(s.show[2]), 1430, 120, 500, 8)}${at(C(s.show[0]), 1110, 500, 640, -1)}`);
  o['2'] = doc('lt', `${at(C(s.close), 130, 130, 910, -2)}<div class=a style="left:1150px;top:190px;width:740px"><h1>Words, when you have none</h1>
    ${[['A real moment', 'Each card is for one kind of day.'], ['A verse from the Bible', 'Berean Standard Bible.'], ['A short prayer', 'With a gap, so you can say the name.']].map(([a, b]) => `<div style="border-top:3px solid #d9c48f;margin-top:46px;padding-top:36px"><div style="font:600 56px Gelasio;color:#1f3a63">${a}</div><p style="font-size:42px;margin-top:12px">${b}</p></div>`).join('')}</div>`);
  o['4'] = doc('lt', `<div class=a style="left:120px;top:250px;width:800px">${EM('#a98431', 120)}<h1 style="margin-top:34px">Leave one behind</h1><p style="margin-top:40px">These say “I prayed for you today”, with lines for your own words.</p><p style="margin-top:34px">For a bedside table, a letterbox, or a coat pocket.</p></div>${at(C(s.give + 1), 1250, 110, 620, 7)}${at(C(s.give), 1010, 400, 740, -4)}`);
  o['5'] = steps;
  return o;
}

// The video: a clock in the page is stepped, one picture a frame.
function film(k) {
  const s = S[k], imgs = s.journal ? [1, 11, 12, 13, 14, 17].map(page) : s.show.map(n => card(k, n)), n = imgs.length;
  const w = s.journal ? 760 : 800, h = s.journal ? w * 1.5 : w * 367.2 / 270;
  const body = `<div id=t class=a style="left:70px;right:70px;top:430px;text-align:center"><div style="display:inline-block">${EM('#d6b668', 190)}</div><h1 style="font-size:104px;margin-top:40px">${s.name}</h1><p style="font-size:50px;color:#d6b668;margin-top:34px">${s.sub}</p></div>
  ${imgs.map((x, i) => `<img class=c id=c${i} src="${x}" style="left:${(1080 - w) / 2}px;top:${(1440 - h) / 2 - 60}px;width:${w}px;box-shadow:0 14px 34px rgba(0,0,0,.38)">`).join('')}
  <div id=e class=a style="left:0;right:0;bottom:0;padding:44px 40px 54px;text-align:center;background:linear-gradient(rgba(19,35,63,0),#13233f 34%)"><div style="font:600 66px Gelasio">Print ${s.journal ? 'it' : 'them'} at home today</div><div class=lb style="margin-top:16px;font-size:30px">${s.journal ? 'Forty days, six days of rest' : 'US Letter and A4'}</div></div>
  <script>const N=${n},ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3),R=[-3,2.5,-1.5,3,-2.5,.8];
  function clock(t){const q=(id,o,tr)=>{const e=document.getElementById(id).style;e.opacity=o;if(tr)e.transform=tr};
   const a=ease(t/.5),b=ease((t-1.35)/.4);q('t',a*(1-b),'translateY('+(24*(1-a)-60*b)+'px)');
   for(let i=0;i<N;i++){const u=ease((t-1.45-i*.85)/.55),z=1-Math.min(.06,.015*Math.max(0,(t-2-i*.85)));q('c'+i,u>0?1:0,'translateY('+(1300*(1-u))+'px) rotate('+(R[i]+14*(1-u))+'deg) scale('+z+')')}
   const f=ease((t-1.45-(N-1)*.85-.7)/.5);q('e',f,'translateY('+(40*(1-f))+'px)')}</script>`;
  return [doc('dk', body), 1.45 + (n - 1) * .85 + 2.6];
}

(async () => {
  const b = await chromium.launch();
  for (const k of only.length ? only : Object.keys(S)) {
    const p = await b.newPage({ viewport: { width: 2000, height: 1500 } });
    for (const [n, html] of Object.entries(pictures(k))) { await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${OUT}/${k}-${n}.jpg`, quality: 90, type: 'jpeg' }); }
    if (process.env.PICS) { await p.close(); continue; }
    await p.setViewportSize({ width: 1080, height: 1440 });
    const [html, len] = film(k), d = fs.mkdtempSync('/tmp/film-');
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    const total = Math.round(len * 30);
    for (let i = 0; i < total; i++) { await p.evaluate(t => clock(t), i / 30); await p.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, quality: 93, type: 'jpeg' }); }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${d}/%04d.jpg`, '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${OUT}/print-${k}.mp4`]);
    fs.rmSync(d, { recursive: true }); console.log(k, len.toFixed(1)); await p.close();
  }
  await b.close();
})();
