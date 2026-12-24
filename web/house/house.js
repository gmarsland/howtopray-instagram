/* The front page: one house, one night, until morning.
   Somebody lives behind every window. A window comes on when a person prays; when the prayer is said, it is morning, and it stays morning. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const AT = new URL('.', document.currentScript.src).href, FILMS = '/films/front-v2/', SHOP = 'https://jesusisthehealer.shop';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, lite = matchMedia('(max-width:860px)').matches;
const wide = () => innerWidth > 860, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- who lives in the house: the question they are asked, what they answer, and where their door leads */
const PEOPLE = [
  ['candle', 'Is she still sick?', 'Yes, she is.', 'For the house where somebody is awake at two in the morning. Four quiet minutes of prayer.', 'Pray through the night', '/night'],
  ['prayer', 'Can I pray for you?', 'Yes, please do.', 'You can pray it with them, word for word. It is free, and it asks for no email.', 'Open the prayer', '/pray'],
  ['greeting', 'What do I bring her?', 'Bring her a prayer.', 'Cards with God’s Word to stand on, and a prayer ready. Free to open on your phone.', 'Open the prayer cards', '/cards'],
  ['listen', 'What you gonna do?', 'Tell somebody!', 'The whole book, read by the man who wrote it. About four hours, and it is free.', 'Listen to the book free', '#listen-free'],
  ['podcast', 'What if I’m frightened?', 'Go anyway.', 'An episode for a parent whose child is sick. Thirteen minutes, and it ends with a prayer.', 'Listen to the episode', '/podcast/how-do-i-pray-for-my-child-when-i-am-frightened'],
  ['stage', 'Who’s coming with you?', 'Everybody!', 'Let us fix our eyes on Jesus. The pink hoodie, with the code on the back.', 'See the hoodie', SHOP+'/shop/premium-hoodie?g=premium-hoodie--let-us-fix-our-eyes-on-jesus&c=pink'],
  ['arcade', 'Where did you read it?', 'Right on his back!', 'The same yesterday and today and forever. The navy hoodie, with the code on the back.', 'See the hoodie', SHOP+'/shop/premium-hoodie?g=premium-hoodie--jesus-christ-is-the-same-yesterday-and-today-and-forever&c=navy'],
  ['book', 'What do I say?', 'It’s all in the book.', 'Fourteen short chapters, and the words to pray. Paperback US$14.99.', 'Buy the paperback', '/buy/paperback'],
  ['bumper', 'Who you gonna tell?', 'Everybody!', 'Heal the sick. The pink jumper, with the code on the back.', 'See the jumper', SHOP+'/shop/premium-crew-jumper?g=premium-crew-jumper--heal-the-sick&c=pink'],
  ['pottery', 'Say it louder!', 'Jesus is the healer!', 'At the name of Jesus every knee should bow. The pink hoodie, with the code on the back.', 'See the hoodie', SHOP+'/shop/premium-hoodie?g=premium-hoodie--at-the-name-of-jesus-every-knee-should-bow&c=pink'],
  ['bench', 'Who needs to hear it?', 'Somebody I love.', 'Jesus is the healer. The navy hoodie, with the code on the back. From US$79.', 'See the hoodie', SHOP+'/shop/hoodie?g=heavyweight-hoodie--jesus-is-the-healer&c=navy'],
  ['roses', 'Who came to see you?', 'Somebody came!', 'Moved with compassion. The pink T-shirt, with the code on the back.', 'See the T-shirt', SHOP+'/shop/women-s-relaxed-t-shirt?g=womens-relaxed-t-shirt--moved-with-compassion&c=pink'],
  ['bounce', 'Say it again!', 'Tell somebody!', 'Greater things than these. The pink jumper, with the code on the back.', 'See the jumper', SHOP+'/shop/premium-crew-jumper?g=premium-crew-jumper--greater-things-than-these&c=pink'],
  ['balls', 'Who told him?', 'Somebody told him!', 'Taking Jesus at His word. The navy T-shirt, with the code on the back.', 'See the T-shirt', SHOP+'/shop/t-shirt?g=heavyweight-t-shirt--taking-jesus-at-his-word&c=navy'],
  ['falls', 'Where will you wear it?', 'Everywhere I go!', 'I am willing. The white jumper, with the code on the back. From US$69.', 'See the jumper', SHOP+'/shop/premium-crew-jumper?g=premium-crew-jumper--i-am-willing&c=white'],
  ['finale', 'One more time!', 'Tell somebody!', 'Every square of the code is somebody. Who is yours?', 'Tell somebody', '#tell'],
].map(([id, q, a, say, door, href]) => ({ id, q, a, say, door, href: href.startsWith(SHOP) ? `${href}&utm_source=book-site&utm_medium=front&utm_content=${href.match(/[?&]g=([^&]+)/)[1]}` : href }));
const QUIET = ['candle', 'greeting'];                          // these two are shown as they are, without a sung question
const told = new Set(), count = n => { if (!told.has(n)) { told.add(n); window.va?.('event', { name: n }); } };   // anonymous counts of buttons pressed

