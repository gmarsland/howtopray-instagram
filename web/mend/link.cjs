// Draws the picture that a link shows in a message: node link.cjs OUT (the windows come from the live website)
const { chromium } = require('playwright'), fs = require('fs'), O = process.argv[2], W = '/tmp/w/', only = process.argv[3];
const C = {
  about: ['room-lit', 'Who is', 'Graham?', 'The author of the book'],
  audiobook: ['room-lit', 'Press play.', 'Hear it all.', 'The whole audiobook, read by the author'],
  free: ['room-lit', 'Who pays for it?', 'Jesus.', 'The whole audiobook, free'],
  help: ['greeting', 'How can we', 'help?', ''],
  hosts: ['stage', 'Somebody listening knows', 'someone who is sick.', 'Invite Graham Marsland to your show'],
  friend: ['prayer', 'How do I pray for', 'a sick friend?', 'What to say, and what never to say'],
  verses: ['candle', 'What has God said', 'about healing?', 'Sixteen Bible verses to pray aloud'],
  healing: ['candle', 'A prayer for', 'someone you love', 'Free, with a place for their name'],
  next: ['bench', 'You have prayed.', 'What now?', ''],
  start: ['falls', 'Where are you', 'today?', 'One question, and one next step'],
  wear: ['roses', 'Somebody', 'told you.', 'Jesus is the healer'],
  home: ['room-lit', 'What are you', 'looking for?', 'Everything, on one page'],
  seven: ['candle', 'Seven days to pray for', 'someone you love', 'One short email a day, free'],
  grief: ['candle', 'Jesus', 'wept.', 'For someone who is grieving'],
  night: ['candle', 'You are awake.', 'So is He.', 'A quiet page for the night'],
  tell: ['greeting', 'Who will you', 'tell first?', 'One honest letter to one friend'],
  window: ['room-lit', 'Who is sick?', 'Light a window.', 'For a child, and for a class'],
  quizzes: ['arcade', 'How much do you', 'remember?', 'Eight quizzes for two, or for a group'],
  'q-today': ['bench', 'Where am I', 'today?', 'Eight things Jesus asked of His followers'],
  'q-which': ['balls', 'Which promise', 'is this?', 'A quiz on healing verses'],
  'q-who': ['bumper', 'Who met', 'Jesus?', 'A quiz on the Gospels and Acts'],
  'q-what': ['pottery', 'What did He', 'promise?', 'A quiz on the promises in the Bible'],
  'q-next': ['bounce', 'What happened', 'next?', 'A Bible quiz on healing miracles'],
  'q-say': ['podcast', 'What would', 'you say?', 'A quiz on praying for a sick friend'],
  'q-true': ['falls', 'True,', 'or not quite?', 'A quiz on praying for the sick'],
  'q-finish': ['arcade', 'Finish', 'the promise', 'A quiz on healing verses'],
};
const u = (f) => 'data:image/webp;base64,' + fs.readFileSync(W + f + '.webp').toString('base64');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [n, [w, a, g, s]] of Object.entries(C)) { if (only && !only.split(',').includes(n)) continue;
    await p.setContent(`<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#0b1530;font-family:Gelasio,Georgia,serif;color:#fffaf0}
.k{position:absolute;inset:0;background:url(${u('brick-night')}) 0 0/520px;filter:brightness(1.5)}.v{position:absolute;inset:0;background:radial-gradient(ellipse 460px 430px at 905px 330px,rgba(255,196,110,.36),transparent 72%),linear-gradient(90deg,#0b1530f2 0,#0b1530d9 42%,#0b153000 66%)}
.w{position:absolute;left:710px;top:22px;width:390px;height:585px}.w img{position:absolute;display:block}.w .p{left:17.5%;top:13.5%;width:65%;height:69.5%;object-fit:cover;object-position:50% 20%}.w .f{inset:0;width:100%;height:100%}
.t{position:absolute;left:64px;top:0;width:640px;height:630px;display:flex;flex-direction:column;justify-content:center}h1{font-weight:700;font-size:var(--s);line-height:1.12;text-wrap:balance;letter-spacing:-.005em}h1 b{display:block;color:#ecd08a}p{font:400 34px/1.3 Carlito,Calibri,sans-serif;margin-top:26px;color:#f5f0e4}</style><i class=k></i><i class=v></i><div class=w><img class=p src="${u(w)}"><img class=f src="${u('wina-lit')}"></div><div class=t><h1>${a}<b>${g}</b></h1>${s ? `<p>${s}</p>` : ''}</div>`);
    await p.evaluate(async () => { await document.fonts.ready; const h = document.querySelector('h1'); let s = 104; do h.style.setProperty('--s', s + 'px'); while ((h.scrollWidth > 640 || h.offsetHeight > s * 1.12 * 3.1) && (s -= 2) > 50); });
    await p.waitForTimeout(80); await p.screenshot({ path: `${O}/${n}.jpg`, type: 'jpeg', quality: 82 }); }
  await b.close(); })();
