/* The film and the first name stand after the # in the link. A browser never sends that part to us, and nothing is kept. */
import { clean } from './names.js';
const CLIPS = __CLIPS__;
const lt = document.querySelector('.lt'), $ = s => lt.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, who = lt.dataset.who;
const id = lt.dataset.film, c = CLIPS[id];
const hash = location.hash.slice(1), both = hash.includes('=') && new URLSearchParams(hash), first = s => { try { return clean(decodeURIComponent(s.replace(/\+/g, ' '))); } catch { return ''; } };
const name = both ? clean(both.get('to') || '') : first(hash), from = both ? clean(both.get('from') || '') : '';
const film = $('.film'), v = $('video'), play = $('.play'), seal = $('.seal'), h1 = $('#hail'), count = n => window.va?.('event', { name: n });
v.poster = `/films/letter-v1/${id}-first-v1.webp`; v.src = `/films/letter-v1/${id}-v1.mp4`; v.preload = navigator.connection?.saveData ? 'metadata' : 'auto';
film.classList.toggle('low', !!c.low); $('.q').textContent = c.q; $('.a').textContent = c.a; $('.what').textContent = 'A film of five seconds. ' + c.alt;
if (from && (who === 'sick' || who === 'carer')) h1.textContent = h1.textContent.replace('Someone', from);
else if (from) { const p = document.createElement('p'); p.className = 'from'; p.textContent = from; p.dir = 'auto'; $('.lead').after(p); }
if (name) {
  const on = $('.on'); on.textContent = name; on.style.fontSize = `min(${Math.min(8.6, 105 / [...name].length)}vw, 2.7rem)`;
  h1.textContent = `${name}, ${from && h1.textContent.startsWith(from) ? h1.textContent : h1.textContent[0].toLowerCase() + h1.textContent.slice(1)}`;
  if (who === 'sick') { $('.nm').textContent = name; $('.nm').classList.add('own'); }
}
const say = t => { play.lastElementChild.textContent = t; };
v.ontimeupdate = () => film.classList.toggle('said', v.currentTime > 2.25);
v.onplay = () => film.classList.add('runs'); v.onpause = () => film.classList.remove('runs');
v.onended = () => { film.classList.remove('runs'); say('Play it again'); };
v.onerror = () => { film.classList.add('said'); play.hidden = true; };          /* the picture and the words still stand */
const run = () => v.play().catch(() => { film.classList.remove('runs'); });
play.onclick = () => { count('Letter: played by hand'); v.currentTime = 0; run(); };
$('.go a').addEventListener('click', () => count('Letter: prays, ' + who)); $('.on-it a').addEventListener('click', () => count('Letter: sends one on, ' + id));
v.onclick = () => v.paused ? run() : v.pause();
seal.onclick = async () => {
  if (lt.classList.contains('opened')) return; count('Letter: opened, ' + who + ', ' + id);
  film.hidden = false;
  if (calm) { lt.classList.add('opened', 'done'); h1.focus({ preventScroll: true }); return; }
  const ready = v.play().then(() => { v.pause(); v.currentTime = 0; }, () => {});   /* the press allows the sound; the film begins when the letter is open */
  const from = $('.env').getBoundingClientRect(), a = seal.animate([{ scale: 1 }, { scale: .82, offset: .3 }, { scale: 1.25, opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
  film.style.opacity = 0; await a.finished; lt.classList.add('opened'); play.style.opacity = 0;
  const env = $('.env'), f = film.getBoundingClientRect(), e = env.getBoundingClientRect(), flap = $('.flap');
  const s = e.height * .9 / f.height, dy = e.top + e.height * .5 - (f.top + f.height / 2), dx = e.left + e.width / 2 - (f.left + f.width / 2);
  const at = (y, k, r = 0) => `translate(${dx * (k === 1 ? 0 : 1)}px,${y}px) scale(${k}) rotate(${r}deg)`;
  await env.animate([{ transform: `translateY(${from.top - e.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }).finished;
  film.style.opacity = 1; film.style.transform = at(dy, s);
  flap.style.zIndex = 4; await new Promise(r => setTimeout(r, 60)); await flap.animate([{ transform: 'perspective(900px) rotateX(0)' }, { transform: 'perspective(900px) rotateX(180deg)' }], { duration: 480, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished;
  flap.style.zIndex = 0;
  await film.animate([{ transform: at(dy, s) }, { transform: at(dy - e.height * .72, s, -2) }], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).finished;
  film.style.zIndex = 7;
  env.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(60vh)', opacity: 0 }], { duration: 620, easing: 'ease-in', fill: 'forwards' });
  const big = film.animate([{ transform: at(dy - e.height * .72, s, -2) }, { transform: 'none' }], { duration: 680, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  await big.finished; film.getAnimations().forEach(x => x.cancel()); film.style.cssText = ''; play.style.opacity = ''; lt.classList.add('done'); h1.focus({ preventScroll: true });
  await ready; run();
};
document.documentElement.classList.add('js', 'alive');
