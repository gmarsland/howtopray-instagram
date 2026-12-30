/* The house that sings. A name becomes a tune, a touched window opens and its voice joins the song, a hand brings the morning, and two films move under the finger.
   Nothing here is needed to read the page or to pray: without this script, without sound or with motion turned off, every word and every link is there.
   Sound is off until somebody asks for it. The name is never sent and never saved. */
{
const H = window.House, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
if (H && $('#house')) {
const AT = new URL('.', document.currentScript.src).href, calm = H.calm, count = H.count, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sleep = (f, s) => setTimeout(f, Math.max(0, s * 1000));
const make = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const buzz = p => { try { if (!calm) navigator.vibrate?.(p); } catch (e) {} };
let wins; const house = $('#house'), all = $$('#house button.win'), seen = () => all.filter(w => w.offsetWidth), field = $('#name'), pray = $('#pray'), amen = $('#amen');
wins = seen(); addEventListener('resize', () => { wins = seen(); });

/* ---------- the sound: one song, 96 beats a minute, in F. Every voice is two bars long, so any voice fits on any band */
const BAR = 2.5, WHO = ['candle', 'greeting', 'prayer', 'podcast', 'stage', 'listen', 'arcade', 'finale'], BASE = [53, 57, 62, 65, 69, 74];
let ac, out, glass, band, voices, notes, breath, on = false, data = null, B = null;
const FILES = ['voices', 'notes', 'band-other', 'band-bass', 'band-drums', 'breath'];
const warm = () => data ||= Promise.all(FILES.map(f => fetch(AT + f + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(f))));
const ear = async () => {
  if (B) return B;
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 4; out.attack.value = .002; const all = ac.createGain(); all.gain.value = .7; out.connect(all); all.connect(ac.destination);
    glass = ac.createBiquadFilter(); glass.type = 'lowpass'; glass.frequency.value = 16000; glass.Q.value = .4; const g = n => { const x = ac.createGain(); x.gain.value = n; return x; };
    band = g(1); voices = g(1); band.connect(glass); voices.connect(glass); glass.connect(out); notes = g(1); notes.connect(out); breath = g(0); breath.connect(out);
  }
  const raw = await warm(), d = await Promise.all(raw.map(b => new Promise((y, n) => ac.decodeAudioData(b.slice(0), y, n))));
  return B = Object.fromEntries(FILES.map((f, i) => [f, d[i]]));
};
const heard = () => on && B && ac.state === 'running', now = () => heard() ? ac.currentTime : performance.now() / 1000;
const piece = (name, t, from, long, to, vol = 1, rate = 1, pan = 0) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[name]; s.playbackRate.value = rate; g.gain.value = vol; let end = g; if (pan && ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = pan; g.connect(end); } s.connect(g); end.connect(to); s.start(Math.max(t, ac.currentTime), from, long); return { s, g, cut: at => { g.gain.setTargetAtTime(0, at, .025); try { s.stop(at + .2); } catch (e) {} } }; };
const loop = (name, t, vol, to) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[name]; s.loop = true; s.loopStart = .1; s.loopEnd = name === 'breath' ? 12.1 : 10.1; g.gain.value = vol; s.connect(g).connect(to); s.start(t, .1); return { s, g }; };
/* one note, by a bell or by a choir */
const note = (m, t = 0, kind = 'bell', vol = .5, pan = 0) => { if (!heard()) return; let k = 0; BASE.forEach((b, i) => { if (Math.abs(b - m) < Math.abs(BASE[k] - m)) k = i; }); piece('notes', t || ac.currentTime, (k + (kind === 'choir' ? 6 : 0)) * 2.5 + .1, 2.4, notes, vol, 2 ** ((m - BASE[k]) / 12), pan); };

