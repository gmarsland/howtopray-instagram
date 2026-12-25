// /gifts-for-someone-who-is-sick: for a person who knows someone sick and is looking for a gift.
// The free prayer comes first. A gift that is not on sale leaves the page by itself. No line may say or hint that a thing heals.
import { page, esc, SITE, BOOK } from '../lib/shell.mjs';
import { listOf } from '../lib/groups.mjs';
import { withSets } from '../lib/stage.mjs';

const PATH = '/gifts-for-someone-who-is-sick';
const GIFTS = [
  ['the-hem-a-knitted-blanket-with-a-fringe-to-hold', 'The Hem, a knitted blanket', 'For someone who is cold, or alone at night. It has a fringe to hold on to.'],
  ['greeting-card', 'Praying for you, a card', 'For when you do not know what to write.'],
  ['the-last-piece-a-puzzle-for-a-hospital-table', 'The Last Piece, a puzzle', 'For the long hours beside a bed. One hundred large pieces, made for a hospital table.'],
  ['journal', 'Prayer journal', 'For the one who is praying. A place for what you asked, and what He did.'],
  ['blanket', 'Blessing blanket', 'For someone going home. It says: May the LORD bless you and keep you.'],
  ['poster-psalm-103', 'Psalm 103, a poster', 'For the wall across from the bed, where they can read it.'],
  ['mug', 'Jesus is the healer, a mug', 'For the friend who makes the tea and sits with them.'],
];
const go = (path, place) => `${BOOK}${path}?utm_source=label&amp;utm_medium=gifts&amp;utm_content=${place}`;

const picture = (x, name, f) => `<span class="card-pic"><img src="${f && f.dressed ? esc(f.dressed) : `${BOOK}/_vercel/image?url=${encodeURIComponent(x.image)}&amp;w=640&amp;q=75`}" alt="${esc(x.alt || name)}" width="600" height="800" loading="lazy"${f && f.set && !f.dressed ? ` style="background:url(${esc(f.set)}) center/cover;padding:9.333% 7%"` : ''}></span>`;

// "What do I write?": a card that opens with words for a sick friend. Every word can be changed, and nothing written here leaves the page.
// No line may promise healing, or blame, or say that the writer has done what they may not have done yet.
const PLACES = [
  ['hospital', 'In hospital', 'I am praying for you, and I am asking Jesus to heal you. You do not have to be strong for me. You do not even have to answer this.', 'Do not fear, for I am with you.', 'Isaiah 41:10', 'the-last-piece-a-puzzle-for-a-hospital-table'],
  ['home', 'At home', 'I am praying for you, and I am asking Jesus to heal you. May I come and pray with you? I can bring soup. Or I can just sit.', 'My help comes from the LORD, the Maker of heaven and earth.', 'Psalm 121:2', 'the-hem-a-knitted-blanket-with-a-fringe-to-hold'],
  ['far', 'Far away', 'I wish I could be in the room with you. I am praying for you from here, and I am asking Jesus to heal you.', 'If I rise on the wings of the dawn, if I settle by the farthest sea, even there Your hand will guide me; Your right hand will hold me fast.', 'Psalm 139:9\u201310', 'greeting-card'],
  ['waiting', 'Waiting for news', 'Waiting is hard. You do not have to do it alone. Call me when you hear, at any hour. Until then, I am praying for you.', 'God is our refuge and strength, an ever-present help in times of trouble.', 'Psalm 46:1', 'journal'],
];
const letter = (p) => `Dear friend,\n\n${p[2]}\n\n\u201c${p[3]}\u201d\n${p[4]}\n\nWith love`;
function words(here) {
  const gift = (slug) => here.find((g) => g.x.slug === slug);
  return `<link rel="stylesheet" href="/gift-words.css"><section class="gw" aria-labelledby="gw-h" data-gift-words><div class="gw-in"><div class="gw-ask"><h2 id="gw-h">What do I write?</h2><p class="gw-lede">Start with these words. Change any of them. They are free.</p>
<fieldset class="gw-where"><legend>Where are they today?</legend>${PLACES.map((p, i) => { const g = gift(p[5]); return `<label><input type="radio" name="gw" value="${p[0]}"${i ? '' : ' checked'} data-words="${esc(letter(p))}"${g ? ` data-gift="${esc(g.name)}" data-to="/shop/${esc(g.x.slug)}"` : ''}><span>${p[1]}</span></label>`; }).join('')}</fieldset>
<p class="gw-names"><label>Their name <input type="text" data-gw="to" autocomplete="off" maxlength="40"></label><label>Your name <input type="text" data-gw="from" autocomplete="off" maxlength="40"></label></p></div>
<div class="gw-card"><label class="gw-l" for="gw-t">Your card</label><div class="gw-open"><textarea id="gw-t" rows="12" spellcheck="true">${esc(letter(PLACES[0]))}</textarea><span class="gw-cover" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></svg></span></div>
<p class="gw-go"><button type="button" class="btn lx-btn-gold" data-gw="send">Send these words</button><button type="button" class="btn gw-line" data-gw="copy">Copy the words</button></p><p class="gw-said" role="status"></p><p class="gw-gift" data-gw="gift" hidden></p><p class="gw-safe">What you write stays on your own phone or computer. We do not see it.</p></div></div></section><script src="/gift-words.js" defer></script>`;
}

