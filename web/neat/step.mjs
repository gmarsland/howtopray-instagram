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
  // our long email address breaks after the @, not in the middle of a word
  let n = 0; for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const t = readFileSync(P + f, 'utf8'), u = t.replace(/>(\s*[a-z]+)@howtopray/g, '>$1@<wbr>howtopray'); if (u !== t) { writeFileSync(P + f, u); n++; } }
  done.push(`the email address on ${n} pages`);
  console.log(`Neat: ${done.join('; ')}.`);
};
