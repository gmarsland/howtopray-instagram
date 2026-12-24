/* One light, passed on. The names are in the part of the address after #, which a browser never sends to a website.
   They are taken out of the address at once (see the first line in <head>) and kept only in this tab. */
{
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clean = s => (s || '').replace(/[^\p{L}\p{M}'’\- ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
let raw = ''; try { raw = sessionStorage.light || ''; } catch (e) {}
const q = new URLSearchParams(raw || window.__light || ''), cap = (x) => x && x.replace(/^\p{Ll}/u, (c) => c.toUpperCase()), to = cap(clean(q.get('to'))), from = cap(clean(q.get('from'))), n = Math.min(81, Math.max(1, parseInt(q.get('n'), 10) || 1));
const count = x => window.va?.('event', { name: x });
if (to || from) $('#pl-h').textContent = `${from || 'Somebody'} is praying for you${to ? ', ' + to : ''}`;
if (to) { document.querySelectorAll('.pl-you').forEach(b => b.textContent = to); const g = $('#pl-glass'); g.textContent = to; g.style.setProperty('--n', Math.max(6, ...to.split(/[ -]/).map(w => w.length + 1))); }
else { $('#prayer h2').textContent = 'This is the prayer'; }
const nth = k => k + (k % 100 > 10 && k % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th');
if (n > 1) { const f = $('#pl-far'); f.textContent = `Somebody told somebody. Yours is the ${nth(n)} window.`; f.hidden = false; }
setTimeout(() => $('#pl-mine').classList.add('on'), calm ? 0 : 900);
/* the next window */
const form = $('#pl-form'), name = $('#pl-name'), win = $('#pl-theirs'), box = $('#pl-send'), go = $('#pl-go');
const size = () => name.style.setProperty('--n', Math.max(8, name.value.length || 10));
const text = who => { const p = new URLSearchParams(); if (who) p.set('to', who); if (to) p.set('from', to); p.set('n', n + 1);
  return `${who ? who + ', ' : ''}I heard you are not well, and I am praying for you today. I thought you might like this: https://howtoprayforthesickandexpectamiracle.com/for-you#${p.toString().replace(/\+/g, '%20')}`; };
const write = () => { size(); const who = clean(name.value), t = text(who); $('#pl-msg').textContent = t.replace(/https:\S+/, 'howtoprayforthesickandexpectamiracle.com/for-you'); $('#pl-msg').dataset.t = t; $('#pl-wa').href = 'https://wa.me/?text=' + encodeURIComponent(t); $('#pl-sms').href = 'sms:?&body=' + encodeURIComponent(t); };
name.addEventListener('input', write); write();
form.addEventListener('submit', e => { e.preventDefault(); if (!clean(name.value)) { name.focus(); return; } name.blur(); win.classList.add('on'); count('Light: next window'); setTimeout(() => { go.hidden = true; box.hidden = false; box.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }, calm ? 0 : 1300); });
box.addEventListener('click', e => { const b = e.target.closest('a,button'); if (!b) return; count('Light: passed on'); if (b.id === 'pl-copy') navigator.clipboard?.writeText($('#pl-msg').dataset.t).then(() => { b.textContent = 'Copied. Paste it in your message.'; }); });
}
