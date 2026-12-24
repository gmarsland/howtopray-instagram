/* The free prayer, one tap away. Without this script the candle is a plain link to /pray. The words are the words of /pray; the build says so if they part. */
{
const pill = document.querySelector('.tn'), at = '/films/onward-v1/room/', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, count = (n) => window.va?.('event', { name: n });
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
let d, who = 'them', far = -1, pushed = false, $;

const win = (x, y) => `<rect class="tn-w" x="${x}" y="${y}" width="9" height="13" rx="1"/>`;
const make = () => {
  const h = new Date().getHours();
  d = document.createElement('dialog'); d.className = 'tnd'; d.setAttribute('aria-labelledby', 'tn-h');
  d.innerHTML = `<div class="tn-room" aria-hidden="true"><div class="tn-view"><div class="tn-sky"><div class="tn-st"></div><svg viewBox="0 0 300 120"><path fill="#0c1730" d="M0 120V66l26-20 26 20v-9h8v15l22-26 34 34V58l30-22 30 22v20l20-18 24 20V56l28-22 28 22v-8h8v14l24 14v52z"/>${win(20, 74)}${win(76, 76)}${win(141, 64)}${win(192, 86)}${win(243, 64)}${win(278, 92)}</svg></div><img src="${at}room-lit-1600.webp" alt=""><img class="tn-m" src="${at}room-morning-1600.webp" alt=""></div></div>
<button type="button" class="tn-x" aria-label="Close the prayer"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
<div class="tn-s" tabindex="0" role="region" aria-labelledby="tn-h"><div class="tn-c"><h2 id="tn-h" tabindex="-1">A prayer for ${h >= 17 || h < 4 ? 'tonight' : 'today'}</h2><p class="tn-how">Pray it out loud if you can, and take your time. <button type="button" class="tn-q"></button></p>
<div class="tn-n"><label for="tn-name">Their first name</label><input id="tn-name" autocomplete="off" autocapitalize="words" enterkeyhint="done" maxlength="40" placeholder="For example, Sarah"><small>Their name stays on this page. It is not sent or saved.</small></div>
<div class="tn-p"></div>
<div class="tn-e"><p class="tn-kp"></p><p>Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first.</p>
<div class="tn-b"><a href="/next?utm_source=tonight">I have prayed. What now?</a><button type="button" class="tn-send">Send this prayer to a friend</button></div><p class="tn-said" role="status"></p>
<p class="tn-k"><a class="tn-long">Pray it slowly, step by step</a><a href="/jesus?utm_source=tonight">Who is Jesus?</a></p></div></div></div>`;
  document.body.append(d); $ = (s) => d.querySelector(s);
  const s = $('.tn-s'), name = $('#tn-name');
  $('.tn-x').addEventListener('click', () => d.close());
  $('.tn-q').addEventListener('click', () => { fill(who === 'them' ? 'me' : 'them'); });
  name.addEventListener('input', () => names()); name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { name.blur(); } });
  s.addEventListener('scroll', () => requestAnimationFrame(light), { passive: true });
  $('.tn-p').addEventListener('click', (e) => { const l = e.target.closest('.tn-l'); if (l) l.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); });
  $('.tn-send').addEventListener('click', async () => { const text = 'Here is a free prayer for someone who is sick. You can say it tonight.', url = location.origin + '/pray?utm_source=friend#tonight'; count('Prayer tonight: sent on');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); $('.tn-said').textContent = 'Copied. Now paste it into a message.'; } catch { $('.tn-said').textContent = url; } });
  // Back on a phone closes the prayer and leaves you where you were
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (pushed) { pushed = false; history.back(); } else if (location.hash === '#tonight') history.replaceState(history.state, '', location.pathname + location.search); });
  addEventListener('popstate', () => { if (d.open && location.hash !== '#tonight') { pushed = false; d.close(); } });
  addEventListener('resize', () => d.open && light());
};
const names = () => { const v = $('#tn-name').value.trim(); d.querySelectorAll('.tn-nm').forEach((b) => { b.textContent = v || 'their name'; }); };
const fill = (w) => { who = w; far = -1; d.classList.remove('dawn', 'morn');
  $('.tn-p').innerHTML = WORDS[w].map((x) => `<p class="tn-l">${x}</p>`).join('');
  $('.tn-n').hidden = w === 'me'; $('.tn-n').style.display = w === 'me' ? 'none' : ''; $('.tn-q').textContent = w === 'me' ? 'Praying for someone else?' : 'Praying for yourself?';
  $('.tn-kp').textContent = w === 'me' ? 'If nothing seems to change, you are not to blame, and you are not forgotten. Keep asking, and ask others to pray with you.' : 'If nothing seems to change, never blame them. Keep asking.';
  $('.tn-long').href = `/pray?utm_source=tonight#${w}`; names(); light(); };
