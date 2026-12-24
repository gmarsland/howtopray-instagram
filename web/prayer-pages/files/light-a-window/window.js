/* Light a window. Nothing is stored and nothing is sent: the name and the picture live in this page only. */
(()=>{'use strict';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* The words. For somebody else: a free prayer from /prayer-for-healing, whole and unchanged, in six pieces.
   For "me": Psalm 56:3 and Psalm 4:8, Berean Standard Bible, whole and unchanged. */
const forThem=n=>['Jesus, You asked a blind man, “What do you want Me to do for you?”','I do not have all the words, but I know what I want.',`I want ${n} well.`,'Please heal them.','In the name of Jesus.','Amen.'];
const forMe=['When I am afraid, I put my trust in You.','I will lie down','and sleep in peace,','for You alone, O LORD,','make me dwell in safety.','Amen.'];
let name=null,lines=[],n=0,stage='who',colour='#1f4fa0',pic=[],stampAt=0;

/* ---------- the drawing of the house ---------- */
const N='#1b2d52',arch=(x,y,w,h)=>{const r=w/2;return`M${x} ${y+h}V${y+r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h}Z`};
/* what wakes up behind each window: 78 wide, 112 high, floor at 112 */
const things=[
 /* a cat */`<g fill="${N}"><path class="tail wake" d="M54 111c14 0 14-22 7-30 6 13 0 22-9 23z"/><path d="M27 111c-3-19 2-31 9-36-4-4-4-10-3-20l7 6h7l7-6c1 10 1 16-4 20 9 7 11 20 8 36z"/></g><g fill="#f7dc93"><circle cx="39" cy="67" r="1.700"/><circle cx="47.500" cy="67" r="1.700"/></g>`,
 /* a teapot, still warm */`<path class="steam wake" d="M38 62c-6-6 6-9 0-16M47 60c-6-6 6-9 0-16" fill="none" stroke="#fffaf0" stroke-width="2.600" stroke-linecap="round"/><g fill="#a8432f"><path d="M22 84c0-10 9-14 19-14s19 4 19 14c0 13-7 21-19 21S22 97 22 84z"/><path d="M24 88C14 87 13 78 9 75l6-2c5 2 5 7 9 8z"/><circle cx="41" cy="67" r="3.600"/></g><path d="M58 79c12-4 13 14 0 16" fill="none" stroke="#a8432f" stroke-width="4"/><path d="M8 107h62v5H8z" fill="${N}"/>`,
 /* a bedside lamp */`<path d="M30 52h20l9 26H21z" fill="#fffaf0"/><path d="M38 78h4v24h-4zM29 102h22v5H29z" fill="${N}"/><circle cx="40" cy="70" r="30" fill="#fffaf0" opacity=".28"/><path d="M8 107h62v5H8z" fill="${N}"/>`,
 /* a bear */`<g fill="#8a5a33"><circle cx="28" cy="55" r="7"/><circle cx="51" cy="55" r="7"/><circle cx="39.500" cy="65" r="15"/><ellipse cx="39.500" cy="95" rx="17" ry="18"/><ellipse cx="21" cy="90" rx="6" ry="10" transform="rotate(24 21 90)"/><ellipse cx="58" cy="90" rx="6" ry="10" transform="rotate(-24 58 90)"/></g><ellipse cx="39.500" cy="70" rx="7" ry="5.500" fill="#f3dcb0"/><g fill="${N}"><circle cx="34" cy="62" r="1.900"/><circle cx="45" cy="62" r="1.900"/><ellipse cx="39.500" cy="67.500" rx="2.400" ry="1.700"/></g><path d="M36.500 71.500q3 2.600 6 0" fill="none" stroke="${N}" stroke-width="1.300" stroke-linecap="round"/><path d="M30 82l9.500 4 9.500-4v9l-9.500-4-9.500 4z" fill="#2456a6"/>`,
 /* a flower that grows */`<g class="flower wake"><path d="M39 92V58" stroke="#3f7d46" stroke-width="3.400"/><path d="M39 82c-13 1-15-8-16-11 9-1 15 3 16 11zM39 74c12 0 13-8 14-11-9 0-14 4-14 11z" fill="#3f7d46"/><g fill="#c8432f"><circle cx="39" cy="40" r="6.500"/><circle cx="48.500" cy="47" r="6.500"/><circle cx="45" cy="57.500" r="6.500"/><circle cx="33" cy="57.500" r="6.500"/><circle cx="29.500" cy="47" r="6.500"/></g><circle cx="39" cy="50" r="5.500" fill="#fffaf0"/></g><path d="M26 90h27l-4 19H30z" fill="${N}"/>`,
 /* a lamb */`<g fill="#fffaf0"><circle cx="27" cy="84" r="10"/><circle cx="39" cy="78" r="12"/><circle cx="52" cy="84" r="10"/><circle cx="46" cy="93" r="10"/><circle cx="33" cy="93" r="10"/></g><g stroke="${N}" stroke-width="4" stroke-linecap="round"><path d="M31 101v8M47 101v8"/></g><ellipse cx="59" cy="74" rx="7.500" ry="9.500" fill="${N}" transform="rotate(-14 59 74)"/><path d="M52 69c-6-1-8 3-8 6 5 1 8-1 9-4z" fill="${N}"/><circle cx="61" cy="72" r="1.500" fill="#f7dc93"/><circle cx="55" cy="65" r="5" fill="#fffaf0"/>`];
const spots=[[56,308],[156,308],[256,308],[56,456],[156,456],[256,456]];
const small=([x,y],i,print)=>`<g ${print?'':`class="win" role="button" tabindex="-1" data-i="${i}" aria-label="Window ${i+1} of 6. Dark."`} transform="translate(${x} ${y})">
 ${print?'':`<ellipse class="halo" cx="39" cy="60" rx="74" ry="86" fill="url(#h)"/><rect class="hot" x="-10" y="-14" width="98" height="140"/>`}
 <path d="${arch(-5,-5,88,121)}" fill="${print?'#fff':'#0f1c38'}" ${print?'stroke="#13233f" stroke-width="2.500"':''}/><path d="${arch(0,0,78,112)}" fill="${print?'#fff':'url(#dark)'}" ${print?'stroke="#13233f" stroke-width="2"':''}/>
 ${print?'':`<path d="M14 20L52 96M26 10L66 88" stroke="#fff" stroke-width="5" opacity=".045"/>`}
 <g class="room">${print?'':`<path d="${arch(0,0,78,112)}" fill="url(#warm)"/>`}<g clip-path="url(#a)">${things[i]}${print?'':`<path d="M0 0h16c2 40-3 62-16 78zM78 0H62c-2 40 3 62 16 78z" fill="#fffaf0" opacity=".72"/>`}</g></g>
 ${print?'':`<path d="${arch(0,0,78,112)}" fill="none" stroke="#d9cdb0" stroke-width="3.400"/>`}
 <path d="M-9 113h96v9H-9z" fill="${print?'#fff':'#d9cdb0'}" ${print?'stroke="#13233f" stroke-width="2"':''}/>
 ${print?'':`<path class="ring" d="${arch(-10,-10,98,134)}"/>`}</g>`;
const shutter=(s)=>{const l=s==='l',x=l?137:195;return`<g class="shut ${s}"><path clip-path="url(#b)" d="M${x} 130h58v148h-58z" fill="#8f7440"/><g clip-path="url(#b)" stroke="#5f4b25" stroke-width="2">${Array.from({length:11},(_,i)=>`<path d="M${x+7} ${158+i*11}h44"/>`).join('')}<path d="M${x+.5} 130v148M${x+57.500} 130v148" stroke="#c7a75e"/></g></g>`};
const bigWin=print=>`<path d="${arch(137,140,116,136)}" fill="${print?'#fff':'url(#pane)'}" ${print?'stroke="#13233f" stroke-width="2.500"':''}/>`;
$('#house').innerHTML=`<defs>
 <linearGradient id="dark" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#1a2b52"/><stop offset="1" stop-color="#0a1328"/></linearGradient>
 <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f9e3a6"/><stop offset="1" stop-color="#e3b04d"/></linearGradient>
 <radialGradient id="pane" cx=".5" cy=".55" r=".75"><stop stop-color="#fff3cf"/><stop offset="1" stop-color="#f3d48a"/></radialGradient>
 <radialGradient id="h"><stop stop-color="#f7cf72" stop-opacity=".8"/><stop offset="1" stop-color="#f7cf72" stop-opacity="0"/></radialGradient>
 <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#30497a"/><stop offset="1" stop-color="#1d3158"/></linearGradient>
 <clipPath id="a"><path d="${arch(0,0,78,112)}"/></clipPath><clipPath id="b"><path d="${arch(137,140,116,136)}"/></clipPath>
 <pattern id="brick" width="26" height="16" patternUnits="userSpaceOnUse"><path d="M0 .5h26M0 8.500h26M6 .5v8M19 8.500v8" stroke="#0f1c38" stroke-width="1" opacity=".28"/></pattern></defs>
 <path d="M-400 604C-120 560 60 590 195 588S520 566 800 604V1100H-400Z" fill="#0f2036"/>
 <path d="M288 176V52h34v176z" fill="#22365f"/><path d="M283 44h44v11h-44z" fill="#3a527f"/>
 <g id="owl" transform="translate(305 44)"><path d="M-10 0c-3-14 1-25 10-25S13-14 10 0z" fill="#8f7440"/><path d="M-9-22l4 1M9-22l-4 1" stroke="#8f7440" stroke-width="4" stroke-linecap="round"/><circle cx="-4" cy="-16" r="3.800" fill="#fffaf0"/><circle cx="4" cy="-16" r="3.800" fill="#fffaf0"/><circle cx="-4" cy="-16" r="1.700" fill="${N}"/><circle cx="4" cy="-16" r="1.700" fill="${N}"/><g class="lid" fill="#6d5730"><circle cx="-4" cy="-16" r="4"/><circle cx="4" cy="-16" r="4"/></g><path d="M0-13l-2 3.500h4z" fill="#d6b668"/></g>
 <path d="M31 606V288L195 40l164 248v318z" fill="url(#wall)"/><path d="M31 606V288L195 40l164 248v318z" fill="url(#brick)"/>
 <path d="M8 306L195 24l187 282-14 9L195 52 22 315z" fill="#101d3a"/><path d="M8 306L195 24l187 282" fill="none" stroke="#5b729e" stroke-width="2" stroke-linejoin="round"/>
 <path d="M31 598h328v10H31z" fill="#101d3a"/>
 ${spots.map((s,i)=>small(s,i)).join('')}
 <g id="big"><ellipse class="halo" cx="195" cy="214" rx="128" ry="136" fill="url(#h)"/>
  <path d="${arch(131,134,128,142)}" fill="#0f1c38"/><g id="glass">${bigWin()}<g clip-path="url(#b)"><g id="pic"></g></g></g><path d="${arch(137,140,116,136)}" fill="none" stroke="#d9cdb0" stroke-width="3"/>
  ${shutter('l')}${shutter('r')}<path d="M124 276h142v9H124z" fill="#d9cdb0"/><path class="ring" d="${arch(126,129,138,150)}"/></g>
 <g fill="#0b1a2c"><path d="M2 612c-4-22 14-34 27-24 8-13 27-7 27 8 9 0 12 9 9 16zM328 612c-3-14 6-22 15-19 5-14 25-13 28 2 12-2 18 8 15 17z"/></g>`;
/* the sky */
let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647;
$('#sky').innerHTML=Array.from({length:46},()=>{let x=r()*390,y=r()**1.5*430;if(x>38&&x<352&&y>18&&y<186)x=x<195?x*.18:390-(390-x)*.18;return`<circle class="${r()<.3?'star':''}" style="animation-delay:-${(r()*6).toFixed(1)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.6+r()*1.100).toFixed(2)}" fill="#fffaf0" opacity="${(.35+r()*.5).toFixed(2)}"/>`}).join('')+`<circle cx="52" cy="266" r="44" fill="#f7dc93" opacity=".07"/><circle cx="52" cy="266" r="20" fill="#f6ecd2"/><circle cx="45" cy="261" r="3.500" fill="#e2d3ad"/><circle cx="57" cy="272" r="5" fill="#e2d3ad"/><circle cx="58" cy="259" r="2.200" fill="#e2d3ad"/>`;

/* ---------- little bells, only when asked ---------- */
let bells=false,ac=null;
const ring=i=>{if(!bells)return;try{ac=ac||new (window.AudioContext||webkitAudioContext)();ac.resume();const t=ac.currentTime,f=[392,440,494,587,659,784,988][i];[[1,.16],[2.010,.05],[3.020,.018]].forEach(([m,g])=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+2.600/m);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+2.700)})}catch(e){}};
$('#bells').onclick=e=>{bells=!bells;e.currentTarget.setAttribute('aria-pressed',bells);if(bells)ring(3)};

