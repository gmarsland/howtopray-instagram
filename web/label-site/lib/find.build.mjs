// The one list for the search on both websites. Writes public/find.json. Run after a change: node lib/find.build.mjs
// A place: [name, address, kind, the words that people type]. B = the book's website, S = the shop.
// Kinds: pray, read, hear, watch, wear (sold), buy (sold), help. In fear or grief nothing of the kinds wear and buy is shown (public/find.js).
import { readFile, writeFile } from 'node:fs/promises';
export const B = 'https://howtoprayforthesickandexpectamiracle.com', S = 'https://jesusisthehealer.shop';
const PLACES = [
  ['A free prayer for tonight', B + '/pray#tonight', 'pray', 'pray prayer now tonight sick ill healing heal someone friend mum mother dad father husband wife hospital help'],
  ['Someone you love is sick', B + '/someone-i-love-is-sick', 'pray', 'someone i love family sick ill mum mom dad wife husband friend cancer hospital diagnosis what to do help'],
  ['A prayer for my sick child', B + '/prayer-for-my-sick-child', 'pray', 'child baby son daughter kid newborn sick fever hospital'],
  ['Before an operation', B + '/prayer/before-an-operation', 'pray', 'surgery operation surgeon theatre'],
  ['While you wait for results', B + '/prayer/while-you-wait-for-results', 'pray', 'test results scan biopsy waiting blood test'],
  ['When the news is bad', B + '/prayer/when-the-news-is-bad', 'pray', 'diagnosis bad news cancer tumour tumor doctor said'],
  ['When you are afraid', B + '/prayer/when-you-are-afraid', 'pray', 'afraid scared fear frightened anxious anxiety panic'],
  ['Awake in the night', B + '/night', 'pray', 'sleep night awake insomnia 2am lamp cannot sleep tired'],
  ['When you are in pain', B + '/prayer/when-you-are-in-pain', 'pray', 'pain hurt hurting sore back migraine headache'],
  ['Beside a hospital bed', B + '/prayer/beside-a-hospital-bed', 'pray', 'hospital bed ward icu intensive care visit coma'],
  ['When the treatment is long', B + '/prayer/when-the-treatment-is-long', 'pray', 'chemo chemotherapy radiation treatment dialysis cancer long'],
  ['When you feel alone', B + '/prayer/when-you-feel-alone', 'pray', 'alone lonely nobody loneliness'],
  ['For a broken heart', B + '/prayer/for-a-broken-heart', 'pray', 'broken heart divorce heartbreak sad depressed depression'],
  ['In the darkest valley', B + '/prayer/in-the-darkest-valley', 'pray', 'dying death palliative hospice end of life terminal'],
  ['For someone who is grieving', B + '/prayer/for-someone-who-is-grieving', 'pray', 'grief grieving died dead death funeral lost loss widow passed away miscarriage'],
  ['For a carer', B + '/prayer/for-a-carer', 'pray', 'carer caregiver nurse caring exhausted'],
  ['For someone who is far away', B + '/prayer/for-someone-far-away', 'pray', 'far away overseas distance phone long distance'],
  ['For an older person', B + '/prayer/for-an-older-person', 'pray', 'old older elderly grandmother grandma nan grandfather grandad dementia aged'],
  ['When they say it is impossible', B + '/prayer/when-they-say-it-is-impossible', 'pray', 'impossible nothing more can be done incurable terminal no hope hopeless'],
  ['When it has been years', B + '/prayer/when-it-has-been-years', 'pray', 'years chronic long illness still sick'],
  ['When you have doubts', B + '/prayer/when-you-have-doubts', 'pray', 'doubt doubts faith unbelief not sure'],
  ['To thank God for healing', B + '/prayer/thank-you-for-healing', 'pray', 'thank thanks healed better testimony answered'],
  ['Prayers for healing', B + '/prayer-for-healing', 'pray', 'prayer healing short prayers miracle'],
  ['Put your hand here, and pray for them', B + '/hand', 'pray', 'hand lay hands pray now name'],
  ['One short prayer each evening', B + '/evening', 'pray', 'evening daily every day calendar remind reminder'],
  ['Forty days of prayer', B + '/40', 'pray', 'forty 40 days lent easter ash wednesday daily devotional'],
  ['52 free prayer cards', B + '/cards', 'pray', 'cards prayer cards print bible verse free download'],
  ['Free words to send to them', B + '/send', 'pray', 'send message text what to say write words sms whatsapp get well'],
  ['The free prayer app', B + '/the-app', 'pray', 'app phone iphone android download prayer request ask for prayer'],
  ['Healing scriptures', B + '/healing-scriptures', 'read', 'scripture scriptures bible verses verse healing word'],
  ['How to pray for a sick friend', B + '/how-to-pray-for-a-sick-friend', 'read', 'how to pray friend what to say step by step guide'],
  ['Is it God\u2019s will to heal me?', B + '/is-it-gods-will-to-heal-me', 'read', 'gods will heal me why does god want willing'],
  ['Healing stories in the Bible', B + '/healings', 'read', 'healing stories bible miracles jesus healed'],
  ['Read Chapter One, free', B + '/read', 'read', 'read chapter one sample book free look inside'],
  ['Who is Jesus?', B + '/jesus', 'read', 'jesus who is god christian christianity believe saved gospel new'],
  ['What now?', B + '/next', 'read', 'new christian next what now follow jesus baptism church bible start'],
  ['Who is Graham Marsland?', B + '/about', 'read', 'graham marsland author who about writer'],
  ['Bible quizzes', B + '/quizzes', 'read', 'quiz quizzes game small group questions'],
  ['Where are you in the crowd?', B + '/crowd', 'read', 'crowd quiz story evening with jesus'],
  ['The audiobook, free', B + '/audiobook', 'hear', 'audiobook audio book listen free hear spotify audible'],
  ['The podcast, free', B + '/podcast', 'hear', 'podcast episode episodes listen talk talks preaching sermon apple spotify'],
  ['The films', B + '/films', 'watch', 'film films video videos movie watch bible daughter i am willing'],
  ['Seven days to pray for someone you love', B + '/seven', 'pray', 'seven 7 days week plan daily pray someone love start'],
  ['Twelve short films: who do you know?', B + '/watch#who', 'watch', 'film films short twelve who do you know carer nurse grandmother friend'],
  ['Every film, by its question', B + '/watch', 'watch', 'film films video short song songs music ad reel saw instagram youtube tiktok'],
  ['\u201cThat\u2019s impossible!\u201d, the film', S + '/impossible', 'watch', 'impossible film not with jesus trout fish mat cushion storm video song'],
  ['\u201cSomebody Told Me\u201d, the song', S + '/somebody-told-me', 'watch', 'somebody told me song laundry film who told you thank'],
  ['For your church', B + '/church', 'church', 'church pastor leader minister elder place reserve congregation'],
  ['The free church kit', B + '/church/kit', 'church', 'church kit sermon slides small group outline guide pastor free'],
  ['Invite Graham to your show', B + '/hosts', 'help', 'host podcast guest interview radio invite speaker press media'],
  ['Where is my order?', S + '/postage-and-returns#hp-order', 'help', 'order where is my order track tracking parcel delivery late not arrived email confirmation status'],
  ['What postage costs', S + '/postage-and-returns#hp-post', 'help', 'postage shipping delivery cost price international overseas australia uk canada how long'],
  ['Size guide', S + '/postage-and-returns#hp-size', 'help', 'size sizes sizing size guide measure fit small large xl 2xl 3xl'],
  ['Something is wrong with my order', S + '/postage-and-returns#hp-back', 'help', 'return returns refund faulty damaged wrong size exchange cancel change money back'],
  ['How you pay', S + '/postage-and-returns#hp-pay', 'help', 'pay payment card paypal google pay currency dollars checkout'],
  ['Write to us', S + '/postage-and-returns#hp-write', 'help', 'contact email write help support phone question'],
  ['Help, and how to write to us', B + '/help', 'help', 'help contact email unsubscribe audiobook problem question'],
  ['Privacy', B + '/privacy', 'help', 'privacy data personal cookies'],
  ['The whole shop', S + '/', 'wear', 'shop clothes clothing store merch merchandise wear buy'],
  ['Gifts for someone who is sick', S + '/gifts-for-someone-who-is-sick', 'wear', 'gift gifts present get well hospital sick friend care package'],
  ['The book, every edition', S + '/books', 'buy', 'book books paperback hardcover kindle heirloom ebook buy amazon price'],
  ['The paperback', B + '/buy/paperback', 'buy', 'paperback book buy amazon'],
  ['The Kindle book', B + '/buy/kindle', 'buy', 'kindle ebook e-book book buy amazon tablet'],
  ['Give the book to somebody', B + '/give', 'buy', 'give gift book present friend send'],
  ['The course', B + '/course', 'buy', 'course lessons video class learn teach training online pre-order'],
  ['Happy birthday, Jesus: sign His card', S + '/christmas', 'pray', 'christmas birthday card jesus nativity xmas']
];
// the pages of the book's website, kept by the thread of that website (address, name, purpose, words): words are joined to a place above, other pages are added
const BOOK = JSON.parse(await readFile('lib/find-book.json', 'utf8')).pages, OWN = { '/#book': S + '/books', '/free': B + '/audiobook', '/wear': S + '/', '/christmas': S + '/christmas', '/home': B + '/help', '/start': 0 };
for (const x of BOOK) {
  if (x.path === '/finished') continue; // only the code on the last piece of the puzzle leads there
  const u = x.path in OWN ? OWN[x.path] : B + x.path, had = u && PLACES.find((q) => q[1] === u);
  if (had) had[3] = [...new Set((had[3] + ' ' + (x.path in OWN ? '' : x.words)).trim().split(/\s+/))].join(' ');
  else PLACES.push([x.name, u || B + x.path, /^\/podcast/.test(x.path) ? 'hear' : /^\/watch/.test(x.path) ? 'watch' : /^\/church/.test(x.path) ? 'church' : x.house === 'pray' ? 'pray' : x.house === 'who' ? 'help' : 'read', x.words]);
}
// more words for the things of the home, by a word in their name
const MORE = { Hat: 'sun hat wide brim brimmed fishing summer bucket boonie', Mug: 'cup coffee tea gift', Cap: 'hat baseball', Beanie: 'hat winter wool', Socks: 'sock feet', Tote: 'bag shopping', Bottle: 'drink water flask', Candle: 'light smell gift', Coaster: 'drink table gift', Calendar: '2027 year wall date gift', Puzzle: 'jigsaw pieces game hospital gift', Blanket: 'throw warm bed gift', Cushion: 'pillow sofa', Bowl: 'dog pet food', Rug: 'mat door', Sign: 'garden yard front', Poster: 'wall art print picture', Journal: 'notebook diary write', Card: 'cards write envelope church', Case: 'phone samsung cover', prayers: 'cards print download pdf home' };
// the same plain names as on the cards (SAY in public/shop-ui.js)
const SAY = [['Premium Hoodie', 'Hoodie'], ['Heavyweight Hoodie', 'Hoodie'], ['Premium Crew Jumper', 'Crew jumper'], ['Heavyweight Crew Sweatshirt', 'Crew jumper'], ['Knitted Jumper', 'Knitted jumper'], ['Heavyweight T-Shirt', 'T-shirt'], ["Women's Relaxed T-Shirt", "Women's T-shirt"], ["Kids' Hoodie", "Kids' hoodie"], ["Kids' T-Shirt", "Kids' T-shirt"]];
const pieces = JSON.parse(await readFile('lib/find-pieces.json', 'utf8')).map(([n, u, w]) => [SAY.reduce((t, [a, b]) => t.endsWith(', ' + a) ? t.slice(0, -a.length) + b : t, n), S + u, 'wear', (w + ' ' + Object.keys(MORE).filter((k) => new RegExp('\\b' + k + '\\b', 'i').test(n)).map((k) => MORE[k]).join(' ')).trim()]);
await writeFile('public/find.json', JSON.stringify([...PLACES, ...pieces]));
console.log('find: ' + PLACES.length + ' places, ' + pieces.length + ' pieces');