/* ---------- a name is a tune. Five notes that always sound well together; the same name always sings the same */
const TONES = [53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77];
const tune = name => {
  const l = [...name.trim()].slice(0, 24); let at = 5, t = 0; const long = l.filter(c => c !== ' ').length > 9;
  const r = l.map((c, i) => { if (c === ' ') { t += long ? 0 : 1; return null; }
    const plain = c.normalize('NFD')[0].toLowerCase(), tone = (plain.codePointAt(0) * 3 + 1) % 5, last = i === l.length - 1; let best = at;
    if (last) best = [5, 0, 10].reduce((a, b) => Math.abs(b - at) < Math.abs(a - at) ? b : a); else { let far = 99; TONES.forEach((m, k) => { if (k % 5 === tone) { const d = Math.abs(k - at) + (k < 2 || k > 8 ? 1.5 : 0); if (d < far) { far = d; best = k; } } }); }
    at = best; const x = { c, k: best, m: TONES[best], t: t * BAR / 8, i }; t += last ? 4 : !long && /[aeiouy]/.test(plain) ? 2 : 1; return x; }).filter(Boolean);
  return { l: r, long: t * BAR / 8 };
};
const who = () => field.value.trim(), strings = [];
/* the name hangs in lights over the street: a high note hangs high, a low note hangs low */
const hang = (box, big) => {
  box.classList.add('tune'); box.setAttribute('aria-hidden', 'true'); let bulbs = [], T = tune('');
  const draw = () => {
    const v = who(); T = tune(v); const N = v ? T.l.length : 9, W = 100 / (N + (v ? 1 : 0)); const free = [5, 7, 4, 8, 5, 9, 6, 4, 5]; const seat = [...Array(N)].map((_, i) => ({ x: v ? W * (i + 1) : W * (i + .5), k: v ? T.l[i].k : free[i], c: v ? T.l[i].c : '', m: v ? T.l[i].m : TONES[free[i]] }));
    box.style.setProperty('--size', clamp(Math.min(46, 300 / N), 22, 46) + 'px'); box.style.setProperty('--wide', clamp(Math.min(98 / N, 11), 3, 11));
    const y = i => 9 + Math.sin(Math.PI * seat[i].x / 100) * 13; const p = ['M0 0', ...seat.map((s, i) => `L${s.x} ${y(i).toFixed(1)}`), 'L100 0'].join('');
    box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${p}"/></svg>`;
    bulbs = seat.map((s, i) => { const b = make('i', 'bulb' + (s.c ? ' has' : ''), '<b></b>'); b.style.cssText = `left:${s.x}%;top:${y(i)}%;--k:${10 - s.k};--sway:${(i % 3) * .7}s`; b.lastChild.textContent = s.c.toUpperCase(); b.note = s.m; box.append(b); return b; });
  };
  const ring = (b, vol = .55) => { if (!b) return; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); note(b.note, 0, 'bell', vol, clamp(parseFloat(b.style.left) / 50 - 1, -.7, .7)); };
  let last = null; const find = e => { const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100; let b = null, d = 7; bulbs.forEach(q => { const w = Math.abs(parseFloat(q.style.left) - x); if (w < d) { d = w; b = q; } }); return b; };
  const go = e => { if (e.type === 'pointermove' && e.pointerType === 'touch' && !e.pressure) return; const b = find(e); if (b && (b !== last || e.type === 'pointerdown')) { ring(b); buzz(6); } last = b; };
  box.addEventListener('pointerdown', go); box.addEventListener('pointermove', go); box.addEventListener('pointerleave', () => last = null);
  const s = { box, draw, play(t = now() + .05, kind = 'bell', vol = .55) { const n = now(); T.l.forEach((x, i) => { const at = t + x.t; if (heard()) { note(x.m, at, kind, vol, clamp(parseFloat(bulbs[i].style.left) / 50 - 1, -.6, .6)); if (kind === 'choir') note(x.m + 12 > 79 ? x.m : x.m + 12, at, 'bell', vol * .4); } const b = bulbs[i]; sleep(() => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }, at - n); }); return T.long; } };
  draw(); strings.push(s); return s;
};
let before = field.value;
field.addEventListener('input', () => { strings.forEach(s => s.draw()); const v = who(), T = tune(v); if (v.length > before.length && T.l.length) { const x = T.l[T.l.length - 1]; note(x.m, 0, 'bell', .5); buzz(5); } before = v; });

