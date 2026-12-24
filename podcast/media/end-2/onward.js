/* The street at the end of the page. A house you have been to keeps a small light: only the names of the four houses are kept, on this device. */
{
const on = document.querySelector('.onw'), $ = (s) => [...on.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, count = (n) => window.va?.('event', { name: n });
let been = []; try { been = JSON.parse(localStorage.getItem('street') || '[]'); } catch {}
const here = on.querySelector('.here')?.dataset.h, mq = matchMedia('(max-width:759px)'), big = () => innerWidth / parseFloat(getComputedStyle(document.documentElement).fontSize) < 17, small = { get matches() { return mq.matches && !big(); } }; // very large letters: plain lists, one under the other
$('.on-h').forEach((h) => { if (been.includes(h.dataset.h)) h.classList.add('been'); });
if (here && !been.includes(here)) try { localStorage.setItem('street', JSON.stringify([...been, here])); } catch {}

/* on a phone the names are buttons, and one list is open at a time */
const show = (h) => $('.on-h').forEach((x) => { const o = x === h; x.classList.toggle('lit', o); x.querySelector('ul').classList.toggle('open', o); x.querySelector('button')?.setAttribute('aria-expanded', o); });
const dress = () => {
  on.classList.toggle('on-js', small.matches); on.classList.toggle('on-big', mq.matches && big());
  $('.on-h').forEach((h) => { const t = h.querySelector('h2'), b = t.querySelector('button');
    if (small.matches && !b) { const n = document.createElement('button'); n.type = 'button'; n.setAttribute('aria-controls', h.querySelector('ul').id); n.append(...t.childNodes); t.append(n); n.addEventListener('click', () => { const was = h.classList.contains('lit'); show(was ? null : h); if (!was) count('Street: ' + h.dataset.h); }); }
    if (!small.matches && b) b.replaceWith(...b.childNodes); });
  if (small.matches) show(null); else $('.on-h').forEach((h) => { h.classList.toggle('lit', h.classList.contains('here')); });
};
dress(); mq.addEventListener('change', dress); addEventListener('resize', () => { if (on.classList.contains('on-js') !== small.matches || on.classList.contains('on-big') !== (mq.matches && big())) dress(); });
$('.on-h').forEach((h) => { h.addEventListener('pointerenter', () => { if (!small.matches) h.classList.add('lit'); }); h.addEventListener('pointerleave', () => { if (!small.matches && !h.matches('.here')) h.classList.remove('lit'); }); });

/* the door: its light comes on when you reach it, and the scene behind it moves */
const save = navigator.connection?.saveData, io = new IntersectionObserver((es) => { for (const e of es) { const d = e.target, v = d.querySelector('video');
  if (e.isIntersecting) { d.classList.add('lit'); if (!calm && !save && !v && d.querySelector('img')) { const img = d.querySelector('img'), n = document.createElement('video'); n.muted = n.loop = n.playsInline = true; n.tabIndex = -1; n.src = img.getAttribute('src').replace('.webp', '.mp4'); n.style.opacity = 0; n.style.transition = 'opacity .8s'; n.addEventListener('playing', () => { n.style.opacity = 1; }, { once: true }); img.after(n); n.play().catch(() => n.remove()); } else v?.play().catch(() => {}); }
  else v?.pause(); } }, { threshold: .35 });
$('.on-door').forEach((d) => { io.observe(d); d.addEventListener('click', () => count('Next door: ' + new URL(d.href).pathname)); });

/* one tap sends the page, with words that are ready */
const s = on.querySelector('[data-on-send]');
if (s) { s.hidden = false; const said = s.nextElementSibling, link = () => { const c = document.querySelector('link[rel=canonical]')?.href || location.origin + location.pathname; return c + (c.includes('?') ? '&' : '?') + 'utm_source=friend'; };
  s.addEventListener('click', async () => { const text = s.dataset.say, url = link(); count('Sent on: ' + location.pathname);
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); said.textContent = 'Copied. Now paste it into a message.'; } catch { said.textContent = url; } }); }
}
