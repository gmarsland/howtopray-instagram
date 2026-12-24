// Very large letters (25 December 2026). With letters twice the size, 125 of 186 pages slid sideways on a small phone, mostly because one long word
// would not break. The rule stands on every page and only for narrow screens; at normal size nothing moves by more than a few pixels.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
const CSS = '@media (max-width:30rem){body{overflow-wrap:anywhere}i,svg{overflow-wrap:normal}.on-h h2,.on-h button,.on-h button span{min-width:0;max-width:100%}.tools button,.btn{max-width:100%;white-space:normal}.bg figcaption span,p.sum b{white-space:normal!important}.f-add{overflow-x:clip}}'
  // the first press of Tab: "Skip to the page" lay under the bar with the switch on 75 pages
  + '.skip:focus{z-index:60}'
  // a phone held sideways: the title and the first words stand in the first view (33 pages had the title below the edge); the menu button holds the row of links
  + '@media (orientation:landscape) and (max-height:480px){html:has(script[src*="menu.js"]) .top>.wrap>nav{display:none}main h1{font-size:clamp(1.7rem,9vh,2.3rem)!important;line-height:1.14!important}.pn-top .scene{height:96px}.b-asked .s-row{display:none}.fin>.wrap{padding-top:1.4rem}.begin .stage{min-height:calc(100svh - 3rem)!important}.begin .title{padding-top:3rem}.begin .title .btn{min-height:3.2rem}.nd-say{padding-top:3.6rem}}';
// telephones and tablets that stopped before the autumn of 2022 (iOS 15 and older): files/old.js says our newer rules in words they know; every other device skips it
const OLD = "<script>if(!(window.CSS&&CSS.supports&&CSS.supports('height','1svh')&&CSS.supports('selector(:has(a))')&&CSS.supports('overflow','clip'))){document.write('<script src=/films/old-v1/old.js?1><\\/script>')}</script>";
export default (get, root = '') => {
  const P = root + 'public/'; mkdirSync(P + 'films/old-v1', { recursive: true }); writeFileSync(P + 'films/old-v1/old.js', get('files/old.js')); let n = 0, odd = 0;
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && !/^films[\\/]/.test(x))) {
    const t = readFileSync(P + f, 'utf8'); if (t.includes('id="wide"')) continue;
    const at = t.indexOf('</head>'); if (at < 0) { odd++; continue; }
    writeFileSync(P + f, t.slice(0, at) + '<style id="wide">' + CSS + '</style>' + OLD + t.slice(at)); n++;
  }
  console.log(`Wide: very large letters fit on ${n} pages${odd ? `, ${odd} without a head` : ''}.`);
};