/* ---------- the bricks lit by a window must lie on the same bricks in the dark */
const wins = $$('.win');
function lay() {
  const t = parseFloat(getComputedStyle($('.brick')).backgroundSize) || 270;
  for (const g of $$('.glow')) { const w = g.closest('.wall,#pray').getBoundingClientRect(), b = g.getBoundingClientRect(), x0 = (w.width - t) / 2 - (b.left - w.left), y0 = -(b.top - w.top); g.style.backgroundPosition = `${x0 % t}px ${y0 % t}px`; }
}
new ResizeObserver(lay).observe($('#house')); new ResizeObserver(lay).observe($('#pray'));

/* ---------- people move only while they are in sight */
const show = new IntersectionObserver(es => { for (const e of es) { const v = e.target.querySelector('video'); if (!v) continue;
  if (e.isIntersecting && open < 0) { if (!v.src) { v.src = AT + 'w/' + e.target.dataset.id + '.mp4'; v.addEventListener('playing', () => v.classList.add('go'), { once: true }); } v.play().catch(() => {}); } else v.pause(); } }, { rootMargin: '60px 0px' });
if (!calm) wins.forEach(w => show.observe(w));
const again = () => { if (!calm) wins.forEach(w => { show.unobserve(w); show.observe(w); }); };

/* ---------- the night goes on: verse by verse a window comes on, and the sky grows lighter. It never grows dark again */
let dawn = 0; const verses = $$('.verse');
function morning(n) { if (n <= dawn) return; dawn = n; root.classList.remove('d1', 'd2', 'd3', 'd4'); root.classList.add('d' + n); if (n === 4) { count('Front: prayed until morning'); $('#told').textContent = 'It is morning.'; const m = $('meta[name=theme-color]'); if (m) m.content = '#3d5687'; } }
const reach = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting || e.boundingClientRect.top < 0) { const i = verses.indexOf(e.target); e.target.querySelectorAll('.win').forEach((w, k) => setTimeout(() => w.classList.add('on'), calm ? 0 : k * 420)); if (i) morning(i); reach.unobserve(e.target); } }, { rootMargin: '0px 0px -34% 0px' });
verses.forEach(v => reach.observe(v));
new IntersectionObserver((es, o) => { for (const e of es) if (e.isIntersecting || e.boundingClientRect.top < 0) { morning(4); o.disconnect(); } }, { rootMargin: '0px 0px -30% 0px' }).observe($('#amen'));

/* ---------- their window, and their name on the glass. The name is never sent anywhere */
const name = $('#name'), light = $('#light'), named = $$('.their');
const put = () => { const v = name.value.trim(); name.style.setProperty('--n', Math.max(6, name.value.length || 10)); named.forEach(n => { n.textContent = v || 'their name'; n.classList.toggle('lit', !!v); }); light.textContent = v ? 'Pray for ' + v : light.dataset.say; };
name.addEventListener('input', put); put();
$('#nameform').addEventListener('submit', e => { e.preventDefault(); const was = $('#theirs').classList.contains('on'); $('#theirs').classList.add('on'); count('Front: window lit'); $('#told').textContent = 'The light is on.'; name.blur(); setTimeout(() => $('#pray').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), calm || was ? 0 : +$('#theirs').dataset.wait || 1700); });

