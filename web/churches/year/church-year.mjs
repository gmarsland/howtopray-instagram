// The app for a church is sold by the year, by size. Changes /church, /church/kit and /app together:
// takes off every promise that a church has the app free, takes the Twelve Pack off /church, and puts the offer there.
// Runs last, on the finished files. The build stops if a text to change is not there.
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = process.env.SITE_DIR || 'public';
const fail = (m) => { console.error('Church year: ' + m); process.exit(1); };
function change(file, swaps) {
  let text = readFileSync(`${ROOT}/${file}`, 'utf8');
  for (const [from, to, times = 1] of swaps) {
    const n = typeof from === 'string' ? text.split(from).length - 1 : (text.match(new RegExp(from, 'g')) || []).length;
    if (n !== times) fail(`expected ${times}, found ${n}, in ${file}: ${String(from).slice(0, 70)}`);
    text = typeof from === 'string' ? text.split(from).join(to) : text.replace(from, () => to);
  }
  writeFileSync(`${ROOT}/${file}`, text);
}

const PRICES = [
  ['Up to 25 people', 'A$1,250', 'A$1,375 with GST'],
  ['Up to 50 people', 'A$2,500', 'A$2,750 with GST'],
  ['Up to 100 people', 'A$5,000', 'A$5,500 with GST'],
  ['Up to 250 people', 'A$9,000', 'A$9,900 with GST'],
  ['Up to 500 people', 'A$12,000', 'A$13,200 with GST'],
  ['Up to 1,000 people', 'A$15,000', 'A$16,500 with GST'],
  ['More than 1,000', 'A$15 a person', 'A$16.50 with GST'],
];
const mail = 'mailto:graham@howtoprayforthesickandexpectamiracle.com?subject=' + encodeURIComponent('Yes, our church would like a year in the app')
  + '&body=' + encodeURIComponent('Yes.\n\nOur church:\nOur town:\nHow many come on a usual Sunday:\nMy name:\n');
const li = (b, rest) => `    <li><strong>${b}</strong> ${rest}</li>`;

const OFFER = `<section class="band mist" id="app"><div class="wrap narrow stack">
  <p><span class="state">Opens in January 2027</span></p>
  <h2>Your church, praying for its own sick, every day</h2>
  <p>Someone asks for prayer in a short video, on their own phone. Your people see it and pray. The person sees how many have prayed. When there is good news, it is waiting in the app for everyone who prayed.</p>
  <p><strong>Any person can join the app free. A church pays for its year, by its size.</strong></p>
  <h3>What your church has for its year</h3>
  <ul class="its">
${[
    li('My church.', 'Each person can see the prayers of your own church by themselves.'),
    li('A link and a code.', 'Show the code on the screen on Sunday. People scan it and join with your church.'),
    li('Your church’s name', 'and town in the app, on a page with your code.'),
    li('One number for the leader.', 'How many have joined. Never a list of names, or who is sick.'),
  ].join('\n')}
  </ul>
</div></section>

<section class="band" id="price"><div class="wrap narrow stack">
  <h2>What it costs</h2>
  <p>Count the people who come on a usual Sunday. For a church of 100, it is about a dollar a week for each person.</p>
  <table class="year"><caption>For a year, in Australian dollars, plus GST</caption>
    <thead class="vh"><tr><th scope="col">People on a usual Sunday</th><th scope="col">Price for a year</th></tr></thead>
    <tbody>
${PRICES.map(([size, price, gst]) => `      <tr><th scope="row">${size}</th><td><b>${price}</b> <span>${gst}</span></td></tr>`).join('\n')}
    </tbody>
  </table>
  <p>If more people join, nobody is turned away. Nothing renews by itself. These prices are for churches in Australia.</p>
  <h3>If your church cannot pay that</h3>
  <p>Tell us what your church can pay this year. We will agree one amount, and you will have all of it. We do not ask for proof.</p>
  <h3>If you are one of the first ten</h3>
  <p>The first ten churches keep their price for as long as they stay. Your year starts on the day your church can use the app, not the day you pay.</p>
  <h3>Your money back</h3>
  <p>If your church cannot use the app in a phone’s browser by 28 February 2027, we return all of it. You will not need to ask.</p>
  <p>Then pray together for forty days. If it was not worth it, write to us within 60 days of your first day. We return every dollar.</p>
</div></section>

<section class="band mist" id="yes"><div class="wrap narrow stack">
  <h2>What to know before you say yes</h2>
  <ul class="its">
${[
    li('It opens in January 2027, on the web first, and no church has used it.', 'You would be one of the first.'),
    li('Every member of the app can see a prayer request,', 'not only your church. We tell each person before they ask. So people far away will pray for them too.'),
    li('It works in the browser on a phone.', 'The iPhone and Android apps follow, when Apple and Google approve them.'),
    li('You pay Infinite Intelligence Pty Ltd, a company.', 'It is a purchase, not a gift, and it is not tax deductible.'),
  ].join('\n')}
  </ul>
  <h2>Would you like your church to be one of the ten?</h2>
  <p>Write “yes”, with your church’s name, your town and how many come on a Sunday. You pay nothing until you have read a one-page order.</p>
  <p class="acts"><a class="btn" href="${mail.replace(/&/g, '&amp;')}">Write to Graham</a></p>
  <p class="small muted" style="overflow-wrap:anywhere">Or write to graham@howtoprayforthesickandexpectamiracle.com</p>
  <h3>Not ready? Shall I tell you the day it opens?</h3>
  <form class="signup light"`;

