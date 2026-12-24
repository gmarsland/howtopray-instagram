// On Fourthwall's page Apps > Etsy: await __send(piece, go) opens the window of one piece, fills it in and, with go, sends it to Etsy as a draft.
window.__send=async(p,go)=>{const J=window.__S={k:p.k,s:'start'};const zz=m=>new Promise(r=>setTimeout(r,m));
const un=async(f,m=20000)=>{const t=Date.now();while(Date.now()-t<m){const v=f();if(v)return v;await zz(200)}throw new Error('waited: '+J.s)};
const put=(e,v)=>{const P=e.tagName=='TEXTAREA'?HTMLTextAreaElement:HTMLInputElement;Object.getOwnPropertyDescriptor(P.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
const key=(e,k)=>['keydown','keyup'].forEach(t=>e.dispatchEvent(new KeyboardEvent(t,{key:k,code:k,keyCode:k=='Enter'?13:0,bubbles:true})));
const dec=s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value};const same=(a,b)=>dec(a).replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()==dec(b).replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const dlg=()=>[...document.querySelectorAll('[role=dialog]')].filter(d=>d.offsetParent!==null||d.getBoundingClientRect().height>0).pop();
try{document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));const old=dlg();if(old){const c=[...old.querySelectorAll('button')].find(b=>/^(Cancel|Close)$/.test((b.getAttribute('aria-label')||b.innerText).trim()));if(c){c.click();await zz(900)}}
J.s='search';const q=document.querySelector('input[placeholder="Search"]:not([role=combobox])');const all=[...document.querySelectorAll('input[placeholder="Search"]')];const box=all[all.length-1];
put(box,dec(p.find).split(/[:,?]/)[0].split(' in White')[0].replace(/^.*?(?:’|'|‘)s /,'').slice(0,30));await zz(2500);
let row;for(let i=0;i<8&&!row;i++){row=[...document.querySelectorAll('[role=row]')].find(r=>r.innerText.split('\n').some(x=>same(x,p.find)));if(!row){const n=document.querySelector('button[aria-label="Next page"]');if(!n||n.disabled)break;n.click();await zz(1500)}}
if(!row)throw new Error('no row: '+[...document.querySelectorAll('[role=row]')].map(r=>r.innerText.split('\n')[0]).join(' / ').slice(0,300));
if(!/Not on Etsy/.test(row.innerText))throw new Error('already: '+row.innerText.replace(/\n/g,'/'));
J.s='menu';const mb=[...row.querySelectorAll('button')].pop();for(const t of['pointerdown','mousedown','pointerup','mouseup','click'])mb.dispatchEvent(new (t[0]=='p'?PointerEvent:MouseEvent)(t,{bubbles:true,cancelable:true,button:0}));
const it=await un(()=>[...document.querySelectorAll('[role=menuitem]')].find(e=>e.innerText.trim()=='Publish'&&e.getBoundingClientRect().height>10));await zz(300);for(const t of['pointermove','pointerdown','mousedown','pointerup','mouseup','click'])it.dispatchEvent(new (t[0]=='p'?PointerEvent:MouseEvent)(t,{bubbles:true,cancelable:true,button:0}));
J.s='window';const d=await un(()=>{const x=dlg();return x&&/Listing details/.test(x.innerText)?x:0});await zz(600);J.head=d.innerText.split('\n').slice(0,2).join(' ');
const inp=[...d.querySelectorAll('input')],ta=d.querySelector('textarea');put(inp[0],p.title);put(ta,p.desc);await zz(300);
J.s='category';const cb=d.querySelector('[role=combobox]')||inp[1];cb.focus();cb.click();put(cb,p.search);await zz(1500);const op=[...document.querySelectorAll('*')].filter(e=>e.childElementCount==0&&/ > /.test(e.textContent)&&e.getBoundingClientRect().height>8);const o=op.find(x=>x.textContent.trim().endsWith(p.cat));
if(!o){J.options=op.map(x=>x.textContent.trim().slice(-40));throw new Error('no category')}o.click();await zz(500);J.cat=cb.value;
J.s='tags';for(const t of p.tags){const tg=d.querySelector('input[placeholder^="Add a tag"]');tg.focus();put(tg,t);await zz(80);key(tg,'Enter');await zz(160)}await zz(400);J.tags=(d.innerText.match(/(\d+) \/ 13 used/)||[])[1];
J.s='margin';const db=[...d.querySelectorAll('button')].find(b=>b.innerText.trim()=='Dollar');db.click();await zz(400);const m=[...d.querySelectorAll('input')].pop();J.cost=(d.innerText.match(/avg cost \$([\d.]+)/)||[])[1];
if(p.price){p.price=Math.max(p.price,Math.ceil((+J.cost+1.41)/.47));p.margin=+(p.price-J.cost).toFixed(2)}if(!p.margin){J.s='needs a margin';return JSON.stringify(J)}put(m,String(p.margin));await zz(500);J.price=(d.innerText.match(/avg cost[^$]*\$[\d.]+\)?\s*\$([\d.]+)/)||[])[1];
J.s='filled';if(J.tags!=='13')throw new Error('tags '+J.tags);if(!go)return JSON.stringify(J);
[...d.querySelectorAll('button')].find(b=>/Publish to Etsy/.test(b.innerText)).click();J.s='sending';await un(()=>{const x=dlg();return x&&/Draft created|rror|ailed/.test(x.innerText)&&!/Creating draft/.test(x.innerText)?x:0},35000);J.end=dlg().innerText.replace(/\n/g,' ').slice(0,160);J.s='DONE'}catch(e){J.err=e.message}return JSON.stringify(J)};
