// Small finds of the review of every page (25 December 2026). Each edit names itself in the build log when its place is not found.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
export default (get, root = '') => {
  const P = root + 'public/', done = [];
  const edit = (page, name, fn) => { const p = P + page + '.html', t = readFileSync(p, 'utf8'), n = fn(t); if (n === t) return console.log(`Neat: ${name} NOT FOUND`); writeFileSync(p, n); done.push(name); };
  // saying 3 is about blame: the verse that answers it is what Jesus said about the man born blind (BSB)
  edit('quiz-true-or-not-quite', 'the verse about blame', (t) => t.replace("<p class='scr'>When He stepped ashore and saw a large crowd, He had compassion on them and healed their sick.</p><cite class='ref'>Matthew 14:14</cite>", () => "<p class='scr'>Jesus answered, “Neither this man nor his parents sinned …”</p><cite class='ref'>John 9:3</cite>"));
  // the letter of day one was set in whatever a phone has: our own letters
  edit('seven', 'the letter in our own letters', (t) => t.replace('</head>', '<style>.letter{font-family:Gelasio,Georgia,serif}.letter .still{font-family:Carlito,Calibri,sans-serif}</style>\n</head>'));
  // two forms on one page asked for the same name and address; the first one sends the audiobook too
  edit('cards', 'one form', (t) => t.replace(/<section class="band" aria-labelledby="ch1-h">[\s\S]*?<\/section>\s*/, ''));
  edit('audiobook', 'air above Listen free', (t) => t.replace('<h3 id="listen-now" style="scroll-margin-top:5rem">', '<h3 id="listen-now" style="scroll-margin-top:5rem;margin-top:2.2rem">'));
  // when the server answers without a word, the person still gets one
  edit('course', 'a word when the link could not be sent', (t) => t.replace('})).json()).message; }', "})).json()).message || 'That did not work. Please try again in a minute.'; }"));
  // the early price of the course ends with 31 December in Los Angeles; the list says so by itself
  edit('home', 'the price of the course after New Year', (t) => t.replace('US$25 until 31 December. US$100 from 1 January.', () => '<span id="early">US$25 until 31 December. US$100 from 1 January.</span>').replace('</body>', () => '<script>if (Date.now() >= Date.UTC(2027, 0, 1, 8)) document.getElementById("early").textContent = "US$100."</script>\n</body>'));
  // a phone where no script runs showed nothing on /night but a button that did not work: the prayer of that page and the numbers stand there as plain words
  const CALL = [['Australia: Lifeline', 'tel:131114', '13 11 14'], ['New Zealand', 'tel:1737', '1737'], ['United States and Canada', 'tel:988', '988'], ['United Kingdom and Ireland: Samaritans', 'tel:116123', '116 123'], ['Australia', 'tel:000', '000'], ['New Zealand', 'tel:111', '111'], ['United States and Canada', 'tel:911', '911'], ['United Kingdom', 'tel:999', '999'], ['Ireland', 'tel:112', '112']];
  const LIST = (a, b) => `<div class="list">${CALL.slice(a, b).map(([c, h, n]) => `<a class="b call" href="${h}">${c} <b>${n}</b></a>`).join('')}</div>`;
  edit('night', 'plain words where no script runs', (t) => t.replace('<div id="words" tabindex="-1"></div>', () => `$&<noscript><style>#words,#acts,#tools,footer{display:none!important}noscript p{margin-top:.9rem}noscript h2{margin-top:1.6rem}</style><h1 class="big">You are awake. So is He.</h1><p>Father, it is late, and I am awake. You are awake too.</p><p>Lord Jesus, You healed the people who came to You. I am coming to You now. Please heal me, in the name of Jesus Christ of Nazareth.</p><p>Thank You that I am not alone in this room. Give me sleep. Stay with me until the morning. Amen.</p><h2>A real person, now</h2>${LIST(0, 4)}<h2>In danger, or very unwell</h2>${LIST(4)}</noscript>`.replace('$&', '<div id="words" tabindex="-1"></div>')));
  // the words for a church's chat on 14 prayer pages named /prayer, which is no page: each names its own prayer
  let own = 0; for (const f of readdirSync(P + 'prayer').filter((x) => x.endsWith('.html'))) { const p = P + 'prayer/' + f, t = readFileSync(p, 'utf8'), u = t.replace(/(expectamiracle\.com(?:\/|%2F)prayer)(?=\?|%3F)/g, (_, a) => `${a}${a.endsWith('%2Fprayer') ? '%2F' : '/'}${f.slice(0, -5)}`); if (u !== t) { writeFileSync(p, u); own++; } }
  done.push(`its own address in the chat words of ${own} prayers`);
  // a message to a friend carried "?utm_source=sent-prayer" behind the address. Now it says "?friend" (or "?church" in the words for a church's own chat),
  // and the page gives that its old name before anything is counted, so that the numbers go on
  const SRC = '(send|sent-prayer|sent-film|share|friend|quiz-share|give|news|whatsapp|member|pastor|leaders|christmas|church-chat)', OURS = 'howtoprayforthesickandexpectamiracle\\.com', word = (s) => ({ 'church-chat': 'church', member: 'member', pastor: 'pastor', leaders: 'leaders' })[s] || 'friend';
  const PLAIN = new RegExp(`(${OURS}[a-z0-9/-]*)\\?utm_source=${SRC}(?:&(?:amp;)?utm_[a-z]+=[a-z0-9-]+)*(?![a-z0-9-]|&(?!quot;))`, 'g'), CODED = new RegExp(`(${OURS}(?:%2F|[a-z0-9/-])*)%3Futm_source%3D${SRC}(?:%26utm_[a-z]+%3D[a-z0-9-]+)*(?![a-z0-9-])`, 'g');
  const short = (t) => t.replace(PLAIN, (_, a, s) => `${a}?${word(s)}`).replace(CODED, (_, a, s) => `${a}%3F${word(s)}`);
  const NAME = "<script>(function(l){var s={'?friend':'friend','?church':'church-chat','?member':'member','?pastor':'pastor','?leaders':'leaders'}[l.search];if(s)history.replaceState(null,'',l.pathname+'?utm_source='+s+l.hash)})(location)</script>";
  let sent = 0; for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && !/^films[\\/]/.test(x))) { const t = readFileSync(P + f, 'utf8'); let u = short(t); if (u !== t) sent++; u = u.replace('</head>', () => NAME + '</head>'); if (u !== t) writeFileSync(P + f, u); }
  done.push(`a clean address in the messages of ${sent} pages`);
  // the send buttons that are written in files of their own; a new number for each, because browsers keep them
  const FILES = [['movie-v1/cinema.js', 2], ['watch-v1/watch.js', 2], ['short-v1/short.js', 2], ['onward-v1/onward.js', 3], ['onward-v1/tonight.js', 4]];
  for (const [f] of FILES) { const J = P + 'films/' + f; if (!existsSync(J)) { console.log(`Neat: ${f} NOT FOUND`); continue; } const js = readFileSync(J, 'utf8'), k = js.replaceAll('?utm_source=sent-film&utm_content=${id}', '?friend').replaceAll('?utm_source=sent-film', '?friend').replaceAll('?utm_source=friend', '?friend').replaceAll("'utm_source=friend'", "'friend'"); if (k === js) console.log(`Neat: the address in ${f} NOT FOUND`); writeFileSync(J, k); }
  for (const f of ['forty.js', 'crowd.js']) { const J = P + f, js = existsSync(J) ? readFileSync(J, 'utf8') : '', k = short(js).replace('?utm_source=crowd&utm_medium=share', '?friend'); if (k === js) console.log(`Neat: the address in ${f} NOT FOUND`); else writeFileSync(J, k); }
  let now = 0; for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && !/^films[\\/]/.test(x))) { const t = readFileSync(P + f, 'utf8'); let u = t; for (const [j, n] of FILES) u = u.replace(new RegExp(`(/films/${j.replace('.', '\\.')})(\\?\\d+)?`, 'g'), `$1?${n}`); if (u !== t) { writeFileSync(P + f, u); now++; } }
  done.push(`and in 7 send buttons on ${now} pages`);
  // a person who listens to the page heard "Send it" twelve times: each button now says what it belongs to
  const html = readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && !/^films[\\/]/.test(x)); let told = 0;
  const say = (t) => { let i = 0; const many = (t.match(/ data-from=/g) || []).length > 2; return t
    .replace(/<button(?![^>]*aria-label)([^>]*) data-from=(["'])([\w-]+)\2([^>]*)>([^<]+)</g, (all, a, q, id, z, word) => { // the first words of the note, never all of it
      const own = many && (t.match(new RegExp(`id=["']${id}["'][^>]*>(?:\\s|<[^>]+>)*([^<]+)`)) || [])[1]; if (!own) return all; told++;
      return `<button${a} data-from=${q}${id}${q}${z} aria-label="${word}: ${own.trim().replace(/["&]/g, '').split(/\s+/).slice(0, 6).join(' ')} …">${word}<`; })
    .replace(/<h3>([^<]+)<\/h3>(<button type="button" class="sf-b")/g, (all, h, b) => (told++, `<h3 id="sf-n${++i}">${h}</h3>${b} aria-describedby="sf-n${i}"`))
    .replace(/<p class="for">((?:(?!<\/p>).)*<\/p>(?:(?!class="for"|class="hear")[\s\S])*?<button class="hear")/g, (all, rest) => (told++, `<p class="for" id="for-n${++i}">${rest} aria-describedby="for-n${i}"`))
    .replace(/(data-send-film="[^"]+" data-title="([^"]+)"[^>]*)>Send this film</g, (all, a, n) => (told++, `${a} aria-label="Send this film: ${n}">Send this film<`)); };
  // the app is not open yet, and a visitor of the front page has not heard of it
  const APP = 'You can use the app free, whatever your church decides.'; let app = 0;
  for (const f of html) { const t = readFileSync(P + f, 'utf8'); if (t.includes(APP)) app++; const u = say(t).replaceAll(APP, 'Our prayer app is free for every person, whatever your church decides.'); if (u !== t) writeFileSync(P + f, u); }
  if (!told || !app) console.log(`Neat: buttons ${told}, the app ${app} NOT FOUND`);
  done.push(`${told} buttons say what they belong to`, `the prayer app by its name on ${app} pages`);
  edit('church/order', 'the price fits with very large letters', (t) => t.replace('.paper .sum b { font: 700 2.3rem/1.15', '.paper .sum b { font: 700 min(2.3rem, 13vw)/1.15'));
  // a page that is printed for a bedside: one clear sheet with the title, the verse, the prayer and the address (it had blurred titles, pale letters and up to seven sheets)
  const PAPER = '<style id="paper">@media print{@page{margin:15mm 17mm}*{text-shadow:none!important;box-shadow:none!important}html,body,main *{background:none!important}'
    + 'main *::before,main *::after{display:none!important}:root:root:root main :is(h1,h2,h3){color:#13233f!important}html body main .xm h1{position:static!important;width:auto!important;height:auto!important;clip:auto!important}:root:root:root main :is(p,li,blockquote,cite,.say,.nm){color:#222!important}h2,h3{break-after:avoid}main .band p,main blockquote{margin:0 0 3mm!important}main h2{margin:4mm 0 2mm!important}main section,main .wrap{padding:0 0 3mm!important;margin:0!important;max-width:none!important;min-height:0!important;display:block!important}'
    + 'button,.btn,.acts,form,input,main label,main video,.scene,.sky,.s-row,.s-band,.s-forty,.side-with,.printset,.tn,.nm-label,.xm .sky,footer .follow,footer .follow-us,footer .fine,main fieldset,main .who,main .small.muted,main .turn,main~p,.skip,.pn-one,[data-side]:not([data-side=me]){display:none!important}.prayer{border:0!important;padding:0!important}.prayer p{font-size:17pt!important;line-height:1.5!important;margin:0 0 4mm!important}'
    + 'footer .wrap{padding:0!important}footer{padding:3mm 0 0!important;border-top:1px solid #999!important;background:none!important}footer p{color:#444!important;margin:0 0 1mm!important}footer::after{content:"howtoprayforthesickandexpectamiracle.com";font:400 10pt Carlito,Calibri,sans-serif;color:#444}';
  const ONE = 'main section:not(:has(.prayer)):not(:has(h1)),main .prayer~*:not(.prayer){display:none!important}', DAY = 'main section:has(.turn)~section{display:none!important}'; let sheets = 0;
  for (const f of html) { if (!/^(prayer|40|es|pt)[\\/]|^(christmas|grief|prayer-for-healing|es|pt|healing-scriptures|prayer-for-my-sick-child)\.html$/.test(f)) continue; const t = readFileSync(P + f, 'utf8');
    if (/enviar|carta/.test(f) || t.includes('id="paper"')) continue; writeFileSync(P + f, t.replace('</head>', () => `${PAPER}${/class="prayer"/.test(t) ? ONE : DAY}}</style></head>`)); sheets++; }
  done.push(`one clear sheet when ${sheets} pages are printed`);
  // seen in the engine of Safari: the last telephone button stood against the one above it; the slide chooser showed pale words on white
  { const C = P + 'films/right-v1/menu.css', css = readFileSync(C, 'utf8'); writeFileSync(C, css + '\na[href*=findahelpline]{margin-top:10px}\n'); let k = 0;
    for (const f of html) { const t = readFileSync(P + f, 'utf8'), u = t.replaceAll('/films/right-v1/menu.css?1', '/films/right-v1/menu.css?2'); if (u !== t) { writeFileSync(P + f, u); k++; } }
    const S = P + 'church/slides.html', t = existsSync(S) ? readFileSync(S, 'utf8') : '', u = t.replace('</head>', () => `<style>select#set{-webkit-appearance:none;appearance:none;background:#1a2b49 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23d6b668' stroke-width='2'/%3E%3C/svg%3E") no-repeat right .8rem center/12px;padding-right:2.2rem}select#set option{color:#13233f;background:#fff}</style></head>`);
    if (!t.includes('id="set"')) console.log('Neat: the slide chooser NOT FOUND'); else writeFileSync(S, u); done.push(`Safari: the last telephone button on ${k} pages, and the slide chooser`); }
  // every address of ours in the emails must lead to a page: the build log names the ones that do not (nothing is changed)
  const mine = new Set(), code = [];
  const walk = (d) => { if (existsSync(d)) for (const e of readdirSync(d, { withFileTypes: true })) { const f = d + '/' + e.name; if (e.isDirectory()) walk(f); else if (/\.js$/.test(f) && !/shop/.test(f)) code.push(readFileSync(f, 'utf8')); } };
  walk(root + 'lib'); walk(root + 'api');
  for (const t of code) for (const [, a] of t.matchAll(/(?:howtoprayforthesickandexpectamiracle\.com|\$\{[\w.()]+\})(\/[a-z][\w\/.-]+[\w\/-])/g)) mine.add(a);
  const conf = existsSync(root + 'vercel.json') ? JSON.parse(readFileSync(root + 'vercel.json', 'utf8')) : {}, ways = [...(conf.redirects || []), ...(conf.rewrites || [])].map((w) => new RegExp('^' + w.source.replace(/\/:[\w]+\*?(\([^)]*\))?/g, '/?.*') + '$'));
  const lost = [...mine].filter((a) => { const q = a.replace(/\/$/, ''); return !(q === '' || /^\/(api|podcast)\b/.test(q) || existsSync(P + q.slice(1)) || existsSync(P + q.slice(1) + '.html') || existsSync(P + q.slice(1) + '/index.html') || ways.some((w) => w.test(q))); });
  done.push(`${mine.size} addresses in the emails${lost.length ? ', NOT FOUND: ' + lost.join(' ') : ' all lead to a page'}`);
  // our long email address breaks after the @, not in the middle of a word
  let n = 0; for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const t = readFileSync(P + f, 'utf8'), u = t.replace(/>(\s*[a-z]+)@howtopray/g, '>$1@<wbr>howtopray'); if (u !== t) { writeFileSync(P + f, u); n++; } }
  done.push(`the email address on ${n} pages`);
  // when an answer could not be sent, whoever uses only the keys stands on the same button again, not at the top of the page
  { const JS = "<script>addEventListener('submit',e=>{const b=e.submitter;if(!b)return;new MutationObserver((m,o)=>{if(b.disabled)return;o.disconnect();if(document.activeElement===document.body&&b.offsetParent)b.focus({preventScroll:true})}).observe(b,{attributes:true,attributeFilter:['disabled']})},true)</script>"; let k = 0;
    for (const f of html) { const t = readFileSync(P + f, 'utf8'); if (/<form\b[\s\S]*type=["']?email/.test(t)) { writeFileSync(P + f, t.replace(/<\/body>/, () => JS + '</body>')); k++; } }
    done.push(`the keys keep their place on ${k} pages with a form`); }
  edit('how-to-pray-for-a-sick-friend', 'one gold label on dark phones', (t) => t.replace('</head>', '<style>@media(prefers-color-scheme:dark){.stand p.label{color:#d6b668}}</style></head>'));
  // somebody who does not want to live sees the numbers at once, also when the list of the search does not load, and a press on a number always rings
  { const R = P + 'films/right-v1/', swap = (file, pairs) => { let t = readFileSync(R + file, 'utf8'); for (const [x, y] of pairs) { const u = t.replace(x, () => y); if (u === t) { console.log(`Neat: ${file} NOT FOUND: ${String(x).slice(0, 60)}`); return false; } t = u; } writeFileSync(R + file, t); return true; };
    const one = swap('find.js', [
      [/var DANGER = \/.*\/i;/, "var DANGER = /suicid|(kill|killing|hurt|hurting|harm|harming|cut|cutting) my ?self|(end|ending) it all|(end|ending|take|taking) my (own )?life|self.?harm|(want to|wanna|ready to) die|wish (i|that i) (was|were) dead|better off dead|(don.?t|do not) want to (live|be alive|be here|wake up)|(can.?t|cannot) go on|no reason to live|overdose|quiero morir|no quiero vivir|matarme|quitarme la vida|quero morrer|n[a\\u00e3]o quero (mais )?viver|me matar|tirar a minha vida/i, going = null;"],
      ['function search(q) {', `function search(q) {
    if (!LIST) { var bad = DANGER.test(q.replace(/\\u2019/g, "'")), low = bad || HARD.test(q) || ILL.test(q), at = 'https://howtoprayforthesickandexpectamiracle.com/'; return { list: low ? [['A free prayer for tonight', at + 'pray#tonight', 'pray'], ['Awake in the night', at + 'night', 'pray']] : [], hard: low, danger: bad }; }`],
      ['if (!LIST) return; var q = input.value.trim()', 'if (!LIST && !search(input.value).danger) return; var q = input.value.trim()'],
      ['if (LIST) return Promise.resolve(LIST);\n    return fetch(', 'if (LIST || going) return going || Promise.resolve(LIST);\n    return going = fetch('],
      ['LIST = d.map(', 'going = null; LIST = d.map('],
      ["}, function () { if (box)", "}).catch(function () { going = null; if (box && !search(input.value).danger)"],
      ['<p class="fd-t"><a href="https://findahelpline.com"', '<p class="fd-t" style="margin-top:.8rem"><a href="https://findahelpline.com"'],
      ['listen: listen };', "listen: listen, ready: function () { return !!LIST; } };"]]);
    const two = swap('menu.js', [
      ["'find.js?4'", "'find.js?5'"],
      ["s.onload = () => ok(window.lpFind?.load().then(() => window.lpFind)); s.onerror = () => ok(null);", "s.onload = () => { window.lpFind?.load(); ok(window.lpFind); }; s.onerror = () => { engine = null; s.remove(); ok(null); };"],
      ["const f = await load(); if (last !== t) return; const r = f ? f.search(t) : { list: [] }", `const f = await load(); if (last !== t) return; if (f && !f.ready() && !f.search(t).danger) { await f.load(); if (last !== t) return; }
  const r = f ? f.search(t) : /suicid|myself|(want to|wanna) die|my (own )?life|want to live|end it|quiero morir|quiero vivir|matarme|quero morrer|viver|me matar/i.test(t) ? { danger: true, hard: true, list: [['A free prayer for tonight', HOME + '/pray#tonight'], ['Awake in the night', HOME + '/night']] } : { list: [] }`],
      ['if (r.danger) f.listen(dan);', `if (r.danger && f) f.listen(dan); else if (r.danger) dan.innerHTML = '<p style="margin:.2rem 0 .8rem;padding:.8rem 1rem;border-radius:10px;background:#f5f0e4;color:#13233f">You matter to God. Please talk to a person now. They listen at any hour.<br><a style="display:inline-block;margin-top:.6rem;padding:.7rem 1rem;border-radius:8px;background:#13233f;color:#f5f0e4;font-weight:700" href="https://findahelpline.com">A number in your country</a></p>';`],
      ["count(a.closest('.mn-found')", "if (a.protocol === 'tel:') return; count(a.closest('.mn-found')"]]);
    let k = 0; for (const f of html) { const t = readFileSync(P + f, 'utf8'), u = t.replaceAll('right-v1/menu.js?4', 'right-v1/menu.js?6'); if (u !== t) { writeFileSync(P + f, u); k++; } }
    if (one && two && k) done.push(`the listeners stand in the search without its list, on ${k} pages`); }
  console.log(`Neat: ${done.join('; ')}.`);
};
