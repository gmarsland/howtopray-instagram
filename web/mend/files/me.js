// "It is me" or "It is somebody I love": the prayer changes its words, and nothing is kept or sent.
{
const f = document.querySelector('.mn-who'), me = document.getElementById('prayer-me'), them = document.getElementById('prayer'), who = document.querySelector('.who'), self = document.querySelector('[data-self]');
if (f && me && them && who) {
  const show = () => { const k = f.querySelector('input:checked').value === 'me'; me.hidden = !k; them.hidden = k; who.hidden = k; who.style.display = k ? 'none' : ''; };
  f.hidden = false; if (self) self.hidden = true; f.addEventListener('change', () => { show(); window.va?.('event', { name: 'Prayer page: ' + f.querySelector('input:checked').value }); }); show();
}
}
