/* The free prayer, one tap away. Without this script the candle is a plain link to /pray. The words are the words of /pray; the build says so if they part. */
{
const pill = document.querySelector('.tn'), at = '/podcast/media/end-4/room/', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, count = (n) => window.va?.('event', { name: n });
const N = '<b class="tn-nm">their name</b>';
const WORDS = {
  them: [
    `Father, thank You that You are the LORD who heals. Thank You that I can come to You in the name of Jesus, and bring ${N} to You.`,
    `Father, this is what is going on with ${N}…<small>Pour out your heart to Him in your own words. He already knows, and He cares.</small>`,
    'Your Word says that Jesus took up our infirmities and carried our diseases, and that by His stripes we are healed.',
    `So I bring ${N} to You now. Jesus, when a man asked if You were willing, You said, “I am willing,” and You are the same yesterday and today and forever. I ask You to heal ${N} completely.`,
    'In the name of Jesus Christ of Nazareth, I speak to this pain or sickness: go, now.',
    'Thank You, Father, that You hear me. I expect You to do what You have said. All the glory goes to Jesus. Amen.'],
  me: [
    'Father, thank You that You are the LORD who heals. Thank You that I can come to You just as I am, in the name of Jesus.',
    'Father, this is what is going on…<small>Pour out your heart to Him in your own words. He already knows, and He cares for you.</small>',
    'Your Word says that Jesus took up our infirmities and carried our diseases, and that by His stripes we are healed.',
    'Jesus, when a man asked if You were willing, You said, “I am willing,” and You are the same yesterday and today and forever. I ask You to heal me completely.',
    'In the name of Jesus Christ of Nazareth, I speak to this pain or sickness: go, now.',
    'Thank You, Father, that You hear me. I expect You to do what You have said. All the glory goes to Jesus. Amen.'],
};
/* every prayer on a page can be said here too, one line at a time; its words are read from the page */
const lang = document.documentElement.lang.slice(0, 2), T = {
  en: { how: 'Pray it out loud if you can, and take your time.', name: 'Their first name', eg: 'For example, Sarah', keep: 'Their name stays on this page. It is not sent or saved.', slow: 'Pray it slowly', steps: 'One step at a time', stepsHow: 'Keep this open beside them, and go one step at a time.', close: 'Close the prayer', send: 'Send this page to a friend', copied: 'Copied. Now paste it into a message.', doctor: 'Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first.' },
  es: { how: 'Ora despacio. Puedes parar y descansar en cualquier línea.', name: 'Escribe su nombre', eg: 'María', keep: 'El nombre se queda en esta pantalla. No se envía ni se guarda.', slow: 'Orar despacio', close: 'Cerrar', send: 'Invita a otros a orar', copied: 'Copiado.', doctor: 'Sigue viendo a tu médico y sigue el tratamiento que te han indicado. En una emergencia, llama primero a los servicios de emergencia.' },
  pt: { how: 'Ore devagar. Você pode parar e descansar em qualquer linha.', name: 'Escreva o nome da pessoa', eg: 'Maria', keep: 'O nome fica só nesta tela. Ele não é enviado nem guardado.', slow: 'Orar devagar', close: 'Fechar', send: 'Convide outros para orar', copied: 'Copiado.', doctor: 'Continue indo ao médico e siga o tratamento que lhe foi indicado. Em uma emergência, ligue primeiro para os serviços de emergência.' } }[lang] || {};
let d, who = 'them', far = -1, pushed = false, own = null, blank = 'their name', $;

const win = (x, y) => `<rect class="tn-w" x="${x}" y="${y}" width="9" height="13" rx="1"/>`;
const make = () => {
  d = document.createElement('dialog'); d.className = 'tnd'; d.setAttribute('aria-labelledby', 'tn-h');
  d.innerHTML = `<div class="tn-room" aria-hidden="true"><div class="tn-view"><div class="tn-sky"><div class="tn-st"></div><svg viewBox="0 0 300 120"><path fill="#0c1730" d="M0 120V66l26-20 26 20v-9h8v15l22-26 34 34V58l30-22 30 22v20l20-18 24 20V56l28-22 28 22v-8h8v14l24 14v52z"/>${win(20, 74)}${win(76, 76)}${win(141, 64)}${win(192, 86)}${win(243, 64)}${win(278, 92)}</svg></div><img src="${at}room-lit-1600.webp" alt=""><img class="tn-m" src="${at}room-morning-1600.webp" alt=""></div></div>
<button type="button" class="tn-x" aria-label="${T.close}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
<div class="tn-s" tabindex="0" role="region" aria-labelledby="tn-h"><div class="tn-c"><h2 id="tn-h" tabindex="-1"></h2><p class="tn-how"><span></span> <button type="button" class="tn-q"></button></p>
<div class="tn-n"><label for="tn-name"></label><input id="tn-name" autocomplete="off" autocapitalize="words" enterkeyhint="done" maxlength="40" placeholder="${T.eg}"><small>${T.keep}</small></div>
<div class="tn-p"></div>
<div class="tn-e"><p class="tn-kp"></p><p>${T.doctor}</p>
<div class="tn-b">${lang === 'en' ? '<a href="/next?utm_source=tonight">I have prayed. What now?</a>' : ''}<button type="button" class="tn-send"></button></div><p class="tn-said" role="status"></p>
<p class="tn-k"><a class="tn-long">Pray it slowly, step by step</a><a href="/jesus?utm_source=tonight">Who is Jesus?</a></p></div></div></div>`;
  document.body.append(d); $ = (s) => d.querySelector(s);
  const s = $('.tn-s'), name = $('#tn-name');
  $('.tn-x').addEventListener('click', () => d.close());
  $('.tn-q').addEventListener('click', () => { fill(who === 'them' ? 'me' : 'them'); });
  name.addEventListener('input', () => { names(); if (own?.field) { own.field.value = name.value; own.field.dispatchEvent(new Event('input', { bubbles: true })); } }); name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { name.blur(); } });
  s.addEventListener('scroll', () => requestAnimationFrame(light), { passive: true });
  $('.tn-p').addEventListener('click', (e) => { const l = e.target.closest('.tn-l'); if (l) l.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); });
  $('.tn-send').addEventListener('click', async () => { const say = document.querySelector('[data-on-send]')?.dataset.say, text = own ? own.say || say || document.title : 'Here is a free prayer for someone who is sick. You can say it tonight.', url = own ? (document.querySelector('link[rel=canonical]')?.href || location.origin + location.pathname) + '?utm_source=friend' : location.origin + '/pray?utm_source=friend#tonight'; count('Prayer tonight: sent on');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); $('.tn-said').textContent = T.copied; } catch { $('.tn-said').textContent = url; } });
  // Back on a phone closes the prayer and leaves you where you were
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (pushed) { pushed = false; history.back(); } else if (location.hash === '#tonight') history.replaceState(history.state, '', location.pathname + location.search); });
  addEventListener('popstate', () => { if (d.open && !history.state?.tonight && location.hash !== '#tonight') { pushed = false; d.close(); } });
  addEventListener('resize', () => d.open && light());
};
const names = () => { const v = $('#tn-name').value.trim(); d.querySelectorAll('.tn-nm').forEach((b) => { b.textContent = v || blank; }); };
const fill = (w) => { who = w; far = -1; d.classList.remove('dawn', 'morn');
  const h = new Date().getHours(), me = w === 'me', named = own ? own.lines.some((x) => x.includes('tn-nm')) : !me;
  $('#tn-h').textContent = own ? own.title : 'A prayer for ' + (h >= 17 || h < 4 ? 'tonight' : 'today'); $('.tn-how span').textContent = own?.steps ? T.stepsHow : T.how; $('.tn-n label').textContent = own?.label || T.name; $('.tn-send').textContent = own ? T.send : 'Send this prayer to a friend';
  $('.tn-p').innerHTML = (own?.lines || WORDS[w]).map((x) => `<p class="tn-l">${x}</p>`).join('');
  $('.tn-n').style.display = named ? '' : 'none'; $('.tn-q').style.display = own ? 'none' : ''; $('.tn-k').style.display = own ? 'none' : ''; $('.tn-kp').style.display = own ? 'none' : ''; $('.tn-q').textContent = w === 'me' ? 'Praying for someone else?' : 'Praying for yourself?';
  $('.tn-kp').textContent = w === 'me' ? 'If nothing seems to change, you are not to blame, and you are not forgotten. Keep asking, and ask others to pray with you.' : 'If nothing seems to change, never blame them. Keep asking.';
  $('.tn-long').href = `/pray?utm_source=tonight#${w}`; names(); light(); };
