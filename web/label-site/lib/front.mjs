// The front page. Its opening (three people, the name, the ways in) is written here, in the page itself, so that a phone on a
// slow line shows it at once and does not wait for the script and the list. shop-ui.js (shopPage) keeps it, adds the prices, and draws the rest under it.
import { page, SITE } from './shell.mjs';
import { HELP } from './help.mjs';

// Each of the three moves in their own picture: data-scene is the clip, /song/card/<scene>-v1.mp4.
// Graham, 24 December 2026: "I want the image of the person on the cover photo, not another person."
const HERO = [
  { src: '/shop-people/178703f4', alt: 'A man laughing in the navy hoodie in a games arcade', scene: 'arcade', href: '/shop/premium-hoodie?g=premium-hoodie--jesus-christ-is-the-same-yesterday-and-today-and-forever&amp;c=navy', name: 'Jesus Christ is the same yesterday and today and forever', kind: 'Premium Hoodie' },
  { src: '/shop-people/3e9623ae', alt: 'A woman laughing in the pink hoodie at a pottery wheel', scene: 'pottery', href: '/shop/premium-hoodie?g=premium-hoodie--at-the-name-of-jesus-every-knee-should-bow&amp;c=pink', name: 'At the name of Jesus every knee should bow', kind: 'Premium Hoodie' },
  { src: '/covers/falls', alt: 'A man in the cream jumper by a waterfall', scene: 'falls', href: '/shop/premium-crew-jumper?g=premium-crew-jumper--i-am-willing&amp;c=cream', name: 'I am willing', kind: 'Premium Crew Jumper' },
];
const pic = (h, i) => `<a class="lx-hero-pic${i === 1 ? ' mid' : ''}" href="${h.href}" data-scene="${h.scene}" tabindex="-1" aria-hidden="true"><span class="lx-hero-frame"><img src="${h.src}-s.webp" srcset="${h.src}-s.webp 600w, ${h.src}.webp 1200w" sizes="(min-width: 760px) 34vw, 50vw" alt="${h.alt}" width="900" height="1200"${i === 1 ? ' fetchpriority="high"' : ''}></span><span class="lx-hero-tag"><b>${h.name}</b><i>${h.kind}</i></span></a>`;
const opening = `<section class="lx-hero" aria-labelledby="lx-h1"><div class="lx-hero-pics">${HERO.map(pic).join('')}<button type="button" class="lx-hero-stop" data-hero-stop hidden>Pause</button></div>
<div class="lx-hero-copy"><div class="sh-wide"><h1 id="lx-h1" class="lx-lock"><span class="j">JESUS</span> <span class="h">is the healer.</span></h1>
<p class="lx-lede">Wear it. When somebody asks, pray for them.</p>
<p class="lx-cta"><a class="btn lx-btn-light" href="/?for=men#shop-all" data-for="men"><span>Shop </span>men</a><a class="btn lx-btn-light" href="/?for=women#shop-all" data-for="women"><span>Shop </span>women</a><a class="btn lx-btn-ghost" href="/?for=kids#shop-all" data-for="kids"><span>Shop </span>kids</a></p>
<p class="lx-hero-say"><button type="button" class="lx-hero-song" data-hero-song><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/></svg>Play the song</button></p></div></div></section>
<div class="lx-wait" aria-hidden="true"></div>`;

export const frontPage = (styles) => page({ styles, title: 'Christian Clothing and Gifts: Jesus Is the Healer', ogTitle: 'Jesus is the healer: clothing and gifts', description: 'Clothing and gifts that carry the message Jesus is the healer, from the book How to Pray for the Sick and Expect a Miracle.', path: '/',
  closedHidden: true, box: opening,
  data: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: 'Jesus is the healer', url: 'https://jesusisthehealer.shop/' },
    { '@type': 'OnlineStore', name: 'Jesus is the healer', url: 'https://jesusisthehealer.shop/', logo: 'https://jesusisthehealer.shop/favicon.svg',
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', merchantReturnLink: SITE + HELP } }] } });
