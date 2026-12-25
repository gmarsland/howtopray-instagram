/* The switch: a choice, remembered on this device only. On a page with two sides it turns the page over; elsewhere it opens the other page. */
{
const SAY = { es: [' · Para tu iglesia', 'Ahora esta página le habla a tu iglesia.', 'Ahora esta página te habla a ti.', 'Copiado', 'Ahora toca copiar'], pt: [' · Para a sua igreja', 'Agora esta página fala com a sua igreja.', 'Agora esta página fala com você.', 'Copiado', 'Agora toque em copiar'] }[(document.documentElement.lang || 'en').slice(0, 2)] || [' · For your church', 'This page now speaks to your church.', 'This page now speaks to you.', 'Copied', 'Now press copy'];
const root = document.documentElement, nav = document.querySelector('.side'), [me, church] = nav.querySelectorAll('a'), two = nav.hasAttribute('data-two'), said = nav.querySelector('.side-said'), title = document.title;
const keep = (k, v, s) => { try { s[k] = v; } catch {} }, count = (n) => window.va?.('event', { name: n });
const turn = (on, tell) => {
  root.classList.toggle('is-church', on); (on ? church : me).setAttribute('aria-current', 'true'); (on ? me : church).removeAttribute('aria-current');
  const h = document.querySelector('[data-side=church] h1'); document.title = on && h ? h.textContent.trim() + SAY[0] : title;
  /* the whole street puts its lights on */
  if (on) document.querySelectorAll('.st .s-w').forEach((w, i) => setTimeout(() => w.classList.add('on'), 300 + i * 350));
  if (tell) said.textContent = on ? SAY[1] : SAY[2];
};
if (two) turn(root.classList.contains('is-church'));
nav.addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const on = a === church; keep('side', on ? 'church' : 'me', localStorage); if (!a.hasAttribute('aria-current')) count(on ? 'Switch: my church' : 'Switch: me');
  if (!two) { if (a.hasAttribute('aria-current')) { e.preventDefault(); return; } if (location.hash.startsWith('#for=')) a.hash = location.hash; keep('flip', '1', sessionStorage); return; }
  e.preventDefault(); if (a.hasAttribute('aria-current')) return;
  history.pushState(null, '', a.href);
  if (document.startViewTransition && !document.hidden) document.startViewTransition(() => turn(on, true)); else turn(on, true);
});
if (two) addEventListener('popstate', () => { const q = new URLSearchParams(location.search).get('for'); keep('side', q === 'church' ? 'church' : 'me', localStorage); turn(q === 'church', true); });

/* words for the group's chat */
document.querySelectorAll('[data-chat]').forEach((b) => { const w = b.textContent; b.addEventListener('click', async () => { const p = b.closest('.side-chat').querySelector('.say-it'); try { await navigator.clipboard.writeText(p.textContent); b.textContent = SAY[3]; setTimeout(() => { b.textContent = w; }, 2500); count('Church side: copied'); } catch { const r = document.createRange(); r.selectNodeContents(p); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = SAY[4]; } }); });

const box = document.querySelector('.pastor');
if (box) {
  const name = box.querySelector('input'), text = box.querySelector('.say-it'), mail = box.querySelector('[data-mail]'), send = box.querySelector('[data-main]'), copy = box.querySelector('[data-copy]'), done = box.querySelector('[role=status]'), words = JSON.parse(box.dataset.words);
  let message = '';
  const put = () => {
    const n = name.value.trim().slice(0, 40), link = n ? words.link.replace('{church}', encodeURIComponent(n).replace(/'/g, '%27')) : words.linkNoName, t = n ? words.message : words.messageNoName;
    message = t.replace('{church}', n).replace('{link}', link);
    text.replaceChildren(...t.split(/(\{church\}|\{link\})/).map((x) => { if (x === '{church}') { const b = document.createElement('b'); b.textContent = n; return b; } if (x === '{link}') { const u = document.createElement('u'); u.textContent = link.replace('https://', ''); return u; } return x; }));
    mail.href = 'mailto:?subject=' + encodeURIComponent(words.subject) + '&body=' + encodeURIComponent(message);
  };
  name.addEventListener('input', put); put();
  if (navigator.share) { send.hidden = false; send.addEventListener('click', () => navigator.share({ text: message }).then(() => count('Pastor: sent'), () => {})); } else copy.setAttribute('data-main', '');
  mail.addEventListener('click', () => count('Pastor: email'));
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(message); count('Pastor: copied'); done.textContent = 'Copied. Now paste it into a message to your pastor.'; }
    catch { const r = document.createRange(); r.selectNodeContents(text); getSelection().removeAllRanges(); getSelection().addRange(r); done.textContent = 'The words are selected. Now press copy.'; }
  });
}
}
