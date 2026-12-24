/* The heads of the pages: lights come on, a letter goes through a door, a name is written on a window, a voice reads. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], st = $('.st');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData, count = n => window.va?.('event', { name: n });
const wins = $$('.s-w'), dark = $$('.s-w[data-on],.s-door,.s-sign,.s-forty a[data-on]'), wait = (f, ms) => setTimeout(f, calm ? 0 : ms);

/* the bricks lit by a window must lie on the same bricks in the dark */
const lay = () => { const t = parseFloat(getComputedStyle(st).backgroundSize) || 200, w = st.getBoundingClientRect(); for (const g of $$('.s-glow')) { const b = g.getBoundingClientRect(); g.style.backgroundPosition = `${((w.width - t) / 2 - (b.left - w.left)) % t}px ${-(b.top - w.top) % t}px`; } };
new ResizeObserver(lay).observe(st);

/* the lights come on, one after another, when somebody has the page before them */
if (!calm) st.classList.add('s-go');
const lights = () => { dark.forEach(x => { const at = +(x.dataset.on ?? 900); if (x.classList.contains('s-door')) { wait(() => x.classList.add('in'), at); wait(() => x.classList.add('on'), at + 950); } else wait(() => x.classList.add('on'), at); }); };
if (document.visibilityState === 'visible') lights(); else document.addEventListener('visibilitychange', lights, { once: true });

/* people move only while they are in sight */
if (!calm) { const io = new IntersectionObserver(es => { for (const e of es) { const v = e.target.querySelector('video'); if (!v) continue; if (e.isIntersecting) { if (!v.src) { v.src = `/films/front-v3/w/${e.target.dataset.id}.mp4`; v.addEventListener('playing', () => v.classList.add('go'), { once: true }); } v.play().catch(() => {}); } else v.pause(); } }); wins.forEach(w => io.observe(w)); }

/* a name on the glass is the name in the prayer below. It is never sent */
const form = $('.s-name'), glass = form?.querySelector('input'), field = $('#nm'), their = $('.s-their');
if (form && field) {
  const size = () => glass.style.setProperty('--n', Math.max(6, glass.value.length || glass.placeholder.length));
  glass.addEventListener('input', () => { size(); field.value = glass.value; field.dispatchEvent(new Event('input', { bubbles: true })); });
  field.addEventListener('input', () => { if (field.value !== glass.value) { glass.value = field.value; size(); } if (field.value.trim()) their.classList.add('on'); });
  form.addEventListener('submit', e => { e.preventDefault(); const was = their.classList.contains('on'); their.classList.add('on'); glass.blur(); count('Street: name on the window'); const to = document.getElementById(form.dataset.to) || field; wait(() => to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), was ? 0 : 1500); });
  size();
}

/* his window: it presses the page's own player, and the street listens */
const ear = $('#hear'), audio = $('#listen audio');
if (ear && audio) {
  const first = $('#listen [data-t="0"]'), others = wins.filter(w => w !== ear), ready = () => { if (audio.src) ear.dataset.ready = ''; };
  new MutationObserver(ready).observe(audio, { attributes: true, attributeFilter: ['src'] }); ready();
  ear.addEventListener('click', () => { if (!audio.src) return; if (!audio.paused) audio.pause(); else if (audio.currentTime > 0) audio.play().catch(() => {}); else { first.click(); count('Street: he reads'); } });
  audio.addEventListener('play', () => ear.setAttribute('aria-pressed', 'true')); audio.addEventListener('pause', () => ear.setAttribute('aria-pressed', 'false'));
  audio.addEventListener('timeupdate', () => others.forEach((w, i) => { if (audio.currentTime > 2.5 + i * 4) w.classList.add('on'); }));
}
}
