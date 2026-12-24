// /postage-and-returns: postage, delivery, returns, paying and how to write to us, on one page of the shop's own address.
// Pinterest and Google both ask that a buyer can find these easily. Every fact is one that public/shop-ui.js already shows on
// a piece's own page, or that Fourthwall's returns page says: change them together.
import { page, SITE } from './shell.mjs';

export const HELP = '/postage-and-returns';
const PARTNER = 'https://shop.howtoprayforthesickandexpectamiracle.com';

// the postage table is read out of shop-ui.js by the build, so the two can never differ
export function helpPage(js) {
  const post = /var POST = (\{.*?\});/.exec(js), to = /var POST_TO = (\[.*?\]);/.exec(js);
  if (!post || !to) throw new Error('the postage table is not in shop-ui.js');
  const row = (key) => JSON.parse(new RegExp(`\\b${key}: (\\[[^\\]]*\\])`).exec(post[1])[1]);
  const lands = JSON.parse(to[1].replace(/'/g, '"')), tee = row('tee'), warm = row('hoodie');
  const table = `<table class="lx-size"><thead><tr><th scope="col">Sent to</th><th scope="col">A T-shirt</th><th scope="col">A hoodie or jumper</th></tr></thead><tbody>${lands.map((l, i) => `<tr><th scope="row">${l.replace(/^the /, 'The ')}</th><td>US$${tee[i]}</td><td>US$${warm[i]}</td></tr>`).join('')}</tbody></table>`;
  // the makers' size charts, read out of shop-ui.js in the same way
  const cut = (re) => { const m = re.exec(js); if (!m) throw new Error('a size chart is not in shop-ui.js'); return m[1]; };
  const list = (s) => JSON.parse(s.replace(/'/g, '"'));
  const adult = cut(/var FLEECE = (\[.*?\]);/), kidsTee = cut(/=== "Kids' T-Shirt" && g\.label \? (\[\[.*?\]\])/), of = (kind) => cut(new RegExp(`["']${kind}["']: (\\[\\[.*?\\]\\])`));
  const CHARTS = [['Hoodies and crew jumpers', adult, 'Unisex sizing. These run small. Order one size up from your usual size.'], ['T-shirts', of('Heavyweight T-Shirt'), 'Unisex sizing.'], ['Women\u2019s relaxed T-shirts', of("Women's Relaxed T-Shirt"), ''], ['Kids\u2019 T-shirts', kidsTee, 'For the T-shirts with a line on the back.'], ['Kids\u2019 hoodies', of("Kids' Hoodie"), '']];
  const cell = (n) => `<td>${Math.round(n * 2.54)} cm<span>${Math.round(n * 10) / 10} in</span></td>`;
  const sizes = CHARTS.map(([name, rows, say], i) => `<details${i ? '' : ' open'}><summary>${name}</summary><div>${say ? `<p>${say}</p>` : ''}<table class="lx-size"><thead><tr><th scope="col">Size</th><th scope="col">Length</th><th scope="col">Width, laid flat</th></tr></thead><tbody>${list(rows).map((x) => `<tr><th scope="row">${x[0]}</th>${cell(x[1])}${cell(x[2])}</tr>`).join('')}</tbody></table></div></details>`).join('\n');
  return page({
    title: 'Postage, Returns and Contact · Jesus is the healer', path: HELP,
    description: 'What postage costs, how long an order takes, the size guide, what to do if something is wrong, how to pay, and how to write to us.',
    data: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Postage, returns and contact', url: SITE + HELP },
    main: `<style>.help-pg section > p + p { margin-top: 0.9rem; } .help-pg table { max-width: 42rem; margin-bottom: 1rem; } .help-pg h2 { scroll-margin-top: 6rem; } .hp-sizes { max-width: 42rem; margin: 1.2rem 0; border-top: 1px solid var(--rule); } .hp-sizes details { border-bottom: 1px solid var(--rule); } .hp-sizes summary { padding: 0.9rem 0; font-weight: 700; font-size: 1.1rem; cursor: pointer; }</style>
<div class="sh-wide gf help-pg">
<h1>Postage, returns and contact</h1>
<section aria-labelledby="hp-post"><h2 id="hp-post">What postage costs</h2>
${table}
<p>These are close, not exact, for one piece of printed clothing for adults. A second piece in the same order usually adds less. For gifts, posters, puzzles and every other country, the checkout shows the postage to your address before you pay.</p>
<p>Any tax is shown at checkout too. Some countries charge import duty, which the buyer pays.</p></section>
<section aria-labelledby="hp-time"><h2 id="hp-time">How long it takes</h2>
<p>Each piece is made when you order it. Printed clothes take about 2 to 5 working days to make. After that, delivery takes about 3 to 7 working days inside the United States, and about 2 to 4 weeks to other countries.</p>
<p>Gifts and knitted pieces have their own times. We cannot promise a day.</p>
<p>Have you ordered already? While you wait, <a href="https://howtoprayforthesickandexpectamiracle.com/pray?utm_source=label&amp;utm_medium=after-order">pray for someone</a>, or <a href="https://howtoprayforthesickandexpectamiracle.com/send?utm_source=label&amp;utm_medium=after-order">send them a prayer</a>. Both are free.</p></section>
<section aria-labelledby="hp-size"><h2 id="hp-size">Size guide</h2>
<p>Lay something that fits you well on a table. Measure it from the collar to the hem, and across the chest under the arms. Then find it here.</p>
<div class="hp-sizes">${sizes}</div>
<p>A piece can differ by up to 5 cm (2 in).</p></section>
<section aria-labelledby="hp-back"><h2 id="hp-back">If something is wrong</h2>
<p>If the print is faulty or the piece is damaged, tell us within 30 days of receiving it, with a clear photograph and your order number. It is replaced or refunded.</p>
<p>Each piece is made for you, so it cannot be sent back because of its size. Please look at the <a href="#hp-size">size guide</a> first. If you notice a mistake soon after you order, the link in your confirmation email lets you change it until we begin to make it.</p>
<p>Your rights under the law where you live stay the same. In the United Kingdom and Europe that may include a right to change your mind within 14 days of delivery. <a href="${PARTNER}/pages/returns-faq">The full returns page</a> has every detail.</p></section>
<section aria-labelledby="hp-pay"><h2 id="hp-pay">How you pay</h2>
<p>Prices and the checkout are in US dollars, and your bank changes it to your own money. You can pay by card, PayPal or Google Pay. Our shop partner, Fourthwall, takes the payment, makes sure your order is posted, and answers questions about it. <a href="${PARTNER}/pages/terms-of-service">Terms of the sale</a></p></section>
<section class="gf-first" aria-labelledby="hp-write"><h2 id="hp-write">Write to us</h2>
<p>For anything about an order, a size or a gift, use the contact form. Please add your order number if you have one.</p>
<p class="gf-go"><a class="btn navy" href="${PARTNER}/contact">Open the contact form</a></p></section>
<section aria-labelledby="hp-who"><h2 id="hp-who">Who is behind the shop</h2>
<p>Graham Marsland, in Australia, who wrote the book <i>How to Pray for the Sick and Expect a Miracle</i>. The shop is run by Infinite Intelligence Pty Ltd, Australia.</p>
<p>The people and places in many pictures are made with artificial intelligence. The designs are the real ones.</p></section>
<p class="gf-care">Nothing sold here is a promise of healing. Please keep seeing your doctor.</p>
<p class="gf-go"><a class="btn line" href="/">See the whole shop</a></p>
</div>`,
  });
}