/* the line you are on is lit; every line said lights a window across the street, and the last one brings the morning */
const light = () => { const s = $('.tn-s'), box = s.getBoundingClientRect(), ls = [...d.querySelectorAll('.tn-l')], mark = box.top + box.height * .44; let i = 0;
  ls.forEach((l, k) => { if (l.getBoundingClientRect().top <= mark) i = k; }); if (s.scrollTop < 8) i = 0;
  ls.forEach((l, k) => l.classList.toggle('now', k === i));
  if (i > far) { far = i; const w = d.querySelectorAll('.tn-w'); lit = Math.ceil((far + 1) / ls.length * w.length); setTimeout(() => w.forEach((x, k) => x.classList.toggle('on', k < lit)), calm ? 0 : 700); d.classList.toggle('dawn', (far + 1) / ls.length > .6); if (far === ls.length - 1) { d.classList.add('morn'); count('Prayer tonight: to the end'); } } };
const open = (from) => { if (!d) make(); const front = document.querySelector('#nm, #name'); const typed = own?.field?.value || front?.value; if (typed) $('#tn-name').value = typed.slice(0, 40);
  fill(who); $('.tn-s').scrollTop = 0; d.showModal(); document.documentElement.style.overflow = 'hidden'; $('#tn-h').focus({ preventScroll: true }); light(); count('Prayer tonight: opened, ' + from); };

