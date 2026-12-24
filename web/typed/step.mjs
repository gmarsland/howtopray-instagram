// A small slip in an address that somebody types from a film (25 December 2026, Round the clock desk). About 230 booked posts say "type this into your phone",
// and /Course, /the app, /prayers and /howtoprayforasickfriend all said "This page is not here". Now the page that is not here knows our addresses:
// the same letters open the page by itself; one or two wrong letters get a button that asks. Without a script the page is as it was.
// Counted as utm_source=typed, utm_medium=mended, utm_content=<the page they wanted>. What a person really typed is never put into a count.
// It must run after every step that writes a page, because it reads the sitemap; `wide` may stand after it.
import { readFileSync, writeFileSync } from 'node:fs';
const ALSO = ['/81', '/free', '/read', '/wear', '/grief', '/together', '/book', '/app', '/listen'];
const NAMES = {
  '/pray': 'prayer praying pray-now', '/course': 'class classes lesson lessons', '/church': 'churches pastor', '/start': 'begin', '/81': 'eighty-people line81',
  '/how-to-pray-for-a-sick-friend': 'friend sick-friend how-to-pray how-to-pray-for-the-sick how-to-pray-for-someone', '/someone-i-love-is-sick': 'sick someone-is-sick', '/prayer-for-my-sick-child': 'child children kid sick-child my-child',
  '/healing-scriptures': 'healing scriptures scripture verses bible', '/is-it-gods-will-to-heal-me': 'gods-will', '/read': 'chapter chapter-one first-chapter', '/night': 'sleep tonight awake cannot-sleep', '/grief': 'grieving loss funeral',
  '/prayer/before-an-operation': 'surgery operation', '/prayer/beside-a-hospital-bed': 'hospital', '/prayer/for-a-carer': 'carer caregiver', '/quizzes': 'quiz', '/watch': 'film movies videos video songs song', '/watch/the-full-movie': 'movie full-movie',
  '/40': 'forty forty-days 40-days', '/es': 'espanol spanish', '/pt': 'portugues portuguese', '/help': 'contact suicide crisis emergency i-want-to-die', '/about': 'graham',
};
// one word for each piece in a film; they live on the shop, and people mix the two websites up
const SHOP = 'elephant lift elevator ballpit balls gallery paintings hug roses waterfall teddy arcade skates disco scarf knitting parrot laundry greeting candle beanie socks blanket journal coaster calendar sheep cushion mat hem bowl crumbs mark sign'.split(' ');
export const page = function (L, N, S) {
  var d = document, l = location, path = l.pathname; try { path = decodeURIComponent(path); } catch (e) { /* as it stands */ }
  var key = function (s) { s = s.toLowerCase(); if (s.normalize) s = s.normalize('NFD'); return s.replace(/\.html?$/, '').replace(/[^a-z0-9]/g, ''); };
  var k = key(path), K = {}, E = {}, i, x; if (!k) return;
  for (i = 0; i < L.length; i++) K[key(L[i])] = L[i];
  for (i = 0; i < L.length; i++) { x = key(L[i].split('/').pop()); if (x.length > 3 && !K[x]) { if (E[x]) E[x] = '-'; else E[x] = L[i]; } }
  for (x in N) N[x].split(' ').forEach(function (w) { if (!K[key(w)]) E[key(w)] = x; });
  S.forEach(function (w) { if (!K[w] && !E[w]) E[w] = 'https://jesusisthehealer.shop/' + w; });
  var look = function (w) { var r = K[w] || E[w]; return r && r !== '-' ? r : ''; };
  var to = look(k) || (k.length > 3 && (look(k + 's') || (/s$/.test(k) && look(k.slice(0, -1))))) || '';
  var mark = function (p) { return '?utm_source=typed&utm_medium=mended&utm_content=' + p.replace(/^https?:\/\/[^/]+/, '').slice(1).replace(/\//g, '-'); };
  if (to) { if (to !== l.pathname) l.replace(to + (l.search || (to.charAt(0) === '/' ? mark(to) : '')) + l.hash); return; }
  // how many letters are wrong, missing, too many or have changed places
  var far = function (a, b) { var r = [], i, j; for (i = 0; i <= a.length; i++) { r[i] = [i]; for (j = 1; j <= b.length; j++) { r[i][j] = i ? Math.min(r[i - 1][j] + 1, r[i][j - 1] + 1, r[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[i][j] = Math.min(r[i][j], r[i - 2][j - 2] + 1); } } return r[a.length][b.length]; };
  if (k.length < 4 || k.length > 60) return;
  var best = k.length > 8 ? 3 : 2, near = '', two = false;
  [K, E].forEach(function (M) { for (var w in M) if (w.length > 3 && M[w] !== '-' && Math.abs(w.length - k.length) < best + 1) { var n = far(k, w); if (n < best) { best = n; near = M[w]; two = false; } else if (n === best && near && near !== M[w]) two = true; } });
  if (!near || two) return;
  var show = function () {
    var h = d.querySelector('main .lede'); if (!h) return;
    var name = near.split('/').pop().replace(/-/g, ' '), p = d.createElement('p'), a = d.createElement('a');
    h.textContent = 'One letter may be different. Did you mean this page?'; a.className = 'btn'; a.href = near + (near.charAt(0) === '/' ? mark(near) : ''); a.textContent = name.charAt(0).toUpperCase() + name.slice(1); p.style.marginTop = '1.2rem'; p.appendChild(a); h.parentNode.appendChild(p);
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', show); else show();
};
export default (get, root = '') => {
  const P = root + 'public/', fail = (m) => { console.log(`Typed: ${m} NOT FOUND`); };
  const L = [...new Set([...readFileSync(P + 'sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/[^/<]+(\/[^<]+)<\/loc>/g)].map((m) => m[1]).concat(ALSO))].filter((p) => !/^\/40\/\d/.test(p));
  if (L.length < 60) return fail('the addresses in the sitemap');
  const t = readFileSync(P + '404.html', 'utf8'), code = `<script>(${page})(${JSON.stringify(L)},${JSON.stringify(NAMES)},${JSON.stringify(SHOP)})</script>`;
  if (!t.includes('</head>') || !t.includes('class="lede"')) return fail('the page that is not here');
  writeFileSync(P + '404.html', t.replace('</head>', () => code + '</head>'));
  console.log(`Typed: the page that is not here knows ${L.length} addresses`);
};
