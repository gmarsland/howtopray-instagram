// On a freshly opened product page: puts the piece on sale.
window.__public=async(name,id)=>{const J=window.__O={s:'start'};const sl=m=>new Promise(r=>setTimeout(r,m));const all=()=>[...document.querySelectorAll('button')];const B=t=>all().find(b=>b.textContent.trim()===t);const get=()=>fetch('/store/howtoprayforthesickandexpectamiracle/api/offers/'+id).then(r=>r.json());
try{let o=await get();if(!o.name.startsWith(name)||!location.pathname.includes(id))throw new Error('not this one');
for(let i=0;i<60&&!document.querySelector('[contenteditable=true]');i++)await sl(300);
o=await get();if(o.state.status!=='PUBLIC'){J.s='public';B('Hidden').click();await sl(1200);const l=[...document.querySelectorAll('label,[role=radio],[role=menuitemradio]')].find(e=>/^Public/.test(e.textContent.trim()));l.click();await sl(700);all().filter(b=>b.textContent.trim()==='Save'&&!b.disabled).pop().click();await sl(3500);o=await get()}
J.r=[o.state.status,o.images.length,[...o.images].sort((a,b)=>a.position-b.position)[0].source,o.description.length,o.variants.map(v=>v.price.value)];J.s='DONE'}catch(e){J.s='ERROR '+J.s+' '+e.message}};