/* ---------- light in the air: gold dust where a hand has been. It is drawn only while there is some */
const sky = calm ? null : make('canvas', 'dust'); let dust = [], id = 0, px = null;
if (sky) { sky.setAttribute('aria-hidden', 'true'); document.body.append(sky); px = sky.getContext('2d'); }
const puff = (x, y, n = 14, wide = 60, up = 60) => { if (!sky) return; for (let i = 0; i < n && dust.length < 260; i++) { const a = Math.random() * 6.3, d = Math.random() * wide; dust.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .7, vx: Math.cos(a) * 12 * Math.random(), vy: -up * (.3 + Math.random()), r: .8 + Math.random() * 2.4, a: 0, life: 1.6 + Math.random() * 2.2, t: 0, s: Math.random() * 6 }); } id ||= requestAnimationFrame(fly); };
let was = 0; const fly = t => { const d = Math.min(.05, (t - was) / 1000 || .016), q = Math.min(2, devicePixelRatio || 1); was = t; if (sky.width !== Math.round(innerWidth * q) || sky.height !== Math.round(innerHeight * q)) { sky.width = innerWidth * q; sky.height = innerHeight * q; } px.setTransform(q, 0, 0, q, 0, 0); px.clearRect(0, 0, innerWidth, innerHeight);
  dust = dust.filter(p => (p.t += d) < p.life); for (const p of dust) { p.x += (p.vx + Math.sin(p.t * 2 + p.s) * 9) * d; p.y += p.vy * d; p.vy *= .988; const a = Math.sin(Math.PI * p.t / p.life); px.globalAlpha = a * .22; px.fillStyle = '#f7dc93'; px.beginPath(); px.arc(p.x, p.y, p.r * 3.4, 0, 6.3); px.fill(); px.globalAlpha = a * .95; px.fillStyle = '#fff3cf'; px.beginPath(); px.arc(p.x, p.y, p.r, 0, 6.3); px.fill(); }
  id = dust.length ? requestAnimationFrame(fly) : 0; if (!id) px.clearRect(0, 0, innerWidth, innerHeight); };

