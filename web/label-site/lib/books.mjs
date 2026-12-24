// The books in the shop (Graham, 24 December 2026: "make it so they can buy the books from the shop also").
// shelf() is the row of five on the front page (as a template that shop-ui.js puts in its place) and on /books.
// Amazon sells the printed books and the Kindle edition, so they are never in the shop's bag; the book's website sells the audiobook.
// The ebook may be sold nowhere but on Amazon before 14 January 2027. Prices: the ones set for Amazon.com, as on the book's website.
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
const CHAPTERS = [['The God who heals', 'Healing is more than something God does. It is who He is.'], ['By His stripes', 'What Jesus paid for at the cross.'], ['Lay hands on the sick', 'Why this command is for every believer, including you.'], ['He sent His word', 'How to pray with your Bible open.'], ['Ask', 'The simple key that so many people never use.'], ['Expectation', 'The atmosphere where miracles happen.'], ['No doubt', 'Faith that will not let go.'], ['Do not let me be put to shame', 'Putting God\u2019s name on the line.'], ['In the name of Jesus Christ of Nazareth', 'Asking the Father and speaking to the sickness.'], ['Moved with compassion', 'Love is the reason we do any of this.'], ['How to pray for the sick', 'A simple model you can use today.'], ['What I have seen', 'Real stories of what Jesus did when I simply asked.'], ['When you do not see it yet', 'What to do when the answer has not come.'], ['Go', 'Freely you have received. Now go and freely give.']];

export const booksPage = () => page({
  title: 'The Book: How to Pray for the Sick and Expect a Miracle', path: PATH, type: 'book',
  description: 'How to Pray for the Sick and Expect a Miracle, by Graham Marsland. Paperback, hardcover, Heirloom Edition, Kindle and audiobook, with the price of each.',
  data: { '@context': 'https://schema.org', '@type': 'Book', name: 'How to Pray for the Sick and Expect a Miracle', url: SITE + PATH, author: { '@type': 'Person', name: 'Graham Marsland' }, inLanguage: 'en',
    workExample: [['Paperback', '9798162251019'], ['Hardcover', '9798162256229']].map(([f, isbn]) => ({ '@type': 'Book', bookFormat: 'https://schema.org/' + f, isbn, inLanguage: 'en' })) },
  main: `${shelf('books', 'h1')}
<div class="sh-wide bk-more">
<section aria-labelledby="bk-in"><h2 id="bk-in">Fourteen short chapters</h2>
<p>Every chapter opens the Bible, and ends with scriptures, questions, practical steps and a prayer.</p>
<ol class="bk-ch">${CHAPTERS.map(([t, w]) => `<li><b>${esc(t)}</b><span>${esc(w)}</span></li>`).join('')}</ol></section>
<section class="bk-give" aria-labelledby="bk-give"><h2 id="bk-give">One for you, and one for them</h2><p>You cannot always be in the room. A book can stay beside the bed.</p><p class="bk-go"><a class="btn navy" href="${to('/give', 'books', 'give')}">Send the book to somebody</a><a class="btn line" href="/gifts-for-someone-who-is-sick">Gifts for someone who is sick</a></p></section>
<p class="gf-care">Nothing sold here is a promise of healing. Jesus is the healer. Keep seeing your doctor.</p>
<p class="bk-go"><a class="btn line" href="/">See the clothes</a></p>
</div>`,
});
