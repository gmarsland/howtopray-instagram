// The books in the shop (Graham, 24 December 2026: "make it so they can buy the books from the shop also").
// shelf() is the row of five on the front page (as a template that shop-ui.js puts in its place) and on /books.
// Amazon sells the printed books and the Kindle edition, so they are never in the shop's bag; the book's website sells the audiobook.
// The ebook may be sold nowhere but on Amazon before 14 January 2027. Prices: the ones set for Amazon.com, as on the book's website.
import { readFileSync } from 'node:fs';
import { page, esc, SITE, BOOK } from './shell.mjs';
export const PATH = '/books';
export const KINDLE_UNTIL = '2027-01-02T00:00:00Z'; // the same moment as on the book's website
const BOOKS = [
  { id: 'paperback', name: 'Paperback', price: 'US$14.99 on Amazon', why: 'To read with your Bible open, underline, and lend to a friend.', go: '/buy/paperback', does: 'Buy the paperback', spine: 1, w: 480, h: 720 },
  { id: 'hardcover', name: 'Hardcover', price: 'US$39.99 on Amazon', why: 'A strong copy for your shelf, your church library or a small group leader.', go: '/buy/hardcover', does: 'Buy the hardcover', spine: 1, w: 480, h: 720 },
  { id: 'heirloom', name: 'Heirloom Edition', price: 'US$79.99 on Amazon', why: 'In full colour, with a page to write a name and a message. Made to be given.', go: '/buy/heirloom', does: 'Buy the Heirloom Edition', w: 402, h: 600 },
  { id: 'kindle', name: 'Kindle', price: `<span data-until="${KINDLE_UNTIL}">US$4.99 until 2 January</span><span data-from="${KINDLE_UNTIL}" hidden>US$9.99 on Amazon</span>`, why: 'On your phone, tablet or Kindle, with every scripture a tap away.', go: '/buy/kindle', does: 'Buy the Kindle book', w: 360, h: 576 },
  { id: 'audio', name: 'Audiobook', price: 'US$14.99, or free', why: 'Read by the author. Buy it to help the work, or hear it free.', go: '/audiobook', does: 'Get the audiobook', w: 480, h: 480 },
];
const to = (path, medium, content) => `${BOOK}${path}?utm_source=label&amp;utm_medium=${medium}&amp;utm_content=${content}`;
const cover = (b) => `<span class="bk-3d bk-${b.id}" aria-hidden="true">${b.spine ? `<img class="bk-sp" src="/covers/book-${b.id}-spine-v1.webp" alt="" width="30" height="720" loading="lazy">` : ''}<img class="bk-fr" src="/covers/book-${b.id}-v1.webp" alt="" width="${b.w}" height="${b.h}" loading="lazy"></span>`;

export const shelf = (medium, h = 'h2') => `<section class="bk" id="books" aria-labelledby="books-h"><div class="sh-wide">
<${h} id="books-h">${h === 'h1' ? 'How to Pray for the Sick and Expect a Miracle' : 'The clothes came from a book.'}</${h}>
<p class="bk-sub">${h === 'h1' ? 'By Graham Marsland. Somebody you love is sick, and you want to pray. This book shows you how.' : 'How to Pray for the Sick and Expect a Miracle, by Graham Marsland. It shows you what to do when somebody asks.'}</p>
<ul class="bk-row">${BOOKS.map((b) => `<li class="bk-li">${cover(b)}<div class="bk-t"><${h === 'h1' ? 'h2' : 'h3'} class="bk-n">${b.name}</${h === 'h1' ? 'h2' : 'h3'}><p class="bk-p">${b.price}</p><p class="bk-w">${b.why}</p><a class="btn navy" href="${to(b.go, medium, b.id)}" data-book="${b.id}">${b.does}</a></div></li>`).join('')}</ul>
<p class="bk-note">Amazon sells the books and the Kindle edition, and posts them in its own parcel. These are the prices on Amazon.com. Your own Amazon store shows its own price.</p>
<p class="bk-go"><a class="btn line" href="${to('/read', medium, 'read')}">Read Chapter One free</a>${h === 'h1' ? '' : '<a class="btn line" href="/books">More about the book</a>'}</p>
</div></section>`;

// The chapters, as on the book's website
// the episode of the podcast that belongs to each chapter, as the episode's own page names it (lib/connections.json)
const EPISODES = JSON.parse(readFileSync(new URL('./connections.json', import.meta.url), 'utf8')).chapters.map((x) => x.split('|'));
const CHAPTERS = [['The God who heals', 'Healing is more than something God does. It is who He is.'], ['By His stripes', 'What Jesus paid for at the cross.'], ['Lay hands on the sick', 'Why this command is for every believer, including you.'], ['He sent His word', 'How to pray with your Bible open.'], ['Ask', 'The simple key that so many people never use.'], ['Expectation', 'The atmosphere where miracles happen.'], ['No doubt', 'Faith that will not let go.'], ['Do not let me be put to shame', 'Putting God\u2019s name on the line.'], ['In the name of Jesus Christ of Nazareth', 'Asking the Father and speaking to the sickness.'], ['Moved with compassion', 'Love is the reason we do any of this.'], ['How to pray for the sick', 'A simple model you can use today.'], ['What I have seen', 'Real stories of what Jesus did when I simply asked.'], ['When you do not see it yet', 'What to do when the answer has not come.'], ['Go', 'Freely you have received. Now go and freely give.']];

