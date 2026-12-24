/* Somebody: the front page. A real code, and every square of it is a person.
   One canvas draws the code at any distance. Two video slots hold the person who is awake and the person who is next. */
{
const $ = s => document.querySelector(s), root = document.documentElement;
const AT = new URL('.', document.currentScript.src).href, OWN = root.hasAttribute('data-own');   // where the pictures are; data-own: this is the website itself
const BOOK = OWN ? '' : 'https://howtoprayforthesickandexpectamiracle.com', SHOP = 'https://jesusisthehealer.shop';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
let film = !calm; root.classList.toggle('film', film);         // the films carry their own words; without them the page writes the words itself
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lite = matchMedia('(max-width:860px)').matches;           // a phone: lighter films and faces, and the words stand there from the first moment
const B = .625;                                             // one beat of the song, in seconds

/* ---------- the people. q and a: [word, beat it is sung on]; a slash starts a new line */
const PEOPLE = [
  ['prayer',  [['Can',0],['I',.5],['/pray',1],['for',1.25],['you?',1.5]], [['Yes,',0],['please',1],['do.',2]], 'You can pray it with them, word for word. It is free, and it asks for no email.', 'Open the prayer', BOOK+'/pray'],
  ['bench',   [['Who',0],['needs',.5],['/to',1],['hear',1.25],['it?',1.75]], [['Somebody',0],['/I',1.5],['love.',2]], 'Jesus is the healer. The navy hoodie, with the code on the back. From US$79.', 'See the hoodie', SHOP+'/shop/hoodie?g=heavyweight-hoodie--jesus-is-the-healer&c=navy'],
  ['roses',   [['Who',0],['came',.5],['/to',1],['see',1.25],['you?',1.5]], [['Somebody',0],['/came!',2]], 'Moved with compassion. The pink T-shirt, with the code on the back.', 'See the T-shirt', SHOP+'/shop/women-s-relaxed-t-shirt?g=womens-relaxed-t-shirt--moved-with-compassion&c=pink'],
  ['podcast', [['What',0],['if',.5],['I’m',.75],['/frightened?',1]], [['Go',0],['anyway.',1]], 'An episode for a parent whose child is sick. Thirteen minutes, and it ends with a prayer.', 'Listen to the episode', BOOK+'/podcast/how-do-i-pray-for-my-child-when-i-am-frightened'],
  ['book',    [['What',0],['do',.5],['/I',1],['say?',1.5]], [['It’s',0],['all',.5],['/in',1],['the',1.25],['book.',1.5]], 'Fourteen short chapters, and the words to pray. Paperback US$14.99.', 'Buy the paperback', BOOK+'/buy/paperback'],
  ['laundry', [['Who',0],['told',1],['/you?',1.5]], [['Somebody',0],['/told',1.5],['me!',2]], 'It is finished. The white T-shirt, with the code on the back. From US$49.', 'See the T-shirt', SHOP+'/shop/t-shirt?g=heavyweight-t-shirt--it-is-finished&c=white'],
  ['listen',  [['What',0],['you',.5],['/gonna',.75],['do?',1.5]], [['Tell',0],['/somebody!',1]], 'The whole book, read by the man who wrote it. About four hours, and it is free.', 'Listen to the book free', BOOK+(OWN ? '#listen-free' : '/#listen-free')],
  ['candle',  [['Is',0],['she',.5],['/still',1],['sick?',1.5]], [['Yes,',0],['she',1],['is.',2]], 'For the house where somebody is awake at two in the morning. Four quiet minutes of prayer.', 'Pray through the night', BOOK+'/night'],
  ['disco',   [['What',0],['did',.5],['/it',1],['say?',1.5]], [['Jesus',0],['/is',1],['the',1.25],['healer!',1.5]], 'The pink T-shirt, with the code on the back. From US$45.', 'See the T-shirt', SHOP+'/shop/t-shirt?g=womens-relaxed-t-shirt--jesus-is-the-healer&c=pink'],
  ['greeting',[['What',0],['do',.5],['I',.75],['/bring',1],['her?',1.5]], [['Bring',0],['her',.5],['/a',1],['prayer.',1.5]], 'Cards with God’s Word to stand on, and a prayer ready. Free to open on your phone.', 'Open the prayer cards', BOOK+'/cards'],
  ['falls',   [['Where',0],['will',.5],['you',.75],['/wear',1],['it?',1.5]], [['Everywhere',0],['/I',1.5],['go!',2]], 'I am willing. The white jumper, with the code on the back. From US$69.', 'See the jumper', SHOP+'/shop/premium-crew-jumper?g=premium-crew-jumper--i-am-willing&c=white'],
  ['stage',   [['Who’s',0],['coming',.5],['/with',1],['you?',1.5]], [['Everybody!',0]], 'Let us fix our eyes on Jesus. The pink hoodie, with the code on the back.', 'See the hoodie', SHOP+'/shop/premium-hoodie?g=premium-hoodie--let-us-fix-our-eyes-on-jesus&c=pink'],
  ['arcade',  [['Where',0],['did',.5],['you',.75],['/read',1],['it?',1.5]], [['Right',0],['on',1],['/his',1.5],['back!',2]], 'The same yesterday and today and forever. The navy hoodie, with the code on the back.', 'See the hoodie', SHOP+'/shop/premium-hoodie?g=premium-hoodie--jesus-christ-is-the-same-yesterday-and-today-and-forever&c=navy'],
  ['pottery', [['Say',0],['it',.5],['/louder!',1]], [['Jesus',0],['/is',1],['the',1.25],['healer!',1.5]], 'At the name of Jesus every knee should bow. The pink hoodie, with the code on the back.', 'See the hoodie', SHOP+'/shop/premium-hoodie?g=premium-hoodie--at-the-name-of-jesus-every-knee-should-bow&c=pink'],
  ['balls',   [['Who',0],['told',1],['/him?',1.5]], [['Somebody',0],['/told',1.5],['him!',2]], 'Taking Jesus at His word. The navy T-shirt, with the code on the back.', 'See the T-shirt', SHOP+'/shop/t-shirt?g=heavyweight-t-shirt--taking-jesus-at-his-word&c=navy'],
  ['bumper',  [['Who',0],['you',.5],['/gonna',1],['tell?',1.5]], [['Everybody!',0]], 'Heal the sick. The pink jumper, with the code on the back.', 'See the jumper', SHOP+'/shop/premium-crew-jumper?g=premium-crew-jumper--heal-the-sick&c=pink'],
  ['bounce',  [['Say',0],['it',.5],['/again!',1]], [['Tell',0],['/somebody!',1]], 'Greater things than these. The pink jumper, with the code on the back.', 'See the jumper', SHOP+'/shop/premium-crew-jumper?g=premium-crew-jumper--greater-things-than-these&c=pink'],
  ['finale',  [['One',0],['more',.5],['/time!',1]], [['Tell',0],['/somebody!',1]], 'Every square of the code is somebody. Who is yours?', 'Tell somebody', '#tell'],
].map(([id, q, a, say, door, href]) => ({ id, q, a, say, door, href: OWN && href.startsWith(SHOP) ? `${href}&utm_source=book-site&utm_medium=front&utm_content=${href.match(/[?&]g=([^&]+)/)[1]}` : href, img: new Image() }));
const pic = p => { if (!p.img.src) p.img.src = `${AT}v/${p.id}.webp`; return p.img; };   // a picture is only fetched when somebody is about to see it
PEOPLE.slice(0, 1).forEach(pic);
let all = false; const everyone = () => { if (all) return; all = true; PEOPLE.reduce((before, p) => before.then(() => new Promise(done => { const i = pic(p); if (i.complete) return done(); i.addEventListener('load', done); i.addEventListener('error', done); })), Promise.resolve()); };
setTimeout(everyone, 9000);
const plain = w => w.map(x => x[0].replace('/', '')).join(' ');

/* ---------- the code itself: 37 rows. Point a phone camera at it, and it opens the free prayer */
const N = 37, ROWS = '136428704127,70328677441,100131163485,100036205661,100035630685,70039556161,136723125631,228747008,63536663046,136350509480,49385290156,136033742108,98407239391,17514927991,46462442982,30343833472,113548355598,36509112005,21214361299,64553046328,76787525018,112669878304,135050635288,32728490957,108510926038,56711618527,65738250250,71615615920,115436870133,337214239,136526399835,70252385050,100021990904,100226947454,100276892794,70264360492,136465026079'.split(',').map(v => BigInt(v).toString(2).padStart(N, '0'));
const dark = (r, c) => r >= 0 && c >= 0 && r < N && c < N && ROWS[r][c] === '1';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const deck = []; while (deck.length < N * N) { const d = [...Array(120).keys()]; for (let i = 119; i > 0; i--) { const j = rnd() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } deck.push(...d); }
{ // the living squares: spread out round the middle of the code
  const all = []; for (let r = 13; r <= 23; r++) for (let c = 10; c <= 26; c++) if (dark(r, c) && ((c - 18) / 8) ** 2 + ((r - 18) / 5) ** 2 < 1.1) all.push([r, c]);
  const got = [all.reduce((b, p) => Math.hypot(p[0] - 18, p[1] - 18) < Math.hypot(b[0] - 18, b[1] - 18) ? p : b)];
  while (got.length < PEOPLE.length) got.push(all.reduce((b, p) => { const d = Math.min(...got.map(g => Math.hypot((p[0] - g[0]) * 1.15, p[1] - g[1]))); return d > b.d ? Object.assign(p, { d }) : b; }, { d: -1 }));
  PEOPLE.forEach((p, i) => { [p.r, p.c] = got[i]; });
}
const LIVING = new Map(PEOPLE.map((p, i) => [p.r * N + p.c, i]));

/* ---------- faces: colour, and the same faces in navy ink */
const faces = new Image(); let CELL = 144, ink, small, ready = false;
faces.onload = () => {
  CELL = faces.width / 12;
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  ink = make(faces.width, faces.height); const g = ink.getContext('2d', { willReadFrequently: true }); g.drawImage(faces, 0, 0);
  const d = g.getImageData(0, 0, ink.width, ink.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { let v = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; v = Math.max(0, Math.min(1, (v - .12) * 1.02)); p[i] = 17 + v * 128; p[i + 1] = 31 + v * 142; p[i + 2] = 57 + v * 152; }
  g.putImageData(d, 0, 0);
  small = make(12 * 36, 10 * 36); const s = small.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(ink, 0, 0, small.width, small.height);
  ready = true; if (lite && !calm && mode === 'intro') load(slots[A], 0); kick();   // the first film is fetched while the camera falls
};
faces.src = AT + (lite ? 'faces-s.webp' : 'faces.webp');

/* ---------- drawing the code: cam = {x, y in squares, m = pixels a square}; it lands at fx, fy */
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
function draw(g, W, H, cam, fx, fy, o = {}) {
  const { m } = cam, X = c => fx + (c - cam.x) * m, Y = r => fy + (r - cam.y) * m, day = o.day ?? 0;
  { g.fillStyle = mix([13, 26, 46], [245, 240, 228], day); if (o.over) g.fillRect(X(-2.6), Y(-2.6), m * (N + 5.2), m * (N + 5.2)); else g.fillRect(0, 0, W, H); }
  const r0 = Math.max(0, Math.floor(cam.y - fy / m)), r1 = Math.min(N - 1, Math.ceil(cam.y + (H - fy) / m)), c0 = Math.max(0, Math.floor(cam.x - fx / m)), c1 = Math.min(N - 1, Math.ceil(cam.x + (W - fx) / m));
  const gap = m > 14 ? m * .025 * (1 - day) : -.4, s = m - gap * 2, base = mix([19, 35, 63], [15, 27, 50], day);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (!dark(r, c)) continue;
    const x = X(c) + gap, y = Y(r) + gap, who = deck[r * N + c], sx = who % 12, sy = who / 12 | 0, live = LIVING.get(r * N + c);
    if (o.hole && o.hole.r === r && o.hole.c === c) { g.fillStyle = base; g.fillRect(x, y, s, s); continue; }
    if (m < 7 || !ready) { g.fillStyle = base; g.fillRect(x, y, s, s); continue; }
    if (m < 40) g.drawImage(small, sx * 36, sy * 36, 36, 36, x, y, s, s); else g.drawImage(ink, sx * CELL, sy * CELL, CELL, CELL, x, y, s, s);
    let k = 0;
    if (o.light) k = Math.max(0, 1 - Math.hypot(x + s / 2 - o.light.x, y + s / 2 - o.light.y) / o.light.r) * o.light.k;
    if (o.wave) { const d = Math.hypot(r + .5 - o.wave.y, c + .5 - o.wave.x) - o.wave.d; k = Math.max(k, Math.exp(-d * d / 1.6) * o.wave.k); }
    if (o.colour) k = Math.max(k, o.colour);
    const warm = o.warm?.get(r * N + c) || 0; if (warm) k = Math.max(k, Math.min(.96, warm));
    if (live != null && o.living) k = Math.max(k, .92 * o.living);
    if (k > .02) {
      g.globalAlpha = Math.min(1, k); const im = PEOPLE[live]?.img;
      if (live != null && o.living && im.complete && im.naturalWidth) { const w = im.naturalWidth * .82; g.drawImage(im, im.naturalWidth * .09, im.naturalHeight * .05, w, w, x, y, s, s); }
      else g.drawImage(faces, sx * CELL, sy * CELL, CELL, CELL, x, y, s, s);
      if (warm > .4) { g.globalAlpha = (warm - .4) * .34; g.fillStyle = '#ffe2a0'; g.fillRect(x, y, s, s); }
      g.globalAlpha = 1;
    }
    if (day > .02 && m < 60) { g.globalAlpha = day * .74; g.fillStyle = base; g.fillRect(x, y, s, s); g.globalAlpha = 1; }
  }
}

/* ---------- the wall */
const wall = $('#wall'), cv = $('#code'), g = cv.getContext('2d'), slots = [...document.querySelectorAll('.slot')], hint = $('#hint');
let W = 0, H = 0, D = 1, wide = false, M = 100;
let topEnd = 200, actsTop = 700;
const cam = { x: 18.5, y: 18.5, m: 8 }, HOME = { x: 18.5, y: 18.5 };
const late = lite && performance.now() > 3500;               // a slow line: no opening, straight to the people
let mode = 'intro', t0 = 0, awake = -1, awakeAt = 0, grow = 0, open = -1, want = -1, tour = 0, pointer = null, light = { x: 0, y: 0, r: 1, k: 0 }, seen = true, fall = null, A = 0;
const focus = () => wide ? [W * .66, H * .52] : [W * .5, H * .53];
function size() {
  const b = wall.getBoundingClientRect(); W = b.width; H = b.height; wide = W > 860; D = Math.min(devicePixelRatio || 1, W * H > 1.6e6 ? 1.25 : 2);
  cv.width = W * D; cv.height = H * D; const t = $('.top'), a = $('.acts'); topEnd = t.offsetTop + t.offsetHeight + 14; actsTop = a.offsetTop; M = wide ? Math.max(84, Math.min(120, W / 15.5)) : Math.max(72, W / 5.2); kick();
}
const io = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, out = k => 1 - (1 - k) ** 3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

function load(slot, i) {
  const p = PEOPLE[i], v = slot.querySelector('video'); if (slot.who === i) return; slot.who = i;
  v.poster = pic(p).src; v.src = `${AT}${lite ? 's' : 'v'}/${p.id}.mp4`; if (!calm) v.preload = 'auto';
  const a = slot.querySelector('canvas'), t = document.createElement('canvas'); t.width = 14; t.height = 24;   // the room round the person: their own picture, very small, spread wide
  const paint = () => { if (slot.who !== i) return; const x = t.getContext('2d'); x.drawImage(p.img, 0, 0, 14, 24); a.width = 160; a.height = 270; const y = a.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(t, 0, 0, 160, 270); };
  p.img.complete && p.img.naturalWidth ? paint() : p.img.addEventListener('load', paint, { once: true });
}
const ahead = (slot, i, still) => { const v = slot.querySelector('video'), go = () => { if (still()) { load(slots[1 - slots.indexOf(slot)], (i + 1) % PEOPLE.length); everyone(); } }; if (v.readyState > 3) go(); else v.addEventListener('canplaythrough', go, { once: true }); };   // the next person is fetched when this one can play to the end
const play = slot => { if (!calm) slot.querySelector('video').play().catch(e => { if (e.name === 'NotAllowedError') { film = false; root.classList.remove('film'); } }); };   // a phone that saves its battery refuses to play: then the page writes the words
for (const s of slots) s.querySelector('video').addEventListener('playing', e => { if (s !== slots[A]) return; const left = 8 * B - e.target.currentTime; if (mode === 'wall' && !awakeMine) tour = now + left; if (on) sing(s.who); });
const pause = slot => slot.querySelector('video').pause();

/* where a film stands when it fills the screen: whole, with the button beneath it on a phone and beside it on a computer */
const box = () => { const h = wide ? H : Math.min(W * 16 / 9, H - ($('.then').offsetHeight || 170) + 6); return { w: h * 9 / 16, h }; };

/* the picture inside a frame of any shape: it covers a small square, and stands whole on a wide screen */
function frame(slot, x, y, w, h, full, round) {
  const v = slot.querySelector('video'), cover = Math.max(w, h * 9 / 16), whole = film ? box().w : wide ? h * 9 / 16 : w * 1.04, vw = lerp(cover, whole, full), vh = vw * 16 / 9;
  slot.style.cssText = `display:block;width:${w}px;height:${h}px;transform:translate(${x}px,${y}px);border-radius:${round}px;z-index:${slot.z || 2}`;
  v.style.cssText = `width:${vw}px;height:${vh}px;transform:translate(${lerp((w - vw) / 2, wide ? w * .32 - vw / 2 : (w - vw) / 2, full)}px,${lerp((h - vh) * .16, wide || film ? 0 : -vh * .085, full)}px)`;
  slot.classList.toggle('whole', full > .02 && (wide || whole < W - 2)); slot.style.setProperty('--full', full);
}
function words(el, list, gold) { el.innerHTML = ''; el.className = 'words' + (gold ? ' gold' : ''); for (const [w, b] of list) { if (w[0] === '/') el.append(document.createElement('br')); const s = document.createElement('span'); s.textContent = w.replace('/', ''); s.style.animationDelay = `${b * B + .05}s`; el.append(s, ' '); } }

/* a square wakes: it grows out of the code and plays */
function wake(i, mine) {
  if (i === awake) return; const s = slots[A];
  if (i < 0) { awake = -1; hush(); hint.classList.remove('on'); return; }
  awake = i; awakeAt = now; grow = 0; load(s, i); s.z = 2; const v = s.querySelector('video'); try { v.currentTime = 0; } catch {} play(s);
  words($('#hq'), PEOPLE[i].q); words($('#ha'), PEOPLE[i].a.map(([w, b]) => [w, b + 4]), true); hint.classList.add('on');
  tour = now + 8 * B + 1.5; if (calm || !film) sing(i); else hush();
  if (!calm) ahead(s, i, () => awake === i && open < 0 && mode === 'wall');
}
const at = p => { const [fx, fy] = focus(); return [fx + (p.c + .5 - cam.x) * cam.m, fy + (p.r + .5 - cam.y) * cam.m]; };
function card(p) {
  const top = wide ? 84 : topEnd, low = film ? (wide ? 28 : H - actsTop + 16) : wide ? 150 : H - actsTop + W * .13 + 22, h = wide ? Math.min(H - top - low, film ? 720 : 600) : Math.min(H - top - low, W * 1.5), w = h * 9 / 16, [x, y] = at(p);   // the answer needs one line of room below the card
  return [clamp(x - w / 2, 14, W - w - 14), clamp(y - h / 2, top, H - h - low), w, h];
}

/* now and then a face in the wall warms for a breath. Rarely, a light goes from one to the next, and each stays lit for a moment */
const warm = new Map(), breaths = []; let nextBreath = 0, nextWalk = 0, walk = null;
function inSight() {
  const [fx, fy] = focus(), m = cam.m, all = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const x = fx + (c + .5 - cam.x) * m, y = fy + (r + .5 - cam.y) * m; if (dark(r, c) && x > 0 && x < W && y > 0 && y < H) all.push([r, c, x]); } return all;
}
function life() {
  warm.clear(); if (calm || !ready) return warm;
  if (now > nextBreath) { const s = nextBreath && inSight().filter(([r, c]) => !LIVING.has(r * N + c)); if (s?.length) { const [r, c] = s[Math.random() * s.length | 0]; breaths.push({ at: r * N + c, t: now, d: 5 + Math.random() * 3 }); } nextBreath = now + (wide ? 1.1 : 1.9) + Math.random(); }
  for (let i = breaths.length; i--;) { const b = breaths[i], q = (now - b.t) / b.d; if (q >= 1) breaths.splice(i, 1); else warm.set(b.at, Math.sin(Math.PI * q) ** 2 * .7); }
  if (now > nextWalk) {
    if (nextWalk) { const s = inSight().sort((a, b) => a[2] - b[2]), n = Math.max(1, s.length >> 3), end = s[s.length - 1 - (Math.random() * n | 0)], way = []; let p = s[Math.random() * n | 0], left = s;
      while (p && way.length < 60) { way.push(p[0] * N + p[1]); if (p === end) break; left = left.filter(q => q !== p); const far = Math.hypot(p[0] - end[0], p[1] - end[1]); p = left.map(q => [q, Math.hypot(q[0] - p[0], q[1] - p[1]) * 2 + Math.hypot(q[0] - end[0], q[1] - end[1]) + Math.random() * .8]).filter(([q]) => Math.hypot(q[0] - end[0], q[1] - end[1]) < far).sort((a, b) => a[1] - b[1])[0]?.[0]; }
      walk = { way, t: now }; }
    nextWalk = now + (nextWalk ? 40 + Math.random() * 20 : 9);
  }
  if (walk) { let on = false; walk.way.forEach((at, i) => { const q = now - walk.t - i * .11; if (q < 2.6) on = true; if (q > 0 && q < 2.6) warm.set(at, Math.max(warm.get(at) || 0, Math.min(1, q / .09) * (1 - q / 2.6) ** 1.6)); }); if (!on) walk = null; }
  return warm;
}

