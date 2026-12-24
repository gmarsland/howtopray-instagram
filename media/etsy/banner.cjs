// The big banner of the Etsy shop, 3360 x 840, and the square shop picture. node banner.cjs <fonts folder>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = __dirname, F = process.argv[2], b64 = f => fs.readFileSync(f).toString('base64');
const pic = k => `data:image/jpeg;base64,${b64(path.join(D, 'pictures', k + '.jpg'))}`;
const face = (w, s) => `@font-face{font-family:Gelasio;font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(`${F}/gelasio-latin-${w}-${s}.woff2`)})}`;
const EM = (c, s) => `<svg viewBox="-50 -50 100 100" width="${s}" height="${s}"><g fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><circle r="21"/>${[...Array(12)].map((_, i) => `<path d="M0 -30V-${i % 3 ? 37 : 43}" transform="rotate(${i * 30})"/>`).join('')}<path d="M0 -12V12M-7 -4H7"/></g></svg>`;
const L = ['w-tee-light-3', 'mug-1', 'hoodie-navy-1'], R = ['blessing-1', 'crew-same-light-1', 'pastures-1'];
const col = a => a.map((k, i) => `<div style="flex:1;height:840px;background:url(${pic(k)}) center ${/tee|hood|crew/.test(k) ? '30%' : '55%'}/cover"></div>`).join('<div style="width:10px"></div>');
const html = `<!doctype html><meta charset=utf-8><style>${face(600, 'normal')}${face(400, 'italic')}*{box-sizing:border-box;margin:0}body{width:3360px;height:840px;background:#13233f;display:flex;overflow:hidden}
.m{width:1180px;flex:none;background:radial-gradient(circle at 50% 40%,#2b4670,#13233f 75%);color:#f5f0e4;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;border-left:8px solid #d6b668;border-right:8px solid #d6b668}</style>
<div style="flex:1;display:flex">${col(L)}</div><div class=m>${EM('#d6b668', 210)}<div style="font:600 190px/1 Gelasio;letter-spacing:.04em;margin-top:14px">JESUS</div><div style="font:italic 400 104px/1.1 Gelasio;margin-top:6px">is the healer.</div><div style="font:400 50px/1.3 Carlito;letter-spacing:.02em;white-space:nowrap;color:#d6b668;margin-top:34px">Clothes, gifts and prayers for somebody you love</div></div><div style="flex:1;display:flex">${col(R)}</div>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 3360, height: 840 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(D, 'shop/banner.jpg'), type: 'jpeg', quality: 90 });
  await b.close(); })();
