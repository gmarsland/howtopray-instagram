/* /send: one quiet line, "Add a little film". It opens a row of films for the person who was chosen, and the letter then carries the film's link. Names and films stand after the # and are never sent to us. */
import { clean } from './names.js';
{
const CLIPS = __CLIPS__, WHO = __WHO__, dir = '/films/letter-v1/', base = 'https://howtoprayforthesickandexpectamiracle.com/for-you/';
const box = document.querySelector('.l-box .wrap'), name = document.getElementById('l-name');
if (box && name) {
  const now = () => document.querySelector('.l-here').id, count = n => window.va?.('event', { name: n }); let film = '', shown = '';
  const add = document.createElement('div'); add.className = 'f-add';
  add.innerHTML = `<button type="button" class="f-open" aria-expanded="false" aria-controls="f-row"><span class="f-fan" aria-hidden="true"></span><span class="f-say">Add a little film <small>(if you like)</small></span></button><div id="f-row" hidden><p class="f-how">Five seconds, with a song. They open it like a letter. Press a film to see it.</p><div class="f-list" role="group" aria-label="Little films"></div><div class="f-see" hidden><div class="f-screen"><video playsinline preload="none" tabindex="-1"></video><p class="f-q"></p><p class="f-a"></p></div><div><p class="f-in" role="status"></p><p class="f-acts"><button type="button" class="btn line f-again">Play it again</button> <button type="button" class="btn line f-out">Take it out</button></p></div></div></div>`;
  box.append(add); const q = s => add.querySelector(s), open = q('.f-open'), row = q('#f-row'), list = q('.f-list'), see = q('.f-see'), v = q('video'), screen = q('.f-screen');
  const enc = s => encodeURIComponent(s.replace(/’/g, "'")).replace(/%20/g, '+').replace(/[!'()*.]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  /* the letter, as send.js wrote it, with the film's link in place of its own */
  const letter = () => { const s = document.querySelector('.l-here'), p = s.querySelector('.msg'); p.style.removeProperty('--film'); p.classList.toggle('f-with', !!film); if (!film) return;
    const n = clean(name.value), f = clean(document.getElementById('l-from')?.value || ''), url = `${base}${WHO[s.id].page}/${film}${f ? `#${n ? `to=${enc(n)}&` : ''}from=${enc(f)}` : n ? '#' + enc(n) : ''}`; let t = p.textContent.replace(/https:\S+$/, url); const typed = name.value.trim(); if (n && t.startsWith(typed)) t = n + t.slice(typed.length); p.textContent = t; p.style.setProperty('--film', `url(${dir}${film}-small-v1.webp)`);
    s.querySelectorAll('.sendrow a').forEach(a => a.setAttribute('href', a.getAttribute('href').replace(/((?:text|body)=).*$/, (m, k) => k + encodeURIComponent(p.textContent)))); };
  let on1 = false, seen = false; const rest = () => document.documentElement.classList.toggle('f-busy', on1 || (seen && !row.hidden)), busy = on => { on1 = on; rest(); };          /* the candle rests while somebody chooses a film, and whenever the open films are on the screen */
  const again = () => name.dispatchEvent(new Event('input', { bubbles: true }));          /* send.js writes its own words first, then letter() runs */
  const fan = () => { q('.f-fan').innerHTML = film ? `<img src="${dir}${film}-small-v1.webp" alt="">` : WHO[now()].clips.slice(0, 3).map(c => `<img src="${dir}${c}-small-v1.webp" alt="">`).join(''); q('.f-say').innerHTML = film ? 'Your little film is in the letter' : 'Add a little film <small>(if you like)</small>'; };
  const fill = () => { shown = now(); list.innerHTML = WHO[shown].clips.map(c => `<button type="button" aria-pressed="${c === film}" data-c="${c}"><img src="${dir}${c}-small-v1.webp" alt="" width="240" height="427"><span>${CLIPS[c].q} <b>${CLIPS[c].a}</b></span></button>`).join(''); list.scrollLeft = 0; };
  const take = c => { film = c; v.pause(); see.hidden = !c; list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); fan(); again(); };
  const play = () => { screen.classList.remove('said'); v.currentTime = 0; v.play().catch(() => {}); };
  open.onclick = () => { const on = row.hidden; row.hidden = !on; busy(on); open.setAttribute('aria-expanded', on); if (on) { if (shown !== now()) fill(); count('Send: films opened'); } else v.pause(); };
  const show = c => { take(c); screen.classList.toggle('low', !!CLIPS[c].low); q('.f-q').textContent = CLIPS[c].q; q('.f-a').textContent = CLIPS[c].a; q('.f-in').textContent = 'This film is in your letter now.'; v.poster = `${dir}${c}-first-v1.webp`; v.src = `${dir}${c}-v1.mp4`; };
  list.onclick = e => { const b = e.target.closest('button'); if (!b) return; count('Send: film ' + b.dataset.c); show(b.dataset.c); play(); if (matchMedia('(max-width: 60rem)').matches) see.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  v.ontimeupdate = () => screen.classList.toggle('said', v.currentTime > 2.25); q('.f-again').onclick = play;
  q('.f-out').onclick = () => { take(''); q('.f-in').textContent = ''; open.focus(); };
  const other = () => { if (film && !WHO[now()].clips.includes(film)) take(''); else again(); fan(); if (!row.hidden) fill(); };
  document.addEventListener('change', e => { if (e.target.name === 'l-who') other(); });          /* on the document: send.js, which listens lower down, has chosen the letter by then */ addEventListener('hashchange', other); document.addEventListener('input', e => { if (e.target.matches('#l-name, #l-from')) letter(); }); fan();
  document.addEventListener('click', e => { const b = film && e.target.closest('.l-here .sendrow :is(a, button)'); if (b) busy(false); if (b) count(`Send: ${film}, ${{ h: 'WhatsApp', s: 'text', m: 'email' }[(b.getAttribute('href') || '')[0]] || 'copy'}`); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; rest(); }).observe(add);
  /* from the end of a letter: the same film is chosen already */
  const same = new URLSearchParams(location.search).get('film');
  if (same && WHO[now()].clips.includes(same)) { open.click(); show(same); list.querySelector(`[data-c="${same}"]`).scrollIntoView({ block: 'nearest', inline: 'center' }); let n = 0; const stop = () => { n = 9; }, there = () => { if (n++ > 7) return; box.querySelector('.l-n').scrollIntoView({ behavior: 'instant' }); setTimeout(there, 90); };          /* send.js glides to its own place first: stay here for the first moment, until a finger or a key says otherwise */
    ['touchstart', 'wheel', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, stop, { once: true, passive: true })); document.readyState === 'complete' ? there() : addEventListener('load', there); }
}
}