/* ---------- the story ---------- */
const line=$('#line'),wins=[...document.querySelectorAll('.win')],big=$('#big'),house=$('#house');
const speak=(t,b)=>{line.hidden=false;line.classList.remove('in','big');void line.offsetWidth;line.textContent=t;line.classList.add('in');if(b)line.classList.add('big')};
const mark=()=>{wins.forEach(w=>w.classList.remove('next'));const w=wins.find(w=>!w.classList.contains('lit'));if(w)w.classList.add('next');return w};
function begin(who){name=who;lines=who?forThem(who):forMe.slice();n=0;stage='light';document.activeElement&&document.activeElement.blur();
 $('#intro').hidden=true;$('#who').classList.add('gone');speak('It is dark. Press a window, and say the words.');
 $('#still').textContent=who?'What if they are still sick?':'What if I am still sick?';$('#fault h2').textContent=who?'If they are still sick tomorrow':'If you are still sick tomorrow';$('#fault p').textContent=who?'It is not your fault. It is not their fault. You can ask Jesus again.':'It is not your fault. You can ask Jesus again.';
 wins.forEach((w,i)=>{w.tabIndex=0;w.classList.remove('lit');w.setAttribute('aria-label',`Window ${i+1} of 6. Dark.`)});const w=mark();setTimeout(()=>w.focus({preventScroll:true}),calm?0:850)}
