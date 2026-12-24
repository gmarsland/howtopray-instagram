/* The short films made only for this website. Each one stands still until it is reached or asked for, plays once, and rests on its last picture. A press plays it again. */
{
const $ = (s, r = document) => r.querySelector(s), net = navigator.connection || {}, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!net.saveData, slow = /2g|3g/.test(net.effectiveType || '');
const film = n => Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: `/films/deer-v1/deer-${n}-v1${slow ? 's' : ''}.mp4`, tabIndex: -1, ariaHidden: 'true' });
const count = n => window.va?.('event', { name: 'Short film: ' + n });
/* films that stand between the parts of a page */
for (const d of document.querySelectorAll('.deer')) {
  const n = d.dataset.deer, again = $('button', d), name = $('.misted', d), typed = $('#name-them');
  if (name && typed) { const put = () => { name.textContent = typed.value.trim(); name.style.setProperty('--n', Math.max(8, name.textContent.length)); }; typed.addEventListener('input', put); put(); }
  if (calm) { d.classList.add('still', 'done'); continue; }
  let v, reached = false;
  const load = () => { if (v) return; v = film(n); v.addEventListener('error', () => { v.remove(); d.classList.add('still', 'done'); again.hidden = true; }); $('.first', d).after(v); };
  const play = () => { load(); v.currentTime = 0; d.classList.remove('done'); setTimeout(() => { if (!v.currentTime) { v.pause(); d.classList.add('still', 'done'); } }, 6000); v.play().then(() => setTimeout(() => d.classList.add('done'), 1500), () => d.classList.add('still', 'done')); };
  const near = new IntersectionObserver(e => { if (e[0].isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '90% 0px' }); near.observe(d);
  const here = new IntersectionObserver(e => { if (!e[0].isIntersecting || reached) return; reached = true; here.disconnect(); play(); count(n); again.hidden = false; }, { threshold: .62 }); here.observe($('.screen', d));
  again.addEventListener('click', play);
}
/* the dark window of the front page: a name, a lamp, and the paper on the wall is not only paper */
const w = $('#theirs.deer-in');
if (w) {
  const pane = $('.pane', w), first = $('.first', pane), get = n => { const v = film(n); first.after(v); v.style.opacity = 0; return v; };
  let one, herd; const lit = () => w.classList.add('lit');
  const run = v => new Promise(end => { v.currentTime = 0; v.addEventListener('playing', () => { v.style.opacity = 1; w.classList.add('run'); }, { once: true }); v.play().catch(end); v.addEventListener('ended', () => { w.classList.remove('run'); end(); }, { once: true }); });
  if (!calm) { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); one = get('window'); } }); o.observe(w); }
  addEventListener('submit', e => { if (e.target.id !== 'nameform') return; if (!one || one.readyState < 3 || w.classList.contains('lit')) { lit(); delete w.dataset.wait; return; } w.dataset.wait = 4700; count('window'); run(one).then(lit); }, true);
  /* for a church, the whole herd comes, and the smallest one last: once in a visit, and a second press goes straight on */
  const door = w.dataset.herd !== undefined && !calm && !slow && $('.side a[href^="/church"]');
  if (door) {
    let seen; try { seen = sessionStorage.herd; } catch (e) {}
    const ask = () => { if (!seen) herd ||= get('herd'); }; door.addEventListener('pointerenter', ask); door.addEventListener('focus', ask); door.addEventListener('touchstart', ask, { passive: true });
    if (!seen) setTimeout(ask, 6000);
    door.addEventListener('click', e => { const r = pane.getBoundingClientRect(); if (seen || !herd || herd.readyState < 3 || w.classList.contains('lit') || r.top < 0 || r.top + r.height * .6 > innerHeight || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); e.stopPropagation(); seen = 1; try { sessionStorage.herd = 1; } catch (x) {} count('herd'); run(herd).then(() => door.click()); }, true);
  }
}
}
