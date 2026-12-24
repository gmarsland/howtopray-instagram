/* A short prayer in the room: the lamp comes on, each part lights one window across the street, and at Amen it is morning, or, in the hardest hours, first light. */
{
const $ = s => document.querySelector(s), root = document.documentElement, room = $('.room'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
const windows = [...document.querySelectorAll('.view .w')], last = +room.dataset.end; let k = 0, seen = true;
const morning = n => { n = Math.min(n, last); if (n <= k) return; root.classList.remove('k' + k); root.classList.add('k' + (k = n)); };
const light = i => { const w = windows[i]; if (!w || w.classList.contains('on')) return; w.classList.add('on'); const v = w.querySelector('video'); if (calm || !v) return; v.src = '/films/front-v3/w/' + w.dataset.id + '.mp4'; v.addEventListener('playing', () => v.classList.add('go'), { once: true }); if (seen) v.play().catch(() => {}); };
new IntersectionObserver(e => { seen = e[0].isIntersecting; for (const w of windows) { const v = w.querySelector('video'); if (v?.src) seen ? v.play().catch(() => {}) : v.pause(); } }).observe($('.scene'));
setTimeout(() => root.classList.add('lamp'), calm ? 0 : 1100);
const parts = [$('.room .verse'), $('.room .who'), $('#prayer p'), $('#prayer p:last-child')].filter(Boolean);
const reach = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const n = parts.indexOf(e.target); reach.unobserve(e.target); root.classList.add('lamp'); for (let i = 0; i <= n; i++) light(i); morning(n === parts.length - 1 ? 6 : n + 1); if (n === parts.length - 1) window.va?.('event', { name: 'Prayer: prayed to the end' }); } }, { rootMargin: '0px 0px -24% 0px' });
/* nothing goes on before somebody moves down the page */
const begin = () => { parts.forEach(p => reach.observe(p)); }; if (scrollY > 40) begin(); else addEventListener('scroll', begin, { once: true, passive: true });
const trace = $('.trace'), name = $('#nm'); if (name) { const put = () => { const v = name.value.trim(); trace.textContent = v; trace.style.setProperty('--n', Math.max(7, v.length)); trace.classList.toggle('on', !!v); }; name.addEventListener('input', put); put(); }
}
