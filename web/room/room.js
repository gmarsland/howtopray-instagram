/* The prayer page: the lamp comes on when you choose who you pray for. Every part of the prayer lights one window across the street; at Amen it is morning, and it stays morning. */
{
const $ = s => document.querySelector(s), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
const windows = [...document.querySelectorAll('.view .w')], told = new Set(), count = n => { if (!told.has(n)) { told.add(n); window.va?.('event', { name: n }); } };
let k = 0;
const morning = n => { if (n <= k) return; root.classList.remove('k' + k); root.classList.add('k' + (k = n)); if (n === 6) { count('Pray: prayed until morning'); $('#heard').textContent = 'It is morning.'; } };
const light = i => { const w = windows[i]; if (!w || w.classList.contains('on')) return; w.classList.add('on'); const v = w.querySelector('video'); if (calm || !v) return; v.src = '/films/front-v3/w/' + w.dataset.id + '.mp4'; v.addEventListener('playing', () => v.classList.add('go'), { once: true }); if (seen) v.play().catch(() => {}); };
/* the people move only while the window is on the screen */
let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; for (const w of windows) { const v = w.querySelector('video'); if (v?.src) seen ? v.play().catch(() => {}) : v.pause(); } }).observe($('.scene'));
const lamp = () => { if (root.classList.contains('lamp')) return; root.classList.add('lamp'); count('Pray: lamp on'); };
/* a part of the prayer is reached when it comes up to the reading place */
const reach = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && e.boundingClientRect.height) { const t = e.target, n = t.matches('li') ? [...t.parentNode.children].indexOf(t) + 1 : 6; reach.unobserve(t); lamp(); t.classList.add('said'); for (let i = 0; i < Math.min(4, n); i++) setTimeout(light, calm ? 0 : 500 * (i > n - 2 ? 1 : 0), i); morning(n); } }, { rootMargin: '0px 0px -28% 0px' });
document.querySelectorAll('.room .pn-steps > li, .room .pn-after').forEach(x => reach.observe(x));
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', lamp));
if (/^#(me|them)$/.test(location.hash)) lamp();
/* the name on the glass: it is never sent and never saved */
const trace = $('.trace'), name = $('#name-them'); if (name) { const put = () => { const v = name.value.trim(); trace.textContent = v; trace.style.setProperty('--n', Math.max(7, v.length)); trace.classList.toggle('on', !!v); }; name.addEventListener('input', put); put(); }
/* while somebody writes on a phone, the window makes room for the words */
if (matchMedia('(pointer: coarse)').matches) { const is = e => e.target.matches?.('textarea,input[type=text]'); addEventListener('focusin', e => { if (!is(e)) return; root.classList.add('writing'); const o = new IntersectionObserver(x => { if (!x[0].isIntersecting && performance.now() - t0 > 900) { o.disconnect(); e.target.blur(); } }), t0 = performance.now(); o.observe(e.target); e.target.addEventListener('blur', () => o.disconnect(), { once: true }); }); addEventListener('focusout', e => { if (is(e)) root.classList.remove('writing'); }); }
}
