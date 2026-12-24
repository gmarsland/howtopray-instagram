// One tall pin (1000 x 1500): "Healing scriptures", seven verses to read aloud. It leads to /healing-scriptures.
// The verses are the Berean Standard Bible text, checked in bank/verse_bank.json; Matthew 8:3 was read on biblehub.com on 24 December 2026.
// Usage: node tools/healing_scriptures_pin.cjs <Gelasio files folder> <out.png>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [fonts,out]=process.argv.slice(2);
const g=(n,k)=>fs.readFileSync(path.join(fonts,`gelasio-latin-${n}-${k}.woff2`)).toString('base64');
const V=[
['For I am the LORD who heals you.','From Exodus 15:26'],
['He who forgives all your iniquities and heals all your diseases','Psalm 103:3'],
['Heal me, O LORD, and I will be healed; save\u00a0me, and I will be saved, for You are my praise.','Jeremiah 17:14'],
['…by His stripes we are healed.','From Isaiah 53:5'],
['“I am willing,” He said. “Be clean!”','From Matthew 8:3'],
['…He had compassion on them and healed their sick.','From Matthew 14:14'],
['Jesus Christ is the same yesterday and today and forever.','Hebrews 13:8'],
];
const em=`<svg width="76" height="76" viewBox="-50 -50 100 100" fill="none" stroke="#a98431" stroke-width="2.6" stroke-linecap="round"><circle r="25"/><path d="M0-14V15M-9-5H9"/>${[...Array(16)].map((_,i)=>`<path d="M0-32V-${i%2?39:45}" transform="rotate(${i*22.5})"/>`).join('')}</svg>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1500}});
await p.setContent(`<style>
@font-face{font-family:G;font-weight:600;src:url(data:font/woff2;base64,${g(600,'normal')})}@font-face{font-family:G;font-style:italic;src:url(data:font/woff2;base64,${g(400,'italic')})}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;background:#f5f0e4;color:#13233f;padding:34px}
.f{height:100%;border:3px solid #a98431;outline:1.5px solid #d9c48f;outline-offset:-14px;border-radius:6px;padding:36px 38px 34px;display:flex;flex-direction:column;align-items:center;text-align:center}
h1{font:600 88px/1.05 G;margin-top:8px;white-space:nowrap}h2{font:italic 400 44px/1.2 G;color:#8a6a22;margin-top:4px}
.b{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;width:100%;margin-top:18px;border-top:3px solid #a98431}
.v{font:italic 400 36px/1.26 G;text-wrap:balance}.r{font:700 25px Carlito,Calibri,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#8a6a22;margin-top:3px}
.k{background:#13233f;color:#f5f0e4;font:700 35px Carlito,Calibri,sans-serif;border-radius:50px;padding:18px 40px;margin-top:10px;white-space:nowrap}
.u{font:700 26px Carlito,Calibri,sans-serif;margin-top:16px;color:#1f3a63}.d{font:25px Carlito,Calibri,sans-serif;margin-top:5px;color:#262a31}</style>
<div class=f>${em}<h1>Healing scriptures</h1><h2>seven to read aloud today</h2><div class=b>${V.map(([v,r])=>`<div><div class=v>${v}</div><div class=r>${r}</div></div>`).join('')}</div>
<div class=k>16 verses, each with a short prayer. Free</div><div class=u>HowToPrayForTheSickAndExpectAMiracle.com</div><div class=d>Jesus is the healer. Keep seeing your doctor.</div></div>`);
await p.evaluate(()=>document.fonts.ready);
const o=await p.evaluate(()=>{const b=document.querySelector('.b');return [b.scrollHeight-b.clientHeight,document.documentElement.scrollHeight,document.querySelector('h1').scrollWidth]});
if(o[0]>0||o[1]>1500||o[2]>850)throw new Error('does not fit '+o);
await p.screenshot({path:out});await b.close()})();
