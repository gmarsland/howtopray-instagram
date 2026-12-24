/* /read: the cover opens as you come nearer, the night outside becomes morning as you read, and Graham's own free sample reads the same pages:
   every word is lit at the moment he says it. said.json holds the times (a twentieth of a second, each counted from the word before). */
(() => {
const $ = (s, w = document) => w.querySelector(s), main = $('#main'), paper = $('.bk-paper'), head = $('.bk-head');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, count = (n) => window.va?.('event', { name: n }), clamp = (x) => Math.max(0, Math.min(1, x));
if (!calm) { main.classList.add('bk-go'); const lamp = () => setTimeout(() => main.classList.add('bk-lamp'), 500); document.visibilityState === 'visible' ? lamp() : document.addEventListener('visibilitychange', lamp, { once: true }); }
let due = 0, opened = 0, ended = 0;
const light = () => { due = 0; const y = -main.getBoundingClientRect().top + ($('header.top')?.offsetHeight || 0), h = innerHeight, r = paper.getBoundingClientRect(), k = clamp((h * .6 - r.top) / (r.height - h * .2)), o = calm ? +(y > h * .2) : clamp((y - 8) / (h * (innerWidth < 1000 ? .34 : .5)));
  main.style.setProperty('--o', o.toFixed(3)); main.style.setProperty('--k', k.toFixed(3));
  document.body.classList.toggle('bk-start', k < .04);
  if (o === 1 && !opened) { opened = 1; count('Read: the book is open'); } if (k > .97 && !ended) { ended = 1; count('Read: to the last page'); } };
addEventListener('scroll', () => { due ||= requestAnimationFrame(light); }, { passive: true }); addEventListener('resize', light); light();

/* the voice */
const read = $('[data-hear]'), bar = $('.bk-bar'), play = $('.play', bar), where = $('p', bar), line = $('.bk-line', bar), find = $('.bk-back2', bar), START = 39, KEY = 'read-voice';
let audio, src, times, blocks, now = -1, hands = 0, last = -9;
const kept = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } }, keep = (t) => { try { t ? localStorage.setItem(KEY, Math.floor(t)) : localStorage.removeItem(KEY); } catch {} };
document.addEventListener('ab-status', (e) => { if (!e.detail?.sampleUrl) return; src = e.detail.sampleUrl; read.hidden = false; if (kept() > 60) read.lastElementChild.textContent = read.dataset.on; });

/* the words of a block, with the place of each one in the page */
const words = (el) => { const out = []; let cur = null; const walk = (n) => { if (n.nodeName === 'BR') { cur = null; return; } if (n.nodeType !== 3) { n.childNodes.forEach(walk); return; } const t = n.data; for (let i = 0; i < t.length; i++) { if (/\s/.test(t[i])) cur = null; else if (cur) { cur.e = n; cur.eo = i + 1; } else out.push(cur = { s: n, so: i, e: n, eo: i + 1 }); } }; walk(el); return out.map((w) => { const r = new Range(); r.setStart(w.s, w.so); r.setEnd(w.e, w.eo); return r; }); };
const learn = async () => { const d = await fetch('/films/best-v1/said.json').then((r) => r.json()), els = [...paper.querySelectorAll('#word .part p,#word .part h2,#word .reader p,#word .reader h3,#word .reader cite,#word .reader li,#one .part p,#one .part h2,#one .reader p,#one .reader h3,#one .reader cite,#one .reader li')].filter((x) => x.textContent.trim());
  if (els.length !== d.w.length) return; let t = 0; times = []; blocks = [];
  els.forEach((el, b) => { const w = words(el), ok = w.length === d.w[b].length, from = times.length; d.w[b].forEach((x, i) => { t += x; times.push({ t: t / 20, b, r: ok ? w[i] : null }); }); blocks.push({ el, from, at: times[from].t }); }); times.end = d.end; };
