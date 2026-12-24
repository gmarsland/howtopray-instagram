/* Line 81. A person writes a first name on the next empty line of the book and passes it on to one person.
   The names are only in the link, after the #. Nothing is stored, and nothing is sent to us. */
const { clean, read, link } = (() => {
/* First names in a link: letters only, no rude words, no code. The words that are not allowed are kept as numbers, so that nobody has to read them here. */
const L = '2,3,4,5,6,7,8,9,10'.split(',').map(Number), S = new Set('1ry26ve 1tcuoy ykn8e7 19mj789 1ogqgnx 15fvo3p ngd4e0 16dnyit 14fkbtf 1fhzz46 1q5twaw dn85c5 ukn0k 1jor9rb 19iei8w nzn55j 1py54ae 1axoqs0 1myapg5 1nwvla7 20ekfr rzttli x1gwtw wn47zj egxquc 1qe90v8 m1cv2d 10uwxrl dk39oj 1yv8fki s1z7ky 15jdodu 11hi33s 1yawuzt fee1dy 14oshhs 94e4qo zwanhs 1ob5fz3 mfjkdy 157bpup 9y1fov 1x0u1lm 11sx6ip 1mnte35 1bhywm2 nuosxp 1vudwcx 1idc5xj yvi33c 1xtvzuc 1rj1kjd 1k7c71c 1qlkhj5 u3ggcz ooq5e4 1lpeuxt ar4lhw zm4vj6 2w1uaa bjtuol jfh84o 1izbjpt 81g1wz'.split(' ')), E = new Set('1c8m2wt 14h9oi0 1m24kth 1e8pzr 1aphvlf o3bj36 oa70vd 1o3wg8m 1051mqh u74m7v 1fcbu2d 13ig1zx zmlmab 19x2mwg 1b111oc fw7bk 146nw1y gdno5 zk9ty6 19o6l49 1afm2y0 ysn4c2 u1wi4w qgxj9a 1roh10m vi8muy 1mb5nmv vm7u20 1aa0xqj 1g4wmwe 1tuoqs8 vy81mf 1frp2cz 1wqvgzk 1npkzk5 1y9t1r4 ov9t4v 1iodgnt 91hktu 1o1es41 1egnzfr 1ghghfx u9bc42 1jzxp0l 1nb9jq1 1lvp8co vk6wnu 11twqgs 1vtk539 7w40km 1jpkpg0 12bkfmp k09kal 1l21g8l 56j6i4 1jvn92d 1pu6mea 1v0tcym sbdgls 1os2wyf 1b1tk5q hbll45 z7l55s 1i095rn lz7hy9 n3ctlb z4446r 141oxyt 13d1t87 xxkpxd 11jflq4 5pekq6 18f92hz 180gc8s 1vtswo 1xdsv2g ccykyw aawr7v 1oydxjx 1qdw6ge 1vs9yxi 1k7p0gh 1c9qzi9 j8d275 1kp0e4d 1gzjdas sxd1u7'.split(' '));
const h = s => { let x = 2166136261; for (const c of s) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
const plain = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const LOOK = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', к: 'k', м: 'm', т: 't', і: 'i', ѕ: 's', в: 'b', н: 'h' }, latin = s => [...s].map(c => LOOK[c] || c).join('');
const rude = name => bad(plain(name)) || (/[a-z]/.test(plain(name)) && bad(latin(plain(name))));
const bad = all => {
  const words = all.split(/[\s'’-]+/).filter(Boolean), one = words.join('');
  for (const w of new Set([...words, one, ...words.map(x => x.replace(/(.)\1+/gu, '$1'))])) if (E.has(h(w)) || S.has(h(w))) return true;
  for (const t of new Set([one, one.replace(/(.)\1+/gu, '$1'), one.replace(/(.)\1{2,}/gu, '$1$1')])) { const c = [...t]; for (const n of L) for (let i = 0; i + n <= c.length; i++) if (S.has(h(c.slice(i, i + n).join('')))) return true; }
  return false;
};
/* a first name, or '' if it is not one */
const clean = raw => {
  let s = String(raw ?? '').slice(0, 80).normalize('NFC');
  if (/[<>{}\[\]\\\/@#:;=&%$|^~`"_*+\d]|\.\S*\.|\w\.\w{2,}/u.test(s)) return '';                 /* code, addresses and numbers */
  s = s.replace(/\p{Cf}/gu, '').replace(/[’‘ʼ`]/g, "'").replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').replace(/^[ '\-]+|[ '\-]+$/g, '');
  if (!s || !/^\p{L}/u.test(s) || [...s].length > 24 || s.split(' ').length > 4 || rude(s)) return '';
  if (s === s.toLowerCase()) s = s.replace(/(^|[ -])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  return s.replace(/'/g, '’');
};
/* #82.Graham.Anna : the line of the person who opens it, who passed it on, and their own name */
const enc = s => encodeURIComponent(s.replace(/’/g, "'")).replace(/%20/g, '+').replace(/[!'()*.]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const dec = s => { try { return clean(decodeURIComponent((s || '').replace(/\+/g, ' '))); } catch { return ''; } };
const read = hash => { const [n, a, b] = String(hash).slice(1).split('.'), line = /^\d{2,4}$/.test(n) ? +n : 81; return line >= 82 ? { line, from: dec(a), to: dec(b) } : { line: 81, from: '', to: '' }; };
const link = (base, line, from, to) => `${base}#${line}.${enc(from)}` + (to ? '.' + enc(to) : '');

return { clean, read, link };
})();
const BASE = 'https://howtoprayforthesickandexpectamiracle.com/81', D = '/films/line81-v1/', $ = s => document.querySelector(s), root = document.documentElement, phone = $('.phone');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
const count = name => window.va?.('event', { name });
const film = {"src":"/films/line81-v1/eighty-people-v4.mp4","poster":"/films/line81-v1/eighty-people-v3.webp","words":"/films/line81-v1/eighty-people-v3.vtt","long":"4 minutes","years":[2027,1996,1965,1935,1904,1879,1865,1822,1800,1772,1746,1727,1709,1670,1656,1630,1620,1588,1555,1529,1511,1481,1455,1445,1424,1373,1348,1328,1305,1290,1250,1223,1200,1173,1146,1123,1097,1080,1050,1030,1007,988,957,935,905,885,863,840,795,781,755,735,700,670,650,635,597,585,565,525,510,484,450,425,404,380,345,330,313,285,255,232,203,180,155,125,105,64,57,33],"end":222.4,"at":[10.02,15.02,20.02,25.02,30.02,35.02,39.39,40.02,45.02,46.29,47.52,48.75,50.02,51.29,52.52,53.15,53.75,54.39,55.02,55.65,56.29,56.89,57.52,58.15,58.75,59.39,60.02,65.02,65.65,66.29,66.89,67.52,68.15,68.75,70.02,75.02,75.65,76.29,76.89,77.52,78.15,78.75,79.39,79.72,80.02,85.02,86.29,86.89,87.52,88.15,88.75,89.39,90.02,95.02,100.02,101.29,102.52,103.75,104.39,105.02,106.29,107.52,108.75,110.02,115.02,116.29,118.75,120.02,125.02,126.29,127.52,128.75,130.02,135.02,139.39,140.02,144.39,145.02,149.39,150.02]};                      /* null: a page without the film */
let { line, from, to } = read(location.hash);             /* line: my line. from: who passed it on. to: my own name, as my friend wrote it */
const friend = line > 81, row = $('.row'), title = $('#title'), lead = $('#lead'), go = $('.go'), err = $('.err'), say = $('.say'), hand = $('.hand'), film_ = $('.film');
let me = '', next = '', step = 'sign';
const HANDS = ['ha', 'hb', 'hc'], handOf = n => HANDS[(n - 81) % 3];
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)), tell = t => { $('.sr').textContent = t; };

/* ---- the lines of today */
const li = n => { const e = document.createElement('li'); e.value = n; e.className = 'now'; const b = document.createElement('b'); b.textContent = n; e.append(b); row.append(e); return e; };
const pen = document.createElement('canvas').getContext('2d');
const fit = (el, name, cls) => {                          /* a long name is written smaller */
  const u = phone.clientWidth / 1080, base = 88 * u, k = cls === 'ha' ? 1 : 1.29; pen.font = `${base * k}px ${{ ha: 'Ha', hb: 'Hb', hc: 'Hc' }[cls]}, Hx, cursive`;
  const w = pen.measureText(name || 'M').width, room = row.clientWidth - 172 * u - 44 * u, s = Math.max(.42, Math.min(1, room / w));
  el.style.setProperty('--fs', Math.max(cls === 'ha' ? 16 : 12.6, base * s) + 'px'); return w * s;
};
const write = async (at, name, n) => {                    /* the name writes itself */
  const cls = handOf(n), w = document.createElement('span'); w.className = 'w ' + cls; w.dir = 'auto'; w.textContent = name;
  at.querySelector('input,.w')?.remove(); at.append(w); fit(w, name, cls);
  if (calm) return;
  const d = Math.min(1.5, .35 + .12 * [...name].length); at.style.setProperty('--d', d + 's'); w.classList.add('inked');
  await wait(d * 1000 + 120);
};
const field = (at, n, label, hint, own) => {
  const i = document.createElement('input'); Object.assign(i, { type: 'text', className: handOf(n), maxLength: 24, placeholder: hint, autocomplete: own ? 'given-name' : 'off', autocapitalize: 'words', spellcheck: false, enterKeyHint: own ? 'done' : 'send', name: own ? 'given-name' : 'next' });
  i.dir = 'auto'; i.setAttribute('aria-label', label); i.setAttribute('autocorrect', 'off'); i.addEventListener('input', () => { err.textContent = ''; i.removeAttribute('aria-invalid'); fit(i, i.value, handOf(n)); }); at.append(i); fit(i, i.value, handOf(n)); return i;
};
const glow = at => requestAnimationFrame(() => { const p = phone.getBoundingClientRect(), r = at.getBoundingClientRect(); phone.style.setProperty('--glow', (r.top + r.height * .6 - p.top) / p.height * 100 + '%'); phone.classList.add('lit'); });

if (line > 82) { const g = document.createElement('li'); g.className = 'gap'; g.innerHTML = '<b>• • •</b>'; g.setAttribute('aria-label', 'and others'); row.append(g); $('[value="75"]').classList.add('x1'); }
phone.classList.toggle('friend', friend);
const theirs = friend ? li(line - 1) : null, mine = li(line), after = li(line + 1);
row.querySelector('.now').classList.add('first'); [...row.children].forEach((e, i) => e.style.setProperty('--i', i));

const input = field(mine, line, `Line ${line}. Your first name`, 'your first name', true);
const words = () => {
  if (friend) { title.textContent = from ? `${from} passed this on to you.` : 'Somebody passed this on to you.'; lead.textContent = `${to ? to + ', line' : 'Line'} ${line} is yours. John saw Jesus heal the sick. About eighty people, one after the other, passed it on to us. Now sign.`; }
  go.textContent = friend ? `Sign line ${line}` : 'Sign the book';
};
words(); if (friend && to) { input.value = to; input.classList.add('pencil'); input.addEventListener('focus', () => input.classList.remove('pencil'), { once: true }); fit(input, to, handOf(line)); }
mine.classList.add('live');

/* ---- the book is handed over */
const open = () => {
  if (phone.classList.contains('open')) return; phone.classList.add('leaving', 'open'); setTimeout(() => phone.classList.add('gone'), 500);
  if (theirs) wait(900).then(() => write(theirs, from || 'Somebody', line - 1)); wait(friend ? 1900 : 900).then(() => glow(step === 'sign' ? mine : after));
};
const handOver = () => {
  const v = hand.querySelector('video'); if (calm) return open();
  say.textContent = friend ? (from ? `${from} is passing this on to you${to ? ', ' + to : ''}.` : 'This is being passed on to you.') : 'And now it comes to you.';
  v.src = D + 'hand-v1.mp4'; v.addEventListener('timeupdate', () => v.currentTime > 1.35 && phone.classList.add('leaving')); v.addEventListener('ended', open, { once: true }); v.addEventListener('error', open, { once: true }); hand.addEventListener('click', open);
  let moving = false; v.addEventListener('playing', () => { moving = true; }, { once: true });
  v.play().catch(open); setTimeout(() => moving || open(), 3500); setTimeout(open, 7000);
};

/* ---- the film: from its beginning, or from the person who stood in the row when a grandmother was born. Its last picture is this page */
const showFilm = () => {
  const v = film_.querySelector('video'), q = s => film_.querySelector(s), begin = q('.begin'), bad = q('.bad'), year = q('#yr'); let from = 0, over = false;
  const load = at => { from = at; if (!v.getAttribute('src')) { v.src = film.src; const t = document.createElement('track'); Object.assign(t, { kind: 'captions', src: film.words, srclang: 'en', label: 'English' }); v.append(t); } if (v.readyState) v.currentTime = from; };
  const play = () => { begin.hidden = true; q('.lost').textContent = ''; v.controls = true; film_.classList.add('playing'); v.play().catch(() => {}); v.focus({ preventScroll: true }); };
  const done = seen => { if (over) return; over = true; if (!seen) v.pause(); /* seen: the last bars are still sung under the page */ if (seen) count('Line: film seen to the end'); phone.classList.add('gone'); open(); film_.classList.add('bye'); wait(450).then(() => { film_.close(); film_.classList.remove('bye', 'playing'); v.controls = false; title.focus({ preventScroll: true }); }); };
  v.onerror = () => { v.removeAttribute('src'); v.replaceChildren(); v.controls = false; film_.classList.remove('playing'); begin.hidden = false; q('.ask').hidden = false; q('.found').hidden = true; q('.lost').textContent = 'The film did not load. Please check the connection and press again.'; };
  v.poster = film.poster; v.onloadedmetadata = () => { if (from) v.currentTime = from; };
  v.ontimeupdate = () => { if (begin.hidden && v.duration && v.currentTime > (film.end || v.duration) - .25) done(true); }; v.onended = () => done(true);
  q('.skip').onclick = () => done(false); film_.oncancel = e => { e.preventDefault(); done(false); };
  film_.querySelectorAll('.whole').forEach(b => { b.onclick = () => { count('Line: film started'); load(0); play(); }; });
  q('.here').onclick = () => { count('Line: film started at a place in the row'); play(); };
  year.oninput = () => { bad.textContent = ''; year.removeAttribute('aria-invalid'); };
  q('.place').onsubmit = e => {                           /* the year stays here: it is never sent or kept */
    e.preventDefault(); const y = +year.value.trim(); if (!(y >= 30 && y <= new Date().getFullYear())) { bad.textContent = 'Please write a year, such as 1938.'; year.setAttribute('aria-invalid', 'true'); return year.focus(); }
    const k = film.years.reduce((b, a, i) => Math.abs(a - y) < Math.abs(film.years[b] - y) ? i : b, 0), n = film.years.length - k;
    q('.number').textContent = `Number ${n} in the row`; q('.back').textContent = n < 2 ? 'This is John. He was there.' : `Around the year ${film.years[k]}. Only ${n - 1} more ${n === 2 ? 'person' : 'people'} back to John, who was there.`;
    year.blur(); q('.ask').hidden = true; q('.found').hidden = false; v.preload = 'auto'; load(film.at[k] + .02); q('#ft').focus({ preventScroll: true });
  };
  v.pause(); if (v.readyState) v.currentTime = 0; begin.hidden = false; q('.ask').hidden = false; q('.found').hidden = true; bad.textContent = ''; film_.showModal(); q('#ft').focus({ preventScroll: true });
};
if (film) { const w = $('.watch'); w.hidden = false; w.textContent = 'Watch the film, ' + film.long; w.onclick = showFilm; }

/* ---- writing and passing on */
const wrong = (at, i, t) => { err.textContent = t; i.setAttribute('aria-invalid', 'true'); at.classList.remove('wrong'); void at.offsetWidth; at.classList.add('wrong'); i.focus(); };
let other;
const sign = async () => {
  const name = clean(input.value); if (!name) return wrong(mine, input, input.value.trim() ? 'Please write a first name.' : 'Write your first name on the line.');
  me = name; step = 'next'; err.textContent = ''; input.blur(); count(friend ? 'Line: a friend signed' : 'Line: signed'); count(line < 82 ? 'Line: number 81' : line < 86 ? 'Line: number 82 to 85' : 'Line: number 86 or more');
  mine.classList.remove('live'); await write(mine, me, line); ask();
};
const ask = () => {
  step = 'next'; title.textContent = `Who is next, ${me}?`; lead.textContent = 'Think of one person you know. Write their first name, and pass it on.'; go.textContent = 'Pass it on'; after.classList.add('next');
  after.querySelector('input,.w')?.remove(); other = field(after, line + 1, `Line ${line + 1}. The first name of the next person. You can leave it empty.`, 'their first name', false); glow(after); title.focus({ preventScroll: true }); if (scrollY > 60) title.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
};
const pass = async () => {
  next = clean(other.value); if (!next && other.value.trim()) return wrong(after, other, 'Please write a first name.');
  const url = link(BASE, line + 1, me, next), text = `${next ? next + ', ' : ''}I signed line ${line} of this book. Line ${line + 1} is yours.`, all = text + ' ' + url;
  other.blur();
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); return end('sent'); } catch (e) { if (e.name === 'AbortError') return; } }
  let copied = false; try { await navigator.clipboard.writeText(all); copied = true; } catch { const t = document.createElement('textarea'); t.value = all; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { copied = document.execCommand('copy'); } catch {} t.remove(); }
  if (copied) return end('copied'); err.textContent = ''; const p = $('#private'); p.textContent = all; p.style.userSelect = 'all'; tell('Copy these words and send them.');
};
const end = how => {
  count('Line: passed on'); const a = $('.after'), s = a.querySelector('.scene'), v = s.querySelector('video'), img = s.querySelector('img');
  $('#done').textContent = how === 'sent' ? 'It is on its way.' : 'The link is copied.';
  $('#you').textContent = how === 'sent' ? `${me}, now you are part of it.` : `Paste it into a message${next ? ' to ' + next : ''}. ${me}, now you are part of it.`;
  $('#pray').textContent = next ? `Pray for ${next} now` : 'Pray for them now';
  const put = (q, n, name) => { const h = s.querySelector(q), e = h.querySelector('em'); h.querySelector('i').textContent = n; e.textContent = name; e.className = handOf(n); pen.font = `100px ${{ ha: 'Ha', hb: 'Hb', hc: 'Hc' }[handOf(n)]}, Hx, cursive`; e.style.setProperty('--s', Math.min(handOf(n) === 'ha' ? .05 : .068, .185 * 100 / pen.measureText(name || 'M').width)); };
  put('.l', line, me); put('.r', line + 1, next); s.classList.remove('back');
  $('.book').hidden = true; phone.classList.remove('lit'); a.hidden = false; scrollTo(0, 0); img.src = D + 'hill-v1.webp'; v.hidden = calm;
  const still = () => s.classList.add('back'); if (calm) still(); else { v.src = D + 'back-v1.mp4'; v.onended = still; v.onerror = () => { v.hidden = true; still(); }; v.play().catch(() => { v.hidden = true; still(); }); setTimeout(still, 2900); }
  $('#done').focus({ preventScroll: true });
};
$('.again').onclick = () => { $('.after').hidden = true; $('.book').hidden = false; scrollTo(0, 0); ask(); };
$('form').addEventListener('submit', e => { e.preventDefault(); step === 'sign' ? sign() : pass(); });
addEventListener('hashchange', () => location.reload());
if (friend) count('Line: opened from a friend');
Promise.race([document.fonts?.load?.('20px Ha') ?? 0, wait(1200)]).finally(() => fit(input, input.value, handOf(line)));
root.classList.add('js', 'alive');
handOver();
