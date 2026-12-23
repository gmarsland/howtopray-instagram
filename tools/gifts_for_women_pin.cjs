// One tall pin (1000 x 1500): "Christian gifts for women". The four pieces are all shown on
// https://jesusisthehealer.shop/?for=women#shop-all. The pictures are the shop's own, never redrawn.
// Usage: node tools/gifts_for_women_pin.cjs <pictures folder> <Gelasio files folder> <out.png>
// Pictures folder: jumper.jpg tee.jpg hoodie.jpg beanie.jpg (from the shop's products.xml; the jumper is /shop-people/28a2d607).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [pics,fonts,out]=process.argv.slice(2);
const g=(n,k)=>fs.readFileSync(path.join(fonts,`gelasio-latin-${n}-${k||'normal'}.woff2`)).toString('base64');
const im=f=>{const b=fs.readFileSync(path.join(pics,f));return `data:${b.slice(0,4).toString()==='RIFF'?'image/webp':'image/jpeg'};base64,`+b.toString('base64')};
const em=`<svg width="70" height="70" viewBox="-50 -50 100 100" fill="none" stroke="#a98431" stroke-width="2.6" stroke-linecap="round"><circle r="25"/><path d="M0-14V15M-9-5H9"/>${[...Array(16)].map((_,i)=>`<path d="M0-32V-${i%2?39:45}" transform="rotate(${i*22.5})"/>`).join('')}</svg>`;
// file, name, price, zoom (background width in per cent), position
const C=[['tee.jpg','T-shirt','from US$45',140,'50% 22%'],['jumper.jpg','Sweatshirt','from US$69',165,'50% 48%'],['hoodie.jpg','Hoodie','from US$79',215,'50% 24%'],['beanie.jpg','Beanie','US$49',125,'55% 10%']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1500}});
await p.setContent(`<style>
@font-face{font-family:G;font-weight:600;src:url(data:font/woff2;base64,${g(600)})}@font-face{font-family:G;font-style:italic;src:url(data:font/woff2;base64,${g(400,'italic')})}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;background:#f5f0e4;color:#13233f;padding:30px}
.f{height:100%;border:3px solid #a98431;border-radius:6px;padding:24px 32px 22px;display:flex;flex-direction:column;align-items:center;text-align:center}
h1{font:600 68px/1.08 G;margin-top:4px;white-space:nowrap}h2{font:italic 43px/1.12 G;color:#8a6a22;margin-top:4px}
.g{flex:1;width:100%;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:16px;margin-top:18px;min-height:0}
.c{background:#fff;border:1.5px solid #d9c48f;border-radius:10px;display:flex;flex-direction:column;min-height:0;overflow:hidden}.c div{flex:1;min-height:0;background-repeat:no-repeat}
.c p{font:31px/1 Carlito;color:#262a31;padding:11px 0 12px}.c b{color:#1f3a63}
.t{font:30px/1.22 Carlito;color:#262a31;margin-top:14px}.k{background:#13233f;color:#f5f0e4;font:700 34px Carlito;border-radius:50px;padding:15px 42px;margin-top:12px}.d{font:23px/1.25 Carlito;margin-top:9px;color:#262a31}</style>
<div class=f>${em}<h1>Christian gifts for women</h1><h2>for the friend who prays for everyone</h2><div class=g>${C.map(([f,n,pr,z,pos])=>`<div class=c><div style="background-image:url(${im(f)});background-size:${z}% auto;background-position:${pos}"></div><p><b>${n}</b> ${pr}</p></div>`).join('')}</div>
<p class=t>Every one says who the healer is: Jesus.</p><div class=k>JesusIsTheHealer.shop</div><p class=d>The people and places are made with AI. The designs are the real ones.<br>Nothing sold here is a promise of healing. Keep seeing your doctor.</p></div>`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:out});await b.close()})();
