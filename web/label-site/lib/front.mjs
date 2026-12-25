// The front page. Its opening (three people, the name, the ways in) is written here, in the page itself, so that a phone on a
// slow line shows it at once and does not wait for the script and the list. shop-ui.js (shopPage) keeps it, adds the prices, and draws the rest under it.
import { readFileSync } from 'node:fs';
import { page, SITE } from './shell.mjs';
import { HELP } from './help.mjs';
import { shelf } from './books.mjs';
import { ON, coursePlace } from './course.mjs';

// Each of the three moves in their own picture: data-scene is the clip, /song/card/<scene>-v1.mp4.
// Graham, 24 December 2026: "I want the image of the person on the cover photo, not another person."
const HERO = [
  { src: '/shop-people/178703f4', alt: 'A man laughing in the navy hoodie in a games arcade', scene: 'arcade', href: '/shop/premium-hoodie?g=premium-hoodie--jesus-christ-is-the-same-yesterday-and-today-and-forever&amp;c=navy', name: 'Jesus Christ is the same yesterday and today and forever', kind: 'Premium Hoodie' },
  { src: '/shop-people/3e9623ae', alt: 'A woman laughing in the pink hoodie at a pottery wheel', scene: 'pottery', href: '/shop/premium-hoodie?g=premium-hoodie--at-the-name-of-jesus-every-knee-should-bow&amp;c=pink', name: 'At the name of Jesus every knee should bow', kind: 'Premium Hoodie' },
  { src: '/covers/falls', alt: 'A man in the cream jumper by a waterfall', scene: 'falls', href: '/shop/premium-crew-jumper?g=premium-crew-jumper--i-am-willing&amp;c=cream', name: 'I am willing', kind: 'Premium Crew Jumper' },
];
const pic = (h, i) => `<a class="lx-hero-pic${i === 1 ? ' mid' : ''}" href="${h.href}" data-scene="${h.scene}" tabindex="-1" aria-hidden="true"><span class="lx-hero-frame"><img src="${h.src}-s.webp" srcset="${h.src}-s.webp 600w, ${h.src}.webp 1200w" sizes="(min-width: 760px) 34vw, 50vw" alt="${h.alt}" width="900" height="1200"${i === 1 ? ' fetchpriority="high"' : ''}></span><span class="lx-hero-tag"><b>${h.name}</b><i>${h.kind}</i></span></a>`;
// The first four pieces stand in the page too, so that a phone shows them before the list has come. Which four, and their words, are
// read from START in shop-ui.js, which draws them again with their prices and colours. A new piece in START needs its picture here, or the build stops.
const FIRST = {
  'heavyweight-hoodie--jesus-is-the-healer': ['hoodie', '/covers/bench', 'Jesus is the healer', 'Heavyweight Hoodie'],
  'womens-relaxed-t-shirt--jesus-is-the-healer': ['t-shirt', '/shop-people/2b6d6fb1', 'Jesus is the healer', "Women's Relaxed T-Shirt"],
  'premium-crew-jumper--it-is-finished': ['premium-crew-jumper', '/shop-people/28a2d607', 'It is finished', 'Premium Crew Jumper \u00b7 John 19:30'],
  'heavyweight-t-shirt--taking-jesus-at-his-word': ['t-shirt', '/shop-people/dbeead3b', 'Taking Jesus at His word', 'Heavyweight T-Shirt \u00b7 From the book'],
};
function start() {
  const list = [...readFileSync(new URL('../public/shop-ui.js', import.meta.url), 'utf8').split('var START = [')[1].split('];')[0].matchAll(/\['([^']+)', '([^']+)', '([^']+)'\]/g)];
  if (list.length !== 4) throw new Error('front: START in shop-ui.js does not hold four pieces');
  return `<section class="lx-sec lx-start" aria-labelledby="start-h"><div class="sh-wide"><div class="lx-hd"><div><h2 id="start-h">Start with one of these</h2><p class="lx-sub">JESUS is the healer on the front. A line and a free prayer on the back.</p></div></div><ul class="lx-start-grid">${list.map(([, g, c, why]) => {
    if (!FIRST[g]) throw new Error('front: no first picture for ' + g);
    const [slug, src, t, m] = FIRST[g];
    return `<li class="lx-card"><a class="lx-lk" href="/shop/${slug}?g=${g}&amp;c=${c}"><span class="card-pic lx-pic"><img src="${src}-s.webp" srcset="${src}-s.webp 600w, ${src}.webp 1200w" sizes="(min-width: 760px) 23vw, 46vw" alt="${t}, ${m}" loading="lazy" decoding="async" width="900" height="1200"></span><span class="lx-t">${t}</span><span class="lx-m">${m}</span><span class="lx-why">${why}</span></a><div class="lx-p"><span>&nbsp;</span></div></li>`;
  }).join('')}</ul></div></section>`;
}
// Graham, 24 December 2026, about the laundromat film: "Even have it as the opening video when you get to the shop." The film is cut at the top and
// the bottom (its own drawn address lies under the button for the sound). shop-ui.js (filmLive) starts it, silent, once the page has come.
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/></svg>';
const film = () => `<section class="lx-hero lx-film" aria-labelledby="lx-h1"><div class="lx-film-in">
<div class="lx-film-box" data-film><img src="/covers/told90-s-v1.webp" srcset="/covers/told90-s-v1.webp 540w, /covers/told90-v1.webp 810w" sizes="(min-width: 760px) 30rem, 75vw" alt="A man laughing in a laundromat, in the cream T-shirt: JESUS is the healer. Beside him the back of the T-shirt: It is finished. Somebody told me!" width="810" height="1275" fetchpriority="high"><button type="button" class="lx-film-sound" data-film-sound>${SPEAKER}Play with sound</button></div>
<button type="button" class="lx-film-stop" data-hero-stop aria-label="Pause the film" hidden><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg></button>
<div class="lx-film-copy"><h1 id="lx-h1" class="lx-lock"><span class="j">JESUS</span> <span class="h">is the healer.</span></h1>
<p class="lx-lede">Wear it. When somebody asks, pray for them.</p>
<p class="lx-film-wear"><a href="/shop/t-shirt?g=heavyweight-t-shirt--it-is-finished&amp;c=cream" data-film-wear><b>It is finished</b><span></span></a></p>
<p class="lx-cta"><a class="btn lx-btn-light" href="/?for=men#shop-all" data-for="men"><span>Shop </span>men</a><a class="btn lx-btn-light" href="/?for=women#shop-all" data-for="women"><span>Shop </span>women</a><a class="btn lx-btn-light" href="/?for=kids#shop-all" data-for="kids"><span>Shop </span>kids</a></p></div></div></section>
${start()}
<div class="lx-wait" aria-hidden="true"></div>`;
// The opening before that: three people, each in their own film. To put it back, give OPENING the value people.
const people = () => `<section class="lx-hero" aria-labelledby="lx-h1"><div class="lx-hero-pics">${HERO.map(pic).join('')}<button type="button" class="lx-hero-stop" data-hero-stop hidden>Pause</button></div>
<div class="lx-hero-copy"><div class="sh-wide"><h1 id="lx-h1" class="lx-lock"><span class="j">JESUS</span> <span class="h">is the healer.</span></h1>
<p class="lx-lede">Wear it. When somebody asks, pray for them.</p>
<p class="lx-cta"><a class="btn lx-btn-light" href="/?for=men#shop-all" data-for="men"><span>Shop </span>men</a><a class="btn lx-btn-light" href="/?for=women#shop-all" data-for="women"><span>Shop </span>women</a><a class="btn lx-btn-ghost" href="/?for=kids#shop-all" data-for="kids"><span>Shop </span>kids</a></p>
<p class="lx-hero-say"><button type="button" class="lx-hero-song" data-hero-song><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/></svg>Play the song</button></p></div></div></section>
${start()}
<div class="lx-wait" aria-hidden="true"></div>`;

const OPENING = film;
// the books, and the course when it is on sale: written here, put in their places by shop-ui.js (kept)
const KEPT = () => `<template id="kept-books">${shelf('front')}</template>${ON ? `<template id="kept-course">${coursePlace()}</template>` : ''}`;

export const frontPage = (styles) => page({ styles, title: 'Christian Clothing and Gifts: Jesus Is the Healer', ogTitle: 'Jesus is the healer: clothing and gifts', description: 'Clothing and gifts that carry the message Jesus is the healer, from the book How to Pray for the Sick and Expect a Miracle.', path: '/',
  closedHidden: true, box: OPENING() + KEPT(),
  data: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: 'Jesus is the healer', url: 'https://jesusisthehealer.shop/' },
    { '@type': 'OnlineStore', name: 'Jesus is the healer', url: 'https://jesusisthehealer.shop/', logo: 'https://jesusisthehealer.shop/favicon.svg',
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', merchantReturnLink: SITE + HELP } }] } });
