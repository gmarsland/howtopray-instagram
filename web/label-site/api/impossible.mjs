// /impossible: the home of the film "That's impossible! Not with Jesus!" (Graham, 24 December 2026: "I want every film to have a website home").
// The film first. Under it its eighteen moments: a press on a question plays its five seconds in the picture, and the picture stays on the answer.
// Under each moment stands the piece that is in it, at today's price; a piece that is not on sale is not named. No line may say that a thing heals.
import { page, esc, SITE, BOOK } from '../lib/shell.mjs';
import { listOf } from '../lib/groups.mjs';
import { MOMENTS, FILM, V } from '../lib/impossible.mjs';

const PATH = '/impossible', T = 'That\u2019s impossible! Not with Jesus!';
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const pic = (n, k) => `/song/impossible/${n}-${k}-${V}.webp`;

export default async function handler(req, res) {
  let s = null;
  try { s = await listOf(); } catch (e) { console.error('impossible: the list did not come:', e.message); }
  const on = (s && s.on && s.open !== false && s.pieces) || [];
  const sale = (slug) => slug && on.find((p) => p.slug === slug.split('?')[0] && (!p.until || Date.now() < Date.parse(p.until)));
  const list = MOMENTS.map(([n, q, a, ref, slug, name], i) => {
    const x = sale(slug);
    return `<li class="im-m"><button type="button" class="im-pic" data-moment="${i}" aria-label="Play this moment: ${esc(q)}"><img src="${pic(n, 'q')}" alt="" width="600" height="800" loading="lazy"><img class="im-a" data-src="${pic(n, 'a')}" alt="" width="600" height="800"><i>${PLAY}</i></button>
<p class="im-q">${esc(q)}</p><p class="im-r">${esc(a)}</p>${ref ? `<p class="im-ref">${esc(ref)}</p>` : ''}${x ? `<p class="im-buy"><a href="/shop/${esc(slug)}">${esc(name)}</a><span>${x.from ? 'From ' : ''}US$${x.price % 1 ? x.price.toFixed(2) : x.price}</span></p>` : ''}</li>`;
  }).join('\n');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', on.length ? 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400' : 'no-store');
  res.end(page({
    title: T + ' The Film', path: PATH, image: `${SITE}/impossible-og-${V}.jpg`, ogTitle: T,
    description: 'Nothing all day, till He came. A film of ninety seconds: eighteen little things from the shop, and eighteen turnarounds. Which one is yours?',
    data: { '@context': 'https://schema.org', '@type': 'VideoObject', name: T, description: 'A gospel song in ninety seconds. Eighteen people ask a question, and eighteen times the answer turns everything around.', thumbnailUrl: [`${SITE}${FILM}.webp`], contentUrl: `${SITE}${FILM}.mp4`, uploadDate: '2026-12-24T22:00:00+11:00', duration: 'PT1M30S' },
    main: `<link rel="stylesheet" href="/impossible.css">
<div class="im" data-impossible="${FILM}.mp4">
<section class="im-top" aria-labelledby="im-h"><div class="im-in">
<div class="im-w"><h1 id="im-h">That\u2019s impossible! <em>Not with Jesus!</em></h1>
<p class="im-lede">Nothing all day, till He came. Eighteen little things, eighteen turnarounds. Which one is yours?</p>
<p class="im-go"><button type="button" class="btn lx-btn-gold" data-im-film>Play the film with sound</button> <a class="btn lx-btn-ghost" href="#im-all">See the eighteen moments</a></p></div>
<figure class="im-film"><button type="button" data-im-film aria-label="Play the film with sound, ninety seconds"><img src="${FILM}.webp" alt="A man in a river throws his head back and laughs. He holds a trout as long as he is." width="720" height="1280"><i>${PLAY}</i></button></figure>
</div></section>
<section class="im-all" aria-labelledby="im-all"><h2 id="im-all">Press a question.</h2>
<p>See what happens next. Then send this page to the friend who needs that one.</p>
<ul>
${list}
</ul>
<p class="im-small">The pictures are made with artificial intelligence. The designs on the pieces are the real ones. Prices are in US dollars.</p></section>
<section class="im-pray"><div><h2>What looks impossible to you?</h2><p>You can bring it to Jesus now. The words are ready for you, and they are free.</p><p class="im-go"><a class="btn lx-btn-gold" href="${BOOK}/pray?utm_source=label&amp;utm_medium=impossible&amp;utm_content=prayer#tonight">Pray the free prayer</a> <a class="btn lx-btn-ghost" href="/">See the whole shop</a></p>
<p class="im-care">Nothing sold here is a promise of healing. Keep seeing your doctor.</p></div></section>
</div>
<script src="/impossible.js" defer></script>`,
  }));
}