export default async function handler(req, res) {
  let s = null;
  try { s = await listOf(); } catch (e) { console.error('gifts: the list did not come:', e.message); }
  // each gift stands in front of its own stage set, as it does in the shop
  const look = new Map();
  for (const p of (s && withSets(s).products) || []) for (const c of p.colours || []) for (const f of c.photos || []) if (f.set || f.dressed) look.set(f.src, f);
  const pieces = (s && s.on && s.open !== false && s.pieces) || [];
  const here = GIFTS.map(([slug, name, why]) => ({ x: pieces.find((p) => p.slug === slug && (!p.until || Date.now() < Date.parse(p.until))), name, why })).filter((g) => g.x);
  // the book is Amazon's to sell, so it is never in the bag: the link goes to the page that shows how to send one as a gift
  const book = `<li><a href="${go('/give', 'book')}"><img src="${BOOK}/books/paperback.jpg" alt="The paperback, How to Pray for the Sick and Expect a Miracle" width="600" height="800" loading="lazy" style="object-fit:contain"><b>How to Pray for the Sick, the book</b></a><p>For the one who is praying. Fourteen short chapters, and healing Scriptures at the back to read aloud.</p><p class="gf-price">Sold by Amazon, in its own parcel</p></li>`;
  const list = here.map(({ x, name, why }) => `<li><a href="/shop/${esc(x.slug)}">${picture(x, name, look.get(x.image))}<b>${esc(name)}</b></a><p>${esc(why)}</p><p class="gf-price">${x.from ? 'From ' : ''}US$${x.price % 1 ? x.price.toFixed(2) : x.price}</p></li>`);
  list.splice(3, 0, book);
  const cards = here.length ? list.join('\n') : '';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', here.length ? 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400' : 'no-store');
  res.end(page({
    title: 'Christian Gifts for Someone Who Is Sick', path: PATH,
    description: 'A free prayer to pray today, and Christian gifts for someone who is sick: a blanket to hold, a card, a puzzle for a hospital table, a prayer journal.',
    data: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Christian Gifts for Someone Who Is Sick', url: SITE + PATH,
      mainEntity: { '@type': 'ItemList', itemListElement: here.map(({ x, name }, i) => ({ '@type': 'ListItem', position: i + 1, name, url: SITE + '/shop/' + x.slug })) } },
    main: `<section class="lx-cine film gf-open" aria-labelledby="gf-h"><div class="lx-say-room" aria-hidden="true" style="background-image:url(/song/roses-v4.webp)"></div><div class="sh-wide lx-cine-in">
<div class="lx-cine-w"><h1 id="gf-h">Christian gifts for someone who is sick</h1>
<p class="lx-cine-v">Pray first. It costs nothing.</p>
<p class="lx-cine-g">You can pray for them now, even if you have never done it. The words are ready for you.</p>
<p class="gf-go"><a class="btn lx-btn-gold" href="${go('/pray', 'first')}#tonight">Pray the free prayer</a>${cards ? '<a class="btn gf-down" href="#gf-gifts">See the gifts</a>' : ''}</p></div>
<figure class="lx-gf lx-scene"><video data-scene playsinline muted loop preload="none" width="720" height="1280" poster="/song/roses-v4.webp" src="/song/roses-v4.mp4" aria-label="A film of five seconds: a friend comes to see her in the garden, and the roses open"></video><div class="lx-scene-b"><button type="button" data-scene-play></button><button type="button" class="lx-sound" data-scene-sound></button></div></figure>
</div></section>
<div class="sh-wide gf">
${cards ? `<section aria-labelledby="gf-gifts"><h2 id="gf-gifts">Gifts to send</h2>\n<ul class="gf-list">\n${cards}\n</ul>\n<p class="sh-small">Prices are in US dollars. Postage and any tax are shown at checkout, before you pay. The people and places in many pictures are made with artificial intelligence. The designs are the real ones.</p></section>` : ''}
${words(here)}
<section aria-labelledby="gf-today"><h2 id="gf-today">If you are seeing them today</h2>
<p>The gifts from our shop are made after you order, and then posted. That usually takes weeks, not days, and we cannot promise a day. If they are in hospital now, print a prayer card at home and take it with you. The cards are free.</p>
<p class="gf-go"><a class="btn line" href="${go('/cards', 'today')}">Print a free prayer card</a></p>
<p style="margin-top:1.4rem">You cannot go to them? Ask two or three friends to pray at the same hour, each at home. That is free too.</p>
<p class="gf-go"><a class="btn line" href="${go('/together', 'together')}">Ask friends to pray at the same hour</a></p></section>
<p class="gf-care">Nothing sold here is a promise of healing. Keep seeing your doctor.</p>
<p class="gf-go"><a class="btn line" href="/">See the whole shop</a></p>
</div>`,
  }));
}