function light(w){if(stage!=='light'||w.classList.contains('lit'))return;
 w.classList.add('lit');w.classList.remove('next');const t=lines[n];w.setAttribute('aria-label',`Window ${+w.dataset.i+1} of 6. The light is on.`);speak(t,t==='Amen.');ring(n);n++;
 if(n<6)mark();else{stage='wait';setTimeout(()=>{stage='shutters';speak('Now press the big window.');big.setAttribute('role','button');big.setAttribute('tabindex','0');big.setAttribute('aria-label','The big window. Open it.');big.classList.add('win','next');big.focus({preventScroll:true})},calm?1800:3200)}}
function openBig(){if(stage!=='shutters')return;stage='draw';big.classList.remove('next','win');big.removeAttribute('role');big.removeAttribute('tabindex');big.removeAttribute('aria-label');
 house.classList.add('open');ring(6);wins.forEach(w=>w.tabIndex=-1);speak(name?`Draw something for ${name}.`:'Draw something you love.');
 zoom('near',()=>{$('#tools').classList.remove('gone');$('#crayons button').focus({preventScroll:true})})}
/* walk up to the window, and back again */
let vb=[0,0,390,660];
function zoom(to,then){const b=house.getBoundingClientRect();
 if(to==='near'){/* put the window between the words and the crayons */const free=$('#stage').clientHeight-178-226,k=Math.min((b.width-24)/136,free/152),w=b.width/k,h=b.height/k;to=[195-w/2,131-(6/k),w,h]}
 const from=vb.slice(),t0=performance.now(),d=calm?0:2000,step=t=>{const u=d?Math.min(1,(t-t0)/d):1,e=u*u*(3-2*u);vb=from.map((v,i)=>v+(to[i]-v)*e);house.setAttribute('viewBox',vb.join(' '));u<1?requestAnimationFrame(step):then&&then()};
 requestAnimationFrame(step)}