let now = 0, last = 0, raf = 0;
function kick() { if (!raf && seen) raf = requestAnimationFrame(tick); }
function tick(ms) {
  raf = 0; now = ms / 1000; const dt = Math.min(.05, now - last || .016); last = now;
  const [fx, fy] = focus(); g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingQuality = 'medium';
  if (mode === 'intro') {                                    // the code, whole; then the camera falls in among the people
    t0 ||= now; const k = calm || late ? 1 : clamp((now - t0 - .35) / 1.9, 0, 1), e = io(k), room = (actsTop - topEnd) / (N + 6), m0 = lite ? Math.min(W * .8 / N, room) : Math.min(W, H) * .8 / N;
    cam.m = m0 * (M / m0) ** e; const q = 1 - e; if (lite) { g.fillStyle = '#0d1a2e'; g.fillRect(0, 0, W, H); }   // on a phone the code lies between the words and the buttons, like a card
    draw(g, W, H, { ...HOME, m: cam.m }, lerp(fx, W / 2, q), lerp(fy, lite ? (topEnd + actsTop) / 2 : H / 2, q), { over: lite, day: 1 - clamp(k * 1.7, 0, 1), living: clamp(k * 2 - 1, 0, 1) });
    if (k > .5) root.classList.add('in'); if (k === 1) { mode = 'wall'; cam.m = M; root.classList.add('in'); tour = now + .1; if (want >= 0) { const i = want; want = -1; enter(i); return; } }
  } else if (mode === 'wall') wallFrame(dt, fx, fy);
  else if (mode === 'opening') {
    const k = clamp((now - fall.t) / .85, 0, 1), e = io(k), p = PEOPLE[open], f = fall.from, mx = Math.max(W, H) * 1.15;
    cam.m = fall.m * (mx / fall.m) ** e; cam.x = lerp(fall.x, p.c + .5, out(k)); cam.y = lerp(fall.y, p.r + .5, out(k));
    draw(g, W, H, cam, fx, fy, { living: 1, light: { x: W / 2, y: H / 2, r: 1, k: 0 } }); g.fillStyle = `rgba(13,26,46,${.5 * Math.sin(Math.PI * k)})`; g.fillRect(0, 0, W, H);
    frame(slots[A], lerp(f[0], 0, e), lerp(f[1], 0, e), lerp(f[2], W, e), lerp(f[3], H, e), e, lerp(6, 0, e));
    if (k === 1) settle();
  } else if (mode === 'falling') {                            // out of one person's code, and into the next square
    const k = clamp((now - fall.t) / 1.45, 0, 1), e = k * k * (3 - 2 * k), p = PEOPLE[fall.to], m0 = (wide ? H * .3 : W * .42) / N, mx = Math.max(W, H) * 1.02, m = m0 * (mx / m0) ** (e ** 1.25), old = slots[1 - A], nxt = slots[A];
    const sx = lerp(wide ? W * .32 : W / 2, W / 2, clamp(e * 2, 0, 1)), sy = lerp(H * .44, H / 2, clamp(e * 2, 0, 1)), home = clamp(e * 3, 0, 1);
    if (k > .7 && !fall.begun) { fall.begun = true; speak(fall.to); play(nxt); if (!film) sing(fall.to); }
    g.clearRect(0, 0, W, H); g.globalAlpha = 1; cv.style.opacity = clamp(k * 9, 0, 1);
    draw(g, W, H, { x: lerp(18.5, p.c + .5, home), y: lerp(18.5, p.r + .5, home), m }, sx, sy, { over: true, day: 1 - clamp((e - .42) * 4.5, 0, 1), living: clamp(e * 3 - 1, 0, 1), colour: clamp(e * 2.4 - 1, 0, .8), hole: p });
    g.fillStyle = `rgba(13,26,46,${.28 * Math.sin(Math.PI * k)})`; g.fillRect(0, 0, W, H);
    const z = 1 + e * .5; old.style.transform = `translate(${W / 2 * (1 - z)}px,${H * .44 * (1 - z)}px) scale(${z})`;
    if (m > 8) { const w = Math.min(m, W), h = Math.min(m, H), cx = sx + (p.c + .5 - lerp(18.5, p.c + .5, home)) * m, cy = sy + (p.r + .5 - lerp(18.5, p.r + .5, home)) * m, u = clamp((k - .72) / .28, 0, 1); frame(nxt, lerp(cx - w / 2, 0, u), lerp(cy - h / 2, 0, u), lerp(w, W, u), lerp(h, H, u), io(u), 0); }
    if (k === 1) { open = fall.to; pause(old); old.style.cssText = ''; settle(); }
  }
  if (mode !== 'open') kick();
}
function wallFrame(dt, fx, fy) {
  const s = slots[A];
  if (pointer) {                                             // a pointer: the squares near it come up in colour, and the nearest person wakes
    const inside = awake >= 0 && (([x, y, w, h]) => pointer.x > x - 6 && pointer.x < x + w + 6 && pointer.y > y - 6 && pointer.y < y + h + 6)(card(PEOPLE[awake]));
    if (!inside || !awakeMine) {
      let best = -1, d = cam.m * 1.15; PEOPLE.forEach((p, i) => { const [x, y] = at(p), q = Math.hypot(x - pointer.x, y - pointer.y); if (q < d) { d = q; best = i; } });
      if (best >= 0 && best !== awake) { awakeMine = true; wake(best, true); } else if (best < 0 && !inside && awake >= 0 && now - awakeAt > .5) wake(-1);
    }
    light.x += (pointer.x - light.x) * Math.min(1, dt * 12); light.y += (pointer.y - light.y) * Math.min(1, dt * 12); light.k += (.85 - light.k) * dt * 6;
  } else {
    light.k *= 1 - dt * 3;
    if (!calm && now > tour && !(film && awake >= 0 && s.querySelector('video').readyState < 3 && now - awakeAt < 14)) {                               // nobody is touching it: one person after another, on the beat
      let i = awake; do i = (i + 1) % PEOPLE.length; while (wide && at(PEOPLE[i])[0] < W * .52);
      awakeMine = false; wake(i);
    }
  }
  light.r = M * 2.3;
  const p = PEOPLE[awake], go = p && !wide ? { x: p.c + .5, y: p.r + .5 } : { x: HOME.x + (pointer ? (pointer.x / W - .6) * .9 : Math.sin(now * .22) * .35), y: HOME.y + (pointer ? (pointer.y / H - .5) * .7 : Math.cos(now * .17) * .3) };
  cam.x += (go.x - cam.x) * Math.min(1, dt * 3.2); cam.y += (go.y - cam.y) * Math.min(1, dt * 3.2); cam.m += (M - cam.m) * Math.min(1, dt * 6);
  const beat = (now % (B * 4)) / B, wave = p ? { x: p.c + .5, y: p.r + .5, d: beat * 3.2, k: .3 * (1 - beat / 4) } : null;
  draw(g, W, H, cam, fx, fy, { living: 1, light, wave, warm: life() });
  if (p) {
    grow = Math.min(1, grow + dt / .38); const e = 1 + 2.4 * (grow - 1) ** 3 + 1.4 * (grow - 1) ** 2, [x, y, w, h] = card(p), [px, py] = at(p), m = cam.m, pulse = 1 + .008 * Math.exp(-(beat % 1) * 6), ww = lerp(m, w, e) * pulse, hh = lerp(m, h, e) * pulse;
    const X = lerp(px, x + w / 2, e) - ww / 2, Y = lerp(py, y + h / 2, e) - hh / 2; frame(s, X, Y, ww, hh, 0, 4);
    const half = Math.min(W / 2, parseFloat(getComputedStyle(hint).fontSize) * 4.4); hint.style.transform = `translate(${clamp(x + w / 2, half, W - half)}px,${y + h}px)`;
  } else if (s.style.display) { s.style.cssText = ''; pause(s); }
}
let awakeMine = false;

