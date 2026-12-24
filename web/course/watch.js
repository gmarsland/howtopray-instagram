{ const $ = s => document.querySelector(s), make = (t, o, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
  const paid = new URLSearchParams(location.search).get('session_id'), ask = () => location.hash.length > 1 ? { key: decodeURIComponent(location.hash.slice(1)) } : paid ? { session_id: paid } : null;
  const day = t => new Date(t).toLocaleString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }), say = t => $('#next').textContent = t;
  const video = $('#player video'); let list = [], playing = null, tries = 0, given = null;
  const get = async () => { const q = ask(); if (!q) return { ok: false, why: 'none' };
    try { return await (await fetch('/api/course/open', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q) })).json(); } catch { return { ok: false, why: 'later' }; } };
  const load = (l, at) => { playing = l.n; video.textContent = ''; video.src = l.video; if (l.captions) { video.crossOrigin = 'anonymous'; video.append(make('track', { kind: 'captions', srclang: 'en', label: 'English', src: l.captions })); }
    if (at) video.addEventListener('loadedmetadata', () => video.currentTime = at, { once: true }); };
  // What stands beside a lesson: its verse, its questions, more to try. Only an open lesson brings them.
  const part = (h, body, all) => make('section', { className: all ? 'all' : '' }, make('h3', { textContent: h }), ...body), rows = (tag, l) => [make(tag, {}, ...l.map(textContent => make('li', { textContent })))];
  const verse = ([v, ref]) => make('blockquote', {}, v, make('footer', { textContent: ref })), fold = (s, ...c) => make('details', {}, make('summary', { textContent: s }), ...c);
  const beside = w => $('#words').replaceChildren(...!w ? [] : [part('Your verse', [verse(w.verse)], true),
    ...w.steps ? [part('The nine steps', rows('ol', w.steps), true)] : [],
    part('Quick questions', w.quick.map(([q, a]) => fold(q, make('p', { textContent: a })))), part('Questions for your group', rows('ul', w.group)), part('More to try', rows('ul', given ? w.try.map(t => t.replace('Reply to the email with your link, and tell us.', 'Tell your church, or a friend.')) : w.try), true),
    ...w.stand ? [part('Healing scriptures to stand on', w.stand.map(([h, vs]) => fold(h, ...vs.map(verse))), true)] : []]);
  // The page of a lesson to print and write on: A4 for most of the world, US Letter for America.
  const us = /-(US|CA|MX|PH)$/.test(navigator.language || '');
  const page = (box, l, name) => { box.hidden = !l.page; if (!l.page) return box; const p = l.page, [first, other] = us ? [p.letter, p.a4] : [p.a4, p.letter], out = (href, o, ...c) => make('a', { href, target: '_blank', rel: 'noopener', ...o }, ...c);
    const no = l.n ? 'Lesson ' + l.n : 'the Welcome';
    box.replaceChildren(...name ? [make('h3', { textContent: name })] : [], out(first, {}, make('img', { src: p.picture, alt: 'The page for ' + no + ', in four parts: Look, Say, Do, Tell. Press to open it.', width: 780, height: 1103, loading: 'lazy' })),
      make('div', {}, ...name ? [] : [make('p', { textContent: 'Look, say, do, tell. Print it, write on it, and put it where you will see it. The part at the bottom is for you to give away.' })],
        out(first, { className: 'btn', textContent: 'Print the page' }), make('p', {}, out(other, { textContent: us ? 'For A4 paper' : 'For US Letter paper' })), make('p', { textContent: 'No printer? Read it on your phone. That is enough.' })));
    box.querySelector('.btn').setAttribute('aria-label', 'Print the page for ' + no); return box; };
  // What happened: kept in this browser only. Nothing is sent.
  const KEEP = 'course-what-happened', kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || []; } catch { return []; } };
  const store = l => { try { localStorage.setItem(KEEP, JSON.stringify(l)); return true; } catch { return false; } };
  const mine = n => { $('#did').dataset.n = n; $('#kept').textContent = ''; $('#mine').replaceChildren(...kept().map((x, i) => { const off = make('button', { type: 'button', textContent: 'Take this away' }); off.setAttribute('aria-label', 'Take away what you wrote on ' + x.day);
    off.addEventListener('click', () => { const l = kept(); l.splice(i, 1); store(l); mine(n); $('#kept').textContent = 'Taken away.'; $('#who').focus(); });
    return make('li', {}, make('b', { textContent: x.day + (x.n ? ', Lesson ' + x.n : ', Welcome') }), make('div', { textContent: x.who }), make('div', { textContent: x.saw }), off); }).reverse()); };
  $('#did').addEventListener('submit', e => { e.preventDefault(); const who = $('#who').value.trim(), saw = $('#saw').value.trim(), n = +$('#did').dataset.n; if (!who && !saw) return $('#who').focus();
    const ok = store([...kept(), { n, who, saw, day: new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long' }) }]); if (ok) { mine(n); e.target.reset(); } $('#kept').textContent = ok ? 'Kept, on this phone or computer only.' : 'This browser does not keep notes. Please write it on your page.'; });
  const play = l => { load(l); beside(l.words); $('#player').hidden = false; $('#now').textContent = (l.n ? 'Lesson ' + l.n + ': ' : 'Welcome: ') + l.title; $('#step').textContent = 'Your step: ' + STEPS[l.n][0]; page($('#sheet'), l); mine(l.n);
    $('#player').scrollIntoView({ block: 'start' }); video.play().catch(() => {}); };
  // The film's address works for some hours. When it has run out, a new one is fetched and the film goes on from the same place.
  let renewed = 0; video.addEventListener('error', async () => { if (playing === null || Date.now() - renewed < 30000) return; renewed = Date.now(); const at = video.currentTime, d = await get();
    const l = d.ok && d.lessons.find(x => x.n === playing && x.video); if (l) { list = d.lessons; load(l, at); video.play().catch(() => {}); } });
  const draw = d => { list = d.lessons; given = d.given || null;
    // A given place has no payment and no email, so it says nothing about either.
    const who = !given ? 'buyer' : given === 'church' ? 'church' : 'given'; document.querySelectorAll('[data-for]').forEach(e => e.hidden = !e.dataset.for.split(' ').includes(who));
    const open = list.filter(l => l.state === 'open'), soon = list.find(l => l.state === 'soon'), late = list.some(l => l.state === 'late');
    say(open.length || late ? (soon ? 'The next lesson opens on ' + day(soon.opens) + ', your time.' : 'Every lesson has opened. Watch them again whenever you like.') : (given ? '' : 'Thank you. ') + 'Your place is kept. The Welcome and Lesson One open on ' + day(soon.opens) + ', your time.');
    $('#list').replaceChildren(...list.map(l => { const li = make('li', { className: l.state }, make('div', { className: 'p' }, make('img', { src: '/films/course-v1/l' + (l.n || 'w') + '.webp', alt: '' })),
      make('div', {}, make('small', { textContent: l.n ? 'Lesson ' + l.n : 'Welcome' }), make('h2', { textContent: l.title }), make('p', { textContent: l.state === 'open' ? STEPS[l.n][0] : l.state === 'soon' ? 'Opens on ' + day(l.opens) : 'This lesson is late, and we are sorry. ' + (given ? 'It opens here as soon as it is ready.' : 'You can wait for it, or reply to your email and have all your money back.') })));
      // The page of a late lesson is there on its day, so the week is not empty.
      if (l.state === 'late' && l.page && open.length) li.lastChild.append(make('p', {}, make('a', { href: us ? l.page.letter : l.page.a4, target: '_blank', rel: 'noopener', textContent: 'Its page is ready: look, say, do, tell' })));
      if (l.state === 'open') { const b = make('button', { type: 'button', className: 'btn', textContent: 'Watch' }); b.setAttribute('aria-label', 'Watch ' + l.title); b.addEventListener('click', () => play(l)); li.append(b); } return li; }));
    $('#tonight').hidden = open.length > 0; if (!open.length) $('#tonight .sheets').replaceChildren(...list.filter(l => l.n < 2 && l.page).map(l => page(make('div', { className: 'sheet' }), l, l.n ? 'Pray for somebody who is sick' : 'Ask a friend to learn with you')));
    $('#rhythm').hidden = !soon || !open.some(l => l.n > 1);
    // Before the first lesson, between the lessons, and after the last one.
    $('#wait').textContent = !soon ? 'What now?' : open.length || late ? 'Between the lessons' : 'While you wait'; $('#after').hidden = !!soon; $('#forty').hidden = d.now > Date.parse('2027-03-28T12:00Z');
    $('#yours').hidden = false; if (soon) { const wait = soon.opens - d.now + 2000; if (wait < 2e9) setTimeout(start, Math.max(wait, 5000)); } };
  const start = async () => { const d = await get();
    if (d.ok) { if (d.key) history.replaceState(null, '', location.pathname + '#' + d.key); return draw(d); }
    if (d.why === 'waiting' && tries++ < 20) { say('Your bank is still working on the payment. This page looks again by itself.'); return setTimeout(start, 6000); }
    if (d.why === 'later' && tries++ < 5) { say('One moment. We are trying again.'); return setTimeout(start, 4000); }
    if (d.why === 'closed') { $('#yours').hidden = $('#again').hidden = true; return say('This place in the course has been closed. Please ask the people who gave it to you.'); }
    say(d.why === 'waiting' ? 'Your bank is still working on the payment. We will email your link when it is finished.' : d.why === 'later' ? 'Your page did not open. Please try again in a few minutes.' : 'This page opens with the link in your email.');
    $('#again').hidden = false; };
  // Always the public page of the course, never this page's address: that one holds the buyer's own key.
  const address = 'https://howtoprayforthesickandexpectamiracle.com/course', text = 'I am learning how to pray for the sick. Would you like to learn it with me?';
  $('#send').addEventListener('click', async () => { const p = $('#sent'); p.textContent = '';
    if (navigator.share) try { return await navigator.share({ title: 'The course: How to Pray for the Sick', text, url: address + '?utm_source=friend' }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + address + '?utm_source=friend'); p.textContent = 'Copied. Paste it in a message to your friend.'; } catch { p.textContent = address; } });
  $('#again').addEventListener('submit', async e => { e.preventDefault(); const p = $('#again p'); p.textContent = 'One moment.';
    try { p.textContent = (await (await fetch('/api/course/send-link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: $('#em').value }) })).json()).message; } catch { p.textContent = 'That did not work. Please try again in a minute.'; } });
  addEventListener('hashchange', start); start(); }