/* ---------- the windows: closed until a hand opens one. An open window sings its line, and then the next one does */
const tip = $('#house .tip'), told = $('#told'), P = Object.fromEntries(H.PEOPLE.map(p => [p.id, p])); const open = new Set(); let song = null, whole = false, rows = [];
for (const w of all) { const p = P[w.dataset.id]; w.classList.add('shut'); $('.in', w).append(make('i', 'sash'), make('span', 'sung', '<em></em><b></b>')); w.lastWords = [$('.sung em', w), $('.sung b', w)]; w.lastWords[0].textContent = p.q; w.lastWords[1].textContent = p.a; $('.sung', w).setAttribute('aria-hidden', 'true'); }
const say = (html, go) => { tip.innerHTML = html; tip.classList.remove('new'); void tip.offsetWidth; tip.classList.add('new'); if (go) { const a = make('a', 'btn go', 'Now pray with them'); a.href = '#pray'; tip.append(a); } };
const middle = w => { const r = w.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const level = () => { if (!band) return; const n = joy ? 9 : open.size, t = ac.currentTime; song?.parts?.forEach((p, i) => p.g.gain.setTargetAtTime(n > i ? .72 : 0, t, .25)); };
const begin = (first, lag = .06) => {
  if (song) return; const t0 = now() + lag; song = { t0, next: t0, queue: [first], idle: 0, last: null, real: heard() };
  if (song.real) { band.gain.cancelScheduledValues(0); band.gain.setValueAtTime(1, ac.currentTime); voices.gain.cancelScheduledValues(0); voices.gain.setValueAtTime(1, ac.currentTime); song.parts = ['band-other', 'band-bass', 'band-drums'].map(n => loop(n, t0, 0, band)); level(); }
  song.beat = setInterval(tick, 60); tick();
};
const end = (slow = .5) => { if (!song) return; const s = song; song = null; clearInterval(s.beat); wins.forEach(w => w.classList.remove('sings', 'answers')); if (s.real) { const t = ac.currentTime; s.parts.forEach(p => { p.g.gain.setTargetAtTime(0, t, slow / 3); p.s.stop(t + slow * 2); }); s.now?.forEach(v => v.cut(t + slow * .6)); } joy = false; };
const order = () => wins.filter(w => open.has(w)).sort((a, b) => WHO.indexOf(a.dataset.id) - WHO.indexOf(b.dataset.id));
const turn = t => {
  let w = song.queue.shift(); if (!w) { const o = order(); if (!o.length) return end(); if (++song.idle > Math.max(4, o.length * 2)) return end(4); w = o[(o.indexOf(song.last) + 1) % o.length]; }
  if (w.nodeType) song.last = w; song.next = t + BAR * 2; const name = w.nodeType ? w.dataset.id : w, k = WHO.indexOf(name), n = joy ? 9 : open.size;
  if (song.real && k >= 0) { const pan = w.nodeType && innerWidth > 700 ? clamp(middle(w)[0] / innerWidth * 1.4 - .7, -.6, .6) : 0, off = k * 5.25 + .1; song.now = [piece('voices', t, off, 5, voices, 1.05, 1, pan)]; if (n > 3) song.now.push(piece('voices', t + .014, off, 5, voices, n > 5 ? .3 : .2, 1.006, -.75), piece('voices', t + .023, off, 5, voices, n > 5 ? .3 : .2, .9945, .75)); }
  const s = song; if (!w.nodeType) return; const v = $('video', w);
  sleep(() => { if (song !== s) return; wins.forEach(x => x.classList.remove('sings', 'answers')); w.classList.add('sings'); if (v?.src && !calm) try { v.currentTime = 0; } catch (e) {} }, t - now());
  sleep(() => { if (song === s && song.last === w) { w.classList.add('answers'); if (n > 2) open.forEach(x => { x.classList.remove('cheer'); void x.offsetWidth; x.classList.add('cheer'); }); } }, t - now() + 2.42);
};
const tick = () => { if (!song) return; if (document.hidden || root.classList.contains('held')) return end(.3); if (song.real !== !!heard()) { const l = song.last; end(.1); if (l) begin(l); return; } if (now() >= song.next - .14) turn(song.next); };
const lift = w => {
  if (open.has(w)) return; warm(); open.add(w); w.classList.remove('shut'); w.classList.add('on', 'open'); const p = P[w.dataset.id], [x, y] = middle(w); puff(x, y, 18, w.offsetWidth * .5); buzz(12); note(TONES[(4 + open.size) % 11], 0, 'bell', .4); w.setAttribute('aria-label', `${p.q} ${p.a} Press again to step inside.`);
  if (open.size === 1) { count('Sing: first window'); say('Now open <span class="touch">another.</span><span class="point">another.</span>'); } else if (open.size === 3) say('Press an open window, and step inside.');
  if (order().length === wins.length && !whole) { whole = true; count('Sing: whole house'); say('The whole house is singing.', true); house.classList.add('full'); told.textContent = 'The whole house is singing.'; wins.forEach((q, i) => sleep(() => puff(...middle(q), 16, q.offsetWidth * .6, 90), i * .12)); }
  if (calm) { level(); if (heard()) { if (!song) begin(w); else song.queue.push(w); } else w.classList.add('sings', 'answers'); return; }
  if (!song) begin(w); else { song.idle = 0; song.queue.push(w); const b = song.t0 + Math.ceil((now() - song.t0 + .1) / BAR) * BAR; if (b < song.next - .05) { if (song.real) song.now?.forEach(v => v.cut(b - .03)); song.next = b; } }
  level();
};
/* a finger that slides over the wall opens every window it passes */
let slid = false, held = null; const wall = $('#house .wall.first');
wall.addEventListener('pointerdown', e => { slid = false; held = e.target.closest?.('button.win'); warm(); }, { passive: true });
wall.addEventListener('pointermove', e => { if (!held || (e.pointerType === 'mouse' && !e.buttons)) return; const w = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#house button.win'); if (w && w !== held) { slid = true; lift(held); lift(w); held = w; } }, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = null; }, { passive: true });
/* in the dark a small light goes with the hand, and the bricks answer */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm) { const l = make('i', 'lantern'); l.setAttribute('aria-hidden', 'true'); $('.brick', wall).after(l); let f = 0; wall.addEventListener('pointermove', e => { if (f) return; f = requestAnimationFrame(() => { f = 0; const r = wall.getBoundingClientRect(), x = e.clientX - r.left - 210, y = e.clientY - r.top - 210, t = parseFloat(getComputedStyle($('.brick')).backgroundSize) || 270; l.style.transform = `translate(${x}px,${y}px)`; l.style.backgroundPosition = `${((r.width - t) / 2 - x) % t}px ${-y % t}px`; l.classList.add('near'); }); }); wall.addEventListener('pointerleave', () => l.classList.remove('near')); }
/* the light in their window wakes the neighbours too */
$('#nameform').addEventListener('submit', () => { const s = strings[0], t = now() + .35; if (who()) { s.play(t); count('Sing: a name in lights'); } }, true);

/* ---------- the button for the sound, always in the same place while the house or the prayer is in sight */
const hear = make('button', 'hear', '<i></i><span>Hear them sing</span>'); hear.type = 'button'; hear.setAttribute('aria-pressed', 'false'); document.body.append(hear);
const sound = async (want, then) => {
  on = want; H.sound(want); hear.setAttribute('aria-pressed', want); hear.classList.add('used'); if (want) ears.remove(); hear.lastChild.textContent = want ? 'Sound on' : 'Sound off'; hear.classList.remove('small'); if (!want) sleep(() => { if (!on) hear.classList.add('small'); }, 2.6);
  if (!want) { if (ac) { end(.1); breath.gain.setTargetAtTime(0, ac.currentTime, .1); sleep(() => { if (!on) ac.suspend?.(); }, .5); } if (open.size && !calm && near() > 0) begin(order()[0]); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} count('Sing: sound on'); hear.classList.add('waits'); const l = song?.last;
  try { const r = ear(); ac.resume?.(); await r; await ac.resume?.(); } catch (e) { on = false; H.sound(false); hear.setAttribute('aria-pressed', 'false'); hear.lastChild.textContent = 'No sound just now'; hear.classList.remove('waits'); data = null; return; }
  hear.classList.remove('waits'); if (!on) return; walk(); sleep(() => hear.classList.add('small'), 2.6); if (then) return then(); end(.05);
  if (near() > .2) { if (!open.size) lift(wins.find(w => w.dataset.id === (innerWidth > 860 ? 'candle' : 'podcast')) || wins[0]); else begin(l || order()[0]); }
};
hear.addEventListener('click', () => sound(!on));

/* ---------- walking away from the house, the song goes behind the glass; at the prayer there is only one long breath */
let joy = false, dawned = root.classList.contains('d4'); const words = $('#words');
const near = () => clamp((house.getBoundingClientRect().bottom - innerHeight * .3) / (innerHeight * .5), 0, 1);
const walk = () => { const a = near(), r = pray.getBoundingClientRect(), here = r.top < innerHeight * .75 && r.bottom > innerHeight * .3; hear.classList.toggle('off', !(a > 0 || r.bottom > innerHeight * .2) || (innerWidth < 861 && scrollY < 90 && !on)); hear.classList.toggle('aside', a < .25); if (!heard()) { if (song && !joy && a <= 0) end(.3); return; } const t = ac.currentTime;
  if (!joy) { glass.frequency.setTargetAtTime(320 * 2 ** (a * 5.7), t, .12); band.gain.setTargetAtTime(.25 + .75 * a, t, .15); voices.gain.setTargetAtTime(.2 + .8 * a, t, .15); if (a <= 0 && song) end(1.2); } else if (r.bottom < innerHeight * .1) end(2);
  const quiet = here && a < .35 && !dawned && !root.classList.contains('held'); if (quiet && !walk.air) walk.air = loop('breath', t, 1, breath); breath.gain.setTargetAtTime(quiet ? .8 : 0, t, quiet ? 1.2 : .6); };
let due = 0; addEventListener('scroll', () => due ||= requestAnimationFrame(() => { due = 0; walk(); film(); }), { passive: true }); addEventListener('resize', () => { walk(); film(); });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { end(.1); ac.suspend?.(); } else if (on) ac.resume?.(); });
addEventListener('pagehide', () => { end(.1); ac?.suspend?.(); });