/* ---------- anonymous counts of buttons pressed, on the website only */
const told = new Set(), count = n => { if (OWN && !told.has(n)) { told.add(n); window.va?.('event', { name: n }); } };

/* ---------- inside one person */
const say = $('#say');
function enter(i) {
  if (mode === 'intro') { want = i; return; }                 // pressed while the camera is still falling: open as soon as it lands
  if (mode !== 'wall') return; if (awake !== i) { wake(i, true); grow = 1; }
  count('Front: stepped inside'); const s = slots[A]; open = i; pointer = null; fall = { t: now || performance.now() / 1000, from: card(PEOPLE[i]), m: cam.m, x: cam.x, y: cam.y };
  root.classList.add('inside'); $('#hero').inert = $('#below').inert = true; if (scrollY) scrollTo({ top: 0 }); sing(i); speak(i); play(s); mode = 'opening'; kick();
}
function speak(i) {
  const p = PEOPLE[i]; say.classList.remove('on'); void say.offsetWidth;
  words($('#q'), p.q); words($('#a'), p.a.map(([w, b]) => [w, b + 4]), true); $('#line').textContent = p.say; const d = $('#door'); d.textContent = p.door; d.href = p.href; d.target = /^https/.test(p.href) ? '_blank' : ''; d.rel = 'noopener';
  $('#count').textContent = `${i + 1} of ${PEOPLE.length}`; say.hidden = false; say.classList.add('on'); say.setAttribute('aria-label', plain(p.q) + ' ' + plain(p.a));
}
function settle() { frame(slots[A], 0, 0, W, H, 1, 0); slots[A].z = 2; cv.style.opacity = ''; cv.style.zIndex = ''; mode = 'open'; { const i = open; if (!calm) ahead(slots[A], i, () => open === i && mode === 'open'); } $('#close').focus({ preventScroll: true }); }
function next(step = 1) {
  if (mode !== 'open') return; const to = (open + step + PEOPLE.length) % PEOPLE.length; A = 1 - A; const n = slots[A]; load(n, to); n.z = 4; slots[1 - A].z = 2; try { n.querySelector('video').currentTime = 0; } catch {} say.classList.remove('on');
  if (calm) { sing(to); speak(to); slots[1 - A].style.cssText = ''; open = to; settle(); return; }
  cv.style.zIndex = 3; cv.style.opacity = 0; fall = { t: performance.now() / 1000, to, begun: false }; n.querySelector('video').pause(); mode = 'falling'; kick();
}
function leave() {
  if (mode !== 'open') return; hush(); say.hidden = true; root.classList.remove('inside'); $('#hero').inert = $('#below').inert = false; const p = PEOPLE[open]; for (const s of slots) { s.style.cssText = ''; pause(s); }
  cam.x = wide ? HOME.x : p.c + .5; cam.y = wide ? HOME.y : p.r + .5; cam.m = M * 2.2; awake = -1; hint.classList.remove('on'); mode = 'wall'; tour = performance.now() / 1000 + 1.2; open = -1; kick();
}