/* the line you are on is lit; every line said lights a window across the street, and the last one brings the morning */
const light = () => { const s = $('.tn-s'), box = s.getBoundingClientRect(), ls = [...d.querySelectorAll('.tn-l')], mark = box.top + box.height * .44; let i = 0;
  ls.forEach((l, k) => { if (l.getBoundingClientRect().top <= mark) i = k; }); if (s.scrollTop < 8) i = 0;
  ls.forEach((l, k) => l.classList.toggle('now', k === i));
  if (i > far) { far = i; const w = d.querySelectorAll('.tn-w'); setTimeout(() => w.forEach((x, k) => x.classList.toggle('on', k <= far)), calm ? 0 : 700); d.classList.toggle('dawn', far >= 3); if (far === ls.length - 1) { d.classList.add('morn'); count('Prayer tonight: to the end'); } } };
const open = (from) => { if (!d) make(); const front = document.querySelector('#nm, #name'); if (front?.value && !$('#tn-name').value) $('#tn-name').value = front.value.slice(0, 40);
  fill(who); $('.tn-s').scrollTop = 0; d.showModal(); document.documentElement.style.overflow = 'hidden'; $('#tn-h').focus({ preventScroll: true }); light(); count('Prayer tonight: opened, ' + from); };

pill?.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !window.HTMLDialogElement) return; e.preventDefault(); if (location.hash !== '#tonight') { history.pushState({ tonight: 1 }, '', '#tonight'); pushed = true; } open(location.pathname); });
if (location.hash === '#tonight' && window.HTMLDialogElement) open('link');
addEventListener('hashchange', () => { if (location.hash === '#tonight' && !d?.open) open('link'); });

/* on a phone the words fold away while you read on and come back when you look up; in the chapter the flame goes too, so that nothing stands on the text */
if (pill) { let y = scrollY, big = pill.dataset.first !== 'small'; const read = location.pathname === '/read', others = [...document.querySelectorAll('.dock,#pill,.bk-bar')];
  const busy = () => document.activeElement?.matches?.('input:not([type=checkbox],[type=radio],[type=button],[type=submit]),textarea,select');
  const set = () => { const n = scrollY, end = n + innerHeight > document.documentElement.scrollHeight - 900; pill.classList.toggle('small', !big); pill.classList.toggle('gone', read && !big && n > 600 && !end);
    let up = 0; for (const o of others) { const r = o.getBoundingClientRect(); if (r.height && !o.matches('.off,[hidden]') && getComputedStyle(o).visibility !== 'hidden' && r.top < innerHeight - 8 && r.bottom > innerHeight - 40) up = Math.max(up, innerHeight - r.top); } pill.style.setProperty('--up', -Math.round(up) + 'px'); };
  // it never stands on a page's own button in the first screen
  const mine = pill.getBoundingClientRect(); if (scrollY < 60 && [...document.querySelectorAll('main button,main .btn,main .fh-b,main [type=submit]')].some((b) => { const r = b.getBoundingClientRect(); return r.width && r.right > mine.left + 8 && r.left < mine.right - 60 && Math.min(r.bottom, mine.bottom) - Math.max(r.top, mine.top) > 10; })) { big = false; pill.dataset.first = 'small'; }
  set(); let due = 0; addEventListener('scroll', () => { const n = scrollY; if (Math.abs(n - y) > 13) { big = n < y || (n < 60 && pill.dataset.first !== 'small'); y = n; } if (!due) due = setTimeout(() => { due = 0; set(); }, 120); }, { passive: true });
  // the keyboard is up: the candle steps aside
  for (const e of ['focusin', 'focusout']) addEventListener(e, () => setTimeout(() => pill.classList.toggle('away', !!busy() && !d?.open), 60)); }
}
