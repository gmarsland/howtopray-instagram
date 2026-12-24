/* The twelve small films. A window moves without sound when somebody is in front of it; one tap, and it plays with sound, right there. */
{
const at = '/podcast/media/end-3/', $$ = (s) => [...document.querySelectorAll(s)], count = (name) => window.va?.('event', { name });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData; let loud;
const PLAY = '<path d="M6 3.600v16.800L20.400 12z"/>', AGAIN = '<path d="M12 5V1.500L6.500 6 12 10.500V7a5.500 5.500 0 1 1-5.500 5.500h-2A7.500 7.500 0 1 0 12 5z"/>';
const film = (w) => { let v = w.querySelector('video'); if (v) return v; v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.preload = 'none'; v.addEventListener('playing', () => w.classList.add('on')); w.querySelector('img').after(v); return v; };
const quiet = (w) => { if (!w || !w.classList.contains('loud')) return; w.classList.remove('loud'); w.querySelector('video').pause(); if (loud === w) loud = null; };
const name = (b, end) => { b.dataset.say ||= b.getAttribute('aria-label'); b.setAttribute('aria-label', end === 'stop' ? 'Stop the film' : b.dataset.say); };
for (const b of $$('[data-sf]')) { const w = b.parentElement, id = b.dataset.sf;
  b.addEventListener('click', () => { if (w.classList.contains('loud')) { quiet(w); name(b); return; }
    $$('video,audio').forEach((x) => { if (x.parentElement !== w) x.pause(); }); if (loud) { const o = loud.querySelector('.sf-p'); quiet(loud); name(o); }
    const v = film(w); let bar = w.querySelector('i'); if (!bar) { bar = document.createElement('i'); w.append(bar); }
    if (!v.dataset.full) { v.dataset.full = 1; v.muted = false; v.loop = false; v.src = at + id + '-v1.mp4'; v.addEventListener('timeupdate', () => { bar.style.transform = `scaleX(${v.duration ? v.currentTime / v.duration : 0})`; });
      v.addEventListener('ended', () => { quiet(w); name(b); b.firstElementChild.innerHTML = AGAIN; (w.closest('.sf,li').querySelector('.sf-b')).classList.add('lit'); count('Small film to the end: ' + id); });
      v.addEventListener('pause', () => { if (v.paused && !v.ended && w.classList.contains('loud')) { quiet(w); name(b); } }); }
    if (v.ended) v.currentTime = 0; b.firstElementChild.innerHTML = PLAY; loud = w; w.classList.add('loud'); name(b, 'stop'); v.play().catch(() => { quiet(w); name(b); }); count('Small film: ' + id); });
}
document.addEventListener('click', async (e) => { const b = e.target.closest?.('[data-sf-send]'); if (!b) return; const id = b.dataset.sfSend, said = b.closest('.sf,.sfs').querySelector('.sf-said'), url = `https://howtoprayforthesickandexpectamiracle.com${b.dataset.u}?utm_source=sent-film&utm_content=${id}`; count('Small film sent: ' + id); said.textContent = '';
  try { if (navigator.share) return void await navigator.share({ text: b.dataset.w, url }); await navigator.clipboard.writeText(b.dataset.w + ' ' + url); said.textContent = 'The words and the link are copied. Paste them into a message.'; } catch (x) { if (x.name !== 'AbortError') said.textContent = 'Copy this link: ' + url; } });
if (!calm && window.IntersectionObserver) { const io = new IntersectionObserver((l) => l.forEach((x) => { const w = x.target, v = w.querySelector('video'); if (!x.isIntersecting) { if (w.classList.contains('loud')) { quiet(w); name(w.querySelector('.sf-p')); } else v?.pause(); return; } if (loud || v?.dataset.full || v?.ended) return; const n = film(w); if (!n.src) { n.muted = true; n.setAttribute('muted', ''); n.src = at + w.querySelector('.sf-p').dataset.sf + '-v1-first.mp4'; } n.play().catch(() => {}); }), { threshold: .6 }); $$('.sf-w').forEach((w) => io.observe(w)); }
}