house.addEventListener('click',e=>{const w=e.target.closest('.win');if(w)w===big?openBig():light(w)});
house.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const w=e.target.closest('.win');if(!w)return;e.preventDefault();if(w===big)return openBig();light(w);const m=mark();if(m&&stage==='light')m.focus({preventScroll:true})});
document.querySelectorAll('.who button').forEach(b=>b.onclick=()=>begin(b.dataset.n||null));
$('#who').onsubmit=e=>{e.preventDefault();const v=$('#name').value.trim().replace(/\s+/g,' ');if(!v)return $('#name').focus();begin(/^me$/i.test(v)?null:v)};

/* ---------- crayons ---------- */
const crayons=[['Blue','#1f4fa0'],['Red','#c03a2b'],['Green','#2f7d43'],['Gold','#b9771a'],['Brown','#5d3b22']];
$('#crayons').innerHTML=crayons.map(([l,c],i)=>`<button type="button" class="crayon" style="background:${c}" data-c="${c}" aria-label="${l} crayon" aria-pressed="${!i}"></button>`).join('');
$('#crayons').onclick=e=>{const b=e.target.closest('button');if(!b)return;colour=b.dataset.c;$('#crayons').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
const shapes={Sun:'M0-6A6 6 0 1 1 0 6 6 6 0 0 1 0-6M0-10v-4M0 10v4M10 0h4M-10 0h-4M7 7l3 3M-7-7l-3-3M7-7l3-3M-7 7l-3 3',Heart:'M0 12C-9 5-13 0-13-5A6.500 6.500 0 0 1 0-7 6.500 6.500 0 0 1 13-5C13 0 9 5 0 12Z',Flower:'M0-3a4.500 4.500 0 1 0-.1 0M0-3A3 3 0 1 1 0 3 3 3 0 0 1 0-3M3 0a4.500 4.500 0 1 1 0 .1M-3 0a4.500 4.500 0 1 0 0 .1M0 3v11M0 11c5 0 6-3 6-5M0 12c-5 0-6-3-6-5',House:'M-9 11V-1L0-11 9-1V11ZM-3 11V3H3v8'};
$('#stamps').innerHTML=Object.keys(shapes).map(k=>`<button type="button" class="stamp" data-s="${k}" aria-label="Put in a ${k.toLowerCase()}"><svg viewBox="-16 -16 32 32" fill="none" stroke="#f7dc93" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[k]}"/></svg></button>`).join('');
const places=[[195,176],[164,204],[226,204],[195,222],[162,246],[228,246],[195,256]];
const show=()=>{$('#pic').innerHTML=pic.map(p=>`<path d="${p.d}" stroke="${p.c}" stroke-width="${p.w}" ${p.t?`transform="${p.t}"`:''}/>`).join('')};
$('#stamps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const[x,y]=places[stampAt++%7];pic.push({d:shapes[b.dataset.s],c:colour,w:2.200,t:`translate(${x} ${y})`});show();tell(`A ${b.dataset.s.toLowerCase()} is in the window.`)};
const tell=t=>{let l=$('#tell');if(!l){l=document.createElement('p');l.id='tell';l.className='sr';l.setAttribute('role','status');$('#stage').append(l)}l.textContent=t};
$('#undo').onclick=()=>{if(pic.pop()){show();tell('Rubbed out.')}};
let cur=null;const glass=$('#glass'),at=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(house.getScreenCTM().inverse());return[p.x.toFixed(1),p.y.toFixed(1)]};
glass.addEventListener('pointerdown',e=>{if(stage!=='draw')return;e.preventDefault();try{glass.setPointerCapture(e.pointerId)}catch(x){}const[x,y]=at(e);cur={id:e.pointerId,c:colour,w:3.200,d:`M${x} ${y}l.1 0`};pic.push(cur);show()});
glass.addEventListener('pointermove',e=>{if(!cur||cur.id!==e.pointerId)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];(l.length?l:[e]).forEach(q=>{const[x,y]=at(q);cur.d+=`L${x} ${y}`});$('#pic').lastElementChild.setAttribute('d',cur.d)});
['pointerup','pointercancel'].forEach(t=>glass.addEventListener(t,()=>cur=null));
glass.addEventListener('touchmove',e=>{if(stage==='draw')e.preventDefault()},{passive:false});
$('#done').onclick=()=>{stage='end';$('#tools').classList.add('gone');zoom([-45,0,480,812],()=>{$('#end').classList.remove('gone');$('#print').focus({preventScroll:true})});speak(name?`This light is for ${name}. Jesus heard you.`:'This light is for you. Jesus heard you.')};
$('#still').onclick=()=>{$('#after').scrollIntoView({behavior:calm?'auto':'smooth'})};
$('#again').onclick=()=>{stage='who';vb=[0,0,390,660];house.setAttribute('viewBox',vb.join(' '));pic=[];stampAt=0;show();house.classList.remove('open');wins.forEach(w=>w.classList.remove('lit'));$('#end').classList.add('gone');line.hidden=true;$('#intro').hidden=false;$('#who').classList.remove('gone');$('#name').value='';$('.who button').focus({preventScroll:true})};