/* ---------- the name hangs over the street, and once more over the prayer when it is said */
const s1 = make('div'); $('#house .under').after(s1); const first = hang(s1), line = make('p', 'line'), ears = make('button', 'btn ears', '<i></i>Hear them sing'); line.innerHTML = 'Every name has a tune. <button type="button">Hear it</button>'; $('#house .under .me').after(line); ears.type = 'button'; ears.addEventListener('click', () => sound(true)); $('#house .roof').after(ears);
const title = () => { const v = who(); $$('.of').forEach(b => { b.textContent = v || 'them'; }); line.firstChild.textContent = v ? 'This is ' + v + ', as a tune. ' : 'Every name has a tune. '; };
field.addEventListener('input', title);
const hearName = s => { const go = () => { end(.2); s.play(now() + .15, 'choir', .62); count('Sing: tune played'); }; if (!who()) { field.focus(); return; } on ? go() : sound(true, go); };
$('button', line).addEventListener('click', () => hearName(first));
const spoken = $('.their', words); if (spoken) new IntersectionObserver((e, o) => { if (e[0].isIntersecting && who()) { o.disconnect(); if (heard()) tune(who()).l.forEach(x => note(x.m, ac.currentTime + .2 + x.t * 1.25, 'bell', .22)); } }, { rootMargin: '-35% 0px -40% 0px' }).observe(spoken);

