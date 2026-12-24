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
  const beside = w => $('#words').replaceChildren(...!w ? [] : [part('This week’s verse', [verse(w.verse)], true),
    ...w.steps ? [part('The nine steps', rows('ol', w.steps), true)] : [],
    part('Quick questions', w.quick.map(([q, a]) => fold(q, make('p', { textContent: a })))), part('Questions for your group', rows('ul', w.group)), part('More to try', rows('ul', given ? w.try.map(t => t.replace('Reply to the email with your link, and tell us.', 'Tell your church, or a friend.')) : w.try), true),
    ...w.stand ? [part('Healing scriptures to stand on', w.stand.map(([h, vs]) => fold(h, ...vs.map(verse))), true)] : []]);
  const play = l => { load(l); beside(l.words); $('#player').hidden = false; $('#now').textContent = (l.n ? 'Lesson ' + l.n + ': ' : 'Welcome: ') + l.title; $('#step').textContent = 'Your step this week: ' + STEPS[l.n][0];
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
      if (l.state === 'open') { const b = make('button', { type: 'button', className: 'btn', textContent: 'Watch' }); b.setAttribute('aria-label', 'Watch ' + l.title); b.addEventListener('click', () => play(l)); li.append(b); } return li; }));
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
  const page = 'https://howtoprayforthesickandexpectamiracle.com/course', text = 'I am learning how to pray for the sick. Would you like to learn it with me?';
  $('#send').addEventListener('click', async () => { const p = $('#sent'); p.textContent = '';
    if (navigator.share) try { return await navigator.share({ title: 'The course: How to Pray for the Sick', text, url: page + '?utm_source=friend' }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + page + '?utm_source=friend'); p.textContent = 'Copied. Paste it in a message to your friend.'; } catch { p.textContent = page; } });
  $('#again').addEventListener('submit', async e => { e.preventDefault(); const p = $('#again p'); p.textContent = 'One moment.';
    try { p.textContent = (await (await fetch('/api/course/send-link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: $('#em').value }) })).json()).message; } catch { p.textContent = 'That did not work. Please try again in a minute.'; } });
  addEventListener('hashchange', start); start(); }