const CSS = `.year { width: 100%; border-collapse: collapse; text-align: left; } .year caption { text-align: left; padding: 0 0 0.6rem; } .year th, .year td { padding: 0.8rem 0; border-top: 1px solid var(--rule); vertical-align: top; } .year th { font-weight: 400; padding-right: 1rem; } .year td { text-align: right; } .year td span { display: block; } .year .vh th { position: absolute; width: 1px; height: 1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); }
</style>`;

change('church.html', [
  [/<section class="band mist" id="app">[\s\S]*?<form class="signup light"/, OFFER],
  [/<section class="band" id="pack">[\s\S]*?<\/section>/, `<section class="band" id="book"><div class="wrap narrow stack">
  <h2>Would you like the book for your group?</h2>
  <p><a href="/buy/paperback?utm_source=church">The paperback is on Amazon</a>, one copy or several, posted to you. Every chapter ends with Scriptures, questions and a prayer.</p>
</div></section>`],
  ['<a class="btn line" href="/church/slides">See the slides</a></p>', '<a class="btn line" href="#app">The app for your church</a></p>'],
  ['<summary>Do we have to buy the pack?</summary><div class="a"><p>No. The kit is complete without it, and the app will be too. The pack is printed books, and the work done for you.</p>',
    '<summary>Do we have to pay to begin?</summary><div class="a"><p>No. The kit, the prayers and the forty days are free, and complete without the app. Any person can also join the app free. What a church pays for is its own year in the app.</p>'],
  [/  if \(\/\[\?&\]pack=thanks[\s\S]*?\n\}\)\(\);/, '})();'],
  ['</style>', CSS],
]);
const page = readFileSync(`${ROOT}/church.html`, 'utf8');
if (/Twelve Pack|data-pack|stay free|no paid version|as a gift\. In return/.test(page)) fail('an old promise is still on /church');
change('church/kit.html', [['<a href="/church">About the app and the Twelve Pack</a>', '<a href="/church#app">About the app for your church</a>']]);
change('app.html', [
  ['The app will be free for everyone, and free for every church.', 'Any person can join the app free. A church pays for its year, by its size.'],
  ['<li>Every church can use it free.</li>', '<li>Any person can join free. A church pays for its year, by its size.</li>'],
  [', for every church.', '.', 2],
  ['I will not name an opening date until the day it opens.', 'It opens in January 2027, on the web first.'],
]);
if (/for every church/.test(readFileSync(`${ROOT}/app.html`, 'utf8'))) fail('an old promise is still on /app');
console.log('Church year: /church, /church/kit and /app say what a church pays.');
