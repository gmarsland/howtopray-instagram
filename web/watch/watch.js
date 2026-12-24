/* The film windows, the shelf, and one player for the whole screen. */
(() => {
  const d = document, $$ = (s, r = d) => [...r.querySelectorAll(s)], count = (name) => window.va?.('event', { name });
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData;
  const LINK = (id) => 'https://howtoprayforthesickandexpectamiracle.com/watch/' + id + '?utm_source=sent-film';
  const send = async (b, said) => {
    const link = LINK(b.dataset.id); count('Film sent: ' + b.dataset.t); said.textContent = '';
    try { if (navigator.share) return await navigator.share({ title: b.dataset.t, text: b.dataset.say, url: link }); await navigator.clipboard.writeText(b.dataset.say + ' ' + link); said.textContent = 'The words and the link are copied. Paste them into a message.'; }
    catch (e) { if (e.name !== 'AbortError') said.textContent = 'Copy this link: ' + link; }
  };
  let box, from;
  const build = () => {
    box = d.createElement('dialog'); box.className = 'fp';
    box.innerHTML = '<video playsinline controls preload="none"></video><div class="fp-end" hidden><p></p><button type="button" class="fh-b" data-do="send">Send this film</button><a class="fh-b line" data-do="go"></a><button type="button" class="fh-b line" data-do="again">Watch it again</button><p class="fh-said" role="status"></p></div><button type="button" class="fp-x" aria-label="Close the film"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
    d.body.append(box);
    const v = box.querySelector('video'), end = box.querySelector('.fp-end'), said = box.querySelector('.fh-said'), go = box.querySelector('[data-do=go]');
    box.querySelector('.fp-x').onclick = () => box.close();
    box.addEventListener('close', () => { v.pause(); d.documentElement.style.overflow = ''; from?.focus({ preventScroll: true }); });
    v.addEventListener('playing', () => { end.hidden = true; });
    v.addEventListener('ended', () => { count('Film seen to the end: ' + box.film.t); if (d.fullscreenElement) d.exitFullscreen(); v.webkitExitFullscreen?.(); end.hidden = false; end.querySelector('[data-do=send]').focus({ preventScroll: true }); });
    end.querySelector('[data-do=send]').onclick = (e) => send(e.currentTarget, said);
    end.querySelector('[data-do=again]').onclick = () => { v.currentTime = 0; v.play(); v.focus({ preventScroll: true }); };
    go.addEventListener('click', () => { count('Film, then on: ' + box.film.t); });
  };
  const open = (a) => {
    if (!box) build(); from = a;
    const f = box.film = { ...a.dataset }, v = box.querySelector('video'), end = box.querySelector('.fp-end'), go = box.querySelector('[data-do=go]'), s = box.querySelector('[data-do=send]');
    if (v.getAttribute('src') !== f.film) { v.textContent = ''; v.poster = f.still; v.src = f.film; v.append(Object.assign(d.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: f.words })); }
    box.style.setProperty('--still', `url(${f.still})`); box.setAttribute('aria-label', 'The film: ' + f.t);
    end.hidden = true; end.querySelector('p').textContent = f.who; end.querySelector('.fh-said').textContent = ''; Object.assign(s.dataset, { id: f.id, t: f.t, say: f.say });
    go.hidden = !f.go || f.home === location.pathname; go.style.display = go.hidden ? 'none' : ''; go.href = f.home + '?utm_source=film&utm_content=' + f.id; go.textContent = f.go;
    $$('video').forEach((x) => { if (x !== v) x.pause(); }); $$('audio').forEach((x) => x.pause());
    d.documentElement.style.overflow = 'hidden'; box.showModal(); v.play().catch(() => {}); count('Film: ' + f.t);
  };
  d.addEventListener('click', (e) => {
    const a = e.target.closest?.('[data-film]'); if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey || !window.HTMLDialogElement) return; e.preventDefault(); const look = a.classList.contains('fh-look') ? a : a.closest('.fh').querySelector('.fh-look'); return open(look); }
    const s = e.target.closest?.('[data-send]'); if (s && s.closest('.fh')) send(s, s.closest('.fh').querySelector('.fh-said'));
  });
  const any = d.querySelector('[data-any]'); if (any) { const l = $$('.fs li a').filter((a) => a.host === location.host && a.pathname.startsWith('/watch/')); any.addEventListener('click', () => { any.href = l[Math.floor(Math.random() * l.length)].href; count('Film: choose one for me'); }); }
  if (calm || !window.IntersectionObserver) return;
  /* one scene without sound, once, when the window is in front of somebody */
  const move = (a) => { if (box?.open || a.dataset.seen) return; let v = a.querySelector('video'); if (!v) { v = Object.assign(d.createElement('video'), { muted: true, playsInline: true, src: a.dataset.first }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; a.querySelector('img').after(v); v.addEventListener('playing', () => a.classList.add('on')); v.addEventListener('ended', () => { a.dataset.seen = 1; }); } v.play().catch(() => {}); };
  const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) move(x.target); else x.target.querySelector('video')?.pause(); }), { threshold: .75 });
  $$('.fh-look').forEach((a) => io.observe(a));
  $$('.fs a[data-first]').forEach((a) => { const on = () => { delete a.dataset.seen; move(a); }, off = () => { a.querySelector('video')?.pause(); a.classList.remove('on'); }; a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on()); a.addEventListener('pointerleave', off); a.addEventListener('focus', on); a.addEventListener('blur', off); });
})();
