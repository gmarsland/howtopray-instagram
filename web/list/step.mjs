// /home, "Everything on this website": a list of every page, with the search first (25 December 2026). It was the old front page, with a form at its top.
// The prayers, the talks and the films come from find.json, so a new page appears here by itself.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const SITE = 'https://howtoprayforthesickandexpectamiracle.com', SHOP = 'https://jesusisthehealer.shop', M = '?utm_source=book-site&amp;utm_medium=list';
const G = {
  tonight: ['Pray tonight', [['Pray now', '/pray', 'The words are there at once. No email.'], ['Somebody you love is sick', '/someone-i-love-is-sick', 'What to do first, today.'], ['My child is sick', '/prayer-for-my-sick-child', 'For a mother or a father.'], ['Awake in the night', '/night', 'Big letters, few words, one thumb.'], ['Somebody has died', '/grief', 'For the one who is left, and for a friend.'], ['Put your hand here', '/hand', 'Pray for them by name. Less than a minute.'], ['Send them a prayer', '/send', 'By message, in your own words or ours.'], ['Light a window, with a child', '/light-a-window', 'For small hands, and for Grandma.']]],
  days: ['One day at a time', [['Seven days', '/seven', 'One short email a day, for someone you love.'], ['Forty days', '/40', 'From Ash Wednesday to Easter.'], ['Every evening', '/evening', 'One prayer, at the same hour.'], ['52 prayer cards', '/cards', 'To read, to print, to give.']]],
  read: ['Read', [['Chapter One, free', '/read', 'The God Who Heals.'], ['Who is Jesus?', '/jesus', 'Who we are praying to.'], ['What has God said?', '/healing-scriptures', 'The healing scriptures.'], ['Is it God’s will to heal me?', '/is-it-gods-will-to-heal-me', 'What Jesus said when somebody asked Him.'], ['How do I pray for a sick friend?', '/how-to-pray-for-a-sick-friend', 'Step by step.'], ['They asked Jesus for someone else', '/healings', 'Twelve stories from the Bible.'], ['You have prayed. What now?', '/next', 'Six doors.'], ['Tell one friend', '/tell', 'One honest letter.']]],
  play: ['Think it over', [['Where are you in the crowd?', '/crowd', 'One scene, and you are in it.'], ['What is the hardest part?', '/hardest', 'Choose the one that is true for you.'], ['Bible quizzes', '/quizzes', 'Eight of them, a few minutes each.']]],
  church: ['With your church', [['For your church', '/church', 'A film, and what it costs.'], ['The kit for this Sunday', '/church/kit', 'Words, slides and cards. Free.'], ['Give your church the audiobook', '/church/gift', 'A page with your church’s own name.'], ['The prayer app', '/the-app', 'What is coming, and when.']]],
  book: ['The book, the course and the shop', [['Paperback', '/buy/paperback', 'Fourteen short chapters.'], ['Kindle', '/buy/kindle', 'To read tonight.'], ['Send it to somebody', '/give', 'How to give the book.'], ['The course', '/course', 'US$25 until 31 December. US$100 from 1 January.'], ['Clothes and gifts', SHOP + '/' + M, 'Words from the Bible, to wear and to give.'], ['Where is my order?', SHOP + '/postage-and-returns' + M + '#hp-order', 'Postage, sizes and returns.']]],
  us: ['Who we are', [['About Graham', '/about', 'Who wrote this, and why.'], ['Help', '/help', 'And how to write to us.'], ['For podcast hosts', '/hosts', 'Invite Graham to your show.'], ['Not sure? Begin here', '/start', 'Choose the window that sounds like you.'], ['Español', '/es', 'Una oración por un enfermo.', 'es'], ['Português', '/pt', 'Uma oração por um doente.', 'pt'], ['Privacy', '/privacy', 'What we keep, and what we never see.']]],
};
const li = ([a, u, s, lang]) => `<li><a href="${u}"${u.startsWith('http') ? ' rel="noopener"' : ''}${lang ? ` lang="${lang}" hreflang="${lang}"` : ''}><b>${a}</b>${s ? `<span>${s}</span>` : ''}</a></li>`;
const win = '<span class="ls-w" aria-hidden="true"><i></i></span>';
export default (get, root = '') => {
  const P = root + 'public/', file = P + 'home.html'; if (!existsSync(file)) return console.log('List: no page /home');
  const old = readFileSync(file, 'utf8'), a = old.indexOf('<main'), b = old.indexOf('</main>'), faq = /<div class="faq">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/.exec(old)?.[0].replace(/<\/div>\s*<\/section>$/, '');
  if (a < 0 || b < 0 || !faq) return console.log('List: /home looks different, left alone');
  const all = JSON.parse(readFileSync(P + 'find.json', 'utf8')).filter((x) => x[1].startsWith(SITE)).map((x) => [x[0], x[1].slice(SITE.length)]), from = (p) => all.filter((x) => x[1].startsWith(p)).map(([n, u]) => [n, u]);
  const group = (id, [h, l], more = '', cls = '') => `<section class="ls-g${cls}" id="${id}"><h2>${win}${h}</h2><div><ul>${l.map(li).join('')}</ul>${more}</div></section>`;
  const long = (word, l) => `<details class="ls-all"><summary>${word}</summary><ul class="ls-short">${l.map(li).join('')}</ul></details>`;
  const prayers = from('/prayer/'), talks = from('/podcast/'), films = from('/watch/');
  const main = `<main id="main" class="ls">
<header class="ls-top"><p class="ls-sky" aria-hidden="true"></p><h1>Everything on this website</h1><p>Every page, in one place. The prayers and the whole audiobook are free. Jesus paid for it all.</p>
<p><a class="ls-find" href="#tonight" data-menu><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.500 21 21"/></svg>What are you looking for?</a></p></header>
${group('tonight', G.tonight, long(`Every prayer, for every kind of day <i>${prayers.length}</i>`, prayers))}
${group('days', G.days)}
${group('read', G.read)}
${group('listen-free', ['Listen', [['The whole audiobook, free', '/free', 'Read by Graham. About four hours.'], ['Hear a minute first', '/audiobook', 'And what is in each chapter.'], ['The podcast', '/podcast', 'One honest question in each episode.']]], long(`Every episode, by its question <i>${talks.length}</i>`, talks))}
${group('watch', ['Watch', [['Every film, by its question', '/watch', 'Which question is yours?'], ['Twelve very short films', '/watch#who', 'Who do you know who is like this?'], ['Four healings from the Bible', '/films', 'In the words of the Bible.']]], long(`Every film <i>${films.length}</i>`, films))}
${group('think', G.play)}
${group('church', G.church)}
${group('book', G.book)}
${group('us', G.us)}
<section class="ls-g" id="questions"><h2>${win}Questions</h2><div>${faq}</div></section>
`;
  let t = old.slice(0, a) + main + old.slice(b);
  t = t.replace('</head>', '<link rel="stylesheet" href="/films/list-v1/list.css?1">\n</head>').replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, '$1Every page in one place: prayers for every kind of day, the free audiobook, the podcast, the films, the book, the course and the shop."').replace(/(<meta property="og:title" content=")[^"]*"/, '$1Everything on this website"').replace(/<div class="strip">[\s\S]*?<\/script>/, '').replace('</body>', '<script src="/films/list-v1/list.js?1" defer></script>\n</body>');
  // what only the old page needed: the player of its film, and the one-page prayer
  t = t.replace(/<script>(?:(?!<\/script>)[\s\S])*bookfilm(?:(?!<\/script>)[\s\S])*<\/script>\n?/g, '').replace(/<link rel="stylesheet" href="\/films\/light-v1\/hold\.css\?1">\n?|<script src="\/films\/light-v1\/hold\.js\?1" defer><\/script>\n?/g, '').replace('straight away, right here, and I email', 'straight away, and I email');
  mkdirSync(P + 'films/list-v1', { recursive: true }); for (const f of ['list.css', 'list.js']) writeFileSync(P + 'films/list-v1/' + f, get('files/' + f));
  writeFileSync(file, t); console.log(`List: /home names ${(main.match(/<li>/g) || []).length} places`);
};