/* ---------- Amen. The visitor holds the light, and it is morning */
const hold = make('div', 'hold', '<button type="button" aria-describedby="hold-say"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="run" cx="60" cy="60" r="54" pathLength="100"/><g><circle cx="60" cy="60" r="21"/><path d="M60 47v26M52 55h16M60 14v14M60 92v14M14 60h14M92 60h14M27.500 27.500l10 10M82.500 82.500l10 10M27.500 92.500l10-10M82.500 37.500l10-10"/></g></svg><span class="heard">Bring the morning</span></button><p id="hold-say">Hold the light until it is morning.</p>');
const gift = make('div', 'gift', '<p class="ps">“Weeping may stay the night, but joy comes in the morning.” <cite>Psalm 30:5</cite></p><div></div><form><label for="gift-name">Write their name, and hear it as a tune</label><input id="gift-name" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="24" placeholder="Their name" enterkeyhint="done"></form><p class="this">This is <b class="of"></b>, as a tune.</p><p class="acts"><button type="button" class="btn quiet play">Hear it again</button><button type="button" class="btn send"><span>Send it to <b class="of"></b></span></button></p><p class="said" role="status"></p>');
amen.before(hold, gift); const last = hang($('div', gift)), air = make('div', 'sunbox', '<i class="sun"></i>'), sun = air.firstChild; air.setAttribute('aria-hidden', 'true'); document.body.append(air);
const other = $('#gift-name'); other.addEventListener('input', () => { field.value = other.value; field.dispatchEvent(new Event('input', { bubbles: true })); }); const same = () => { other.value = field.value; gift.classList.toggle('named', !!who()); }; field.addEventListener('input', () => { if (document.activeElement !== other) same(); }); $('form', gift).addEventListener('submit', e => { e.preventDefault(); other.blur(); same(); hearName(last); }); other.addEventListener('blur', same);
let p = 0, pressing = false, run = 0, step = 0, prev = 0; const knob = $('button', hold);
const rise = t => { const d = Math.min(.05, (t - prev) / 1000 || 0); prev = t; p = clamp(p + (pressing || knob.auto ? d / 2.3 : -d / 1.1), 0, 1); const r = knob.getBoundingClientRect(); sun.style.setProperty('--x', r.left + r.width / 2 + 'px'); sun.style.setProperty('--y', r.top + r.height / 2 + 'px'); sun.style.opacity = p; sun.style.transform = `scale(${.12 + p * p * 1.1})`; hold.style.setProperty('--p', p * 100);
  const n = Math.floor(p * 10); if (n > step) { step = n; note(TONES[n - 1], 0, 'choir', .34); note(TONES[n - 1], 0, 'bell', .3); buzz(4 + n * 2); puff(r.left + r.width / 2, r.top + r.height / 2, 5, 70, 90); } if (!p) step = 0;
  if (p >= 1) { run = 0; return dawn(); } run = p > 0 || pressing || knob.auto ? requestAnimationFrame(rise) : 0; };
