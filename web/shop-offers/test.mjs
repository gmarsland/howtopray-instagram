import assert from 'node:assert/strict'; import {writeFileSync} from 'node:fs';
process.env.RESEND_API_KEY='x';process.env.LINK_SECRET='s';process.env.VERCEL_ENV='production';
const C=new Map(),mail=[];let offer={open:false};
const seg=new Set();const R=(d,s=200)=>new Response(JSON.stringify(d),{status:s});
globalThis.setTimeout=((f)=>{f();return 0});
globalThis.fetch=async(u,o={})=>{const url=new URL(u),m=o.method||'GET',b=o.body&&JSON.parse(o.body);
 if(url.pathname==='/api/offer')return R(offer);
 if(url.pathname==='/emails'){const key=o.headers['Idempotency-Key'];const was=mail.find(x=>x.key===key);if(was){if(was.body!==o.body)return R({},409);return R({id:'same'})}mail.push({key,body:o.body,...b});return R({id:mail.length})}
 let x;if((x=url.pathname.match(/^\/contacts\/([^/]+)\/segments\/(.+)$/))){const e=decodeURIComponent(x[1]);if(!C.has(e))return R({},404);m==='DELETE'?seg.delete(e):seg.add(e);return R({})}
 if((x=url.pathname.match(/^\/contacts\/([^/]+)$/))){const e=decodeURIComponent(x[1]),c=C.get(e)||[...C.values()].find(v=>v.id===e);if(!c)return R({},404);if(m==='PATCH'){for(const k in b.properties||{})c.properties[k]={value:b.properties[k]};if('unsubscribed'in b)c.unsubscribed=b.unsubscribed}return R(c)}
 if(url.pathname==='/contacts'&&m==='POST'){C.set(b.email,{id:'id-'+b.email,email:b.email,unsubscribed:b.unsubscribed,properties:Object.fromEntries(Object.entries(b.properties).map(([k,v])=>[k,{value:v}]))});return R({})}
 if(url.pathname==='/contacts')return R({data:[...seg].map(e=>{const{properties,...r}=C.get(e);return r}),has_more:false});throw new Error(m+u)};
