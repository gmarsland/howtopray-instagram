/* One question at a time. The answers are never sent and never kept. */
{
const main = document.getElementById('main'), box = main.querySelector('.quiz'), sec = box.closest('section'), all = [...box.querySelectorAll('fieldset.q')], wins = [...main.querySelectorAll('.q-wins>i')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, count = (n) => window.va?.('event', { name: n });
const make = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
let at = 0; const top = () => sec.getBoundingClientRect().top;
const go = (i, move = true) => { at = i; all.forEach((q, n) => q.classList.toggle('q-here', n === i)); wins.forEach((w, n) => w.classList.toggle('now', n === i)); if (!move) return; if (top() < 0 || top() > innerHeight * .5) sec.scrollIntoView({ behavior: 'auto' }); const l = all[i].querySelector('legend'); l.tabIndex = -1; l.style.outline = 'none'; l.focus({ preventScroll: true }); };
/* first the question; how to do it together comes after it */
const after = [...box.children].filter((x) => !x.matches('fieldset')); after.forEach((x) => box.append(x));
all.forEach((q, i) => { const last = i === all.length - 1, p = make(`<p class="q-on" hidden><button type="button" class="btn navy">${last ? 'See the morning' : 'Next question'}</button></p>`); q.append(p);
  q.addEventListener('change', () => { p.hidden = false; wins[i].classList.add('on'); if (all.every((x) => x.querySelector('input:checked'))) { main.classList.add('q-dawn'); if (!main.dataset.done) { main.dataset.done = 1; count('Quiz: all the windows are lit'); } } if (i === 0) count('Quiz: first answer'); const r = p.getBoundingClientRect(); if (main.classList.contains('q-one') && r.bottom > innerHeight) scrollBy({ top: Math.min(r.bottom - innerHeight + 16, q.getBoundingClientRect().top - (wins[0].closest('.q-wall').offsetHeight + 10)), behavior: calm ? 'auto' : 'smooth' }); });
  p.firstChild.addEventListener('click', () => { if (!last) return go(i + 1); const n = sec.nextElementSibling; main.classList.add('q-dawn'); n.tabIndex = -1; n.style.outline = 'none'; n.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); n.focus({ preventScroll: true }); }); });
const show = make('<p><button type="button" class="q-all">Show all the questions on one page</button></p>'); box.append(show);
show.firstChild.addEventListener('click', () => { main.classList.remove('q-one', 'q-go'); show.remove(); all[0].scrollIntoView({ behavior: 'auto', block: 'center' }); });
main.classList.add('q-one'); go(0, false); if (!calm) requestAnimationFrame(() => main.classList.add('q-go'));
/* somebody came back with the back button: the lights are on where the answers are */
addEventListener('pageshow', () => { all.forEach((q, i) => { if (q.querySelector('input:checked')) { wins[i].classList.add('on'); q.querySelector('.q-on').hidden = false; } }); const n = all.findIndex((q) => !q.querySelector('input:checked')); if (n > 0) go(n, false); });
}
