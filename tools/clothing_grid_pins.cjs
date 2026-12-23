const {chromium}=require('playwright');const fs=require('fs');
const g=(n,k)=>fs.readFileSync(`/tmp/f/package/files/gelasio-latin-${n}-${k||'normal'}.woff2`).toString('base64');
const im=f=>`data:image/webp;base64,`+fs.readFileSync(f+'.webp').toString('base64');
const em=`<svg width="74" height="74" viewBox="-50 -50 100 100" fill="none" stroke="#a98431" stroke-width="2.6" stroke-linecap="round"><circle r="25"/><path d="M0-14V15M-9-5H9"/>${[...Array(16)].map((_,i)=>`<path d="M0-32V-${i%2?39:45}" transform="rotate(${i*22.5})"/>`).join('')}</svg>`;
const L=[['it-is-finished','John 19:30'],['i-am-willing','Mark 1:41'],['greater-things-than-these','John 14:12'],['it-is-written','Matthew 4:4']];
const P=[['christian-hoodies','premium-hoodie','Christian hoodies','with a Bible verse on the back','From US$79'],['christian-t-shirts','t-shirt','Christian T-shirts','with a Bible verse on the back','From US$49']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1500}});
for(const [id,s,a,c,pr] of P){await p.setContent(`<style>
@font-face{font-family:G;font-weight:600;src:url(data:font/woff2;base64,${g(600)})}@font-face{font-family:G;font-style:italic;src:url(data:font/woff2;base64,${g(400,'italic')})}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;background:#f5f0e4;color:#13233f;padding:30px}
.f{height:100%;border:3px solid #a98431;border-radius:6px;padding:28px 32px 24px;display:flex;flex-direction:column;align-items:center;text-align:center}
h1{font:600 82px/1.04 G;margin-top:4px}h2{font:italic 47px/1.12 G;color:#8a6a22;margin-top:4px}
.g{flex:1;width:100%;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:16px;margin-top:20px;min-height:0}
.c{background:#fff;border:1.5px solid #d9c48f;border-radius:10px;display:flex;flex-direction:column;min-height:0;padding:6px 0 8px}.c div{flex:1;min-height:0;background:center/contain no-repeat;background-size:auto 116%}.c b{font:700 29px Carlito;color:#1f3a63}
.t{font:30px/1.22 Carlito;color:#262a31;margin-top:16px}.k{background:#13233f;color:#f5f0e4;font:700 34px Carlito;border-radius:50px;padding:16px 42px;margin-top:14px}.d{font:23px Carlito;margin-top:9px;color:#262a31}</style>
<div class=f>${em}<h1>${a}</h1><h2>${c}</h2><div class=g>${L.map(([v,r])=>`<div class=c><div style="background-image:url(${im(s+'-'+v)})"></div><b>${r}</b></div>`).join('')}</div>
<p class=t>The code opens a free prayer,<br>for the person standing behind you.</p><div class=k>${pr} · JesusIsTheHealer.shop</div><p class=d>Nothing sold here is a promise of healing. Keep seeing your doctor.</p></div>`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:id+'.png'})}await b.close()})();