/* ---------- one sheet of paper ---------- */
function paper(empty){const who=empty?'______________':name,L=empty||name?forThem(empty?'____________':name):forMe,has=!empty&&pic.length;
 $('#paper').innerHTML=`<h1>${empty||name?'A light for '+esc(who):'A light for me'}</h1>
 <svg class="pane" viewBox="122 128 146 164">${`<path d="${arch(131,134,128,142)}" fill="#fff" stroke="#13233f" stroke-width="2"/>`}${has?`<path d="${arch(137,140,116,136)}" fill="#fff6dc" stroke="#13233f" stroke-width="1.500"/><g clip-path="url(#pb)" fill="none" stroke-linecap="round" stroke-linejoin="round">${$('#pic').innerHTML}</g>`:`<path d="${arch(137,140,116,136)}" fill="#fff" stroke="#13233f" stroke-width="1.500"/>`}<path d="M124 276h142v8H124z" fill="#fff" stroke="#13233f" stroke-width="1.500"/><clipPath id="pb"><path d="${arch(137,140,116,136)}"/></clipPath></svg>
 <p class="how">${has?'Say one line. Colour one window.':'Draw in the big window. Then say one line, and colour one window.'}</p>
 <ol>${L.map((t,i)=>`<li><svg viewBox="-12 -12 102 138" fill="none" stroke="#13233f" stroke-width="3"><path d="${arch(0,0,78,112)}"/><path d="M39 0v112M0 58h78M-9 112h96v9H-9z"/></svg><span>${esc(t)}</span></li>`).join('')}</ol>
 <p class="how">Stick it on the glass, or beside the bed.</p>
 <p class="foot">Keep seeing your doctor. Jesus is the healer. This is not a promise of healing.${empty||name?'':' Psalm 56:3 and Psalm 4:8, Berean Standard Bible.'}<br>howtoprayforthesickandexpectamiracle.com/light-a-window</p>`}
$('#print').onclick=()=>{paper(false);window.print()};
$('#blank').onclick=e=>{e.preventDefault();paper(true);window.print()};
addEventListener('beforeprint',()=>{if(!$('#paper').innerHTML)paper(stage==='who')});
addEventListener('afterprint',()=>{$('#paper').innerHTML=''});
})();