// The book, open at its first pages: the author's own words, exactly as on the free sample (the book website's /read). Change them only when that changes.
const EMB = '<svg class="ob-emb" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></svg>';
const PAGES = [
  `<p class="ob-kick">Before we begin</p><h3>A Word Before We Begin</h3><p class="ob-sub">The Key to Prayer</p><blockquote><p>For all the promises of God are \u201cYes\u201d in Christ. And so through Him, our \u201cAmen\u201d is spoken to the glory of God.</p><cite>2 Corinthians 1:20</cite></blockquote>`,
  `<p>One Monday morning, my phone buzzed with a text from my friend Brian. He had just seen his doctor about a knee that, little more than a week before, he could barely bend.</p><p>\u201cApparently the cartilage was severed from the knee joint,\u201d he wrote, \u201cbut it appears to have reattached itself, which the doctor said can\u2019t medically happen.\u201d</p>`,
  `<p>A week or so before that text, I had prayed for Brian in my car outside a train station. I did nothing clever. I felt nothing special. I simply asked Jesus for a miracle, because His Word says that those who believe will lay their hands on the sick, and they will be made well.</p><p>You will hear the whole story later in this book. I tell you now so that you know, from the very first page, that this is not a book of theory.</p>`,
  `<p>I want to show you how to pray for the sick. In real life. In a lounge room, a hospital ward, a caf\u00e9. At the back of a church. On the footpath outside the supermarket. Anywhere someone is hurting and Jesus is with you, which is everywhere.</p><p>I have kept this book simple on purpose, because I believe healing prayer is simple. Not always easy: it will stretch your faith and test your courage. But simple. So simple it fits in one sentence:</p>`,
  `<p class="ob-big">Find what God has said in His Word, ask Him to do what He said, and expect Him to do it.</p><p>That is the key to prayer, and the key to this whole book. Everything else unpacks that one sentence.</p>`,
  `<h3>Keep reading</h3><p>The rest of this opening, and all of Chapter One, are free to read.</p><p class="ob-go"><a class="btn navy" href="${to('/read', 'books', 'open-book')}">Read on, free</a></p>`,
];
const openBook = `<link rel="stylesheet" href="/book-open.css"><section class="ob" aria-labelledby="ob-h"><div class="ob-bg" aria-hidden="true"><picture><source media="(min-width: 860px)" srcset="/covers/open/wide-open-v1.webp"><img src="/covers/open/tall-open-v1.webp" alt="" width="900" height="1600" loading="lazy" decoding="async"></picture><i class="ob-dusk"></i></div><div class="sh-wide"><h2 id="ob-h">Open it.</h2><p class="ob-lede">These are its first pages.</p>
<div class="ob-book" data-open-book><div class="ob-pg ob-end" data-pg="0">${EMB}</div>${PAGES.map((p, i) => `<div class="ob-pg" data-pg="${i + 1}" role="group" aria-label="Page ${i + 1} of ${PAGES.length}">${p}</div>`).join('')}<div class="ob-pg ob-end" data-pg="${PAGES.length + 1}">${EMB}</div></div>
<p class="ob-turn"><button type="button" class="btn line" data-turn="-1" disabled>Back</button><span role="status" class="ob-n">Page 1 of ${PAGES.length}</span><button type="button" class="btn navy" data-turn="1">Turn the page</button></p></div></section><script src="/book-open.js" defer></script>`;

export const booksPage = () => page({
  title: 'The Book: How to Pray for the Sick and Expect a Miracle', path: PATH, type: 'book',
  description: 'How to Pray for the Sick and Expect a Miracle, by Graham Marsland. Paperback, hardcover, Heirloom Edition, Kindle and audiobook, with the price of each.',
  data: { '@context': 'https://schema.org', '@type': 'Book', name: 'How to Pray for the Sick and Expect a Miracle', url: SITE + PATH, author: { '@type': 'Person', name: 'Graham Marsland' }, inLanguage: 'en',
    workExample: [['Paperback', '9798162251019'], ['Hardcover', '9798162256229']].map(([f, isbn]) => ({ '@type': 'Book', bookFormat: 'https://schema.org/' + f, isbn, inLanguage: 'en' })) },
  main: `${shelf('books', 'h1')}
${openBook}
<div class="sh-wide bk-more">
<section aria-labelledby="bk-in"><h2 id="bk-in">Fourteen short chapters</h2>
<p>Every chapter opens the Bible, and ends with scriptures, questions, practical steps and a prayer. Beside each one is a talk that you can hear now, free.</p>
<ol class="bk-ch">${CHAPTERS.map(([t, w], i) => `<li><b>${esc(t)}</b><span>${esc(w)}</span><a href="${to('/podcast/' + EPISODES[i][0], 'books', 'chapter-' + (i + 1))}">Listen: ${esc(EPISODES[i][1])}</a></li>`).join('')}</ol></section>
<section class="bk-give" aria-labelledby="bk-give"><h2 id="bk-give">One for you, and one for them</h2><p>You cannot always be in the room. A book can stay beside the bed.</p><p class="bk-go"><a class="btn navy" href="${to('/give', 'books', 'give')}">Send the book to somebody</a><a class="btn line" href="/gifts-for-someone-who-is-sick">Gifts for someone who is sick</a></p></section>
<p class="gf-care bk-care">Nothing sold here is a promise of healing. Jesus is the healer. Keep seeing your doctor.</p>
<p class="bk-go"><a class="btn line" href="/">See the clothes</a></p>
</div>`,
});