const H = window.CSS?.highlights && window.Highlight ? { word: new Highlight(), line: new Highlight() } : null; if (H) { H.line.priority = 1; H.word.priority = 2; CSS.highlights.set('said-line', H.line); CSS.highlights.set('said-word', H.word); }
const wipe = () => { H?.word.clear(); H?.line.clear(); $('.bk-now')?.classList.remove('bk-now'); };
const stop = /[.!?:;]["”’)]*$/;
const show = (t) => { if (!times) return; let a = 0, z = times.length; while (a < z) { const m = (a + z) >> 1; times[m].t <= t ? a = m + 1 : z = m; } const i = a - 1; if (i === now) { if (i >= 0 && t - times[i].t > 4) wipe(); return; } now = i; wipe(); if (i < 0) return; const w = times[i]; if (t - w.t > 4) return;
  blocks[w.b].el.classList.toggle('bk-now', !H || !w.r); if (H && w.r) { let s = i, e = i; while (s > 0 && times[s - 1].b === w.b && !stop.test(times[s - 1].r)) s--; while (e + 1 < times.length && times[e + 1].b === w.b && !stop.test(times[e].r)) e++; const l = new Range(); l.setStart(times[s].r.startContainer, times[s].r.startOffset); l.setEnd(times[e].r.endContainer, times[e].r.endOffset); H.line.add(l); H.word.add(w.r); }
  const q = (w.r || blocks[w.b].el).getBoundingClientRect(), away = q.top < 70 || q.bottom > innerHeight - 110; if (away && performance.now() - hands > 6000) go(q); find.hidden = !away || performance.now() - hands > 6000; };
const go = (q) => { find.hidden = true; scrollTo({ top: scrollY + q.top - innerHeight * .3, behavior: calm ? 'auto' : 'smooth' }); };
for (const n of ['wheel', 'touchmove', 'keydown']) addEventListener(n, (e) => { if (n !== 'keydown' || /^(Arrow|Page|Home|End)/.test(e.key)) hands = performance.now(); }, { passive: true });
find.addEventListener('click', () => { hands = 0; const w = times?.[now]; if (w) go((w.r || blocks[w.b].el).getBoundingClientRect()); });

const tell = () => { const t = audio.currentTime, left = Math.max(1, Math.round((audio.duration - t) / 60)) || 24, gap = now >= 0 && times && now + 1 < times.length && times[now + 1].t - times[now].t > 12 && t - times[now].t > 4; where.innerHTML = `<b>${gap ? where.dataset.gap : t < 628 ? 'A Word Before We Begin' : 'Chapter One'}</b>${left} minute${left === 1 ? '' : 's'} left`; line.style.transform = `scaleX(${clamp(t / audio.duration || 0)})`; };
let tick = 0; const run = () => { show(audio.currentTime + .06); if (!audio.paused) tick = requestAnimationFrame(run); };
const make = () => { audio = new Audio(); audio.preload = 'none'; audio.src = src; let again = 0;
  audio.addEventListener('play', () => { bar.hidden = false; bar.classList.add('on'); main.parentNode.classList.add('bk-reads'); play.setAttribute('aria-label', 'Pause'); read.lastElementChild.textContent = read.dataset.stop; cancelAnimationFrame(tick); run(); });
  audio.addEventListener('pause', () => { bar.classList.remove('on'); play.setAttribute('aria-label', 'Go on'); read.lastElementChild.textContent = read.dataset.on; keep(audio.currentTime); });
  audio.addEventListener('timeupdate', () => { tell(); if (Math.abs(audio.currentTime - last) > 10) { last = audio.currentTime; keep(last); } });
  audio.addEventListener('ended', () => { keep(0); wipe(); bar.hidden = true; main.parentNode.classList.remove('bk-reads'); read.lastElementChild.textContent = read.dataset.first; count('Read: he read to the end'); $('.endcard').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); });
  /* the address of the recording lives for a while only: ask for a new one, once */
  audio.addEventListener('error', () => { if (again++) { bar.hidden = false; where.textContent = where.dataset.no; return; } const t = audio.currentTime || want; fetch('/api/audiobook/status').then((r) => r.json()).then((s) => { audio.src = src = s.sampleUrl; from(t); }).catch(() => { where.textContent = where.dataset.no; }); });
  if (navigator.mediaSession && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: 'A Word Before We Begin, and Chapter One', artist: 'Graham Marsland', album: 'How to Pray for the Sick and Expect a Miracle', artwork: [{ src: '/books/paperback.jpg', sizes: '400x600', type: 'image/jpeg' }] }); navigator.mediaSession.setActionHandler('seekbackward', () => { audio.currentTime -= 15; }); navigator.mediaSession.setActionHandler('seekforward', () => { audio.currentTime += 15; }); }
};
let want = START; const from = (t) => { want = t; const p = audio.play(); if (audio.readyState > 0) audio.currentTime = t; else audio.addEventListener('loadedmetadata', () => { audio.currentTime = t; }, { once: true }); p?.catch(() => {}); };
const start = (t) => { if (!src) return; const first = !audio; if (first) { make(); learn().catch(() => {}); count('Read: he reads'); } if (t == null && !first) { audio.paused ? audio.play().catch(() => {}) : audio.pause(); return; } hands = 0; from(t ?? (kept() > 60 ? kept() : START)); };
read.addEventListener('click', () => start()); play.addEventListener('click', () => start());
$('[data-again]', bar).addEventListener('click', () => { audio.currentTime = Math.max(START, audio.currentTime - 15); hands = 0; if (audio.paused) show(audio.currentTime); });
/* touch a line, and he reads from there */
paper.addEventListener('click', (e) => { if (!times || !audio || e.target.closest('a,button') || String(getSelection()).length) return; const b = blocks.find((x) => x.el.contains(e.target)); if (!b) return; let at = b.at; const n = times.filter((w) => blocks[w.b] === b); for (const w of n) { const q = w.r?.getClientRects()[0]; if (q && (q.bottom < e.clientY || (q.top <= e.clientY && q.left <= e.clientX))) at = w.t; } start(at); });
$('[data-open]').addEventListener('click', (e) => { e.preventDefault(); const to = $('#word'); scrollTo({ top: scrollY + to.getBoundingClientRect().top - 60, behavior: calm ? 'auto' : 'smooth' }); to.focus({ preventScroll: true }); });
})();