/* ---------- the song: off until somebody asks for it */
let ac = null, on = false, voice = null; const songs = {};
async function sing(i) {
  if (!on) return; hush(); const id = PEOPLE[i].id, mark = voice = {};
  songs[id] ||= fetch(`${AT}a/${id}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b));
  const buf = await songs[id].catch(() => null); if (!buf || voice !== mark || !on) return;
  const s = ac.createBufferSource(), v = ac.createGain(), at = film ? slots[A].querySelector('video').currentTime % 5 : 0; s.buffer = buf; if (film) { s.loop = true; s.loopEnd = 8 * B; } v.gain.value = .9; s.connect(v).connect(ac.destination); s.start(0, at); mark.stop = () => { v.gain.setTargetAtTime(0, ac.currentTime, .05); s.stop(ac.currentTime + .3); };
}
function hush() { voice?.stop?.(); voice = null; }
for (const b of document.querySelectorAll('[data-sound]')) b.addEventListener('click', e => {
  e.stopPropagation(); on = !on; if (on) { count('Front: music on'); ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); }
  for (const x of document.querySelectorAll('[data-sound]')) { x.setAttribute('aria-pressed', on); x.querySelector('span').textContent = on ? 'Music on' : x.dataset.sound; }
  const i = open >= 0 ? open : awake; if (on && i >= 0) { sing(i); if (film) return; if (open < 0) { words($('#hq'), PEOPLE[i].q); words($('#ha'), PEOPLE[i].a.map(([w, k]) => [w, k + 4]), true); tour = now + 8 * B; } else speak(i); } else hush();
});

/* ---------- hands and keys */
const hero = $('#hero');
wall.addEventListener('pointermove', e => { if (!fine || e.pointerType === 'touch' || mode !== 'wall') return; if (e.target.closest('a,button,h1')) { pointer = null; return; } const b = wall.getBoundingClientRect(); pointer = { x: e.clientX - b.left, y: e.clientY - b.top }; });
wall.addEventListener('pointerleave', () => { pointer = null; tour = now + 2; });
wall.addEventListener('click', e => {
  if (mode !== 'wall' || e.target.closest('a,button')) return; const b = wall.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (awake >= 0) { const [cx, cy, w, h] = card(PEOPLE[awake]); if (x > cx && x < cx + w && y > cy && y < cy + h + 60) return enter(awake); }
  let best = -1, d = cam.m; PEOPLE.forEach((p, i) => { const [px, py] = at(p), q = Math.hypot(px - x, py - y); if (q < d) { d = q; best = i; } }); if (best >= 0) enter(best);
});
$('#close').addEventListener('click', leave); $('#next').addEventListener('click', () => next()); $('#begin').addEventListener('click', () => enter(Math.max(0, awake)));
$('#door').addEventListener('click', e => { const to = $('#door').getAttribute('href'); count('Front: ' + $('#door').textContent); if (to[0] === '#') { e.preventDefault(); leave(); $(to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } });
addEventListener('keydown', e => { if (open < 0) return; if (e.key === 'Escape') leave(); if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); next(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); next(-1); } });
let rest = 0; const inside = $('#wall'); inside.addEventListener('wheel', e => { if (open < 0) return; e.preventDefault(); if (Math.abs(e.deltaY) > 12 && performance.now() > rest) { rest = performance.now() + 1900; next(e.deltaY > 0 ? 1 : -1); } }, { passive: false });
let ty = null; inside.addEventListener('touchstart', e => { ty = open >= 0 ? e.touches[0].clientY : null; }, { passive: true }); inside.addEventListener('touchmove', e => { if (open >= 0) e.preventDefault(); }, { passive: false }); inside.addEventListener('touchend', e => { if (ty == null) return; const d = ty - e.changedTouches[0].clientY; if (Math.abs(d) > 50) next(d > 0 ? 1 : -1); ty = null; });
{ const l = $('#everyone'); PEOPLE.forEach((p, i) => { const b = document.createElement('button'); b.textContent = `${plain(p.q)} ${plain(p.a)} ${p.door}`; b.addEventListener('focus', () => { if (mode === 'wall') { pointer = null; tour = now + 60; wake(i); } }); b.addEventListener('click', () => enter(i)); l.append(b); }); }
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { kick(); } else { cancelAnimationFrame(raf); raf = 0; if (open < 0) { hush(); slots.forEach(pause); awake = -1; hint.classList.remove('on'); slots.forEach(s => s.style.cssText = ''); } } }).observe(wall);
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
new ResizeObserver(() => { size(); if (mode === 'open') frame(slots[A], 0, 0, W, H, 1, 0); }).observe(wall); size();
if (calm) wake(0);

for (const a of document.querySelectorAll('.toshop')) a.addEventListener('click', () => count('Front: straight to the shop'));

/* ---------- further down: everything that moves, moves when you point at it, or when it reaches the middle of a phone */
const live = [...document.querySelectorAll('[data-play]')]; let playing = null;
function start(el) { if (playing === el) return; stop(); playing = el; el.classList.add('live'); const v = el.querySelector('video'); if (!v.src) { v.src = lite ? v.dataset.src.replace(/\/v\/(?!bookfilm)/, '/s/') : v.dataset.src; if (v.dataset.from) v.addEventListener('loadedmetadata', () => { v.currentTime = +v.dataset.from; }, { once: true }); } if (!calm) v.play().catch(() => {}); }
function stop() { if (!playing) return; playing.classList.remove('live'); playing.querySelector('video').pause(); playing = null; }
for (const el of live) { el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') start(el); }); el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') stop(); }); el.addEventListener('focusin', () => start(el)); }
if (!fine) { const mid = new IntersectionObserver(es => { for (const e of es) { clearTimeout(e.target.wait); if (e.isIntersecting) { if (e.target.matches('.tome')) e.target.wait = setTimeout(start, 2600, e.target); else start(e.target); } else if (playing === e.target) stop(); } }, { rootMargin: '-38% 0px -38% 0px' }); live.forEach(el => mid.observe(el)); }

/* pictures further down are fetched shortly before they are reached */
{ const soon = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; soon.unobserve(e.target); } }, { rootMargin: '900px 0px' }); document.querySelectorAll('video[data-poster]').forEach(v => soon.observe(v)); }

/* their name, in the prayer. It is never sent anywhere */
const name = $('#name'), named = document.querySelectorAll('.their');
const put = () => { const v = name.value.trim(); named.forEach(n => { n.textContent = v || 'their name'; n.classList.toggle('lit', !!v); }); };
name.addEventListener('input', put); put(); $('#nameform').addEventListener('submit', e => { e.preventDefault(); name.blur(); $('#words').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); });

/* the last picture: the whole code, real enough to scan */
{ const c = $('#whole'), x = c.getContext('2d'); let S = 0, l = { x: 0, y: 0, r: 1, k: 0 }, go = 0, want = 0, id = 0, d = 1;
  const paint = () => { id = 0; l.k += (want - l.k) * .12; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#f5f0e4'; x.fillRect(0, 0, S, S); draw(x, S, S, { x: N / 2, y: N / 2, m: S / (N + 6) }, S / 2, S / 2, { over: true, day: 1, light: l }); if (Math.abs(want - l.k) > .01 || go > performance.now()) id = requestAnimationFrame(paint); };
  const ask = () => { id ||= requestAnimationFrame(paint); };
  new ResizeObserver(() => { S = c.clientWidth; d = Math.min(2, devicePixelRatio || 1); c.width = c.height = S * d; ask(); }).observe(c); faces.addEventListener('load', () => setTimeout(ask, 60));
  c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); l.x = e.clientX - b.left; l.y = e.clientY - b.top; l.r = S * .22; want = 2.4; go = performance.now() + 60; ask(); }); c.addEventListener('pointerleave', () => { want = 0; ask(); }); }
$('#copy').addEventListener('click', async e => { const t = $('#share').textContent.trim(); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copied. Now send it.'; } catch { getSelection().selectAllChildren($('#share')); e.target.textContent = 'Press and hold the words to copy them'; } setTimeout(() => e.target.textContent = 'Copy the message', 4000); });
}