/* ---------- inside one window: it grows until it fills the screen, and the person sings the answer */
const say = $('#say'), film = $('#film'), v = film.querySelector('video'), below = [$('#house'), $('#below')]; let open = -1, from = null, moving = null;
const place = () => { const H = innerHeight, W = innerWidth, w = wide() ? H * 9 / 16 : Math.min(W, (H - 130) * 9 / 16 + 60), h = w * 16 / 9; return { x: wide() ? Math.max(0, W * .24 - w / 2) : (W - w) / 2, y: 0, w, h }; };
function put_(p) { film.style.width = p.w + 'px'; film.style.height = p.h + 'px'; film.style.transform = `translate(${p.x}px,${p.y}px)`; }
function speak(i) {
  const p = PEOPLE[i], quiet = QUIET.includes(p.id); open = i; say.classList.toggle('film', !quiet && !calm);
  v.poster = quiet ? AT + 'w/' + p.id + '.webp' : FILMS + 'v/' + p.id + '.webp'; v.src = quiet ? AT + 'w/' + p.id + '.mp4' : FILMS + (lite ? 's/' : 'v/') + p.id + '.mp4'; if (!calm) v.play().catch(() => say.classList.remove('film'));
  $('.asked').innerHTML = ''; $('.asked').append(p.q + ' ', Object.assign(document.createElement('b'), { textContent: p.a })); $('#line').textContent = p.say; const d = $('#door'); d.textContent = p.door; d.href = p.href; d.target = /^https/.test(p.href) ? '_blank' : ''; sing();
}
function enter(i, el) {
  count('Front: stepped inside'); from = el; const r = el.querySelector('.in').getBoundingClientRect(), p = place(); speak(i); say.hidden = false; root.classList.add('held'); below.forEach(b => b.inert = true); wins.forEach(w => w.querySelector('video')?.pause());
  put_(p); if (!calm) moving = film.animate([{ transform: `translate(${r.left}px,${r.top - (p.h * r.width / p.w - r.height) * .2}px) scale(${r.width / p.w})`, clipPath: `inset(${(1 - r.height * p.w / (r.width * p.h)) * 20}% 0 ${(1 - r.height * p.w / (r.width * p.h)) * 80}% 0)` }, { transform: `translate(${p.x}px,${p.y}px) scale(1)`, clipPath: 'inset(0 0 0 0)' }], { duration: 620, easing: 'cubic-bezier(.3,.75,.15,1)' });
  requestAnimationFrame(() => say.classList.add('on')); $('#close').focus({ preventScroll: true });
}
function next(step = 1) { speak((open + step + PEOPLE.length) % PEOPLE.length); if (!calm) film.animate([{ opacity: .2 }, { opacity: 1 }], 380); }
function leave() { if (open < 0) return; hush(); open = -1; v.pause(); say.classList.remove('on'); say.hidden = true; root.classList.remove('held'); below.forEach(b => b.inert = false); again(); from?.focus({ preventScroll: true }); }
wins.forEach(w => { if (w.matches('button')) w.addEventListener('click', () => enter(PEOPLE.findIndex(p => p.id === w.dataset.id), w)); });
$('#close').addEventListener('click', leave); $('#next').addEventListener('click', () => next());
$('#door').addEventListener('click', e => { const to = $('#door').getAttribute('href'); count('Front: ' + $('#door').textContent); if (to[0] === '#') { e.preventDefault(); leave(); $(to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } });
addEventListener('keydown', e => { if (open < 0) return; if (e.key === 'Escape') leave(); if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') next(-1); });
let tx = null; say.addEventListener('touchstart', e => { tx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true }); say.addEventListener('touchend', e => { if (!tx) return; const dx = tx[0] - e.changedTouches[0].clientX, dy = tx[1] - e.changedTouches[0].clientY; tx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) next(dx > 0 ? 1 : -1); else if (dy < -70) leave(); });
addEventListener('resize', () => { if (open >= 0) put_(place()); });

/* ---------- the film of the book: on the whole screen, with its sound, because somebody pressed Play */
{ const r = $('#reel'); if (r) {
  const m = r.querySelector('video'), roll = $('#roll'), after = $('#after'), [see, pass, said] = after.children, LINK = location.origin + '/#film'; let w = null;
  const shut = () => { m.pause(); r.hidden = true; root.classList.remove('held'); below.forEach(b => b.inert = false); again(); if (location.hash === '#film') history.replaceState(null, '', location.pathname + location.search); (w || $('#light')).focus({ preventScroll: true }); };
  const show = (b, from) => { w = from; const d = b.dataset; r.setAttribute('aria-label', d.what); after.hidden = roll.hidden = true; said.textContent = ''; if (d.next) { see.href = d.next; see.textContent = d.nextsay; } r.dataset.next = d.next || '';
    if (m.getAttribute('src') !== d.src) { m.textContent = ''; m.poster = d.poster; m.src = d.src; m.append(Object.assign(document.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: d.captions })); }
    r.hidden = false; root.classList.add('held'); below.forEach(b => b.inert = true); stop(); wins.forEach(x => x.querySelector('video')?.pause()); $('#unreel').focus({ preventScroll: true }); m.play().catch(() => { if (r.hidden || !m.paused) return; roll.hidden = false; roll.focus({ preventScroll: true }); }); };
  const all = $$('[data-reel]'), book = all.find(b => b.dataset.next);
  all.forEach(b => b.addEventListener('click', () => { count(b.dataset.reel); show(b, b); }));
  $$('[data-with=watch]').forEach(b => b.addEventListener('click', () => { const t = b.parentNode.querySelector('[data-reel]'); count(t.dataset.reel); show(t, t); }));
  // the address that a friend gets: the film stands ready, and one press starts it
  const link = () => { if (location.hash === '#film' && book && r.hidden) { count('Front: film of the book, from a link'); show(book, null); } }; setTimeout(link); addEventListener('hashchange', link);
  roll.addEventListener('click', () => { roll.hidden = true; m.play().catch(() => {}); $('#unreel').focus({ preventScroll: true }); });
  m.addEventListener('playing', () => { roll.hidden = after.hidden = true; });
  m.addEventListener('ended', () => { count('Front: film seen to the end'); if (!r.dataset.next) return shut(); if (document.fullscreenElement) document.exitFullscreen(); m.webkitExitFullscreen?.(); after.hidden = false; see.focus({ preventScroll: true }); });
  see.addEventListener('click', () => { w = null; shut(); });
  pass.addEventListener('click', async () => { count('Front: film sent'); try { if (navigator.share) return await navigator.share({ title: 'Open the book', text: 'What can I do for her? A film, 90 seconds.', url: LINK }); await navigator.clipboard.writeText(LINK); said.textContent = 'The link is copied. You can paste it into a message.'; } catch (e) { if (e.name !== 'AbortError') said.textContent = LINK; } });
  $('#unreel').addEventListener('click', shut); addEventListener('keydown', e => { if (e.key === 'Escape' && !r.hidden) shut(); }); } }
document.querySelectorAll('[data-until]').forEach(p => { if (Date.now() >= Date.parse(p.dataset.until)) p.textContent = p.dataset.after; });

/* ---------- the song: off until somebody asks for it */
let ac = null, on = false, voice = null; const songs = {}, mute = $('#mute');
async function sing() {
  if (!on || open < 0) return; hush(); const id = PEOPLE[open].id, mark = voice = {}; songs[id] ||= fetch(`${FILMS}a/${id}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b));
  const buf = await songs[id].catch(() => null); if (!buf || voice !== mark || !on) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; s.loopEnd = 5; g.gain.value = .9; s.connect(g).connect(ac.destination); s.start(0, v.currentTime % 5); mark.stop = () => { g.gain.setTargetAtTime(0, ac.currentTime, .05); s.stop(ac.currentTime + .3); };
}
function hush() { voice?.stop?.(); voice = null; }
v.addEventListener('playing', () => { if (on) sing(); });
mute.addEventListener('click', () => { on = !on; if (on) { count('Front: music on'); ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } mute.setAttribute('aria-pressed', on); mute.querySelector('span').textContent = on ? 'Music on' : 'Music off'; if (on) sing(); else hush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
for (const a of $$('.toshop')) a.addEventListener('click', () => count('Front: straight to the shop'));

/* ---------- the shops: everything that moves, moves when you point at it, or when it reaches the middle of a phone */
const live = $$('[data-play]'); let playing = null;
function start(el) { if (playing === el) return; stop(); playing = el; el.classList.add('live'); const v = el.querySelector('video'); if (!v.src) { v.src = lite ? v.dataset.src.replace(/\/v\/(?!bookfilm)/, '/s/') : v.dataset.src; if (v.dataset.from) v.addEventListener('loadedmetadata', () => { v.currentTime = +v.dataset.from; }, { once: true }); } if (!calm) v.play().catch(() => {}); }
function stop() { if (!playing) return; playing.classList.remove('live'); playing.querySelector('video').pause(); playing = null; }
for (const el of live) { el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') start(el); }); el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') stop(); }); el.addEventListener('focusin', () => start(el)); }
if (!fine) { const mid = new IntersectionObserver(es => { for (const e of es) { clearTimeout(e.target.wait); if (e.isIntersecting) { if (e.target.matches('.tome')) e.target.wait = setTimeout(start, 2600, e.target); else start(e.target); } else if (playing === e.target) stop(); } }, { rootMargin: '-38% 0px -38% 0px' }); live.forEach(el => mid.observe(el)); }
{ const soon = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; soon.unobserve(e.target); } }, { rootMargin: '900px 0px' }); $$('video[data-poster]').forEach(v => soon.observe(v)); }

/* ---------- the poster on the wall: 37 rows of faces. Point a phone camera at it, and it opens the free prayer */
{ const N = 37, ROWS = '136428704127,70328677441,100131163485,100036205661,100035630685,70039556161,136723125631,228747008,63536663046,136350509480,49385290156,136033742108,98407239391,17514927991,46462442982,30343833472,113548355598,36509112005,21214361299,64553046328,76787525018,112669878304,135050635288,32728490957,108510926038,56711618527,65738250250,71615615920,115436870133,337214239,136526399835,70252385050,100021990904,100226947454,100276892794,70264360492,136465026079'.split(',').map(v => BigInt(v).toString(2).padStart(N, '0'));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, deck = []; while (deck.length < N * N) { const d = [...Array(120).keys()]; for (let i = 119; i > 0; i--) { const j = rnd() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } deck.push(...d); }
  const c = $('#whole'), x = c.getContext('2d'), faces = new Image(); let S = 0, at = null, k = 0, want = 0, id = 0;
  const paint = () => { id = 0; k += (want - k) * .14; const m = c.width / (N + 6), cell = faces.width / 12; x.fillStyle = '#f5f0e4'; x.fillRect(0, 0, c.width, c.width);
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { if (ROWS[r][q] !== '1') continue; const X = (q + 3) * m, Y = (r + 3) * m, who = deck[r * N + q], near = at ? Math.max(0, 1 - Math.hypot(X - at[0], Y - at[1]) / (c.width * .22)) * k : 0;
      if (faces.naturalWidth) x.drawImage(faces, who % 12 * cell, (who / 12 | 0) * cell, cell, cell, X, Y, m + .5, m + .5); x.globalAlpha = faces.naturalWidth ? .8 - near * .62 : 1; x.fillStyle = '#0f1b32'; x.fillRect(X, Y, m + .5, m + .5); x.globalAlpha = 1; }
    if (Math.abs(want - k) > .01) ask(); };
  const ask = () => { id ||= requestAnimationFrame(paint); }; faces.onload = ask;
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { faces.src = FILMS + (lite ? 'faces-s.webp' : 'faces.webp'); o.disconnect(); } }, { rootMargin: '900px' }).observe(c);
  new ResizeObserver(() => { S = c.clientWidth; c.width = c.height = S * Math.min(2, devicePixelRatio || 1); ask(); }).observe(c);
  c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(), d = c.width / b.width; at = [(e.clientX - b.left) * d, (e.clientY - b.top) * d]; want = 1; ask(); }); c.addEventListener('pointerleave', () => { want = 0; ask(); }); }
$('#copy').addEventListener('click', async e => { const t = $('#share').textContent.trim(); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copied. Now send it.'; } catch { getSelection().selectAllChildren($('#share')); e.target.textContent = 'Press and hold the words to copy them'; } setTimeout(() => e.target.textContent = 'Copy the message', 4000); });
}
