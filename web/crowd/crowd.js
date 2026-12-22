// Where are you in the crowd? A walk in seven moments. Every answer stays in this page's memory:
// nothing is stored, and nothing about the answers is sent anywhere.
(function () {
  'use strict';
  var SITE = 'https://howtoprayforthesickandexpectamiracle.com', A = window.CrowdArt, S = A.scenes;
  var $ = function (id) { return document.getElementById(id); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(name) { try { if (window.va) window.va('event', { name: name }); } catch (e) {} } // only "started", "finished" and "shared"

  // ---- the eight people ----
  var WHO = {
    willing: { slug: 'if-you-are-willing', name: 'the man who asked, “If You are willing”', short: 'the man who asked, “If You are willing”',
      who: 'He had leprosy, and people kept away from him. He was sure that Jesus could heal him. He was not sure that Jesus wanted to. He came anyway, and he said so on his knees.',
      did: 'Moved with compassion, Jesus reached out His hand and touched the man. “I am willing,” He said. “Be clean!”', ref: 'Mark 1:41',
      you: 'Many people light the first lamp, and leave the second one low. They know that He can. They do not know if He wants to. Look at the order of what Jesus did. He touched the man first, and then He told him.',
      chap: 'Chapter One, The God Who Heals, is about this one question: does God want to?', film: 'willing', ep: ['does-god-want-me-well', 'Does God want me well?'] },
    both: { slug: 'both-halves', name: 'the father who said both things', short: 'the father who said, “I do believe; help my unbelief!”',
      who: 'His son had been ill since he was small. He had already asked the disciples, and nothing had changed. When Jesus spoke to him about believing, he cried out, “I do believe; help my unbelief!” It was one sentence, and both halves were true.',
      did: 'But Jesus took him by the hand and helped him to his feet, and he stood up.', ref: 'Mark 9:27, about the boy',
      you: 'Jesus did not send the father away to come back when he was certain. He took what the man had that day, and He took the boy by the hand. You can bring Him both halves too.',
      chap: 'Chapter Seven, No Doubt, is for the person who believes and doubts in the same breath.', film: 'call', ep: ['what-do-i-do-with-my-doubts', 'What do I do with my doubts?'] },
    touch: { slug: 'the-edge-of-his-cloak', name: 'the woman who reached for His cloak', short: 'the woman who reached for the edge of His cloak',
      who: 'She had been ill for twelve years. She did not ask aloud, and she did not want to be seen. She kept saying, “If only I touch His garments, I will be healed.” So she came up behind Him, in the middle of the crowd, and she reached.',
      did: 'At once Jesus was aware that power had gone out from Him. Turning to the crowd, He asked, “Who touched My garments?”', ref: 'Mark 5:30',
      you: 'He stopped everything for one quiet hand, and He called her “Daughter.” You may not tell people what you are hoping for. Quiet is not the same as small. You do not have to be noticed by the crowd to be noticed by Him.',
      chap: 'Chapter Six, Expectation, tells her story, and what she was expecting when she reached.', film: 'daughter', ep: ['can-i-reach-out-to-jesus-myself', 'Can I reach out to Jesus myself?'] },
    carry: { slug: 'through-the-roof', name: 'the friends who opened the roof', short: 'the friends who opened the roof',
      who: 'Four men carried their friend to Jesus on a mat. They could not get through the crowd. So they went up, made a hole in the roof, and let him down in front of Jesus. We are never told their names.',
      did: 'When Jesus saw their faith, He said to the paralytic, “Son, your sins are forgiven.”', ref: 'Mark 2:5',
      you: 'Then He told the man to get up, pick up his mat and go home. You came tonight for somebody else. That is what praying for the sick is: you take a corner of the mat. Nobody has to carry all four.',
      chap: 'Chapter Two, By His Stripes, goes up on that roof with them.', film: 'call', ep: ['how-do-i-love-them-well-while-they-are-sick', 'How do I love them well while they are sick?'] },
    evennow: { slug: 'even-now', name: 'Martha, who said, “Even now”', short: 'Martha, who said, “Even now”',
      who: 'She had sent for Jesus, and He had not come when she hoped. She walked out to meet Him on the road, and she said it to Him: “Lord, if You had been here, my brother would not have died.” Then she kept talking: “But even now…”',
      did: 'Jesus wept.', ref: 'John 11:35',
      you: 'He did not tell her off for being disappointed. He let her say it, and He wept with her family. If you have been asking for a long time, you can say so to Him. Disappointment that you bring to Jesus is still prayer. If tonight is very heavy, tell somebody near you as well.',
      chap: 'Chapter Thirteen, When You Do Not See It Yet, is for the person who is still waiting.', film: 'call', ep: ['how-long-do-i-keep-asking', 'How long do I keep asking?'] },
    word: { slug: 'just-say-the-word', name: 'the centurion who said, “Just say the word”', short: 'the centurion who said, “Just say the word”',
      who: 'He was a Roman officer, and he was used to giving orders. His servant lay at home in pain. He did not need Jesus to come to the house. He said, “But just say the word, and my servant will be healed.”',
      did: '“I will go and heal him,” Jesus replied.', ref: 'Matthew 8:7',
      you: 'Both of your lamps are bright. You do not need to work at feeling more sure. Do what the centurion did with his faith: he used it for somebody else, who was at home in bed and could not come.',
      chap: 'Chapter Four, He Sent His Word, shows you how to pray with your Bible open, as he did: “Just say the word.”', film: 'name', ep: ['what-do-i-hold-on-to-when-the-symptoms-shout', 'What do I hold on to when the symptoms shout?'] },
    sent: { slug: 'here-i-am', name: 'Ananias, who was nervous and went anyway', short: 'Ananias, who was nervous and went anyway',
      who: 'The Lord asked him to go and pray for a man he was afraid of. He said, “Here I am, Lord.” Then he told Him why he was worried. Then he went to the house, and laid his hands on the man.',
      did: '“Go!” said the Lord.', ref: 'Acts 9:15',
      you: 'You believe more than you have said aloud so far. That is true of most of us. Nerves do not rule you out. Ananias was not famous, and he was not an apostle. The Bible calls him a disciple. That is all it took.',
      chap: 'Chapter Three, Lay Hands on the Sick, shows why this is for every believer. You are in it.', film: 'name', ep: ['is-it-really-my-place-to-pray-for-the-sick', 'Is it really my place to pray for the sick?'] },
    gate: { slug: 'the-beautiful-gate', name: 'Peter, at the gate called Beautiful', short: 'Peter, at the gate called Beautiful',
      who: 'A man who had never walked asked him for money. Peter had none. He looked straight at the man, and gave him what he did have.',
      did: '“Silver or gold I do not have, but what I have I give you: In the name of Jesus Christ of Nazareth, get up and walk!”', ref: 'Acts 3:6',
      you: 'You are ready to step out. Ask first, and be gentle. When the crowd stared at Peter, he told them that it was not his own power. This is the same Peter who once got out of the boat and began to sink. Jesus took hold of him then, too.',
      chap: 'Chapter Nine, In the Name of Jesus Christ of Nazareth, is about asking the Father, and then speaking to the sickness.', film: 'name', ep: ['why-do-christians-pray-in-jesus-name', 'Why do Christians pray in Jesus’ name?'] }
  };
  var FILMS = { willing: ['i-am-willing-v21', 'i-am-willing-title', 'I am willing', '53 seconds', 'Mark 1'], daughter: ['daughter-v10', 'daughter-title', 'Daughter', '55 seconds', 'Mark 5'], name: ['in-the-name-of-jesus-v4', 'in-the-name-of-jesus-title', 'In the name of Jesus', '56 seconds', 'Acts 3'], call: ['call-him-v5', 'call-him-title', 'Call him', '57 seconds', 'Mark 10'] };

  // ---- the choices ----
  var STREET = [
    ['back', 'At the back, watching', 'You can see the light from here. He can see you, too.', { both: 3, sent: 1 }],
    ['low', 'Close, and hoping nobody notices me', 'Nobody has noticed. Stay as near as you like.', { touch: 5 }],
    ['carry', 'Carrying someone', 'Your arms must be tired. You are nearly there.', { carry: 5 }],
    ['door', 'At the door, making room', 'Somebody will get in tonight because you moved.', { gate: 2, word: 3, sent: 1 }],
    ['road', 'Still on the road. I am tired', 'You are still coming. That counts.', { evennow: 4 }]];
  var WHOFOR = [['them', 'Someone I love is sick'], ['me', 'It is me'], ['none', 'Nobody just now. I came to see']];
  var LONG = [['short', 'Not long'], ['long', 'A long time']];
  var LINES = [
    ['willing', '“Lord, if You are willing, You can.”', 'Lord, if You are willing, You can.'],
    ['both', '“I do believe. Help my unbelief.”', 'I do believe. Help my unbelief.'],
    ['evennow', '“Where are You? I have asked for so long.”', 'Where are You, Lord? I have asked for so long, and I am still asking.'],
    ['touch', '“Just the edge of Your cloak, Lord.”', 'Let me reach just the edge of Your cloak, Lord.'],
    ['sent', '“I am nervous, but here I am.”', 'I am nervous, Lord, but here I am.'],
    ['word', '“Just say the word.”', 'Just say the word, Lord.'],
    ['carry', '“This is my friend. I am not going home without them.”', 'This is my friend, Lord. I am not going home without them.'],
    ['gate', '“In the name of Jesus Christ of Nazareth, get up.”', 'In the name of Jesus Christ of Nazareth, get up.']];
  var WATER = [
    ['Pray for her quietly on the way home', 'She will never know, and the Father heard you. Prayer from the boat is still prayer.'],
    ['Send her a message to say that I am praying', 'She will read that more than once.'],
    ['Ask her, “May I pray for you?”', 'Five words. Most people say yes.'],
    ['Ask her, and pray aloud, there and then', '“Come,” said Jesus. Peter got down out of the boat.']];
  var LEVEL = ['Not lit yet', 'Barely lit', 'Barely lit', 'Flickering', 'Flickering', 'Steady', 'Steady', 'Steady', 'Bright', 'Bright', 'Burning bright'];

  var a, step; // the answers, in memory only
  function fresh() { a = { street: null, can: 2, want: 2, looks: 0, sawCloud: false, who: null, name: '', long: null, lines: [], water: null, stayed: false }; }

  // ---- who you are standing beside ----
  function decide(a) {
    var p = { willing: 0, both: 0, touch: 0, carry: 0, evennow: 0, word: 0, sent: 0, gate: 0 };
    function add(o) { for (var k in o) p[k] += o[k]; }
    STREET.forEach(function (x) { if (x[0] === a.street) add(x[3]); });
    if (a.can - a.want >= 3) add({ willing: 5 }); else if (a.can - a.want === 2) add({ willing: 2 });
    if (a.can <= 4) add({ both: 4 }); else if (a.can <= 7 && a.want <= 7) add({ both: 2 });
    if (a.can >= 8 && a.want >= 8) add({ word: 3, gate: 1, sent: 2 });
    if (a.looks >= 7) add({ word: 1, carry: 1, evennow: 1 }); else if (a.looks <= 2) add({ both: 1, sent: 1 });
    if (a.who === 'them') add({ carry: 2, word: 1 }); if (a.who === 'me') add({ touch: 3, carry: -4, word: -2, willing: 1 }); if (a.who === 'none') add({ sent: 2, gate: 1, evennow: -3, carry: -1 });
    if (a.long === 'long') add({ evennow: 4 });
    a.lines.forEach(function (k, i) { var o = {}; o[k] = i === 0 ? 5 : 4; add(o); });
    if (!a.lines.length) add({ sent: 1, touch: 2, carry: 1 });
    if (a.water === 0) add({ touch: 1, both: 1, sent: 1 }); if (a.water === 1) add({ carry: 1, sent: 2 }); if (a.water === 2) add({ sent: 2, carry: 1, gate: 1 }); if (a.water === 3) add({ gate: 5 });
    if (a.stayed) add({ both: 1, evennow: 2, gate: -3, word: -3 });
    if (a.want <= 4) add({ word: -5 }); // these two are only for people whose lamps are lit
    if (a.can <= 4) add({ gate: -4, word: -5 });
    if (a.water === 3) add({ sent: -3 });
    var best = null; ['evennow', 'willing', 'both', 'touch', 'carry', 'gate', 'word', 'sent'].forEach(function (k) { if (best === null || p[k] > p[best]) best = k; });
    return best;
  }
  window.__crowd = { decide: decide, WHO: WHO, STREET: STREET, LINES: LINES };

  // ---- moving through the walk ----
  var ORDER = ['start', 'street', 'lamps', 'sea', 'name', 'prayer', 'water', 'door', 'found'];
  var sec = {}; document.querySelectorAll('.cw section').forEach(function (s) { sec[s.getAttribute('data-s')] = s; });
  function show(name, quiet) {
    step = name; var n = ORDER.indexOf(name);
    ORDER.forEach(function (k) { sec[k].hidden = k !== name; sec[k].classList.remove('in'); });
    void sec[name].offsetWidth; if (!quiet) sec[name].classList.add('in');
    var L = $('lights'); L.hidden = n === 0 || name === 'found'; L.innerHTML = '';
    for (var i = 1; i <= 7; i++) { var d = document.createElement('i'); if (i <= n) d.className = 'on'; L.appendChild(d); }
    L.setAttribute('aria-label', 'Moment ' + n + ' of 7');
    $('foot').hidden = n === 0 || name === 'found';
    if (!quiet) { window.scrollTo(0, 0); var h = sec[name].querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true }); }
  }
  function next() { show(ORDER[ORDER.indexOf(step) + 1]); }
  document.querySelectorAll('[data-next]').forEach(function (b) { b.addEventListener('click', function () { if (step === 'start') count('Crowd: started'); next(); }); });
  $('back').addEventListener('click', function () { show(ORDER[ORDER.indexOf(step) - 1]); });
  function nextBtn(name, on) { var b = sec[name].querySelector('[data-next]'); b.hidden = !on; if (on && step === name) requestAnimationFrame(function () { b.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }); }
  function picks(id, items, on) { // items: [value, words]
    var ul = $(id); ul.innerHTML = '';
    items.forEach(function (it) { var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'pick'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-v', it[0]); b.textContent = it[1]; b.addEventListener('click', function () { on(it[0], b); }); li.appendChild(b); ul.appendChild(li); });
    return ul;
  }
  function press(id, v) { $(id).querySelectorAll('.pick').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  function say(name, text) { var r = sec[name].querySelector('.reply'); r.hidden = false; r.textContent = text; }

  // 1. the street
  function chooseStreet(v) {
    a.street = v; press('p-street', v); var it = STREET.filter(function (x) { return x[0] === v; })[0], sp = S.streetSpots[v];
    var you = $('a-street').querySelector('.you'); you.style.opacity = 1; you.style.transform = 'translate(' + sp[0] + 'px,' + sp[1] + 'px)';
    say('street', it[2]); nextBtn('street', true);
  }
  function drawStreet() {
    var html = S.street(), spots = STREET.map(function (x) { var p = S.streetSpots[x[0]]; return '<g class="spot" data-v="' + x[0] + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="26"/><circle class="ring" cx="' + p[0] + '" cy="' + p[1] + '" r="11"/></g>'; }).join('');
    $('a-street').innerHTML = html.replace('</svg>', spots + '<g class="you" style="opacity:0;transform:translate(330px,395px)">' + A.glow(0, 0, 34) + '<circle r="5.5"/></g></svg>');
    $('a-street').querySelectorAll('.spot').forEach(function (s) { s.addEventListener('click', function () { chooseStreet(s.getAttribute('data-v')); }); });
  }

  // 2. the lamps
  function lamps(first) {
    [['l1', 'can', 'r1'], ['l2', 'want', 'r2']].forEach(function (l) {
      var v = a[l[1]], k = .16 + v * .115; $(l[2]).value = v; $(l[2]).setAttribute('aria-valuetext', LEVEL[v]);
      $(l[0] + '-flame').style.transform = 'scale(' + (v === 0 ? .06 : k) + ')'; var gl = $(l[0] + '-glow'); gl.style.transform = 'scale(' + (.25 + v * .095) + ')'; gl.style.opacity = .15 + v * .085;
      sec.lamps.querySelector('output[for=' + l[2] + ']').textContent = LEVEL[v];
    });
    if (first) return;
    say('lamps', a.can >= 8 && a.want >= 8 ? 'The whole wall is lit.' : a.can - a.want >= 2 ? 'Many people light the first one, and leave the second one low.' : a.want - a.can >= 2 ? 'You are sure of His heart. That is a good place to begin.' : a.can <= 4 && a.want <= 4 ? 'A small flame is still a flame.' : 'Enough light to walk by.');
  }
  function lampDrag() {
    var el = $('lampart'), key = null;
    function set(e) { var r = el.querySelector('svg').getBoundingClientRect(), y = (e.clientY - r.top) / r.height; a[key] = Math.max(0, Math.min(10, Math.round((.82 - y) / .066))); lamps(); }
    el.addEventListener('pointerdown', function (e) { var r = el.getBoundingClientRect(); key = e.clientX - r.left < r.width / 2 ? 'can' : 'want'; try { el.setPointerCapture(e.pointerId); } catch (x) {} set(e); });
    el.addEventListener('pointermove', function (e) { if (key) set(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { key = null; }); });
    $('r1').addEventListener('input', function () { a.can = +this.value; lamps(); }); $('r2').addEventListener('input', function () { a.want = +this.value; lamps(); });
  }

  // 3. the sea
  var NOTHING = ['“There is nothing there.”', 'Nothing. Only the sea.', 'Still nothing.', 'Nothing yet. Your legs are tired.', 'Nothing. The sun is going down.', 'Nothing. He is still praying.'];
  function sea() {
    var n = a.looks, box = $('a-sea'); box.innerHTML = S.sea(n); box.classList.remove('dip'); void box.offsetWidth; if (n) box.classList.add('dip');
    var L = $('looks'); L.innerHTML = ''; for (var i = 1; i <= 7; i++) { var d = document.createElement('i'); if (i <= n) d.className = 'on'; L.appendChild(d); } L.setAttribute('aria-label', n + (n === 1 ? ' look' : ' looks'));
    var s = $('seasaid'); s.setAttribute('role', 'status'); s.innerHTML = '';
    function put(t, ref) { s.textContent = t; if (ref) { var c = document.createElement('cite'); c.textContent = ref; s.appendChild(c); } }
    var done = a.seaDone;
    if (n === 0) put('“Go and look toward the sea.”', '1 Kings 18:43');
    else if (n >= 7) put('“There is a cloud as small as a man’s hand rising from the sea.”', '1 Kings 18:44. Nobody had told him which look it would be.');
    else if (done) put(n === 1 ? 'One look. That is honest. Looking again is hard, and Elijah knew it. That is why he said, “Go back.”' : 'You went ' + n + ' times. That is honest. Looking again is hard, and Elijah knew it. That is why he kept saying, “Go back.”');
    else put(NOTHING[n - 1], n === 1 ? '1 Kings 18:43' : '');
    var end = done || n >= 7; $('look').hidden = end; $('look').textContent = n ? 'Go back and look again' : 'Look'; $('stoplook').hidden = end || n === 0; nextBtn('sea', end);
  }
  $('look').addEventListener('click', function () { a.looks++; sea(); if (a.looks >= 7) sec.sea.querySelector('[data-next]').focus({ preventScroll: true }); });
  $('stoplook').addEventListener('click', function () { a.seaDone = true; sea(); sec.sea.querySelector('[data-next]').focus({ preventScroll: true }); });

  // 4. the name
  function star() {
    var gs = $('namestar'); if (!gs) return; gs.innerHTML = '';
    if (a.who !== 'them' && a.who !== 'me') return;
    gs.innerHTML = A.glow(195, 92, 64) + '<path d="M195 62L199 88L225 92L199 96L195 122L191 96L165 92L191 88Z" fill="#fff3cf"/>';
    var t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', 195); t.setAttribute('y', 150); t.textContent = a.who === 'me' ? 'You' : a.name; gs.appendChild(t);
  }
  function nameState() { $('namewrap').hidden = a.who !== 'them'; $('longwrap').hidden = !(a.who === 'them' || a.who === 'me'); nextBtn('name', a.who === 'none' || (a.who && a.long)); star(); }
  $('nm').addEventListener('input', function () { a.name = this.value.replace(/\s+/g, ' ').trim(); star(); });
  $('nm').addEventListener('keydown', function (e) { if (e.key === 'Enter') this.blur(); });

  // 5. the prayer
  function linesState() {
    $('p-prayer').querySelectorAll('.pick').forEach(function (b) { var i = a.lines.indexOf(b.getAttribute('data-v')); b.setAttribute('aria-pressed', String(i >= 0)); b.setAttribute('data-n', i >= 0 ? i + 1 : ''); });
    var b = sec.prayer.querySelector('[data-next]'); b.textContent = a.lines.length ? 'Pray it' : 'I would sit with them and say nothing'; b.classList.toggle('stick', a.lines.length > 0);
  }
  function toggleLine(k) { var i = a.lines.indexOf(k); if (i >= 0) a.lines.splice(i, 1); else { if (a.lines.length === 3) a.lines.pop(); a.lines.push(k); } linesState(); }

  // 6. the water
  function water(i) {
    a.water = i; press('p-water', i); var el = $('a-water'), p = S.waterStops[i]; el.querySelector('.mover').style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
    el.querySelectorAll('.stop').forEach(function (e, k) { var on = k + 1 <= i; e.setAttribute('fill', on ? '#d6b668' : 'none'); e.setAttribute('stroke-dasharray', on ? '0' : '3 4'); });
    say('water', WATER[i][1]); nextBtn('water', true);
  }

  // 7. the door: press and hold
  function door() {
    var el = $('doorart'), light = $('light'), raf = 0, t0 = 0, k = 0, holding = false, taps = 0, dead = false;
    function paint() { var s = el.querySelector('svg'); if (s) s.style.transform = 'scale(' + (1 + k * k * 1.9) + ')'; light.style.opacity = Math.max(0, (k - .45) / .55); }
    function tick(t) { var dt = Math.min(60, t - (t0 || t)); t0 = t; k = Math.max(0, Math.min(1, k + (holding ? dt / 1900 : -dt / 700))); paint(); if (k >= 1) { arrive(); return; } if (holding || k > 0) raf = requestAnimationFrame(tick); else raf = 0; }
    function go() { if (dead) return; if (calm) { arrive(); return; } holding = true; $('doorsay').textContent = 'Keep holding.'; if (!raf) { t0 = 0; raf = requestAnimationFrame(tick); } }
    function off() { if (!holding) return; holding = false; if (k < 1) { taps++; if (taps >= 3) { k = 1; arrive(); } else $('doorsay').textContent = 'Press the light, and keep holding, to walk to the door.'; } }
    function arrive() { if (dead) return; dead = true; holding = false; if (raf) cancelAnimationFrame(raf); raf = 0; light.style.opacity = calm ? 0 : 1; found(); setTimeout(function () { light.style.transition = 'opacity 1.6s ease'; light.style.opacity = 0; setTimeout(function () { light.style.transition = ''; }, 1700); }, 60); }
    el.addEventListener('pointerdown', go); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, off); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!holding) go(); } }); el.addEventListener('keyup', off);
    el.addEventListener('click', function (e) { if (e.detail === 0 && !holding) arrive(); }); // a screen reader's press
    $('stay').addEventListener('click', function () { a.stayed = true; found(); });
    return function () { dead = false; k = 0; taps = 0; light.style.opacity = 0; $('doorsay').textContent = calm ? 'Touch the light to walk to the door.' : 'Press the light, and keep holding, to walk to the door.'; paint(); };
  }

  // ---- what you find ----
  var me; // the person you stood beside
  function prayerLines() {
    var out = ['Father, thank You for sending Jesus.'], nm = a.name || 'the one I love';
    a.lines.forEach(function (k) { if (k !== 'gate') out.push(LINES.filter(function (l) { return l[0] === k; })[0][2]); });
    if (a.who === 'them') out.push('Please heal ' + nm + '. Take away the pain. Stay close to ' + (a.name || 'them') + ' tonight.');
    else if (a.who === 'me') out.push('Please heal me. Take away this pain. Stay close to me tonight.');
    else out.push('Show me who needs You this week, and give me the courage to ask, “May I pray for you?”');
    if (a.lines.indexOf('gate') >= 0 && a.who === 'them') out.push((a.name ? a.name + ', in' : 'In') + ' the name of Jesus Christ of Nazareth, be healed.');
    out.push('I trust You, and I am expecting You.', 'In the name of Jesus, amen.'); return out;
  }
  function found() {
    var key = decide(a), w = WHO[key]; me = key; count('Crowd: finished');
    $('stayed').hidden = !a.stayed; $('f-name').textContent = w.name.charAt(0).toUpperCase() + w.name.slice(1);
    $('f-art').innerHTML = A.result(key, 'A drawing in gold lines: ' + w.short.replace(/"/g, ''));
    $('f-who').textContent = w.who; $('f-you').textContent = w.you;
    var q = $('f-did'); q.textContent = w.did.charAt(0) === '“' || key === 'both' || key === 'evennow' ? w.did : w.did; var c = document.createElement('cite'); c.textContent = w.ref; q.appendChild(c);
    var again = a.looks >= 7 ? 'All seven times' : a.looks === 0 ? 'Not tonight' : a.looks === 1 ? 'You looked once' : 'You went ' + a.looks + ' times';
    var m = $('f-mirror'); m.innerHTML = ''; [['Jesus can heal', LEVEL[a.can]], ['Jesus wants to heal', LEVEL[a.want]], ['Looking again', again], ['Praying for someone else', ['Quietly, for now', 'By message', 'You would ask first', 'Aloud, there and then'][a.water]]].forEach(function (r) { var d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = r[0]; v.textContent = r[1]; d.appendChild(t); d.appendChild(v); m.appendChild(d); });
    var p = $('f-prayer'); p.innerHTML = ''; prayerLines().forEach(function (l) { var x = document.createElement('p'); x.textContent = l; p.appendChild(x); });
    var STEP = a.who === 'me' ? ['Let somebody pray for you. You do not have to carry this on your own. Ask one person you trust, and tell them the one thing you want Jesus to do.', '/pray#me', 'A prayer to pray while you wait']
      : [['Pray for one person where nobody can see you. Then send them one line: “I prayed for you today.”', '/send', 'Four messages, ready to send'], ['Ask one person one question: “May I pray for you?” If they say no, that is fine. If they say yes, keep it short.', '/how-to-pray-for-a-sick-friend', 'How to pray for a sick friend, step by step'], ['Ask, and then pray aloud, there and then, in less than a minute. Ask Jesus for the one thing they want most.', '/how-to-pray-for-a-sick-friend', 'How to pray for a sick friend, step by step'], ['After you pray, ask how they are. If it is not all gone, ask if you may pray again. And take somebody with you, so that they learn it too.', '/how-to-pray-for-a-sick-friend', 'How to pray for a sick friend, step by step']][a.water];
    $('f-step').textContent = STEP[0]; link($('f-steplink'), STEP[1], STEP[2]);
    var f = FILMS[w.film], v = $('f-film'); $('f-filmh').textContent = 'Watch: ' + f[2]; v.poster = '/films/' + f[1] + '.webp'; v.src = '/films/' + f[0] + '.mp4'; v.setAttribute('aria-label', f[2] + ', a film from ' + f[4]);
    $('f-filmnote').textContent = f[3] + ', from ' + f[4] + '. The pictures, music and voices were made with artificial intelligence.';
    $('f-ep').textContent = 'Or listen to the podcast: '; var e = document.createElement('a'); e.href = '/podcast/' + w.ep[0]; e.textContent = w.ep[1]; $('f-ep').appendChild(e);
    $('f-chap').textContent = w.chap; $('f-free').hidden = key !== 'willing';
    show('found'); ready = null; picture().then(function (b) { ready = b; }, function () {});
  }
  function link(p, href, words) { p.innerHTML = ''; var l = document.createElement('a'); l.href = href; l.textContent = words; p.appendChild(l); }

  // ---- the picture to share, 1080 by 1350, drawn here on the phone ----
  var ready = null;
  function wrap(x, text, max) { var out = [], cur = ''; text.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (!cur || x.measureText(t).width <= max) cur = t; else { out.push(cur); cur = w; } }); out.push(cur); return out; }
  function picture() {
    var w = WHO[me], c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 360 360">' + A.DEFS + A.resultInner(me) + '</svg>', im = new Image();
    var loaded = new Promise(function (ok, no) { im.onload = ok; im.onerror = no; }); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 58px Gelasio'), document.fonts.load('italic 400 40px Gelasio'), document.fonts.load('700 28px Carlito')]).catch(function () {}) : Promise.resolve();
    return Promise.all([loaded, fonts]).then(function () {
      var gr = x.createRadialGradient(540, 0, 0, 540, 200, 1200); gr.addColorStop(0, '#22406a'); gr.addColorStop(.6, '#13233f'); gr.addColorStop(1, '#0d1a30'); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1350);
      x.strokeStyle = '#d6b668'; x.lineWidth = 3; x.strokeRect(34, 34, 1012, 1282); x.lineWidth = 1; x.strokeRect(46, 46, 988, 1258);
      x.textAlign = 'center'; x.fillStyle = '#d6b668'; x.font = '700 30px Carlito, Calibri, sans-serif'; if ('letterSpacing' in x) x.letterSpacing = '6px'; x.fillText('TONIGHT I AM STANDING BESIDE', 543, 122); if ('letterSpacing' in x) x.letterSpacing = '0px';
      x.fillStyle = '#f5f0e4'; x.font = '700 60px Gelasio, Georgia, serif'; var ls = wrap(x, w.name, 900), y = 200, fit = 900; while (ls.length > 1 && fit > 300 && wrap(x, w.name, fit - 20).length === ls.length) fit -= 20; ls = wrap(x, w.name, fit); ls.forEach(function (l) { x.fillText(l, 540, y); y += 70; });
      var size = 1350 - 250 - y; size = Math.min(size, 860); x.drawImage(im, 540 - size / 2, y - 30, size, size);
      x.fillStyle = '#f3e2ae'; x.font = 'italic 400 46px Gelasio, Georgia, serif'; x.fillText('Where are you in the crowd?', 540, 1206);
      x.fillStyle = '#c9cfdb'; x.font = '400 29px Carlito, Calibri, sans-serif'; x.fillText('HowToPrayForTheSickAndExpectAMiracle.com/crowd', 540, 1262);
      return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(); }, 'image/jpeg', .92); });
    });
  }
  window.__crowd.picture = function (k) { if (k) me = k; return picture(); };
  $('share').addEventListener('click', function () {
    var w = WHO[me], url = SITE + '/crowd/' + w.slug + '?utm_source=crowd&utm_medium=share', text = 'I walked through an evening with Jesus, and I am standing beside ' + w.short + '. Where are you in the crowd?', out = $('sharesay');
    count('Crowd: shared');
    function copy() { var t = text + ' ' + url; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { out.textContent = 'Copied. Paste it into a message to a friend.'; }, function () { out.textContent = t; }); else out.textContent = t; }
    if (!navigator.share) { copy(); return; }
    navigator.share({ text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
  });
  $('save').addEventListener('click', function () {
    var out = $('sharesay'); if (!ready) { out.textContent = 'The picture is still being drawn. Try again in a moment.'; return; }
    var file = null; try { file = new File([ready], 'where-i-am-in-the-crowd.jpg', { type: 'image/jpeg' }); } catch (e) {}
    function dl() { var l = document.createElement('a'); l.href = URL.createObjectURL(ready); l.download = 'where-i-am-in-the-crowd.jpg'; document.body.appendChild(l); l.click(); l.remove(); out.textContent = 'The picture is in your downloads.'; }
    var touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    if (touch && file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== 'AbortError') dl(); }); else dl();
  });
  $('copypray').addEventListener('click', function () { var b = this, t = prayerLines().join('\n'); function ok() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy my prayer'; }, 2500); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () {}); });

  // ---- begin ----
  function build() {
    $('a-start').innerHTML = S.street(); drawStreet(); $('lampart').innerHTML = S.lamps(); $('a-name').innerHTML = S.night(); $('a-prayer').innerHTML = S.bed(); $('a-water').innerHTML = S.water(0); $('doorart').innerHTML = S.doorway();
    picks('p-street', STREET, chooseStreet); picks('p-who', WHOFOR, function (v) { a.who = v; press('p-who', v); nameState(); }); picks('p-long', LONG, function (v) { a.long = v; press('p-long', v); nameState(); });
    picks('p-prayer', LINES, toggleLine); picks('p-water', WATER.map(function (w, i) { return [i, w[0]]; }), water); $('nm').value = '';
    ['street', 'name', 'water'].forEach(function (n) { nextBtn(n, false); }); ['street', 'water'].forEach(function (n) { sec[n].querySelector('.reply').hidden = true; });
    lamps(true); say('lamps', 'Drag the flames up or down.'); sea(); nameState(); linesState(); resetDoor();
  }
  fresh(); var resetDoor = door(); build(); lampDrag();
  $('again').addEventListener('click', function () { $('f-film').pause(); fresh(); build(); show('start'); });
  // a link from a friend names the person they stood beside; the address then goes back to plain /crowd
  var m = location.pathname.match(/\/crowd\/([a-z-]+)/), fr = m && Object.keys(WHO).filter(function (k) { return WHO[k].slug === m[1]; })[0];
  if (fr) { $('friend').textContent = 'Your friend is standing beside ' + WHO[fr].short + '.'; $('friend').hidden = false; $('a-start').innerHTML = A.result(fr); try { history.replaceState(null, '', '/crowd' + location.search); } catch (e) {} }
  show('start', true);
  var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', '#13233f');
})();