pill?.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !window.HTMLDialogElement) return; e.preventDefault(); if (location.hash !== '#tonight') { history.pushState({ tonight: 1 }, '', '#tonight'); pushed = true; } own = null; blank = 'their name'; open(location.pathname); });
if (location.hash === '#tonight' && window.HTMLDialogElement) open('link');
addEventListener('hashchange', () => { if (location.hash === '#tonight' && !d?.open) { own = null; open('link'); } });

/* the button beside each prayer of a page */
const bold = (n) => { const c = n.cloneNode(true); c.querySelectorAll('.nm,.say').forEach((x) => { blank0 = x.dataset.blank || (x.dataset.blank = blank0 || x.textContent); const b = document.createElement('b'); b.className = 'tn-nm'; b.textContent = blank0; x.replaceWith(b); }); c.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes)); return c.innerHTML.trim(); };
let blank0 = '';
if (T.slow && window.HTMLDialogElement && !document.querySelector('.room,.pn-top') && !/^\/(pray|read|home|night|evening)$/.test(location.pathname)) {
  const field = document.querySelector('main input[autocapitalize=words],main #nm');
  const button = (word, box, title, lines, steps) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tn-go'; b.textContent = word;
    b.addEventListener('click', () => { own = { title, lines: lines(), steps, field, label: field && document.querySelector(`label[for="${field.id}"]`)?.textContent.trim() }; blank = blank0 || blank; history.pushState({ tonight: 1 }, ''); pushed = true; open((steps ? 'steps, ' : 'slowly, ') + location.pathname); }); box.after(b); };
  for (const box of document.querySelectorAll('main .prayer')) { const ps = [...box.querySelectorAll('p')].filter((x) => !x.matches('.small,.acts') && !x.closest('[hidden]')); if (!ps.length || (ps.length < 2 && ps[0].textContent.length < 160)) continue;
    let h = box.querySelector('h2,h3'); if (!h) { let n = box; while (n && !h) { n = n.previousElementSibling || n.parentElement?.closest('section,main'); if (n?.matches?.('h2,h3')) h = n; else h = n?.querySelector?.('h2') || null; } }
    const inside = box.matches('li'), at = inside ? ps[ps.length - 1] : box; button(T.slow, at, (h?.textContent || document.title).trim(), () => ps.map(bold)); }
  for (const ol of document.querySelectorAll('main .steps2')) if (T.steps) button(T.steps, ol, ol.previousElementSibling?.matches('h2') ? ol.previousElementSibling.textContent.trim() : document.title, () => [...ol.children].map((x) => bold(x.firstElementChild || x)), true);
}

/* it stands on no word of the first screen: only the small flame, and not even that while the page's own way to the prayer can be seen. Its words come back when you look up. In the chapter the flame goes too. */
if (pill) { let y = scrollY, big = false; const own1 = [...document.querySelectorAll('.mn-pray,#house #light,#house #words')], read = location.pathname === '/read', others = [...document.querySelectorAll('.dock,#pill,.bk-bar')];
  const busy = () => document.activeElement?.matches?.('input:not([type=checkbox],[type=radio],[type=button],[type=submit]),textarea,select');
  const set = () => { const n = scrollY, end = n + innerHeight > document.documentElement.scrollHeight - 900; pill.classList.toggle('small', !big); const seen = own1.some((o) => { const r = o.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight - 20 && r.right > 0; }); pill.classList.toggle('gone', seen || (covers && n < 60) || (read && !big && n > 600 && !end));
    let up = 0; for (const o of others) { const r = o.getBoundingClientRect(); if (r.height && !o.matches('.off,[hidden]') && getComputedStyle(o).visibility !== 'hidden' && r.top < innerHeight - 8 && r.bottom > innerHeight - 40) up = Math.max(up, innerHeight - r.top); } pill.style.setProperty('--up', -Math.round(up) + 'px'); };
  // where words stand under the flame in the first screen it waits until you move
  const r0 = pill.getBoundingClientRect(), covers = [[8, 25], [25, 8], [25, 42], [40, 12], [12, 40]].some(([a, b]) => document.elementsFromPoint(r0.right - a, r0.bottom - b).some((e) => !pill.contains(e) && [...e.childNodes].some((c) => { if (c.nodeType !== 3 || !c.data.trim()) return false; const g = document.createRange(); g.selectNodeContents(c); return [...g.getClientRects()].some((q) => q.right > r0.right - 50 && q.left < r0.right && q.bottom > r0.bottom - 50 && q.top < r0.bottom); }) || (!pill.contains(e) && e.matches('button,a,input,audio'))));
  set(); let due = 0; addEventListener('scroll', () => { const n = scrollY; if (Math.abs(n - y) > 13) { big = n < y && n > innerHeight * .7; y = n; } if (!due) due = setTimeout(() => { due = 0; set(); }, 120); }, { passive: true });
  // the keyboard is up: the candle steps aside
  for (const e of ['focusin', 'focusout']) addEventListener(e, () => setTimeout(() => pill.classList.toggle('away', !!busy() && !d?.open), 60)); }
}