const press = () => { if (dawned) return; pressing = true; hold.classList.add('held-now'); if (!run) { prev = performance.now(); run = requestAnimationFrame(rise); } };
const free = () => { pressing = false; hold.classList.remove('held-now'); };
knob.addEventListener('pointerdown', e => { if (e.button) return; press(); }); knob.addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) knob.addEventListener(n, free);
/* one press, or a key, is enough: the light then rises by itself */
knob.addEventListener('click', () => { if (dawned) return; if (calm) return dawn(); knob.auto = true; press(); pressing = false; });
const dawn = byHand => { if (dawned) return; dawned = true; free(); knob.auto = false; const r = knob.getBoundingClientRect(); H.morning(4); count('Sing: morning by hand'); hold.classList.add('done'); gift.classList.add('up'); same(); title(); sun.style.transition = 'opacity 2.6s'; sun.style.opacity = 0; buzz([20, 40, 60]);
  if (!calm) { puff(r.left + r.width / 2, r.top, 90, innerWidth * .4, 150); sleep(() => puff(innerWidth / 2, innerHeight * .8, 70, innerWidth * .5, 170), .5); }
  gift.tabIndex = -1; if (document.activeElement === knob || document.activeElement === document.body) gift.focus({ preventScroll: true });
  if (heard()) { breath.gain.setTargetAtTime(0, ac.currentTime, .5); end(.1); joy = true; const L = [ 'finale', 'listen', 'stage', 'finale']; const t = now() + .3, long = who() ? 5 : 0; glass.frequency.setTargetAtTime(16000, ac.currentTime, .1); begin(L[0], .3 + long); song.queue.push(...L.slice(1)); level(); if (long) { ['band-other', 'band-bass'].forEach(n => song.now0 = piece(n, t, .1, 5, band, .8)); last.play(t, 'choir', .62); } }
  else if (who()) last.play(now() + .4); };
new IntersectionObserver(e => { if (!e[0].isIntersecting && e[0].boundingClientRect.bottom < 0 && !dawned) { dawned = true; H.morning(4); hold.classList.add('done'); gift.classList.add('up'); same(); title(); } }).observe(amen);
$('.play', gift).addEventListener('click', () => hearName(last));
/* the tune can be given away. The name stands after the # of the link, which a browser never sends to a website */
$('.send', gift).addEventListener('click', async () => { const v = who(); if (!v) return other.focus(); const url = location.origin + '/?friend#for=' + encodeURIComponent(v), text = 'I prayed for you. This is your name, as a tune:', said = $('.said', gift); count('Sing: tune sent'); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text, url }); await navigator.clipboard.writeText(text + ' ' + url); said.textContent = 'Copied. Now paste it into a message.'; } catch (e) { if (e.name !== 'AbortError') said.textContent = url; } });

/* ---------- somebody opens such a link: their own name is on the glass, and the house sings it to them */
const mine = window.forName; if (mine) {
  field.value = mine; field.dispatchEvent(new Event('input', { bubbles: true })); root.classList.add('for-you'); const h = $('#house h1'); h.textContent = ''; h.append(mine + ', this is your tune.'); $('#theirs').classList.add('on', 'lit'); count('Sing: tune received');
  const u = $('#house .under'), b = make('button', 'btn', 'Hear it'), t = make('p', 'from', 'Somebody prayed for you, and sent you this.'); b.type = 'button'; u.prepend(t, b); $('#nameform label').textContent = 'This is'; const light = $('#light'); light.classList.add('quiet'); light.textContent = 'Read the prayer';
  b.addEventListener('click', () => { const go = () => { end(.1); if (innerWidth < 861) s1.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); first.play(now() + .5, 'choir', .62); wins.forEach((w, i) => sleep(() => lift(w), 5.4 + i * (calm ? 0 : 2.5))); b.textContent = 'Hear it again'; }; on ? go() : sound(true, go); });
}
same(); title(); strings.forEach(s => s.draw());

