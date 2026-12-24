// One tall pin (1000 x 1500) for the course: "How to pray for the sick", six small steps. It leads to /course.
// The steps are the words on the page /course, one from each of six lessons. No price and no date on the picture:
// a pin is found for years, and the price changes on 1 January 2027.
// Usage: node tools/course_pin.cjs <Gelasio files folder> <out.png>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [fonts,out]=process.argv.slice(2);
const g=(n,k)=>fs.readFileSync(path.join(fonts,`gelasio-latin-${n}-${k}.woff2`)).toString('base64');
const photo=fs.readFileSync(path.join(__dirname,'../media/pins/course/rain.webp')).toString('base64');
const S=[
'Ask one person, “Can I pray for you?”',
'Begin with thanks for the cross.',
'Just before amen, check: did I ask?',
'After you pray, ask, “How is it now?”',
'Send the words, “I am still praying for you.”',
'Go back, and offer to pray again.',
];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1500}});
await p.setContent(`<style>
@font-face{font-family:G;font-weight:600;src:url(data:font/woff2;base64,${g(600,'normal')})}@font-face{font-family:G;font-style:italic;font-weight:400;src:url(data:font/woff2;base64,${g(400,'italic')})}
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;background:#f5f0e4;color:#13233f;display:flex;flex-direction:column;text-align:center}
.p{height:560px;flex:none;background:url(data:image/webp;base64,${photo}) 50% 33%/1000px auto;border-bottom:6px solid #a98431}
.t{flex:1;display:flex;flex-direction:column;align-items:center;padding:26px 46px 30px}
h1{font:600 78px/1.05 G;letter-spacing:-.01em;white-space:nowrap}h2{font:italic 400 45px/1.2 G;color:#8a6a22;margin-top:6px}
ol{list-style:none;padding:0;width:100%;flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin:16px 0 14px;border-top:3px solid #a98431;text-align:left}
li{display:flex;align-items:center;gap:24px;font:600 37px/1.15 G;white-space:nowrap}
li b{flex:none;width:58px;height:58px;border:3px solid #a98431;border-radius:50%;display:grid;place-items:center;font:700 32px/1 Carlito,Calibri,sans-serif;color:#8a6a22}
.k{background:#13233f;color:#f5f0e4;font:700 36px Carlito,Calibri,sans-serif;border-radius:50px;padding:17px 40px;white-space:nowrap}
.u{font:700 27px Carlito,Calibri,sans-serif;margin-top:15px;color:#1f3a63}.d{font:26px Carlito,Calibri,sans-serif;margin-top:4px;color:#262a31}</style>
<div class=p></div><div class=t><h1>How to pray for the sick</h1><h2>six small steps to begin with</h2>
<ol>${S.map((s,i)=>`<li><b>${i+1}</b><span>${s}</span></li>`).join('')}</ol>
<div class=k>The course: 14 short video lessons</div><div class=u>HowToPrayForTheSickAndExpectAMiracle.com/course</div><div class=d>Jesus is the healer. Keep seeing your doctor.</div></div>`);
await p.evaluate(()=>document.fonts.ready);
const o=await p.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)];const l=document.querySelector('ol');
return [document.documentElement.scrollHeight,l.scrollHeight-l.clientHeight,Math.max(...q('h1,h2,li span,.k,.u').map(e=>e.getBoundingClientRect().right)),Math.min(...q('h1,.k,.u').map(e=>e.getBoundingClientRect().left))]});
if(o[0]>1500||o[1]>0||o[2]>960||o[3]<40)throw new Error('does not fit '+o);
await p.screenshot({path:out});await b.close();console.log(o)})();