const api=await import('./api/offers.js'),send=await import('./api/offers-send.js'),lib=await import('./lib/offers.js');
const O='https://howtoprayforthesickandexpectamiracle.com';
let visitor=1;const post=(b,h={})=>api.POST(new Request(O+'/api/offers',{method:'POST',headers:{'content-type':'application/json',origin:'https://jesusisthehealer.shop','x-real-ip':'10.0.0.'+visitor,...h},body:JSON.stringify(b)}));
// the brake: other sites are refused, and so is a visitor's fourth ask in an hour, the 21st from everyone, and any ask that cannot be counted
const {blobs}=await import('@vercel/blob');
for(const origin of['https://example.com','null',''])assert.equal((await post({email:'s@e.com'},{origin})).status,403);
assert.equal((await post({email:'s@e.com'},{'x-real-ip':''})).status,503);assert.equal(mail.length,0);assert.equal(blobs.size,0,'a refused ask is not kept');
visitor=9;const burst=await Promise.all(Array.from({length:12},(_,i)=>post({email:`b${i}@e.com`})));assert.ok(burst.filter(x=>x.status===200).length<=3,'asks at once');
assert.equal((await post({email:'more@e.com'})).status,429);blobs.clear();mail.length=0;
for(let i=0;i<20;i++){visitor=20+Math.floor(i/2);assert.equal((await post({email:`h${i}@e.com`})).status,200)}
visitor=99;assert.equal((await post({email:'full@e.com'})).status,429,'the hour is full');assert.equal(mail.length,20);blobs.clear();mail.length=0;visitor=1;
const {refused}=await import('./lib/brake.js');const ask=(origin,ip='1.1.1.1')=>refused(new Request(O+'/api/subscribe',{method:'POST',headers:{...(origin?{origin}:{}),...(ip?{'x-real-ip':ip}:{})}}),'book');
assert.equal(await ask('https://example.com'),true);for(const ok of[O,'https://jesusisthehealer.shop','null','',])assert.equal(await ask(ok),false);assert.equal(await ask(O,''),false,'unsure lets a reader through');
for(let i=0;i<16;i++)assert.equal(await ask(O),false);assert.equal(await ask(O),true,'the 21st');assert.equal(await ask(O,'2.2.2.2'),false);blobs.clear();
const cron=async(q='')=>(await send.GET(new Request(O+'/api/offers-send'+q,{headers:{'user-agent':'vercel-cron/1.0'}}))).json();
let r=await post({email:'New@Example.com'});assert.equal((await r.json()).ok,true);assert.equal(r.headers.get('access-control-allow-origin'),'https://jesusisthehealer.shop');
await post({email:'new@example.com'});assert.equal(mail.length,1,'asked once');assert.equal(C.size,0,'nothing kept');
assert.equal((await post({email:'bad'})).status,400);await post({email:'r@e.com',company:'x'});assert.equal(mail.length,1);
const yes=mail[0].text.match(/https:\S+do=yes\S+/)[0];
assert.match(await(await api.GET(new Request(yes))).text(),/new@example\.com/);assert.equal(seg.size,0,'opening does nothing');
assert.equal((await api.POST(new Request(yes.replace('do=yes','do=stop'),{method:'POST'}))).status,400,'yes cannot be stop');
assert.equal((await api.POST(new Request(yes.replace('new%40','old%40'),{method:'POST'}))).status,400);
assert.equal((await api.POST(new Request(yes,{method:'POST'}))).status,200);assert.ok(seg.has('new@example.com'));assert.equal(C.get('new@example.com').unsubscribed,true);
// a present reader, one who left, and one who left later
C.set('reader@e.com',{id:'a',email:'reader@e.com',unsubscribed:false,properties:{}});C.set('left@e.com',{id:'b',email:'left@e.com',unsubscribed:true,properties:{}});C.set('gone@e.com',{id:'c',email:'gone@e.com',unsubscribed:false,properties:{}});
for(const e of['reader@e.com','left@e.com','gone@e.com'])await lib.addToList(e);
assert.equal(C.get('reader@e.com').unsubscribed,false);assert.equal(C.get('reader@e.com').properties.joined_for,undefined);assert.equal(C.get('left@e.com').unsubscribed,true);C.get('gone@e.com').unsubscribed=true;
assert.deepEqual(await cron(),{ok:true,open:false,sent:0});assert.equal((await cron('?dry=1')).people,4);
offer={open:true,id:'hands',name:'Buy two. The third is free.',words:'A mug for the one who is sick. A journal for the one who is praying. Any three.',picture:'/lp/hands.jpg',alt:'x',closes:new Date(Date.now()+5*3600e3).toISOString()};
r=await cron();assert.equal(r.sent,3);assert.equal(r.passed,1);assert.equal(mail.length,4);
r=await cron();assert.equal(mail.length,4,'no second email');
const m=mail.find(x=>x.to[0]==='new@example.com'&&x.key.startsWith('offer-hands'));assert.match(m.headers['List-Unsubscribe'],/do=stop/);
const stop=m.headers['List-Unsubscribe'].slice(1,-1);assert.equal((await api.POST(new Request(stop,{method:'POST',body:'List-Unsubscribe=One-Click',headers:{'content-type':'application/x-www-form-urlencoded'}}))).status,200);assert.ok(!seg.has('new@example.com'));
offer.id='walls';await cron();assert.equal(mail.length,6);
offer={...offer,id:'puzzles',closes:new Date(Date.now()+30*60e3).toISOString()};await cron();assert.equal(mail.length,6,'not in the last hour');
assert.equal((await send.GET(new Request(O+'/api/offers-send'))).status,401);
process.env.VERCEL_ENV='preview';r=await(await post({email:'z@z.com'})).json();assert.ok(r.test);assert.equal(mail.length,6);
console.log(lib.closing(Date.parse('2027-01-01T13:58Z')));console.log(m.text);writeFileSync('ask.html',mail[0].html);writeFileSync('offer.html',m.html);console.log('all good');
