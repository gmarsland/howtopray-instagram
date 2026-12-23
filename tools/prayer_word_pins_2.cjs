const {chromium}=require('playwright');const fs=require('fs');
const src=JSON.parse(fs.readFileSync('/mnt/project-files/plan/print-cards/source/cards.json'));
const by={};for(const g of src)for(const c of g[1])by[c[0]]=c[3];
const g=(n,k)=>fs.readFileSync(`/tmp/f/package/files/gelasio-latin-${n}-${k||'normal'}.woff2`).toString('base64');
const loved="Father, thank You that You are the LORD who heals. I bring {} to You now, in the name of Jesus.\nYour Word says that Jesus took up our infirmities and carried our diseases, and that by His stripes we are healed. Jesus, when a man asked if You were willing, You said, “I am willing,” and You are the same yesterday and today and forever.\nSo I ask You plainly: heal {} completely. In the name of Jesus Christ of Nazareth, I speak to this sickness: go.\nThank You, Father, that You hear me. All the glory goes to Jesus. Amen.";
const him=t=>t.replace('their body','his body').replace('make them whole','make him whole');
const her=t=>t.replace('do for them','do for her').replace('before they were','before she was').replace('carried them','carried her').replace('Carry them','Carry her').replace('their body','her body').replace('their mind','her mind').replace('heal them','heal her');
// The second set, 2 to 6 January 2027. A fourth item is the name in the prayer; a fifth, true, is a page where a name can be typed.
const P=[
['son','Prayer for my son','when he is sick',him(by['When you are reaching for Him']).replace('she had tried','a woman had tried'),'my son'],
['daughter','Prayer for my daughter','when she is sick',her(by['When you wonder if He cares']),'my daughter'],
['mom','Prayer for my mom','when she is sick',her(by['For someone who is growing old']),'my mom',true],
['caregiver','Prayer for caregivers','who are tired',by['For the one who is caring for them'],null,true],
['protection','Prayer for protection','over someone you love',by['To bless someone']],
];
const em=`<svg width="92" height="92" viewBox="-50 -50 100 100" fill="none" stroke="#a98431" stroke-width="2.6" stroke-linecap="round"><circle r="25"/><path d="M0-14V15M-9-5H9"/>${[...Array(16)].map((_,i)=>`<path d="M0-32V-${i%2?39:45}" transform="rotate(${i*22.5})"/>`).join('')}</svg>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1500}});
for(const [id,a,c,t,nm,named] of P){if(!t)throw id;
const body=t.replace(/\{\}/g,nm||'<span class=n><i>their name</i></span>').split('\n').map(x=>`<p>${x}</p>`).join('');
await p.setContent(`<style>
@font-face{font-family:G;font-weight:400;src:url(data:font/woff2;base64,${g(400)})}@font-face{font-family:G;font-weight:600;src:url(data:font/woff2;base64,${g(600)})}@font-face{font-family:G;font-style:italic;src:url(data:font/woff2;base64,${g(400,'italic')})}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;background:#f5f0e4;font-family:G;color:#13233f;padding:34px}
.f{height:100%;border:3px solid #a98431;outline:1.5px solid #d9c48f;outline-offset:-14px;border-radius:6px;padding:44px 66px 40px;display:flex;flex-direction:column;align-items:center;text-align:center}
h1{font-weight:600;font-size:74px;line-height:1.08;margin-top:14px}h2{font-weight:400;font-style:italic;font-size:54px;line-height:1.15;color:#8a6a22;margin-top:4px}
.r{width:170px;border-top:3px solid #a98431;margin:26px 0 22px}
.b{flex:1;display:flex;flex-direction:column;justify-content:center;color:#262a31;width:100%;overflow:hidden}.b div{display:flex;flex-direction:column;gap:.5em}
.n{display:inline-block;border-bottom:3px solid #a98431;min-width:5.2em;line-height:1;color:#8a6a22}.n i{font-size:.72em}
.k{background:#13233f;color:#f5f0e4;font:700 35px Carlito;border-radius:50px;padding:19px 40px;margin-top:24px;white-space:nowrap}
.u{font:700 26px Carlito;margin-top:18px;color:#1f3a63}.d{font:25px Carlito;margin-top:6px;color:#262a31}</style>
<div class=f>${em}<h1>${a}</h1><h2>${c}</h2><div class=r></div><div class=b><div id=t>${body}</div></div>
<div class=k>${named?`Put ${id==='mom'?'her':'their'} name in this prayer. Free`:'More prayers like this one. Free'}</div><div class=u>HowToPrayForTheSickAndExpectAMiracle.com</div><div class=d>Jesus is the healer. Keep seeing your doctor.</div></div>`);
await p.evaluate(async()=>{await document.fonts.ready;const h=document.querySelector('h1'),h2=document.querySelector('h2');for(const [e,s] of [[h,76],[h2,56]]){let z=s;e.style.whiteSpace='nowrap';do e.style.fontSize=z--+'px';while(e.offsetWidth>800)}const t=document.getElementById('t'),b=t.parentElement;let z=58;do{t.style.fontSize=z+'px';t.style.lineHeight=1.42;z--}while(t.offsetHeight>b.clientHeight-6)});
await p.screenshot({path:`prayer-${id}.png`});}
await b.close()})();
