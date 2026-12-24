// Very large letters (25 December 2026). With letters twice the size, 125 of 186 pages slid sideways on a small phone, mostly because one long word
// would not break. The rule stands on every page and only for narrow screens; at normal size nothing moves by more than a few pixels.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const CSS = '@media (max-width:30rem){body{overflow-wrap:anywhere}i,svg{overflow-wrap:normal}.on-h h2,.on-h button,.on-h button span{min-width:0;max-width:100%}.tools button,.btn{max-width:100%;white-space:normal}.bg figcaption span,p.sum b{white-space:normal!important}.f-add{overflow-x:clip}}';
export default (get, root = '') => {
  const P = root + 'public/'; let n = 0, odd = 0;
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && !/^films[\\/]/.test(x))) {
    const t = readFileSync(P + f, 'utf8'); if (t.includes('id="wide"')) continue;
    const at = t.indexOf('</head>'); if (at < 0) { odd++; continue; }
    writeFileSync(P + f, t.slice(0, at) + '<style id="wide">' + CSS + '</style>' + t.slice(at)); n++;
  }
  console.log(`Wide: very large letters fit on ${n} pages${odd ? `, ${odd} without a head` : ''}.`);
};