/* ---------- two films that move under the finger: as the page goes on, the books light up, and flowers grow through the street */
const films = calm ? [] : $$('.deer.hand').map(d => { const n = d.dataset.deer, c = make('canvas', 'reel-by-hand'), N = 45, f = Array(N); $('.first', d).after(c); return { d, n, c, x: c.getContext('2d'), N, f, p: 0, want: 0, got: 0, rung: 0 }; });
if (calm) $$('.deer.hand').forEach(d => d.classList.add('still', 'done'));
const fetchFrames = m => { if (m.on) return; m.on = true; const order = []; for (const s of [11, 4, 2, 1]) for (let i = 0; i < m.N; i += s) if (!order.includes(i)) order.push(i); if (!order.includes(m.N - 1)) order.splice(5, 0, m.N - 1); let k = 0; const more = () => { if (k >= order.length) return; const i = order[k++], im = new Image(); im.onload = () => { (im.decode?.() || Promise.resolve()).catch(() => {}).then(() => { m.f[i] = im; if (!m.got++) { m.c.width = im.naturalWidth; m.c.height = im.naturalHeight; } paint(m); more(); }); }; im.onerror = more; im.src = `${AT}${m.n}/${String(i).padStart(2, '0')}.webp`; }; for (let i = 0; i < 5; i++) more(); };
const pic = (m, i, dir) => { for (let k = i; k >= 0 && k < m.N; k += dir) if (m.f[k]) return m.f[k]; return null; };
const paint = m => { if (!m.got) return; const at = m.p * (m.N - 1), i = Math.floor(at), a = pic(m, i, -1) || pic(m, i, 1), b = m.f[i + 1]; m.x.globalAlpha = 1; m.x.drawImage(a, 0, 0, m.c.width, m.c.height); if (b && at - i > .02) { m.x.globalAlpha = at - i; m.x.drawImage(b, 0, 0, m.c.width, m.c.height); } m.c.classList.add('go'); };
const play = () => { let busy = false; for (const m of films) { if (Math.abs(m.want - m.p) < .0015) continue; m.p += (m.want - m.p) * .16; busy = true; paint(m); m.d.classList.toggle('done', m.p > .9); const k = Math.floor(m.p * 11); if (k !== m.rung) { if (k > m.rung) { note(TONES[clamp(k - 1, 0, 10)], 0, 'bell', .3, (k % 3 - 1) * .4); if (k > 9 && !m.end) { m.end = true; count('Sing: film by hand, ' + m.n); [65, 69, 72].forEach((q, i) => note(q, ac ? ac.currentTime + .12 * i : 0, 'choir', .3)); } } m.rung = k; } } play.id = busy ? requestAnimationFrame(play) : 0; };
const film = () => { for (const m of films) { const r = m.d.getBoundingClientRect(), v = innerHeight; if (r.top < v * 2.2 && r.bottom > -v) fetchFrames(m); if (r.top > v || r.bottom < 0) continue; m.want = clamp((v * .78 - r.top) / (v * .28 + r.height * .5), 0, 1); play.id ||= requestAnimationFrame(play); } };

walk(); film(); root.classList.add('house-sings');
new MutationObserver(() => { if (!root.classList.contains('held') && open.size && !song && !calm && near() > .3) begin(order()[0], .3); }).observe(root, { attributes: true, attributeFilter: ['class'] });
window.Sing = { sound, touch(w) { if (!all.includes(w)) return false; if (slid) { slid = false; return true; } if (open.has(w)) { end(.2); return false; } lift(w); return true; }, get state() { return { on, open: open.size, song: !!song, heard: !!heard(), dawned }; }, get ac() { return ac; } };
}
}
