const {chromium}=require('playwright');const fs=require('fs');
const g=(n,k)=>fs.readFileSync(`/tmp/f/package/files/gelasio-latin-${n}-${k||'normal'}.woff2`).toString('base64');
const im=(f,t)=>`data:image/${t||'jpeg'};base64,`+fs.readFileSync(f).toString('base64');
const I={hem:im('1.webp','webp'),card:im('2.webp','webp'),puz:im('3.img'),book:im('4.img'),jou:im('5.img'),bless:im('6.img'),post:im('7.img'),mug:im('8.img')};
const em=`<svg width="78" height="78" viewBox="-50 -50 100 100" fill="none" stroke="#a98431" stroke-width="2.6" stroke-linecap="round"><circle r="25"/><path d="M0-14V15M-9-5H9"/>${[...Array(16)].map((_,i)=>`<path d="M0-32V-${i%2?39:45}" transform="rotate(${i*22.5})"/>`).join('')}</svg>`;
const css=`@font-face{font-family:G;font-weight:400;src:url(data:font/woff2;base64,${g(400)})}@font-face{font-family:G;font-weight:600;src:url(data:font/woff2;base64,${g(600)})}@font-face{font-family:G;font-style:italic;src:url(data:font/woff2;base64,${g(400,'italic')})}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;background:#f5f0e4;font-family:G;color:#13233f;padding:30px}
.f{height:100%;border:3px solid #a98431;border-radius:6px;padding:30px 36px 26px;display:flex;flex-direction:column;align-items:center;text-align:center}
h1{font-weight:600;font-size:76px;line-height:1.04;margin-top:6px}h2{font-weight:400;font-style:italic;font-size:46px;line-height:1.12;color:#8a6a22;margin-top:4px}
.k{background:#13233f;color:#f5f0e4;font:700 35px Carlito;border-radius:50px;padding:17px 44px;margin-top:20px;white-space:nowrap}
.u{font:700 31px Carlito;margin-top:12px;color:#1f3a63}.d{font:23px Carlito;margin-top:4px;color:#262a31}
.g{flex:1;width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:22px;min-height:0}
.c{display:flex;flex-direction:column;min-height:0;background:#fff;border:1.5px solid #d9c48f;border-radius:10px;overflow:hidden}.c div{flex:1;min-height:0;background-size:cover;background-position:center}.c div.n{background-size:86%;background-repeat:no-repeat;background-color:#fff}.c div.w{background-size:96%}
.c b{font:700 30px/1.1 Carlito;padding:10px 6px 0}.c i{font:27px/1.15 Carlito;padding:2px 6px 11px;color:#262a31}
.l{flex:1;width:100%;display:grid;grid-template-rows:repeat(6,1fr);gap:12px;margin-top:20px;min-height:0;text-align:left}
.r{display:flex;align-items:center;gap:24px;background:#fff;border:1.5px solid #d9c48f;border-radius:10px;overflow:hidden;min-height:0}.r div{width:210px;height:100%;background-size:cover;background-position:center;flex:none}.r div.n{background-size:auto 88%;background-repeat:no-repeat}.r div.w{background-size:90% auto;background-repeat:no-repeat}
.r b{font:600 37px/1.1 G;display:block}.r span{font:29px/1.18 Carlito;color:#262a31;display:block;margin-top:3px}`;
const foot=(k)=>`<div class=k>${k}</div><div class=u>JesusIsTheHealer.shop</div><div class=d>Nothing sold here is a promise of healing. Keep seeing your doctor.</div>`;
const cell=(i,b,t,c)=>`<div class=c><div class="${c||''}" style="background-image:url(${I[i]})"></div><b>${b}</b><i>${t}</i></div>`;
const row=(i,b,t,c,s)=>`<div class=r><div class="${c||''}" style="background-image:url(${i?I[i]:s})"></div><p><b>${b}</b><span>${t}</span></p></div>`;
const P={
'get-well-gifts':`<div class=f>${em}<h1>Get well soon gifts</h1><h2>for a friend who loves Jesus</h2><div class=g>${cell('mug','A mug','for the tea')}${cell('bless','A blessing blanket','for going home')}${cell('puz','A big piece puzzle','for a hospital table')}${cell('jou','A prayer journal','for what you asked')}${cell('post','A verse for the wall','that they can read')}${cell('hem','A fringed blanket','to hold on to','n')}</div>${foot('See all the gifts')}</div>`,
'get-well-basket':`<div class=f>${em}<h1>What to put in a<br>get well basket</h1><h2>for someone who loves Jesus</h2><div class=l>${row('hem','Something warm','A soft blanket, for a cold ward at night','n')}${row('puz','Something for the long hours','A puzzle with large pieces')}${row('mug','Something for the tea','Their own mug from home, or a new one')}${row('jou','Something to write in','What we asked, and what He did')}${row('card','A card with your own words','Two lines are enough','w')}${row(null,'A prayer they can read tonight','Print one at home. The cards are free','n','data:image/svg+xml;base64,'+Buffer.from(em.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"')).toString('base64'))}</div>${foot('Gifts for someone who is sick')}</div>`};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1500}});
for(const k in P){await p.setContent(`<style>${css}</style>`+P[k]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:k+'.png'})}await b.close()})();
