// On Etsy's page of drafts: await __run(jobs, base) opens each draft, puts in our pictures and the video, takes out the
// pictures that Fourthwall sent, sets materials, section and prices that keep 40 percent after Etsy's fees, and saves the draft.
// It never publishes. window.__E holds what was done; window.__halt = true stops it after the piece in hand.
(() => {
const zz = window.__zz = m => new Promise(r => setTimeout(r, m));
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const val = window.__val = (e, v) => {
  const P = e.tagName == 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(e, v);
  for (const t of ['input', 'change', 'blur']) e.dispatchEvent(new Event(t, { bubbles: true }));
};
const dlg = window.__dlg = () => $$('[role=dialog],dialog').filter(d => d.getBoundingClientRect().height > 0).pop();
const media = () => $$('#field-listingImages [aria-roledescription=sortable]');
const ids = window.__src = () => media().map(x => (x.querySelector('img')?.src || '').split('/').pop().slice(10, 24));

window.__open = async id => {
  const link = () => $$('a').find(a => (a.getAttribute('href') || '').includes('listing-editor/edit/' + id));
  let a;
  for (let i = 0; i < 50 && !(a = link()); i++) await zz(400);          // the list needs a moment after a save
  if (a) a.click();
  else { history.pushState({}, '', '/your/shops/me/listing-editor/edit/' + id); dispatchEvent(new PopStateEvent('popstate', { state: {} })); }
  for (let i = 0; i < 75; i++) {
    await zz(400);
    if (location.pathname.endsWith('/' + id) && document.querySelector('#field-description textarea')?.value) break;
  }
  await zz(1500);
  return document.querySelector('#field-title textarea,#field-title input')?.value;
};

window.__put = async list => {
  const dt = new DataTransfer();
  for (const [u, n, t] of list) {
    const b = await fetch(u).then(r => { if (!r.ok) throw new Error(r.status + ' ' + n); return r.blob(); });
    dt.items.add(new File([b], n, { type: t }));
  }
  const i = document.querySelector('#field-listingImages input[type=file]');
  i.files = dt.files;
  i.dispatchEvent(new Event('change', { bubbles: true }));
};

const takeOut = window.__takeOut = async i => {
  const h = media()[i].querySelector('[data-testid$=delete-button]');
  (h.shadowRoot?.querySelector('button') || h).click();
  await zz(800);
  const d = dlg(), b = d && $$('button', d).find(b => /^(Delete|Remove|Yes)/.test(b.innerText.trim()));
  if (b) { b.click(); await zz(700); }
};

window.__attr = async o => {
  const r = [];
  for (const [name, vals] of Object.entries(o)) {
    const f = $$('[id^=field-attributes-attribute-]').filter(e => /-\d+$/.test(e.id)).find(e => e.textContent.trim().toLowerCase().startsWith(name.toLowerCase()));
    if (!f) { r.push('none:' + name); continue; }
    for (const v of [].concat(vals)) {
      const s = $$('select', f).find(s => [...s.options].some(o => o.text.trim() == v));
      const l = $$('label', f).find(l => l.textContent.trim() == v), c = l && document.getElementById(l.htmlFor);
      const b = $$('button', f).find(b => b.textContent.trim() == v);
      if (s) { s.value = [...s.options].find(o => o.text.trim() == v).value; s.dispatchEvent(new Event('change', { bubbles: true })); }
      else if (c) { if (!c.checked) c.click(); }
      else if (b) b.click();
      else r.push('none:' + name + '>' + v);
      await zz(250);
    }
  }
  return r.join(' ');
};

window.__section = async n => {
  const s = () => document.querySelector('#field-sectionId select'), find = t => [...s().options].find(o => o.text.trim() == t);
  const o = find(n);
  s().value = (o || find('Add a section')).value;
  s().dispatchEvent(new Event('change', { bubbles: true }));
  if (o) return;
  await zz(900);
  const d = dlg();
  val(d.querySelector('input'), n);
  await zz(400);
  $$('button', d).find(b => b.innerText.trim() == 'Save').click();
  await zz(2500);
  if (s().selectedOptions[0].text.trim() != n) throw new Error('section ' + s().selectedOptions[0].text);
};

// Price of a size = its cost + one margin. At least 40 percent must stay after 13 percent of price and US$8 postage, and US$0.37.
window.__price = margin => {
  const L = $$('input[name^="variations.tables"][name$=".price"]'), S = L.length ? L : $$('#field-price input,input[name=price]');
  if (!S.length) throw new Error('no price');
  return S.map(e => {
    const p = +e.value, n = Math.max(Math.ceil(p - .001), Math.ceil((p - margin + 1.41) / .47));
    if (n != p) { e.focus(); val(e, n.toFixed(2)); e.blur(); }
    return p + '>' + n;
  }).join(' ');
};

window.__save = async () => {
  $$('button').find(b => b.innerText.trim() == 'Save changes' && b.getBoundingClientRect().height > 0).click();
  for (let i = 0; i < 60; i++) {
    await zz(500);
    if (/tools\/listings/.test(location.pathname)) return 'SAVED';
    const m = i > 5 && document.body.innerText.match(/Please fix[^\n]*\n[^]{0,160}/);
    if (m) return m[0].replace(/\n/g, ' ');
  }
  return 'not saved';
};

window.__do = async (j, base) => {
  const J = window.__J = { k: j.k, s: 'open' };
  try {
    const t = await window.__open(j.id);
    if (t != j.title) throw new Error('title: ' + t);
    J.s = 'pictures';
    while (ids().filter(Boolean).length + j.n > 20) await takeOut(ids().length - 1);     // Etsy holds 20
    const old = ids().filter(Boolean), had = ids().length;
    const L = Array.from({ length: j.n }, (_, i) => [`${base}pictures/${j.k}-${i + 1}.jpg`, `${j.k}-${i + 1}.jpg`, 'image/jpeg']);
    if (!ids().includes('')) L.push([`${base}video/${j.video}.mp4`, j.video + '.mp4', 'video/mp4']);
    await window.__put(L);
    let ok = 0;
    for (let i = 0; i < 150 && ok < 5; i++) { await zz(700); ok = ids().length >= had + L.length ? ok + 1 : 0; }
    if (ok < 5) throw new Error('uploaded ' + (ids().length - had) + ' of ' + L.length);
    J.s = 'old pictures';
    for (const o of old) { const i = ids().indexOf(o); if (i >= 0) await takeOut(i); }
    J.pics = ids().length;
    J.s = 'details';
    J.attr = await window.__attr(j.attr);
    await window.__section(j.section);
    if (j.margin) J.price = window.__price(j.margin);
    await zz(600);
    J.s = 'save';
    J.end = await window.__save();
    if (J.end != 'SAVED') throw new Error(J.end);
    await zz(2500);
    J.s = 'DONE';
  } catch (e) { J.err = e.message; }
  return J;
};

window.__run = async (jobs, base) => {
  window.__E = window.__E || [];
  for (const j of jobs) {
    if (window.__halt) break;
    const r = await window.__do(j, base);
    window.__E.push(r);
    if (r.err) break;               // look at it before going on
  }
  window.__J = 'END';
};
})();
