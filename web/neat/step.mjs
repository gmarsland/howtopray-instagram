// Small finds of the review of every page (25 December 2026). Each edit names itself in the build log when its place is not found.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
export default (get, root = '') => {
  const P = root + 'public/', done = [];
  const edit = (page, name, fn) => { const p = P + page + '.html', t = readFileSync(p, 'utf8'), n = fn(t); if (n === t) return console.log(`Neat: ${name} NOT FOUND`); writeFileSync(p, n); done.push(name); };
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
  // our long email address breaks after the @, not in the middle of a word
  let n = 0; for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const t = readFileSync(P + f, 'utf8'), u = t.replace(/>(\s*[a-z]+)@howtopray/g, '>$1@<wbr>howtopray'); if (u !== t) { writeFileSync(P + f, u); n++; } }
  done.push(`the email address on ${n} pages`);
  console.log(`Neat: ${done.join('; ')}.`);
};
