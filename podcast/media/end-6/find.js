/* The one search of both websites, "What are you looking for?" (25 December 2026). No outside code, no server: the list is a file, and what a
   person types never leaves the page. Any element with data-find-open opens it, and so does the / key.
   On another website set window.findFrom = 'https://jesusisthehealer.shop' for the list, and window.findMark = 'book-site' for the count of links.
   Colours: --fd-bg --fd-ink --fd-soft --fd-line --fd-gold --fd-btn --fd-btn-ink. */
(function () {
  'use strict';
  var FROM = window.findFrom || '', MARK = window.findMark || 'label', LIST = null, box = null, input, out, said, before, asked = 0;
  var KIND = { pray: 'Pray, free', read: 'Read, free', hear: 'Hear, free', watch: 'Watch, free', wear: 'In the shop', buy: 'To buy', help: 'Help', church: 'For churches' };
  // what most people come for, shown before anything is typed (names in the list)
  var FIRST = ['A free prayer for tonight', 'The whole shop', 'The audiobook, free', 'The book, every edition', 'The podcast, free', 'For your church', 'Where is my order?', 'Who is Jesus?'];
  // words of fear and grief: the prayer comes first, and nothing that is sold is shown
  var HARD = /\b(afraid|scared|terrified|fright\w*|panic\w*|anxi\w*|dying|die|died|dead|death|funeral|grie\w*|widow\w*|passed away|miscarr\w*|stillb\w*|terminal|palliative|hospice|cancer|tumou?r|chemo\w*|icu|intensive care|coma|stroke|hopeless|no hope|lonely|alone|depress\w*|despair|suicid\w*|kill myself|end it|end my life|self.?harm|hurt myself|want to die|give up|help me|abuse\w*|emergency)\b/i;
  var DANGER = /suicid|(kill|killing|hurt|hurting|harm|harming|cut|cutting) my ?self|(end|ending) it all|(end|ending|take|taking) my (own )?life|self.?harm|(want to|wanna|ready to) die|wish (i|that i) (was|were) dead|better off dead|(don.?t|do not) want to (live|be alive|be here|wake up)|(can.?t|cannot) go on|no reason to live|overdose|quiero morir|no quiero vivir|matarme|quitarme la vida|quero morrer|n[a\u00e3]o quero (mais )?viver|me matar|tirar a minha vida/i, going = null;
  // somebody has died: words for the person who is left, never a page about somebody who is sick
  var GONE = /\b(died|dead|death|funeral|burial|buried|cremat\w*|grie[fv]\w*|mourn\w*|widow\w*|passed (away|on)|miscarr\w*|stillb\w*|lost (my|our|her|his|a|the) (\w+ )?(mum|mom|mother|dad|father|wife|husband|son|daughter|child|baby|brother|sister|friend|partner|gran\w*|nan\w*|uncle|aunt\w*|cousin|twins?))\b/i, FORGONE = ['Somebody I love has died', 'For someone who is grieving', 'Awake in the night', 'For a broken heart', 'When you feel alone'], FORDANGER = ['A free prayer for tonight', 'Awake in the night', 'When you feel alone', 'In the darkest valley'];
  var SMALL = /^(a|an|the|i|is|my|me|to|for|of|on|in|and|do|does|how|what|where|can|you|your|with|it|am|are|have|need|want|get|some|who|has|had|have|been|there|this|that|we|he|she)$/;
  // somebody close is ill, and nothing was said of a gift or a thing to buy: the same
  var ILL = /\b(sick|ill|illness|unwell|hospital|surger\w*|operation|diagnos\w*|pain|disease)\b/i, THING = /\b(gifts?|present|puzzles?|jigsaw|shirts?|t-?shirts?|hoodies?|jumpers?|cards?|buy|mugs?|blankets?|books?|audiobook|kindle|course|podcast|app|shop|poster|candle|journal|calendar|sign|church|film|kit)\b/i;
  function count(n) { try { window.va('event', { name: n }); } catch (e) { /* the page works without it */ } }
  function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019']/g, '').replace(/t[ -]?shirts?/g, 'tshirt').replace(/[^a-z0-9]+/g, ' ').trim(); }
  // one letter wrong, missing, or changed about
  function near(a, b) {
    if (a.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
    var i = 0, j = 0, m = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++m > 1) return false;
      if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return m + (a.length - i) + (b.length - j) <= 1;
  }
  function hit(t, words) { var best = 0; for (var i = 0; i < words.length; i++) { var w = words[i], v = w === t ? 3 : (t.length > 1 && w.indexOf(t) === 0) || (w.length > 3 && t === w + 's') ? 2 : near(t, w) ? 1 : 0; if (v > best) best = v; } return best; }
  function search(q) {
    if (!LIST) { var bad = DANGER.test(q.replace(/\u2019/g, "'")), low = bad || HARD.test(q) || ILL.test(q), at = 'https://howtoprayforthesickandexpectamiracle.com/'; return { list: low ? [['A free prayer for tonight', at + 'pray#tonight', 'pray'], ['Awake in the night', at + 'night', 'pray']] : [], hard: low, danger: bad }; }
    var named = function (l) { return l.map(function (n) { return LIST.filter(function (x) { return x[0] === n; })[0]; }).filter(Boolean); };
    var all = plain(q).split(' ').filter(Boolean), ts = all.filter(function (t) { return !SMALL.test(t); }); if (!ts.length) ts = all;
    var danger = DANGER.test(q.replace(/\u2019/g, "'")), gone = !danger && GONE.test(q) && !/dead sea|(raises?|raised|raising|from) the dead|dead to life/i.test(q), thing = THING.test(q), hard = danger || HARD.test(q) || (ILL.test(q) && !thing), hits = [];
    if (danger || gone) { var few = named(danger ? FORDANGER : FORGONE); if (few.length) return { list: few, hard: true, danger: danger }; }
    // a word that nearly fits counts only when no name or word fits it well
    var loose = {}; ts.forEach(function (t) { loose[t] = !LIST.some(function (x) { return hit(t, x.n) > 1 || hit(t, x.w) > 1; }); });
    LIST.forEach(function (x, i) {
      if (hard && (x[2] === 'wear' || x[2] === 'buy') && (danger || !thing || !/^Gifts for/.test(x[0]))) return;
      var s = 0, n = 0; ts.forEach(function (t) { var a = hit(t, x.n), b = hit(t, x.w); if (!loose[t]) { a = a > 1 ? a : 0; b = b > 1 ? b : 0; } var v = Math.max(a * 2.2, b); if (v) { n++; s += v; } });
      if (n && (n === ts.length || (n / ts.length >= 0.5 && s >= 3) || hard)) hits.push([s + (n === ts.length ? 6 : 0) + (x[2] === 'wear' && x[1].indexOf('?g=') > 0 ? 0 : 0.6) - i / 1000, x]);
    });
    hits.sort(function (a, b) { return b[0] - a[0]; });
    // the first find is a prayer, and nobody asked for a thing: then nothing that is sold stands under it
    if (!thing && hits.length && hits[0][1][2] === 'pray') hits = hits.filter(function (h) { return h[1][2] !== 'wear' && h[1][2] !== 'buy'; });
    var r = hits.map(function (h) { return h[1]; }).slice(0, hard ? 6 : 12), p = LIST[0];
    if (hard) { r = r.filter(function (x) { return x !== p; }); r.unshift(p); }
    return { list: r, hard: hard, danger: danger };
  }
  function mark(u) {
    var a = u.split('#'), here = a[0].indexOf(location.origin) === 0; if (here) return a[0].slice(location.origin.length) + (a[1] ? '#' + a[1] : '');
    return a[0] + (a[0].indexOf('?') > 0 ? '&' : '?') + 'utm_source=' + MARK + '&utm_medium=search' + (a[1] ? '#' + a[1] : '');
  }
  function row(x) { var li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span'); a.href = mark(x[1]); b.textContent = x[0]; s.textContent = KIND[x[2]] || ''; s.className = 'fd-' + x[2]; a.appendChild(b); a.appendChild(s); a.setAttribute('data-found', x[1].replace(/^https:\/\/[^/]+/, '').replace(/\?.*/, '')); li.appendChild(a); return li; }
  // somebody who does not want to live: a person who listens, at any hour, before anything else. Numbers read on their own pages on 25 December 2026 (Lifeline, 1737, 988, Samaritans)
  var LISTEN = [['Australia', 'Lifeline', '13 11 14', '000'], ['New Zealand', 'Call or text', '1737', '111'], ['United States and Canada', 'Call or text', '988', '911'], ['United Kingdom', 'Samaritans', '116 123', '999'], ['Ireland', 'Samaritans', '116 123', '112']];
  function home() {
    var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* then every country is shown */ }
    return /^Australia\//.test(z) ? 0 : /^Pacific\/(Auckland|Chatham)$/.test(z) ? 1 : /^(US|Canada)\/|^Pacific\/Honolulu$|^America\/(New_York|Detroit|Kentucky|Indiana|Chicago|Menominee|North_Dakota|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Nome|Adak|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Moncton|St_Johns|Regina|Whitehorse|Yellowknife|Iqaluit)/.test(z) ? 2 : /^Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$/.test(z) ? 3 : z === 'Europe/Dublin' ? 4 : -1;
  }
  // the same card in the search and in the menu of the book website: it brings its own colours, so that it can be read on every ground
  var CARD = '.fd-help.fd-help{margin:.2rem 0 .8rem;padding:.8rem 1rem;border:0;border-radius:10px;background:#f5f0e4;color:#13233f}.fd-help p{margin:0;color:#13233f}.fd-help .fd-c{margin:.8rem 0 .3rem;font-weight:700}.fd-help .fd-t{display:flex;flex-wrap:wrap;gap:.5rem}.fd-help .fd-t a{display:inline-flex;align-items:center;min-height:48px;padding:.4rem 1rem;border-radius:8px;background:#13233f;color:#f5f0e4;font-weight:700;font-size:1.15rem;line-height:1.3;text-decoration:none}.fd-help .fd-t .fd-sos{background:none;color:#13233f;border:2px solid #13233f}.fd-help a:focus-visible,.fd-help summary:focus-visible{outline:3px solid #8a5f00;outline-offset:2px}.fd-help summary{min-height:48px;display:flex;align-items:center;cursor:pointer;color:#13233f;text-decoration:underline;text-underline-offset:4px}';
  function listen(note) {
    if (note.querySelector('.fd-t')) return;
    note.classList.add('fd-help'); if (!document.getElementById('fd-card')) { var st = document.createElement('style'); st.id = 'fd-card'; st.textContent = CARD; document.head.appendChild(st); }
    var at = home(), line = function (c) { return '<p class="fd-c">' + c[0] + '</p><p class="fd-t"><a href="tel:' + c[2].replace(/ /g, '') + '">' + c[1] + ' ' + c[2] + '</a><a class="fd-sos" href="tel:' + c[3] + '">In danger: ' + c[3] + '</a></p>'; };
    note.innerHTML = '<p>You matter to God. Please talk to a person now. They listen at any hour, and they will not be shocked.</p>' + (at < 0 ? '' : line(LISTEN[at])) + '<details' + (at < 0 ? ' open' : '') + '><summary>' + (at < 0 ? 'Choose your country' : 'Another country') + '</summary>' + LISTEN.filter(function (c, i) { return i !== at; }).map(line).join('') + '<p class="fd-t" style="margin-top:.8rem"><a href="https://findahelpline.com" rel="noopener">Every other country</a></p></details>';
  }
  function show() {
    if (!LIST && !search(input.value).danger) return; var q = input.value.trim(), r, note = box.querySelector('.fd-note'); note.hidden = true;
    if (!q) r = { list: FIRST.map(function (n) { return LIST.filter(function (x) { return x[0] === n; })[0]; }).filter(Boolean) };
    else r = search(q);
    if (r.danger) { note.hidden = false; listen(note); }
    var none = q && !r.list.length; if (none) r.list = [LIST[0]].concat(LIST.filter(function (x) { return x[0] === 'The whole shop' || x[0] === 'Write to us'; }));
    out.textContent = ''; r.list.forEach(function (x) { out.appendChild(row(x)); });
    box.querySelector('.fd-h').textContent = !q ? 'What people often look for' : none ? 'Nothing has that name here. Perhaps one of these?' : r.hard ? 'Start here' : 'Found';
    clearTimeout(asked); asked = setTimeout(function () { said.textContent = !q ? '' : r.danger ? 'There are people to ring now, at the top of the list.' : none ? 'Nothing found. Three other places are listed.' : r.list.length + (r.list.length === 1 ? ' place found.' : ' places found.'); if (none) count('Search: nothing found'); }, 700);
  }
  function build() {
    var st = document.createElement('style');
    st.textContent = 'dialog.fd{--b:var(--fd-bg,#13233f);--i:var(--fd-ink,#f5f0e4);--s:var(--fd-soft,#d9d2c0);--l:var(--fd-line,#31497c);--g:var(--fd-gold,#f0d896);border:0;padding:0;margin:0 auto;top:0;width:min(44rem,100vw);max-width:none;max-height:100dvh;background:var(--b);color:var(--i);font:400 1.1rem/1.4 Carlito,Calibri,sans-serif;box-shadow:0 30px 90px rgba(4,10,24,.5);border-radius:0 0 18px 18px;overflow:hidden}' +
      'dialog.fd[open]{display:flex;flex-direction:column}dialog.fd::backdrop{background:rgba(6,13,28,.6)}.fd-top{padding:1.1rem 1.1rem .8rem}.fd-row{display:flex;align-items:center;justify-content:space-between;gap:1rem}.fd label{font:700 1.5rem/1.15 Gelasio,Georgia,serif;color:var(--g)}' +
      '.fd input{box-sizing:border-box;width:100%;margin-top:.7rem;min-height:56px;padding:.6rem 1rem;border:2px solid var(--g);border-radius:10px;background:#f5f0e4;color:#13233f;font:400 1.2rem/1.3 Carlito,Calibri,sans-serif;-webkit-appearance:none;appearance:none}.fd input::placeholder{color:#5a6275}.fd input:focus-visible{outline:3px solid var(--i);outline-offset:2px}' +
      '.fd-x{flex:none;width:48px;height:48px;border:0;border-radius:50%;background:none;color:var(--i);cursor:pointer;display:grid;place-items:center}.fd-x:hover{background:var(--l)}.fd-in{overflow-y:auto;overscroll-behavior:contain;padding:0 1.1rem 1.4rem}.fd .fd-h{margin:.4rem 0 .2rem;font:700 1rem/1.3 Carlito,Calibri,sans-serif;color:var(--s)}.fd ul{list-style:none;margin:0;padding:0}' +
      '.fd li a{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.1rem 1rem;min-height:52px;padding:.55rem .3rem;border-bottom:1px solid var(--l);color:var(--i);text-decoration:none}.fd li a:hover b{text-decoration:underline;text-underline-offset:4px}.fd li b{font:500 1.2rem/1.3 Gelasio,Georgia,serif}.fd li span{color:var(--s);font-size:1rem}.fd li .fd-pray{color:var(--g)}' +
      '.fd :focus-visible{outline:3px solid var(--g);outline-offset:2px}.fd-said{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
      '@media (max-width:26rem){.fd label{font-size:1.3rem}}@media (prefers-reduced-motion:no-preference){dialog.fd[open]{animation:fd-in .32s cubic-bezier(.22,.7,.2,1)}@keyframes fd-in{from{transform:translateY(-24px);opacity:0}}}@media print{dialog.fd{display:none}}';
    document.head.appendChild(st);
    box = document.createElement('dialog'); box.className = 'fd'; box.setAttribute('aria-labelledby', 'fd-l');
    box.innerHTML = '<form class="fd-top" role="search" method="dialog"><div class="fd-row"><label id="fd-l" for="fd-q">What are you looking for?</label><button type="button" class="fd-x" aria-label="Close the search"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<input id="fd-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="80" placeholder="A prayer, a T-shirt, my order"></form><div class="fd-in"><div class="fd-note" hidden></div><p class="fd-h">One moment.</p><ul></ul></div><p class="fd-said" role="status"></p>';
    document.body.appendChild(box); input = box.querySelector('input'); out = box.querySelector('ul'); said = box.querySelector('.fd-said');
    box.querySelector('.fd-x').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); var a = e.target.closest('[data-found]'); if (a) { e.stopPropagation(); count('Search: went to ' + a.getAttribute('data-found')); if (a.getAttribute('href').split('#')[0].split('?')[0] === location.pathname) box.close(); } });
    box.addEventListener('close', function () { input.value = ''; var b = [before].concat([].slice.call(document.querySelectorAll('.menubtn, [data-find-open]'))).filter(function (x) { return x && x.isConnected && x !== document.body && x.getClientRects().length; })[0]; if (b) b.focus({ preventScroll: true }); });
    input.addEventListener('input', show);
    box.addEventListener('keydown', function (e) {
      var ls = [].slice.call(out.querySelectorAll('a')), at = ls.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (ls[at + 1] || ls[0] || input).focus(); } else if (e.key === 'ArrowUp' && at >= 0) { e.preventDefault(); (ls[at - 1] || input).focus(); }
    });
    box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var n = box.querySelector('.fd-note'), a = n.hidden ? out.querySelector('a') : null; if (!n.hidden) { n.querySelector('a').focus(); return; } if (a && input.value.trim()) a.click(); });
  }
  function load() {
    if (LIST || going) return going || Promise.resolve(LIST);
    return going = fetch(FROM + '/find.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { going = null; LIST = d.map(function (x) { x.n = plain(x[0]).split(' '); x.w = plain(x[3] || '').split(' '); return x; }); if (box) show(); return LIST; }).catch(function () { going = null; if (box && !search(input.value).danger) box.querySelector('.fd-h').textContent = 'The list did not come. Please try again.'; });
  }
  function open(from) { if (!box) build(); before = from || document.activeElement; if (!box.open) box.showModal(); input.focus(); if (LIST) show(); else load(); count('Search: opened'); }
  // for a page that draws its own box: lpFind.load().then(function () { lpFind.search('my son is sick').list }) gives rows of [name, address, kind, words]
  window.lpFind = { load: load, search: search, open: open, mark: mark, kinds: KIND, listen: listen, ready: function () { return !!LIST; } };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-find-open]'); if (b) { e.preventDefault(); open(b); } });
  document.addEventListener('keydown', function (e) { if (window.findKey === false || e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || document.querySelector('dialog[open]')) return; e.preventDefault(); open(); });
}());
