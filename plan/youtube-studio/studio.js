// Paste into YouTube Studio (/videos/upload) with the book's channel selected. One video:
//   await up0(); await up1('k-dogs')  ->  await up2()  ->  await step(3);await d1()
//   ->  type the date, Return  ->  await d2()  ->  type "6:15 PM", Return  ->  await book()
// up1 reads the words from meta.json. book() presses the button only when it reads "Schedule" with the right day and time.
// up1 leaves the window on the first page: cover() puts META.thumb there (normal videos).
// Related video: open /video/ID/edit, paste setRel, then await setRel(/title of the long video/). Only public videos are listed.
// Subtitles: /video/ID/translations, paste subs, then await subs('KEY'). If the editor shows YouTube's own words, use its three dots, Upload file, With timing, Continue, give the file to window.CAUGHT. Then press Publish.
// Sung clips: set the language to English and add our own subtitles (log/learning.md, 25 December 2026).
// "Daily upload limit reached" is written at the foot of the window: look at a picture of the page after up1.
window.deep=(s,r=document)=>{const o=[...r.querySelectorAll(s)];for(const e of r.querySelectorAll('*'))if(e.shadowRoot)o.push(...deep(s,e.shadowRoot));return o};
window.vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
window.zz=ms=>new Promise(r=>setTimeout(r,ms));
window.waitFor=async(f,ms=30000)=>{const t=Date.now();while(Date.now()-t<ms){const v=f();if(v)return v;await zz(300)}return null};
window.btn=re=>deep('ytcp-button,button,ytcp-text-menu tp-yt-paper-item').filter(vis).find(b=>re.test((b.textContent.trim()||b.getAttribute('aria-label')||'').trim()));
window.setT=async(el,t)=>{el.focus();const s=getSelection();s.selectAllChildren(el);document.execCommand('insertText',false,t);await zz(400)};
window.put=(inp,file)=>{const d=new DataTransfer();d.items.add(file);inp.files=d.files;inp.dispatchEvent(new Event('change',{bubbles:true}))};
window.R='https://raw.githubusercontent.com/gmarsland/howtopray-instagram/';window.C=window.C||'main';
window.OC=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file'){window.CAUGHT=this;return}return OC.call(this)};
window.LINKS=JSON.parse(sessionStorage.getItem('cl')||'{}');
window.lk=()=>{const l=deep('a').filter(vis).filter(a=>/youtu\.be|youtube\.com\/(shorts|video)/.test(a.href)).map(a=>a.href)[0];if(l&&window.N&&!LINKS[N]){LINKS[N]=l;sessionStorage.setItem('cl',JSON.stringify(LINKS))}return l};
window.M=await fetch(R+C+'/plan/youtube-studio/meta.json').then(r=>r.json());
window.up0=async()=>{const c=btn(/^Close$/);if(c){c.click();await zz(1500)}btn(/^Create$/).click();await zz(1000);const m=await waitFor(()=>deep('tp-yt-paper-item').filter(vis).find(x=>/Upload videos/.test(x.textContent)),6000);m.click();return !!(await waitFor(()=>deep('input[type=file]').find(i=>i.name==='Filedata'),15000))};
window.up1=async n=>{window.N=n;window.META=M[n];const b=await fetch(R+(META.commit||C)+'/'+META.file).then(r=>{if(!r.ok)throw new Error('file '+r.status);return r.blob()});if(b.size<1e6)return ['TOO SMALL',b.size];const f=new File([b],META.title.replace(/[^\w ]/g,'')+'.mp4',{type:'video/mp4'});put(deep('input[type=file]').find(i=>i.name==='Filedata'),f);const tb=await waitFor(()=>deep('#title-textarea #textbox').find(vis),25000);if(!tb)return [b.size,'no title box',deep('ytcp-uploads-dialog').map(x=>x.innerText.slice(0,300))];await zz(2500);await setT(tb,META.title);const db=deep('#description-textarea #textbox').find(vis);await setT(db,META.desc);await zz(800);return [b.size,tb.textContent.trim()===META.title,db.innerText.trim().length,META.desc.length]};
window.up2=async()=>{const sm=btn(/^Show more$/);if(sm){sm.click();await zz(1200)}for(const n of ['VIDEO_MADE_FOR_KIDS_NOT_MFK','VIDEO_PAID_PRODUCT_PLACEMENT_NO','VIDEO_HAS_ALTERED_CONTENT_YES']){const r=await waitFor(()=>deep('tp-yt-paper-radio-button').filter(vis).find(x=>x.getAttribute('name')===n),8000);r.click();await zz(300)}return deep('tp-yt-paper-radio-button').filter(x=>x.getAttribute('aria-checked')==='true').map(x=>x.textContent.trim().slice(0,30))};
window.step=async k=>{deep('#step-badge-'+k).find(vis).click();await zz(2500)};
window.sch=async()=>{const e=deep('#second-container-expand-button').find(vis);if(e&&!deep('#datepicker-trigger').some(vis)){e.click();await zz(1500)}};
window.state=()=>({date:deep('#datepicker-trigger').filter(vis).map(x=>x.textContent.trim())[0],time:deep('ytcp-datetime-picker input, #time-of-day-container input').filter(vis).map(x=>x.value)[0],button:deep('#done-button').filter(vis).map(x=>x.textContent.trim())[0]});
window.d1=async()=>{await sch();const f=()=>deep('ytcp-date-picker input, tp-yt-paper-dialog input').filter(vis).find(i=>/\d{4}/.test(i.value));if(!f()){deep('#datepicker-trigger').find(vis).click();await zz(900)}const i=f();i.focus();i.select();return i.value};
window.d2=async()=>{const i=deep('input').filter(vis).find(i=>/^\d+:\d\d\s?[AP]M$/.test(i.value));i.focus();await zz(300);i.select();return i.value};
window.nn=s=>(s||'').replace(/\s+/g,' ').trim();
window.book=async()=>{const s=state();const w=nn(s.date)+' '+nn(s.time);if(s.button!=='Schedule'||w!==META.melbourne)return ['NOT BOOKED',s,META.melbourne];lk();deep('#done-button').find(vis).click();await zz(4000);const g=btn(/^Got it$/);if(g){g.click();await zz(3000)}lk();return ['BOOKED',N,w]};
window.cover=async()=>{const i=deep('input[type=file]').filter(x=>/image/.test(x.accept||''))[0];if(!i)return 'no image input';const b=await fetch(R+C+'/'+META.thumb).then(r=>r.blob());put(i,new File([b],'cover.jpg',{type:'image/jpeg'}));await zz(4000);return ['put',b.size]};
window.setRel=async re=>{const rel=()=>[...document.querySelectorAll('ytcp-text-dropdown-trigger')].filter(e=>/Related video/.test(e.innerText)).map(e=>e.innerText.replace(/\s+/g,' '))[0];const b=rel();const t=[...document.querySelectorAll('ytcp-text-dropdown-trigger')].find(e=>/Related video/.test(e.innerText));t.scrollIntoView({block:'center'});t.click();await zz(3500);const L=[...document.querySelectorAll('ytcp-entity-card')].filter(vis);const c=L.filter(e=>re.test(e.innerText));if(c.length!==1)return ['found',c.length];c[0].click();await zz(1500);const a=rel();document.querySelector('#save button').click();await zz(4500);return [b,a]};
window.subs=async k=>{window.CAUGHT=null;const t=await fetch(R+'main/plan/youtube-studio/subs/'+k+'.srt').then(r=>r.text());btn(/^Upload manual$/).click();await zz(2500);const c=btn(/^Continue$/);if(c){c.click();await zz(2000)}if(!CAUGHT)return 'no file box';put(CAUGHT,new File([t],k+'.srt',{type:'application/x-subrip'}));await zz(5000);btn(/^Edit subtitles$/).click();await zz(5000);return ['given',t.length]};
