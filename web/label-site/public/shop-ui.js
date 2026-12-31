// The label's own website, jesusisthehealer.shop (23 December 2026). This is the shop script of the book's website, moved
// here; the pieces still come from the book's website (/api/shop is passed on by vercel.json).
// The shop (Fourthwall), redesigned 22 December 2026 for the label: one front on every piece (JESUS is the healer),
// a different line of Scripture on the back, and the same large code. Graham: "fix the design of the shop on the
// website, make it world class"; "make sure everything is presented ultra nicely".
// What stays from before: the open or closed check, the data from Fourthwall (/api/shop), Graham's picture order,
// the image service, the bag on the site, the checkout link, the sitemap and the search details.
// It shows nothing until /api/shop says products are published AND the Fourthwall shop is open,
// so no buy button can lead to a closed shop. Then:
// - /: the opening (a man and a woman wearing the label), shop by person, the seventeen lines, everything in one
//   catalogue that can be narrowed by person, kind, line and price, the code on the back, home and gifts, the verse.
// - /shop/<slug>: the piece: pictures, line, fit, colour, size, "Add to bag", the words, and the same line on other pieces.
// - The bag: a panel on the site. It lives in the buyer's own browser; nothing about the buyer is stored by us.
//   "Check out" hands the bag to Fourthwall's checkout link (https://<shop>/cart/checkout?products=<variant id>:<quantity>,...).
// - The home page, /pray, /films and /wear: as before.
(function () {
  'use strict';
  if (window.__shopUi) return; window.__shopUi = true;
  var BOOK = 'https://howtoprayforthesickandexpectamiracle.com'; // the book's website: the prayer, the book, the audiobook, the films
  var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  var ON_SHOP = path === '/', ON_PIECE = /^\/shop\/[^/]+$/.test(path);
  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var FINE = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  // on a test version, ?shop=open or ?shop=closed shows either state of the Fourthwall shop
  var ASK = (/[?&]shop=(open|closed)\b/.exec(location.search) || [])[1] || '';

  // The photographs of people (22 December 2026). Graham: "make sure not to have the same background twice. be creative and
  // interesting", "make people want to buy this". One photograph for each kind of piece, line (in the shop's order) and
  // colour: [file in /shop-people, m or w, where they are]. No photograph and no background is used for two pieces.
  // Pink is worn by women only and navy by men only. Each shows the front, which is the same on every piece of the label.
  var SHOTS = {"hoodie":[{"pink":["88d64ea6","w","with hot air balloons behind"],"navy":["9c3b80d0","m","on a rooftop by a water tower"],"cream":["96cb059e","m","on a chairlift in the snow"]},{"pink":["c12cc9c6","w","in front of a bright painting"],"navy":["9100c628","m","in an empty skate bowl"],"cream":["367ab0b9","m","in a red canyon"]},{"navy":["cbf3fb79","m","on a subway platform"],"cream":["4e2ece50","w","on a mint scooter in an old town"]},{"pink":["ccf4d7f0","w","beside a turquoise vintage car"],"navy":["/rise/court","m","standing up out of a wheelchair on a painted basketball court"],"cream":["8b8c1f8c","m","by a brick wall and fire escape"]},{"pink":["f0f7a8ed","w","under bunting in an old street"],"cream":["e687f219","m","in a lemon grove"]},{"pink":["12c6c106","w","in a recording studio"],"navy":["346c5d8d","m","in a red diner booth"],"cream":["ee986802","w","under red lanterns"]},{"navy":["178703f4","m","in a games arcade"],"cream":["0758b519","w","under an umbrella in the rain at night"]},{"pink":["6d2d9f4f","w","in an art studio"],"navy":["970b1b8c","m","walking across a salt flat at sunset"],"cream":["87765772","w","in a tiled courtyard"]},{"pink":["01e4e5ab","w","in a photo booth"],"cream":["3f8ebbf4","m","on a pink tennis court"]},{"pink":["ee5efd00","w","in a red barber chair"],"navy":["b6431c6a","m","in a field of tulips"]},{"navy":["eb478043","m","in a field of sunflowers"],"cream":["5fd9df5e","w","in a boxing gym"]},{"pink":["4992fb37","w","in a bakery full of macarons"],"navy":["eabcc0c2","m","at a carnival at dusk"]},{"pink":["/rise/jacaranda","w","stepping up out of a wheelchair under purple jacaranda trees"],"cream":["8e6796e6","m","in a greenhouse full of leaves"]},{"pink":["3e9623ae","w","at a pottery wheel"],"navy":["4f32d46f","m","at a car wash"]},{"navy":["d5251368","m","at a bowling alley"],"cream":["ab23baa3","w","on a snowy summit"]},{"pink":["44aa8c8a","w","on a jazz stage"],"cream":["aa80b8e4","m","at a climbing wall"]},{"navy":["51eeb198","m","at a yellow food truck"],"cream":["7e783cca","w","by a turquoise door and cactus"]}],"jumper":[{"pink":["8e201d52","w","by a carousel"],"navy":["c264e9dd","m","by a campfire"],"cream":["b0c61b55","m","beside a hot spring in the snow"]},{"pink":["13f3af7a","w","at a drive-in cinema"],"navy":["c6977045","m","by a red and white lighthouse"],"cream":["80ebc050","m","by a waterfall"]},{"navy":["7c211338","m","in a coffee roastery"],"cream":["28a2d607","w","on a rope bridge"]},{"pink":["b6890429","w","jumping on trampolines"],"navy":["2bb445e6","m","in a vineyard at harvest"],"cream":["/rise/rooftop","m","standing up out of a wheelchair on a rooftop, with a fist in the air"]},{"pink":["4ced1d00","w","at a mint and cream motel"],"cream":["8d300e69","m","at a picnic in the park"]},{"pink":["38e66038","w","at the cinema with popcorn"],"navy":["10ad7359","m","in a woodworker’s shop"],"cream":["3b397217","m","on a mint convertible at sunset"]},{"navy":["ad821dde","m","on a red running track"],"cream":["274b1ec0","w","on a city bridge at night"]},{"pink":["739e378d","w","in a red bumper car"],"navy":["e769281a","m","outside a corner fruit shop"],"cream":["3517f1be","w","in a bamboo forest"]},{"pink":["f679a012","w","on a theatre stage"],"cream":["b3114e91","m","on a rooftop garden"]},{"pink":["710839e9","w","on a sailing boat"],"navy":["d7996e91","m","in a motorcycle garage"],"cream":["e2045fda","w","in a glasshouse of water lilies"]},{"navy":["0ecfc6f6","m","in a flower shop"],"cream":["8021c2e9","w","in red desert dunes"]},{"pink":["8599ef05","w","at an airport window"],"navy":["43ed8ff3","m","on a football pitch under lights"],"cream":["9206fe77","w","in an apple orchard"]},{"pink":["efe1e214","w","in a grand train station"],"cream":["97f43a37","m","in a car park under violet light"]},{"pink":["3a9a2732","w","in a yellow kayak"],"navy":["69eb3811","m","on a BMX track"]},{"pink":["7c358d74","w","in an old train carriage"],"navy":["7fceae2d","m","beside a canal"]},{"pink":["fba104fd","w","on a ferry with gulls overhead"],"navy":["22c53bb5","m","at a surf shack"]},{"pink":["9ef2d19e","w","on a silver escalator"],"navy":["97caf57e","m","beside a camper van"]}],"tee":[{"navy":["3cb2f295","m","among giant balloons"]},{"cream":["815567a4","m","on a tiled staircase"]},{"navy":["0f9ed071","m","on a stack of televisions"],"cream":["ce8686b2","m","in an orange laundromat"]},{"navy":["6c768398","m","in falling gold confetti"]},{"navy":["daa20503","m","in a cobalt blue studio"],"cream":["46d5e3ba","m","in a lavender field"]},{"navy":["9cd3c790","m","in blue and violet light"]},{"navy":["6c2c052b","m","against giant paper flowers"]},{"cream":["95a48ea9","m","on a street of palm trees at sunset"]},{"navy":["3bbe5677","m","among soap bubbles"],"cream":["5750cbce","m","beside giant chess pieces"]},{"navy":["10302802","m","jumping in a mustard studio"]},{"navy":["dbeead3b","m","in a ball pit"],"cream":["dd5fb684","m","in a market of marigolds"]},{"navy":["6a1084c6","m","on a mosaic bench"]},{"navy":["7b1260b0","m","on a pink spiral staircase"]},{"cream":["ec3d5059","m","on mossy volcanic rock"]},{"navy":["90aa04e6","m","in a spice market"],"cream":["35056313","m","on hay bales in a barn"]},{"navy":["adcb34cb","m","against sunlit concrete"]},{"navy":["fca2d08d","m","by a white modern building"],"cream":["a43ca6f0","m","on a mini golf course"]}],"women":[{"pink":["/covers/cafe","w","at a table in a sunny lane"]},{"cream":["742a8215","w","in an old bookshop"]},{"pink":["4c2de765","w","on a yellow lifeguard tower"]},{"pink":["e8bddcd3","w","at a table tennis table in the park"]},{"cream":["b6d6015d","w","under the northern lights"]},{"pink":["68d8563f","w","in a dance studio"]},{"cream":["33610dc6","w","by a canal of painted houses"]},{"pink":["4503d4d5","w","at an outdoor gym"]},{"cream":["b689af5e","w","in a street of painted houses"]},{"pink":["07828f08","w","dancing in a tiled underpass"]},{"pink":["142d63d5","w","in a red photography darkroom"]},{"cream":["b92bc834","w","with a red tractor and wheat"]},{"pink":["04d70c0c","w","against a wall of roses"]},{"pink":["eefc1550","w","in a tailor’s shop"]},{"pink":["8761d141","w","in a vintage clothes shop"]},{"cream":["837b7edc","w","at a ranch fence with horses"]},{"pink":["d8d99ffb","w","under an arch of balloons"]}],"hero":{"womens-relaxed-t-shirt--jesus-is-the-healer":{"pink":["2b6d6fb1","w","at a roller rink"]}}};
  // The opening itself is in lib/front.mjs. These are its three scenes in SONG, one for each person.
  var HERO_SCENES = ['laundry'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { return String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function money(n) { return 'US$' + (Math.round(n * 100) % 100 ? Number(n).toFixed(2) : String(Math.round(n))); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function plain(s) { return String(s || '').replace(/[’‘]/g, "'"); }

  // Pictures through Vercel's image service, at the size the screen needs; the original address if that fails.
  var HOSTS = /^https:\/\/(imgproxy\.fourthwall\.(dev|com)|cdn\.fourthwall\.com)\//;
  var OWN = /^\/(shop-people\/[0-9a-f]{8}|rise\/[a-z]+|covers\/[a-z]+|sets\/puzzle-[a-z]+|back\/[a-z0-9-]+)\.webp$/;
  function opt(src, w) { return OWN.test(src) ? (w > 640 ? src : src.replace('.webp', '-s.webp')) : HOSTS.test(src) ? BOOK + '/_vercel/image?url=' + encodeURIComponent(src) + '&w=' + w + '&q=75' : src; }
  function srcset(src) { return OWN.test(src) ? src.replace('.webp', '-s.webp') + ' 600w, ' + src + ' 1200w' : HOSTS.test(src) ? [384, 640, 828, 1200].map(function (w) { return opt(src, w) + ' ' + w + 'w'; }).join(', ') : ''; }
  // A plain picture is cut out, with nothing behind it: its own stage set stands there (lib/stage.mjs). The picture itself is not changed.
  var STAGE = {};
  function stages(p) { (p.colours || []).forEach(function (c) { (c.photos || []).forEach(function (f) { if (f.dressed) f.src = f.dressed; if (f.set) STAGE[f.src] = f.set; }); }); }
  function stageCss(src) { return STAGE[src] ? 'background: url(' + STAGE[src] + ') center / cover; padding: 9.333% 7%' : ''; }
  function img(src, alt, o) {
    o = o || {};
    var set = srcset(src);
    return '<img class="fd' + (o.cls ? ' ' + o.cls : '') + '" src="' + esc(opt(src, o.w || 640)) + '"' + (set ? ' srcset="' + esc(set) + '" sizes="' + esc(o.sizes || '50vw') + '"' : '') +
      ' data-raw="' + esc(src) + '" alt="' + esc(alt) + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') +
      ' decoding="async" width="' + (o.width || 900) + '" height="' + (o.height || 1200) + '"' + (o.style || STAGE[src] ? ' style="' + [o.style, stageCss(src)].filter(Boolean).join('; ') + '"' : '') + '>';
  }
  // pictures fade in as they arrive
  document.addEventListener('load', function (ev) { var t = ev.target; if (t && t.classList && t.classList.contains('fd')) t.classList.add('on'); }, true);
  document.addEventListener('error', function (ev) {
    var t = ev.target; if (!t || t.tagName !== 'IMG' || !t.getAttribute('data-raw') || t.getAttribute('data-fell')) return;
    t.setAttribute('data-fell', '1'); t.removeAttribute('srcset'); t.src = t.getAttribute('data-raw');
  }, true);
  function shown(root) { $$('img.fd', root).forEach(function (i) { if (i.complete && i.naturalWidth) i.classList.add('on'); }); }

  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CROSS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var EMBLEM = '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.3"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>';
  var BAGICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
  var ICONS = {
    cloth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/></svg>',
    who: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.6-4 3.4-6 7.2-6s6.6 2 7.2 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 5 4.5 9l4 4"/><path d="M4.5 9H14a5.5 5.5 0 0 1 0 11H8"/></svg>',
    made: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l4 2 4-2 4 3-2 4h-2v9H8v-9H6L4 7z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.3-3.8-8.5S9.4 5.9 12 3.5z"/></svg>',
    box: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg>',
    code: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-4M14 18v2"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 4v16M7 9h10"/></svg>',
    word: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/></svg>'
  };

  // ---------- what is counted ----------
  // Vercel Web Analytics, in the way the book's website counts its buttons. Never a name, an email or a size.
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  function count(name) { try { window.va('event', { name: name }); } catch (e) { /* the shop works without it */ } }

  var ONCE = {};
  function once(name) { if (!ONCE[name]) { ONCE[name] = 1; count(name); } }

  // ---------- postage, delivery and sizes ----------
  // Read from Fourthwall's catalogue on 23 December 2026, for the first piece in an order, in US dollars, rounded.
  // [United States, United Kingdom, Canada, Australia, Germany]. Fourthwall works out the exact figure at checkout.
  var POST_TO = ['the United States', 'the United Kingdom', 'Canada', 'Australia', 'Germany'];
  var POST = { hoodie: [8, 7, 9, 13, 7], jumper: [8, 7, 9, 13, 7], tee: [4, 4, 7, 8, 5], 'kids-hoodie': [8, 7, 10, 13, 7], 'kids-tee': [5, 5, 7, 8, 5] };
  // Where the visitor is likely to be, from the clock on their own device, so that the postage line speaks to them. It is never sent
  // anywhere. -1 when it is not one of the five above: then all of them are named.
  var HERE = (function () {
    var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* an old browser */ }
    return /^Australia\//.test(z) ? 3 : z === 'Europe/London' ? 1 : z === 'Europe/Berlin' ? 4 : /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton)$/.test(z) ? 2 :
      /^(America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Boise|Indiana\/.*|Kentucky\/.*)|Pacific\/Honolulu)$/.test(z) ? 0 : -1;
  })();
  // Fourthwall's own times, read on 23 December 2026: made in 2 to 5 working days, then 3 to 7 working days inside the United States, or 2 to 4 weeks abroad
  function arrives() {
    return HERE === 0 ? 'then about 3 to 7 working days to reach you in the United States' : HERE > 0 ? 'then about 2 to 4 weeks to reach you in ' + POST_TO[HERE] :
      'then about 3 to 7 working days inside the United States, or 2 to 4 weeks to other countries';
  }
  function postLine(t) {
    return HERE >= 0 ? 'Postage about US$' + t[HERE] + ' to ' + POST_TO[HERE] + ', for one piece' : 'Postage about US$' + t[0] + ' in the United States, US$' + t[1] + ' to the United Kingdom, US$' + t[3] + ' to Australia';
  }
  function postOf(g) { return g.kind === 'Knitted Jumper' || !g.base ? null : POST[(g.person === 'kids' ? 'kids-' : '') + g.base] || null; }
  // The printed clothes take 2 to 5 working days. The knitted jumper takes 7 to 10 days, as its own description says. Nothing is claimed for the rest.
  function madeIn(g) { return postOf(g) ? ', in about 2 to 5 working days' : g.kind === 'Knitted Jumper' ? ', in about 7 to 10 days' : ''; }
  // The makers' own size charts, in inches: [size, length, width across the chest]. A kind that is not here has no chart.
  var FLEECE = [['S', 27, 20], ['M', 28, 21], ['L', 29, 23], ['XL', 30, 25], ['2XL', 31, 26.5], ['3XL', 32, 28]];
  var SIZES = {
    'Heavyweight Hoodie': FLEECE, 'Premium Hoodie': FLEECE, 'Premium Crew Jumper': FLEECE, 'Heavyweight Crew Sweatshirt': FLEECE,
    'Heavyweight T-Shirt': [['S', 26.625, 18.25], ['M', 28, 20.25], ['L', 29.375, 22], ['XL', 30.75, 24], ['2XL', 31.625, 26], ['3XL', 32.5, 27.75], ['4XL', 33.5, 29.75]],
    "Women's Relaxed T-Shirt": [['S', 25.25, 18.5], ['M', 26, 20], ['L', 26.75, 22], ['XL', 27.5, 24], ['2XL', 28.25, 26], ['3XL', 29, 28]],
    "Kids' Hoodie": [['XS', 19.75, 16], ['S', 21.25, 17], ['M', 22.5, 18], ['L', 24, 19], ['XL', 25.5, 20]]
  };
  function chartOf(g) { return g.kind === "Kids' T-Shirt" && g.label ? [['S', 20.875, 15.25], ['M', 22.125, 16.25], ['L', 23.375, 17.25], ['XL', 24.375, 18.25]] : SIZES[g.kind] || null; }
  function sizeTable(g) {
    var t = chartOf(g); if (!t) return '';
    var cell = function (n) { return '<td>' + Math.round(n * 2.54) + ' cm<span>' + Math.round(n * 10) / 10 + ' in</span></td>'; };
    return '<details id="lx-sizes"><summary>Size guide</summary><div><p>' + (t === FLEECE ? 'This one runs small. Order one size up from your usual size.' : 'Lay a ' + (g.base === 'tee' ? 'T-shirt' : g.base) + ' that fits well on a table, and measure it the same way.') + '</p>' +
      '<table class="lx-size"><thead><tr><th scope="col">Size</th><th scope="col">Length</th><th scope="col">Width, laid flat</th></tr></thead><tbody>' +
      t.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th>' + cell(x[1]) + cell(x[2]) + '</tr>'; }).join('') + '</tbody></table>' +
      '<p class="sh-small">Length is from the collar to the hem. Width is across the chest, under the arms. A piece can differ by up to 5 cm (2 in).</p></div></details>';
  }
  // Find the size from something that fits: one number, in centimetres or inches. No width of ours is both (15 to 28 in, 38 to 71 cm), so nobody is asked which.
  function finder(t, pick) {
    return '<form class="lx-find" data-find="' + esc(JSON.stringify(t.map(function (x) { return [x[0], x[2]]; }))) + '"' + (pick ? ' data-pick' : '') + '><label>Measure one that fits you, across the chest, laid flat. How wide is it?' +
      '<input type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="58 cm, or 23 in"></label><p role="status"></p></form>';
  }
  function findSize(f) {
    var t = JSON.parse(f.getAttribute('data-find')), out = $('[role=status]', f), n = parseFloat($('input', f).value.replace(',', '.')), cm = n > 34, w = cm ? n / 2.54 : n;
    if (!n || w < t[0][1] * 0.6 || w > t[t.length - 1][1] * 1.6) { out.innerHTML = ''; return; }
    var got = t.filter(function (x) { return x[1] >= w - 0.5; })[0], say = function (x) { return cm ? Math.round(x * 2.54) + ' cm' : Math.round(x * 10) / 10 + ' in'; };
    if (!got) { got = t[t.length - 1]; out.innerHTML = 'Our largest is <b>' + got[0] + '</b>, ' + say(got[1]) + ' wide. It would be smaller than yours.'; return; }
    var b = f.hasAttribute('data-pick') && sizeButton(got[0]);
    out.innerHTML = 'The nearest is our <b>' + got[0] + '</b>, ' + say(got[1]) + ' wide.' + (b ? ' <button type="button" class="btn navy" data-find-pick="' + esc(got[0]) + '">Choose ' + esc(got[0]) + '</button>' : '');
    once('Size: found');
  }
  // ---------- the size, where it is asked (25 December 2026) ----------
  // A wrong size cannot be sent back, so the answer stands under the sizes and not in a fold further down.
  // One thing to do: lay a piece that fits you flat, and measure across the chest. With a tape, or with any bank card: every one is 8.56 cm wide (ISO/IEC 7810, ID-1).
  // The drawing is to scale: our size in gold, the piece from her own drawer in dashes. Nothing is sent anywhere.
  var CARD = 8.56, FIT = { cm: 0, how: 'tape' };
  function both(inch) { return Math.round(inch * 2.54) + ' cm (' + String(Math.round(inch * 10) / 10) + ' in)'; }
  function fitNow(g) {
    var t = chartOf(g), i = -1; if (!t || !ST.size) return ''; t.forEach(function (x, k) { if (x[0] === ST.size) i = k; }); if (i < 0) return '';
    var up = t === FLEECE ? (t[i + 1] ? ' If you usually wear ' + t[i][0] + ', choose ' + t[i + 1][0] + '.' : ' It is our largest.') : '';
    if (FIT.used && FIT.got === t[i][0]) up = ' It is the nearest to the one that fits you.';
    return '<b>Our ' + esc(t[i][0]) + '</b> is ' + both(t[i][2]) + ' across the chest, laid flat, and ' + both(t[i][1]) + ' long.' + up;
  }
  function fitPick(t, cm, rough) { var w = cm / 2.54 - (rough ? 0 : 0.5); return t.filter(function (x) { return x[2] >= w; })[0] || null; }
  function fitBox(g) {
    var t = chartOf(g);
    return '<details class="lx-fit"' + (FIT.open ? ' open' : '') + '><summary>' + (g.person === 'kids' ? 'Not sure of the size? Measure one that fits now' : 'Find my size from one that fits me') + '</summary><div class="lx-fit-in">' +
      '<p>Take a ' + (g.base === 'tee' ? 'T-shirt' : g.base) + ' that ' + (g.person === 'kids' ? 'fits the child now' : 'you love') + '. Lay it flat. Measure straight across the chest, under the arms.</p>' +
      '<div class="seg" role="group" aria-label="How do you measure?"><button type="button" class="pill" data-fit-how="tape" aria-pressed="' + (FIT.how === 'tape') + '">With a tape</button><button type="button" class="pill" data-fit-how="card" aria-pressed="' + (FIT.how === 'card') + '">With a bank card</button></div>' +
      '<div class="lx-fit-pic">' + fitSvg(g, t, FIT.cm || t[1][2] * 2.54, (t[1] || t[0])) + '</div>' +
      '<label class="lx-fit-l" for="lx-fit-r"><span id="lx-fit-q"></span><output id="lx-fit-o" for="lx-fit-r"></output></label><input type="range" id="lx-fit-r">' +
      '<div class="lx-fit-said" role="status"></div></div></details>';
  }
  function fitSvg(g, t, cm, ours) {
    var W = ours[2] * 2.54, L = ours[1] * 2.54, X = 60, tee = g.base === 'tee', arm = tee ? 20 : 12, hem = tee ? 0 : 4;
    var shape = function (w, l) {
      var h = w / 2, n = 9, s = h * 0.86;
      return tee ? 'M' + (X - n) + ' 6Q' + X + ' 13 ' + (X + n) + ' 6L' + (X + s) + ' 9L' + (X + h + 15) + ' 25L' + (X + h + 5) + ' 34L' + (X + h) + ' 28V' + (6 + l) + 'H' + (X - h) + 'V28L' + (X - h - 5) + ' 34L' + (X - h - 15) + ' 25L' + (X - s) + ' 9Z'
        : 'M' + (X - n) + ' 6Q' + X + ' 13 ' + (X + n) + ' 6L' + (X + s) + ' 9Q' + (X + h + 7) + ' 13 ' + (X + h + arm) + ' ' + (l * 0.8) + 'L' + (X + h + 3) + ' ' + (l * 0.8 + 2) + 'L' + (X + h) + ' 30V' + (6 + l) + 'H' + (X - h) + 'V30L' + (X - h - 3) + ' ' + (l * 0.8 + 2) + 'L' + (X - h - arm) + ' ' + (l * 0.8) + 'Q' + (X - h - 7) + ' 13 ' + (X - s) + ' 9Z';
    };
    var y = 38, a = X - cm / 2, b = X + cm / 2;
    return '<svg viewBox="0 0 120 ' + (L + 12) + '" role="img" aria-label="Our ' + ours[0] + ' and yours, drawn to the same scale"><path class="o" d="' + shape(W, L) + '"/>' + (hem ? '<path class="r" d="M' + (X - W / 2) + ' ' + (6 + L - hem) + 'H' + (X + W / 2) + '"/>' : '') +
      '<path class="y" d="M' + a + ' 31V' + (4 + L) + 'M' + b + ' 31V' + (4 + L) + '"/><path class="m" d="M' + a + ' ' + y + 'H' + b + '"/><text x="' + X + '" y="' + (y - 2.5) + '">yours ' + Math.round(cm) + ' cm</text><text class="u" x="' + X + '" y="' + (L - 6) + '">our ' + ours[0] + ' ' + Math.round(W) + ' cm</text></svg>';
  }
  // Drawn again in place, so the finger keeps its hold on the slider.
  function fitDraw(e) {
    if (!ST) return; var g = ST.g, t = chartOf(g), box = $('.lx-fit'), now = $('#lx-fit-now'); if (now) now.innerHTML = t ? fitNow(g) : ''; if (!t || !box) return;
    var r = $('#lx-fit-r'), card = FIT.how === 'card', lo = Math.floor(t[0][2] * 2.54 - 8), hi = Math.ceil(t[t.length - 1][2] * 2.54 + 6);
    if (!e || e.type !== 'input') {
      if (!FIT.cm) FIT.cm = Math.round(t[1][2] * 2.54);
      r.min = card ? Math.floor(lo / CARD * 2) / 2 : lo; r.max = card ? Math.ceil(hi / CARD * 2) / 2 : hi; r.step = card ? 0.5 : 1; r.value = card ? Math.round(FIT.cm / CARD * 2) / 2 : Math.round(FIT.cm);
    }
    var v = parseFloat(r.value), cm = card ? v * CARD : v, got = fitPick(t, cm, card), n = got ? got : t[t.length - 1], gap = Math.round(n[2] * 2.54 - cm);
    if (e) { FIT.cm = cm; FIT.used = 1; }
    $('#lx-fit-q').textContent = card ? 'Lay the card end to end across it. How many cards?' : 'How wide is it?';
    var tx = card ? String(Math.floor(v) || '') + (v % 1 ? '\u00bd' : '') + ' cards, about ' + Math.round(cm) + ' cm' : v + ' cm, or ' + Math.round(v / 2.54 * 10) / 10 + ' in';
    $('#lx-fit-o').textContent = tx; r.setAttribute('aria-valuetext', tx);
    $('.lx-fit-pic').innerHTML = fitSvg(g, t, cm, n);
    var said = $('.lx-fit-said'); if (!FIT.used) { said.innerHTML = '<p>Move the slider to your number.</p>'; return; }
    if (!got) { said.innerHTML = '<p><b>Our largest is ' + esc(n[0]) + ',</b> ' + -gap + ' cm narrower than yours. It would be smaller than the one you love.</p>'; return; }
    var btn = sizeButton(got[0]); FIT.got = got[0];
    said.innerHTML = '<p><b>Choose ' + esc(got[0]) + '.</b> ' + (Math.abs(gap) < 1 ? 'It is as wide as yours.' : 'It is ' + Math.abs(gap) + ' cm ' + (gap > 0 ? 'wider' : 'narrower') + ' than yours.') + ' You do not need to go up another size. This compares width with width.</p>' +
      (btn ? '<button type="button" class="btn navy" data-find-pick="' + esc(got[0]) + '">Choose ' + esc(got[0]) + '</button>' : '') + '<p class="sh-small">A piece can differ by up to 5 cm (2 in). ' + (card ? 'A card gives a close guess, not an exact one. ' : '') + 'Between two sizes? Take the larger.</p>';
  }
  document.addEventListener('input', function (e) { if (e.target.id === 'lx-fit-r') { fitDraw(e); once('Size: found'); } });
  document.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('lx-fit')) { FIT.open = e.target.open; if (FIT.open) fitDraw(); } }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fit-how]'); if (!b) return; FIT.how = b.getAttribute('data-fit-how');
    $$('[data-fit-how]').forEach(function (k) { k.setAttribute('aria-pressed', k === b ? 'true' : 'false'); }); fitDraw();
  });
  function sizeButton(name) { return $$('[data-size]').filter(function (k) { return k.getAttribute('data-size') === name && !k.hasAttribute('data-out'); })[0]; }
  function findPick(name) {
    var z = sizeButton(name); if (!z) return; z.click();
    var ab = $('#sh-add'); if (ab) { ab.scrollIntoView({ block: 'center', behavior: REDUCE ? 'auto' : 'smooth' }); ab.focus({ preventScroll: true }); }
  }
  document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('.lx-find'); if (f) findSize(f); });
  document.addEventListener('submit', function (e) { if (e.target.matches('.lx-find')) { e.preventDefault(); findSize(e.target); } });
  function postTable(g) {
    var t = postOf(g);
    return t ? '<table class="lx-size"><thead><tr><th scope="col">Sent to</th><th scope="col">Postage</th></tr></thead><tbody>' + t.map(function (n, i) { return '<tr><th scope="row">' + POST_TO[i].replace(/^the /, 'The ') + '</th><td>about US$' + n + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p>That is for one piece. A second piece in the same order usually adds less.</p>' : '';
  }

  // ---------- the pieces to begin with ----------
  // Graham, 23 December 2026: "how about we focus on the clothing brand". A stranger needs one clear first thing to want.
  // [the group, the colour its card opens on, one line that says why]
  var START = [
    ['heavyweight-hoodie--jesus-is-the-healer', 'navy', 'Where the label began.'],
    ['womens-relaxed-t-shirt--jesus-is-the-healer', 'pink', 'The light one, for every day.'],
    ['premium-crew-jumper--it-is-finished', 'cream', 'What Jesus said on the cross.'],
    ['heavyweight-t-shirt--taking-jesus-at-his-word', 'navy', 'What the father in John 4 did.']
  ];
  function startHere() {
    var list = START.filter(function (x) { return GKEY[x[0]]; }); if (list.length < 3) return '';
    return '<section class="lx-sec lx-start" id="start" aria-labelledby="start-h"><div class="sh-wide"><div class="lx-hd"><div><h2 id="start-h">Start with one of these</h2><p class="lx-sub">JESUS is the healer on the front. A line and a free prayer on the back.</p></div></div>' +
      '<ul class="lx-start-grid">' + list.map(function (x) { return card(GKEY[x[0]], { colour: x[1], why: x[2], sizes: '(min-width: 760px) 23vw, 46vw' }); }).join('') + '</ul><p class="lx-ai">The people and places are made with artificial intelligence. The designs are the real ones.</p><p class="lx-start-all"><a class="btn navy" href="' + esc(shopHref('', '#shop-all')) + '" data-for="">See everything</a></p></div></section>';
  }

  // ---------- getting up ----------
  // Graham, 23 December 2026: "Show some photos of people stepping up out of a wheelchair rather than staying in a wheelchair."
  // The people are not real, so no word here says that one of them was healed. The verse is what Jesus said, and the question is for the reader.
  var RISE = [['greater', 'premium-hoodie', 'navy'], ['compassion', 'premium-hoodie', 'pink'], ['greater', 'premium-crew-jumper', 'cream']];
  function getUp() {
    var list = RISE.map(function (x) {
      var g = GROUPS.filter(function (h) { return h.key.indexOf(x[1] + '--') === 0 && h.key.indexOf(x[0]) > 0; })[0], c = g && g.colours.filter(function (k) { return k.key === x[2]; })[0], s = g && shotOf(g, c);
      return s ? { g: g, c: c, s: s } : null;
    }).filter(Boolean);
    if (list.length < 3) return '';
    return '<section class="lx-rise" aria-labelledby="rise-h"><div class="lx-rise-w"><blockquote><h2 id="rise-h">\u201cI tell you, get up, pick up your mat, and go home.\u201d</h2><cite>Jesus, to a man carried in on a mat \u00b7 Mark 2:11</cite></blockquote>' +
      '<ul class="lx-rise-pics">' + list.map(function (x) {
        return '<li><a href="' + esc(groupHref(x.g, x.c.key)) + '" data-piece-link><span class="card-pic lx-rise-pic">' + '<img src="' + esc(x.s.src.replace('/rise/', '/rise/film/').replace('.webp', '-v1.webp')) + '" alt="' + esc(x.s.alt) + '" width="768" height="1344" loading="lazy"></span><b>' + esc(title(x.g)) + '</b><i>' + esc(kindSay(x.g)) + ' \u00b7 ' + priceText(x.g) + '</i></a></li>';
      }).join('') + '</ul>' +
      '<div class="lx-rise-ask"><p><b>Four people carried him there.</b> Who would you carry?</p><a class="btn lx-btn-gold" href="' + BOOK + '/pray?utm_source=label&amp;utm_content=rise#tonight">Pray for them now, free</a>' +
      '<p class="lx-ai">The people and places are made with artificial intelligence, and show nobody\u2019s real healing. The designs are the real ones.</p></div></div></section>';
  }
  // Each picture plays once when it comes into view, and stops with the person on their feet. Out of view, it is ready to play again.
  function rise() {
    if (STILL || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
      var box = e.target, v = $('video', box);
      if (e.intersectionRatio >= 0.45) {
        if (!v) {
          v = liveVideo(''); v.src = $('img', box).getAttribute('src').replace('.webp', '.mp4');
          v.addEventListener('playing', function () { v.classList.add('on'); }); box.appendChild(v);
        }
        if (!v.ended) start(v);
      } else if (v) { v.pause(); if (!e.isIntersecting) v.currentTime = 0; }
    }); }, { threshold: [0, 0.45] });
    $$('.lx-rise-pic').forEach(function (b) {
      io.observe(b);
      if (FINE) b.addEventListener('mouseenter', function () { var v = $('video', b); if (v && v.ended) { v.currentTime = 0; start(v); } });
    });
  }
  // ---------- passing it on ----------
  // The song's other half: whoever was told tells somebody. One press opens the phone's own way of sending; elsewhere the link is copied.
  function tellHtml(where) {
    return '<div class="lx-tell"><h2>Tell somebody</h2><p>Did a name come to mind? Send them the song, or a free prayer.</p>' +
      '<p class="lx-tell-go"><button type="button" class="btn lx-btn-gold" data-tell="song" data-at="' + where + '">Send the song</button><button type="button" class="btn lx-btn-ghost" data-tell="prayer" data-at="' + where + '">Send the free prayer</button></p><p class="lx-tell-said" role="status"></p></div>';
  }
  var TELL = {
    song: ['Somebody told me', 'Somebody told me. Now I am telling you.', location.origin + '/?utm_source=share&utm_medium=friend&utm_content=song#song-h'],
    prayer: ['A free prayer', 'I thought of you. Here is a short, free prayer.', BOOK + '/pray?utm_source=share&utm_medium=friend&utm_content=tell']
  };
  function tell(b) {
    var k = b.getAttribute('data-tell'), x = TELL[k] || [title(ST.g), 'I saw this and thought of you.', location.href.split('#')[0]], said = $('.lx-tell-said', b.closest('.lx-tell')) || $('.lx-tell-said');
    function say(m) { if (said) said.textContent = m; }
    function copy() {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(x[1] + ' ' + x[2]).then(function () { say('The link is copied. Paste it into a message.'); }, function () { say('Copy this link: ' + x[2]); });
      else say('Copy this link: ' + x[2]);
    }
    count('Tell somebody: ' + (TELL[k] ? k : 'piece'));
    if (navigator.share) navigator.share({ title: x[0], text: x[1], url: x[2] }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  }

  // ---------- the data ----------
  // Every product from Fourthwall becomes part of a "group": one kind of piece with one line on it, in every colour it
  // comes in (the original navy hoodie and the white or pink hoodie are one group). A card shows one group.
  var LINEN = {}, S = null, BY = {}, PIECES = [], PIECE_OF = {}, GROUPS = [], GKEY = {}, LINES = [];
  var KIND_RANK = ['Premium Hoodie', 'Heavyweight Hoodie', "Women's Relaxed T-Shirt", 'Heavyweight T-Shirt', 'Premium Crew Jumper', 'Heavyweight Crew Sweatshirt', 'Knitted Jumper', "Kids' Hoodie", "Kids' T-Shirt"];
  // For the original pieces, when no person is chosen, the card's colour and picture (Graham's own Fourthwall pictures),
  // so the first row shows men and women alike, and no card leads with a picture of a back made by artificial intelligence.
  var CARD_LEAD = { 'heavyweight-t-shirt--jesus-is-the-healer': ['white', 0], 'heavyweight-crew-sweatshirt--jesus-is-the-healer': ['pink', 1], "women-s-relaxed-t-shirt--jesus-is-the-healer": ['pink', 0] };
  var GIFT_ORDER = ['calendar', 'candle', 'tote', 'poster', 'enamel', 'coaster', 'journal', 'bucket hat', 'beanie', 'puzzle', 'blanket', 'greeting', 'mug', 'bottle', 'cap', 'socks', 'hand-out', 'case'];
  var CATS = [['hoodies', 'Hoodies'], ['jumpers', 'Jumpers'], ['t-shirts', 'T-shirts'], ['accessories', 'Hats and more'], ['home', 'Home'], ['wall-art', 'Wall art'], ['cards', 'Cards and journals']];
  var CAT_NAME = {}; CATS.forEach(function (c) { CAT_NAME[c[0]] = c[1]; });
  var PEOPLE = [['', 'Everyone'], ['men', 'Men'], ['women', 'Women'], ['kids', 'Kids']];
  function catOf(kind) {
    if (/to print at home/i.test(kind)) return 'cards';
    if (/hoodie/i.test(kind)) return 'hoodies';
    if (/crew(?! socks)|jumper|sweatshirt/i.test(kind)) return 'jumpers';
    if (/t-shirt/i.test(kind)) return 't-shirts';
    if (/poster|print/i.test(kind)) return 'wall-art';
    if (/card|journal/i.test(kind)) return 'cards';
    if (/calendar|candle|coaster|mug|puzzle|blanket|cushion|\bbowl\b|placemat|breakfast|\brug\b|garden sign|map in pieces/i.test(kind)) return 'home';
    return 'accessories';
  }
  function enrich(p) {
    var name = plain(p.name), i = name.indexOf(': ');
    var kind = (i > 0 ? name.slice(0, i) : plain(p.title || name)).replace(/ in (White or Pink|Navy|White|Pink)$/, '');
    var line = i > 0 ? name.slice(i + 2) : plain(p.sub || '');
    var m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(line);
    // the quieter collection (22 December 2026): "Premium Hoodie, quiet: It is written (Matthew 4:4)"
    p._quiet = /, quiet$/i.test(kind); kind = kind.replace(/, quiet$/i, '');
    p._kind = kind; p._words = m ? m[1] : line; p._ref = m ? m[2] : '';
    if (/^from the book$/i.test(p._ref)) p._ref = 'From the book';
    p._lineKey = slug(p._words);
    p._person = /women/i.test(kind) ? 'women' : /kids/i.test(kind) ? 'kids' : 'all';
    p._base = /t-shirt/i.test(kind) ? 'tee' : /hoodie/i.test(kind) ? 'hoodie' : /crew(?! socks)|jumper|sweatshirt/i.test(kind) ? 'jumper' : '';
    p._cat = catOf(kind);
    p._file = /to print at home/i.test(name);
    p._hero = !!p._base && /^jesus is the healer$/i.test(p._words);
    p._label = !!p._base && !p._hero && /premium|relaxed|heavyweight t-shirt|kids/i.test(kind);
    p._wear = !!p._base || /cap|beanie|socks|\bhat\b/i.test(kind);
  }
  function setData(s) {
    S = s; BY = {}; PIECE_OF = {}; GROUPS = []; GKEY = {}; LINES = [];
    s.products.forEach(function (p) { BY[p.id] = p; stages(p); enrich(p); });
    PIECES = (s.pieces || []).filter(function (x) { return x.ids && x.ids.length; });
    PIECES.forEach(function (x) { x.ids.forEach(function (id) { if (!PIECE_OF[id]) PIECE_OF[id] = x; }); });
    var lineOrder = LINEN = {};
    s.products.forEach(function (p) {
      var x = PIECE_OF[p.id]; if (!x || !current(x)) return;
      if (p._label && !p._quiet && !(p._lineKey in lineOrder)) { lineOrder[p._lineKey] = LINES.length; LINES.push({ key: p._lineKey, words: p._words, ref: p._ref, groups: [] }); }
      var key = slug(p._kind) + (p._quiet ? '-quiet' : '') + '--' + (p._lineKey || 'x');
      var g = GKEY[key];
      if (!g) {
        g = GKEY[key] = { key: key, kind: p._kind, words: p._words, ref: p._ref, lineKey: p._lineKey, person: p._person, base: p._base, cat: p._cat,
          hero: p._hero, label: p._label, quiet: p._quiet, wear: p._wear, items: [], piece: x, ai: !!x.ai, n: GROUPS.length };
        GROUPS.push(g);
      }
      g.items.push(p);
    });
    // a quieter piece never moves the order of the lines (the photographs follow it); a line that only it has goes last
    GROUPS.forEach(function (g) { if (g.quiet && !(g.lineKey in lineOrder)) { lineOrder[g.lineKey] = LINES.length; LINES.push({ key: g.lineKey, words: g.words, ref: g.ref, groups: [] }); } });
    GROUPS.forEach(function (g) {
      var seen = {}; g.colours = [];
      g.items.forEach(function (p) {
        (p.colours || []).forEach(function (c) { if (!seen[c.key]) { seen[c.key] = 1; g.colours.push({ key: c.key, label: c.label, hex: c.hex, photos: c.photos && c.photos.length ? c.photos : null, image: c.image, p: p }); } });
      });
      var rank = { navy: 0, cream: 1, white: 2, pink: 3 };
      g.colours.sort(function (a, b) { return (a.key in rank ? rank[a.key] : 9) - (b.key in rank ? rank[b.key] : 9); });
      var ps = [];
      g.items.forEach(function (p) { (p.variants || []).forEach(function (v) { if (v.p != null) ps.push(v.p); }); if (!p.variants || !p.variants.length) ps.push(p.price); });
      g.price = ps.length ? Math.min.apply(null, ps) : g.items[0].price; g.from = ps.length ? Math.max.apply(null, ps) > g.price : !!g.items[0].from;
      var kr = KIND_RANK.indexOf(g.kind); if (kr < 0) kr = 9;
      var ci = 0; CATS.forEach(function (c, i) { if (c[0] === g.cat) ci = i; });
      g.order = g.hero ? kr : g.label ? 100 + (lineOrder[g.lineKey] || 0) * 10 + kr + (g.quiet ? 0.5 : 0) : 1000 + ci * 100 + (g.piece.order || 0) + g.n / 1000;
      if (g.label) LINES[lineOrder[g.lineKey]].groups.push(g);
    });
    GROUPS.sort(function (a, b) { return a.order - b.order; });
    LINES.forEach(function (l) { l.groups.sort(function (a, b) { return a.order - b.order; }); });
  }
  function current(x) { return !x.until || Date.now() < Date.parse(x.until + 'T00:00:00Z'); }
  function pieceBySlug(k) { for (var i = 0; i < PIECES.length; i++) if (PIECES[i].slug === k) return PIECES[i]; return null; }
  function groupsOfPiece(x) { return GROUPS.filter(function (g) { return g.piece === x; }); }
  function leadOf(k) { var x = pieceBySlug(k); var gs = x ? groupsOfPiece(x) : []; return gs[0] || null; }
  function q(extra) {
    var parts = [];
    if (ASK) parts.push('shop=' + ASK);
    if (extra) parts.push(extra);
    return parts.length ? '?' + parts.join('&') : '';
  }
  function groupHref(g, colour) {
    var e = ['g=' + encodeURIComponent(g.key)]; if (colour) e.push('c=' + encodeURIComponent(colour));
    return '/shop/' + g.piece.slug + q(e.join('&'));
  }
  function shopHref(extra, hash) { return '/' + q(extra) + (hash || ''); }

  // Which colour a card leads with: pink or white for women, navy for men and kids (Graham's rule for the pictures:
  // pink for women only, navy for men only, cream and white for both).
  function shotOf(g, c) {
    if (!c || g.quiet) return null;
    var hero = SHOTS.hero[g.key]; if (!hero && (!g.label || g.person === 'kids')) return null;
    var set = SHOTS[g.person === 'women' ? 'women' : g.base], n = LINEN[g.lineKey], x = hero ? hero[c.key] : set && n != null && set[n] && set[n][c.key];
    if (!x) return null;
    return { src: (x[0].charAt(0) === '/' ? x[0] : '/shop-people/' + x[0]) + '.webp', who: x[1], alt: (x[1] === 'w' ? 'A woman' : 'A man') + ' in the ' + c.label.toLowerCase() + ' ' + (g.base === 'tee' ? 'T-shirt' : g.base) + ' ' + x[2] + ', the front', caption: '', shot: true };
  }
  // the colours of a piece that have a photograph of the right person; when no person is chosen the colours take turns
  function shotColours(g, who) {
    var turn = ((LINEN[g.lineKey] || 0) + (g.base === 'jumper' ? 1 : 0)) % 3;
    var want = who === 'women' ? ['pink', 'cream'] : who === 'men' ? ['navy', 'cream'] : g.base === 'tee' ? (turn === 1 ? ['cream', 'navy', 'pink'] : ['navy', 'cream', 'pink']) : [['navy', 'cream', 'pink'], ['cream', 'pink', 'navy'], ['pink', 'navy', 'cream']][turn];
    if (g.person === 'women') want = ['pink', 'cream'];
    return want.map(function (k) { return g.colours.filter(function (c) { return c.key === k; })[0]; }).filter(function (c) {
      var s = c && shotOf(g, c); return s && !(who === 'women' && s.who !== 'w') && !(who === 'men' && s.who !== 'm');
    });
  }
  function lead(g, who) {
    if (!who && CARD_LEAD[g.key]) { var o = g.colours.filter(function (k) { return k.key === CARD_LEAD[g.key][0]; })[0]; if (o) return o; }
    var sh = shotColours(g, who); if (sh.length) return sh.filter(function (c) { return liveOf(g, c); })[0] || sh[0]; // a colour whose person moves comes first
    var want = who === 'women' || (!who && g.person === 'women') ? ['pink', 'cream', 'white', 'navy'] : ['navy', 'cream', 'white', 'pink'];
    if (g.quiet && !who && g.person !== 'women' && (LINEN[g.lineKey] || 0) % 2) want = ['cream', 'white', 'navy', 'pink']; // the row shows navy and light in turn
    for (var i = 0; i < want.length; i++) for (var j = 0; j < g.colours.length; j++) if (g.colours[j].key === want[i]) return g.colours[j];
    return g.colours[0] || null;
  }
  // every picture of a piece in one colour: the photograph of a person first, then Graham's Fourthwall pictures, the back leading
  function photosOf(g, c) {
    if (g.quiet) return quietPhotos(g, c);
    var ph = realPhotos(g, c), sh = shotOf(g, c), hb = g.hero ? kindBack(ph) : -1;
    if (hb >= 0) { var rest = ph.filter(function (x, i) { return i !== hb; }); return [sh || rest.shift(), ph[hb]].concat(rest); } // an original: a person, then the back with its code
    if (!sh || g.hero) return sh ? [sh].concat(ph) : ph;
    var b = backAt(g, c, ph);
    return [sh, ph[b]].concat(ph.filter(function (x, i) { return i !== b; }));
  }
  // A quieter piece shows its back first: the front is the same on every piece. In Fourthwall's order the front is first and the back second.
  function quietPhotos(g, c) {
    var ph = realPhotos(g, c);
    return ph.length > 1 ? [ph[1], ph[0]].concat(ph.slice(2)) : ph;
  }
  function realPhotos(g, c) {
    if (c && c.photos && c.photos.length) return SHOTS.hero[g.key] && SHOTS.hero[g.key][c.key] && c.photos.length > 1 ? c.photos.slice(1) : c.photos; // its first photograph leads another piece now
    var p = c ? c.p : g.items[0];
    if (p.photos && p.photos.length) return p.photos;
    return [{ src: (c && c.image) || p.image, alt: p.name, caption: '' }];
  }
  // Where the back is in Fourthwall's order: first on navy, second on white and pink, and third on the white and pink Premium Hoodie.
  function kindBack(ph) { for (var i = 0; i < ph.length; i++) if (ph[i].kind === 'back') return i; return -1; }
  function backAt(g, c, ph) { for (var i = 0; i < ph.length; i++) if (ph[i].kind === 'back') return i; return c.key === 'navy' || ph.length < 2 ? 0 : g.kind === 'Premium Hoodie' && ph.length > 2 ? 2 : 1; }
  // The card's two pictures. For the label, the back leads (it is where the lines differ) and the front follows: in
  // Graham's Fourthwall order the back is the first picture on navy and the second on white and pink.
  function pics(g, c, who) {
    if (g.quiet) { var qp = quietPhotos(g, c); return { a: qp[0], b: qp[1] || null }; }
    var ph = realPhotos(g, c), a = 0, b = 1, o = CARD_LEAD[g.key], sh = shotOf(g, c);
    var noBack = g.kind === 'Premium Hoodie' && c && c.key !== 'navy' && ph.length < 3 && ph[backAt(g, c, ph)].kind !== 'back'; // its back has not come: never show the front as the back
    if (g.hero && c) { // an original: the person, with the back small in the corner
      var k = kindBack(ph), one = sh || ph[o && c.key === o[0] && ph.length > o[1] ? o[1] : 0]; if (one === ph[k]) one = ph[k ? 0 : 1] || one;
      return k >= 0 && one !== ph[k] ? { a: one, b: ph[k], back: ph[k] } : { a: one, b: ph.filter(function (x) { return x !== one; })[0] || null };
    }
    if (g.label && c && backAt(g, c, ph)) { a = backAt(g, c, ph); b = 0; }
    if (o && c && c.key === o[0] && ph.length > o[1]) { a = o[1]; b = a + 1 < ph.length ? a + 1 : 0; }
    if (sh && !(who === 'women' && sh.who !== 'w') && !(who === 'men' && sh.who !== 'm')) return noBack ? { a: sh, b: ph[1] || null } : { a: sh, b: ph[a] || ph[0], back: ph[a] || ph[0] };
    return { a: ph[a] || ph[0], b: ph.length > 1 ? ph[b] : null };
  }
  function title(g) { return g.label || g.hero ? g.words : g.kind; }
  var SAY = { 'Premium Hoodie': 'Hoodie', 'Heavyweight Hoodie': 'Hoodie', 'Premium Crew Jumper': 'Crew jumper', 'Heavyweight Crew Sweatshirt': 'Crew jumper', 'Knitted Jumper': 'Knitted jumper',
    'Heavyweight T-Shirt': 'T-shirt', "Women's Relaxed T-Shirt": "Women's T-shirt", "Kids' Hoodie": "Kids' hoodie", "Kids' T-Shirt": "Kids' T-shirt" };
  // how it feels, beside the button. Only what the maker's own description says (words.receive); no weight where it gives none
  var FLEECY = 'Soft, cotton-rich fleece. 8.5 ounces, a heavy hoodie.', FEEL = { 'Premium Hoodie': FLEECY, 'Heavyweight Hoodie': FLEECY, 'Premium Crew Jumper': 'Soft, cotton-rich fleece, regular fit.', 'Heavyweight Crew Sweatshirt': 'Cotton-faced fleece. 8.5 ounces, regular fit.',
    'Heavyweight T-Shirt': 'Ring-spun cotton. 6.1 ounces, a heavy T-shirt, relaxed fit.', "Women's Relaxed T-Shirt": 'Soft, light combed cotton. 4.2 ounces, relaxed fit.', 'Knitted Jumper': 'A soft knit, 55 percent cotton. The words are knitted in.', "Kids' Hoodie": 'Warm, soft fleece, with a pocket at the front.' };
  function kindSay(g) { return SAY[g.kind] || g.kind; }
  function meta(g, who) {
    var bits = [];
    if (g.label || g.hero) { bits.push(kindSay(g)); if (g.quiet) bits.push('Small code'); if (g.ref) bits.push(g.ref); }
    else { if (g.words) bits.push(g.words); }
    if (who === 'women' && g.person === 'all' && g.base) bits.push('Unisex fit');
    return bits.join(' · ');
  }
  function priceText(g) { return (g.from ? 'From ' : '') + money(g.price); }

  // ---------- a card ----------
  // the person leads, and the real back of the same piece sits small in the corner, so the line and the code are seen on a phone too
  function inset(pp) { return pp.back ? '<span class="lx-inset" aria-hidden="true">' + img(pp.back.src, '', { sizes: '(min-width: 760px) 8vw, 17vw', w: 384 }) + '</span>' : ''; }
  function card(g, o) {
    o = o || {};
    var c = (o.colour && g.colours.filter(function (k) { return k.key === o.colour; })[0]) || lead(g, o.who), pp = pics(g, c, o.who), dots = g.colours.filter(function (k) { return /^#/.test(k.hex || ''); });
    var badge = g.hero && g.base ? '<span class="lx-badge">The original</span>' : g.quiet ? '<span class="lx-badge">Quieter</span>' : '';
    var dotHtml = dots.length > 1 ? '<span class="card-dots" role="group" aria-label="Colours">' + dots.map(function (k) {
      return '<button type="button" class="card-dot" data-dot="' + esc(k.key) + '" aria-label="' + esc(k.label) + '" title="' + esc(k.label) + '" aria-pressed="' + (c && k.key === c.key) + '" style="--c:' + esc(k.hex) + '"><i></i></button>';
    }).join('') + '</span>' : '';
    var alt = pp.a.shot ? pp.a.alt : title(g) + ', ' + g.kind + (c ? ', ' + c.label : '');
    return '<li class="lx-card' + (o.rise && !REDUCE ? ' rv' : '') + '" data-g="' + esc(g.key) + '">' +
      '<a class="lx-lk" href="' + esc(groupHref(g, c && c.key)) + '" data-piece-link>' +
      '<span class="card-pic lx-pic"' + picAttrs(g, c, pp).map(function (x) { return x[1] ? ' ' + x[0] + '="' + esc(x[1]) + '"' : ''; }).join('') + '>' +
      img(pp.a.src, alt, { sizes: o.sizes || '(min-width: 1180px) 22vw, (min-width: 760px) 30vw, 46vw', eager: o.eager }) + inset(pp) + badge + '</span>' +
      '<span class="lx-t">' + esc(title(g)) + '</span>' +
      '<span class="lx-m">' + esc(meta(g, o.who)) + '</span>' + (o.why ? '<span class="lx-why">' + esc(o.why) + '</span>' : '') + '</a>' +
      '<div class="lx-p"><span>' + priceText(g) + '</span>' + dotHtml + '</div></li>';
  }
  // a colour dot changes the card's picture, and the piece page opens on that colour
  function dotPick(btn) {
    var li = btn.closest('.lx-card'), g = li && GKEY[li.getAttribute('data-g')]; if (!g) return;
    var key = btn.getAttribute('data-dot'), c = g.colours.filter(function (k) { return k.key === key; })[0]; if (!c) return;
    var pp = pics(g, c), src = pp.a.src;
    var a = $('.card-pic > img:not(.card-two)', li), box = $('.card-pic', li), ins = $('.lx-inset', box);
    if (ins) ins.remove();
    if (pp.back) { box.insertAdjacentHTML('beforeend', inset(pp)); shown(box); }
    if (a) a.alt = pp.a.shot ? pp.a.alt : title(g) + ', ' + g.kind + ', ' + c.label;
    if (a && src) {
      var n = new Image(); n.onload = function () { a.removeAttribute('data-fell'); a.style.cssText = stageCss(src); var set = srcset(src); if (set) a.srcset = set; else a.removeAttribute('srcset'); a.src = opt(src, 640); a.setAttribute('data-raw', src); };
      n.src = opt(src, 640);
    }
    var old = $('.card-two', box); if (old) old.remove();
    var was = LIT === box; if (was) unlight();
    picAttrs(g, c, pp).forEach(function (x) { if (x[1]) box.setAttribute(x[0], x[1]); else box.removeAttribute(x[0]); });
    if (FINE) { loadSecond(box); if (was || li.matches(':hover')) light(box); } else watchLive(li);
    $('.lx-lk', li).setAttribute('href', groupHref(g, key));
    $$('.card-dot', li).forEach(function (d) { d.setAttribute('aria-pressed', d === btn ? 'true' : 'false'); });
  }

  // ---------- pictures that come alive ----------
  // Graham, 23 December 2026: "Like maybe on hover it plays the video? the brief is that we are in 2029 and this is the best ad
  // in the world". A piece whose person was filmed plays that film: on a computer when the pointer rests on it, on a phone when it
  // comes into view, one card at a time. A piece with no film turns round and shows its back. Nothing moves by itself for a
  // person who asked for less movement or less data.
  // Graham, 9.48 pm: "Make it also the videos with effects, super cool". So each film is the scene from "Somebody told me", cut to
  // the shape of a card: the question, the person, the piece turning to its own back, and the fall through the code. A scene plays
  // only on the piece whose back it shows (SONG). The people of the other scenes play on the piece in their photograph: the film
  // asks its question, then the card itself turns to the back of that piece. Files: /song/card/<name>-v1.mp4 and <name>-ask-v1.mp4.
  var ASKS = { '12c6c106': 'listen', '0758b519': 'prayer', '5fd9df5e': 'podcast', '8599ef05': 'book' };
  // Graham, 24 December 2026: "I want the image of the person on the cover photo, not another person." So a card plays only the person and the place
  // on its own cover: SONG goes with SHOTS, and a cover filmed later stands here, by the name of its picture: /song/card/<name>-v1.mp4.
  var FILMED = { '28a2d607': 'bridge', cafe: 'cafe', '51eeb198': 'truck', '3b397217': 'car', '9c3b80d0': 'tower', '68d8563f': 'studio', '10302802': 'jump', '3a9a2732': 'kayak' };
  // Graham, 24 December 2026, on the first picture of every piece: "a couple of seconds clip that does something kind of subtle and nice".
  // A moment made from the picture itself: /song/card/m-<name>-v1.mp4. The name is the picture's (a person), or the piece's key with its colour (a thing).
  // After it the card turns to its back, where there is one. The list holds only what has been made.
  var MOMENTS = ' c12cc9c6 33610dc6 7fceae2d 4e2ece50 heavyweight-t-shirt-jesus-is-the-healer-white heavyweight-crew-sweatshirt-jesus-is-the-healer-pink knitted-jumper-jesus-is-the-healer kids-t-shirt-jesus-is-the-healer 4503d4d5 6a1084c6 815567a4 837b7edc ad821dde 4992fb37 4f32d46f d8d99ffb 6c768398 aa80b8e4 daa20503 f679a012 9206fe77 742a8215 9cd3c790 7e783cca 710839e9 d5251368 4c2de765 6c2c052b 8021c2e9 e8bddcd3 95a48ea9 b6d6015d ee986802 fba104fd b689af5e c6977045 7b1260b0 9ef2d19e e687f219 07828f08 ec3d5059 8e201d52 142d63d5 90aa04e6 b92bc834 adcb34cb 38e66038 87765772 fca2d08d 01e4e5ab eefc1550 3cb2f295 4ced1d00 3517f1be b6431c6a 8761d141 3bbe5677 efe1e214 kids-hoodie-i-am-willing-navy kids-t-shirt-i-am-willing-navy kids-hoodie-let-the-little-children-come-to-me-navy kids-t-shirt-let-the-little-children-come-to-me-navy organic-ribbed-beanie-jesus-is-the-healer-navy tough-phone-case-for-samsung-jesus-is-the-healer embroidered-cap-jesus-is-the-healer crew-socks-how-beautiful-are-the-feet insulated-water-bottle-jesus-is-the-healer organic-cotton-tote-jesus-is-the-healer 2027-wall-calendar-a-year-of-healing-scripture soy-candle-your-word-is-a-lamp-to-my-feet cork-coaster-jesus-is-the-healer-with-a-free-prayer-code cork-coaster-he-sent-forth-his-word-and-healed-them cork-coaster-by-his-stripes-you-are-healed cork-coaster-for-i-am-the-lord-who-heals-you enamel-camp-mug-i-lift-up-my-eyes-to-the-hills jigsaw-puzzle-100-large-pieces-green-pastures mug-jesus-is-the-healer knitted-blessing-blanket-may-the-lord-bless-you-and-keep-you the-hem-a-knitted-blanket-with-a-fringe-to-hold the-cushion-from-the-boat-in-the-storm the-crumbs-a-bowl-for-the-dog the-mat-a-rug-for-coming-home is-someone-sick-knock-the-front-garden-sign ninety-nine-and-one-the-lost-sheep-puzzle what-does-it-say-the-puzzle-you-can-scan the-last-piece-a-puzzle-for-a-hospital-table every-word-of-mark-1-000-piece-puzzle not-by-sight-the-almost-impossible-puzzle where-jesus-healed-a-map-in-pieces poster-we-love-because-he-first-loved-us poster-he-heals-all-your-diseases poster-i-am-willing poster-for-i-am-the-lord-who-heals-you hand-out-card-someone-prayed-for-you-today greeting-card-praying-for-you prayer-journal-what-i-asked-what-he-did 52-prayers-for-the-sick-to-print-at-home dd5fb684 0f9ed071 8e6796e6 ';
  function momentOf(g, c, sh) {
    var name = sh ? sh.src.replace(/^.*\/|\.webp$/g, '') : g.key.replace(/--x$/, '').replace('--', '-') + (c && g.colours.length > 1 ? '-' + c.key : '');
    return MOMENTS.indexOf(' ' + name + ' ') < 0 ? '' : 'm-' + name;
  }
  var LIT = null, backT = 0, SLOW = /2g|3g/.test((navigator.connection && navigator.connection.effectiveType) || ''), STILL = REDUCE || SLOW || !!(navigator.connection && navigator.connection.saveData);
  function liveOf(g, c) {
    if (g.quiet) return ''; if (!g.wear) return momentOf(g, c, null); // the candle and the card were filmed in another room than their cover shows
    for (var i = 0; i < SONG.length; i++) if (SONG[i][2] && songGroup(SONG[i]) === g && (!SONG[i][1] || (c && c.key === SONG[i][1]))) return SONG[i][2];
    var sh = shotOf(g, c), up = sh && /^\/rise\/([a-z]+)\.webp$/.exec(sh.src); if (up) return 'rise-' + up[1];
    var own = sh && FILMED[sh.src.replace(/^.*\/|\.webp$/g, '')]; if (own) return own;
    var id = sh && /([0-9a-f]{8})\.webp$/.exec(sh.src); return id && ASKS[id[1]] ? ASKS[id[1]] + '-ask' : momentOf(g, c, sh);
  }
  function picAttrs(g, c, pp) {
    var live = STILL ? '' : liveOf(g, c), ask = /-ask$|^m-/.test(live) && !!pp.back, two = ask ? pp.back.src : !live && pp.b && pp.b.src !== pp.a.src ? pp.b.src : '';
    return [['data-live', live], ['data-second', two], ['data-ask', ask ? '1' : ''], ['data-turn', !live && two && pp.back && !REDUCE ? '1' : '']];
  }
  function liveVideo(name) {
    var v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true');
    v.disablePictureInPicture = true; v.tabIndex = -1; v.preload = 'auto'; v.src = '/song/card/' + name + (window.innerWidth < 760 ? '-v1s.mp4' : '-v1.mp4'); // a phone gets a lighter film
    return v;
  }
  function start(v) { var p = v.play(); if (p && p.catch) p.catch(function () { /* the browser keeps the still picture */ }); }
  function light(box) {
    var name = box.getAttribute('data-live'); if (!name || LIT === box) return;
    unlight(); LIT = box;
    var v = liveVideo(name), li = box.closest('.lx-card'), ask = box.hasAttribute('data-ask'); v.className = 'card-live'; v.loop = FINE && !ask && !/^(rise|m)-/.test(name); // whoever got up stays up
    if (ask) loadSecond(box);
    v.addEventListener('playing', function () { v.classList.add('on'); });
    v.addEventListener('ended', function () {
      if (LIT !== box) return;
      if (!ask) { if (!FINE || !/^m-/.test(name)) nextLive(box); return; } // a moment under the pointer ends where it began, and rests
      li.classList.add('shown'); // the question is asked: the card turns to its back, then back to the person
      backT = setTimeout(function () { if (LIT !== box) return; li.classList.remove('shown'); if (/^m-/.test(name) && FINE) return; if (FINE) start(v); else nextLive(box); }, 2600);
    });
    $('img', box).insertAdjacentElement('afterend', v); li.classList.add('lit'); start(v);
  }
  function unlight() {
    if (!LIT) return; var box = LIT; LIT = null;
    clearTimeout(backT);
    var li = box.closest('.lx-card'); if (li) { li.classList.remove('lit'); li.classList.remove('shown'); }
    $$('.card-live', box).forEach(function (v) { v.classList.remove('on'); setTimeout(function () { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }, 450); });
  }
  if (FINE && !STILL) {
    var hoverT = 0;
    var into = function (ev) {
      var li = ev.target.closest && ev.target.closest('.lx-card'), box = li && $('.card-pic[data-live]', li);
      if (box && box === LIT) return; clearTimeout(hoverT);
      if (box) hoverT = setTimeout(function () { light(box); }, ev.type === 'focusin' ? 0 : 90); else unlight();
    };
    document.addEventListener('pointerover', into); document.addEventListener('focusin', into);
    document.documentElement.addEventListener('pointerleave', function () { clearTimeout(hoverT); unlight(); });
  }
  // phones: the cards in view take turns
  var liveIO = null, inView = [], turnT = 0;
  function nextLive(last) {
    clearTimeout(turnT);
    turnT = setTimeout(function () {
      inView = inView.filter(function (b) { return document.contains(b); });
      if (last) last.setAttribute('data-done', '');
      var box = inView.filter(function (b) { return !b.hasAttribute('data-done'); })[0]; if (!box) { unlight(); return; }
      if (box === LIT) { start($('.card-live', box)); return; }
      light(box);
    }, last ? 0 : 300);
  }
  function watchLive(root) {
    if (FINE || STILL || !('IntersectionObserver' in window)) return;
    liveIO = liveIO || new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var at = inView.indexOf(e.target), ok = e.intersectionRatio >= 0.7 && e.target.hasAttribute('data-live');
        if (ok && at < 0) inView.push(e.target); else if (!ok && at >= 0) { inView.splice(at, 1); e.target.removeAttribute('data-done'); if (LIT === e.target) unlight(); }
      });
      if (!LIT) nextLive(null);
    }, { threshold: [0, 0.7] });
    $$('.card-pic[data-live]', root).forEach(function (b) { liveIO.unobserve(b); liveIO.observe(b); });
  }

  // ---------- the second picture on a card (computers only) ----------
  function loadSecond(box) {
    var src = box.getAttribute('data-second'); if (!src || $('.card-two', box)) return;
    var two = document.createElement('img');
    two.className = 'card-two'; two.alt = ''; two.decoding = 'async'; two.width = 900; two.height = 1200;
    two.setAttribute('aria-hidden', 'true'); two.setAttribute('data-raw', src);
    two.addEventListener('load', function () { two.classList.add('ready'); });
    var set = srcset(src); if (set) { two.sizes = '(min-width: 1180px) 22vw, 30vw'; two.srcset = set; }
    two.style.cssText = stageCss(src); two.src = opt(src, 640);
    box.appendChild(two);
  }
  var seeIO = null, riseIO = null;
  function wire(root) {
    shown(root); watchLive(root);
    if (FINE && 'IntersectionObserver' in window) {
      seeIO = seeIO || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seeIO.unobserve(e.target); loadSecond(e.target); } }); }, { rootMargin: '150px' });
      $$('.card-pic[data-second]:not([data-armed])', root).forEach(function (b) { b.setAttribute('data-armed', '1'); seeIO.observe(b); });
    }
    if (!REDUCE && 'IntersectionObserver' in window) {
      riseIO = riseIO || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); riseIO.unobserve(e.target); } }); }, { rootMargin: '0px 0px -4% 0px' });
      $$('.rv:not(.in)', root).forEach(function (e, n) { e.style.transitionDelay = (n % 4) * 60 + 'ms'; riseIO.observe(e); });
    } else $$('.rv', root).forEach(function (e) { e.classList.add('in'); });
    arrows();
  }
  if (FINE) ['pointerover', 'focusin'].forEach(function (t) {
    document.addEventListener(t, function (ev) {
      var a = ev.target.closest && ev.target.closest('a[data-piece-link]'), b = a && $('.card-pic[data-second]', a);
      if (b) loadSecond(b);
    });
  });

  // A photograph from Graham's Fourthwall pictures, by product, colour and place in his order; null if it is not there.
  function photo(name, colour, i) {
    var want = plain(name), p = null;
    for (var k = 0; k < S.products.length; k++) if (plain(S.products[k].name) === want) { p = S.products[k]; break; }
    if (!p || !PIECE_OF[p.id] || !current(PIECE_OF[p.id])) return null;
    var c = (p.colours || []).filter(function (x) { return x.key === colour; })[0];
    var list = c && c.photos && c.photos.length ? c.photos : p.photos || [];
    var ph = list[i] || list[0]; if (!ph || !ph.src) return null;
    return { src: ph.src, alt: ph.alt, p: p, colour: colour };
  }

  // ---------- rails ----------
  // Graham, 24 December 2026: "2 people wearing white shirt. come on!" So cards that stand together take turns: the next one is in another colour, and
  // where the photographs allow it a man follows a woman. The card above, on a phone and on a computer, counts too. A piece in one colour stays as it is.
  function dress(list, who) {
    var done = [];
    return list.map(function (g, i) {
      var cs = g.wear && !g.quiet ? shotColours(g, who) : [], first = lead(g, who), best = first, low = 1e9;
      if (g.hero || cs.length < 2) cs = first ? [first] : [];
      cs.forEach(function (c, n) {
        var s = shotOf(g, c), tone = c.key === 'white' ? 'cream' : c.key, sex = s ? s.who : '', bad = n * 0.1 + (liveOf(g, c) ? 0 : 0.7);
        [[1, 6, 1], [2, 2, 0], [3, 0.4, 0], [4, 1.5, 0]].forEach(function (r) {
          var p = done[i - r[0]]; if (!p) return;
          if (p.tone === tone) bad += r[1];
          if (p.sex && p.sex === sex) bad += r[2];
        });
        if (bad < low) { low = bad; best = c; }
      });
      var t = best && shotOf(g, best); done.push({ tone: best ? (best.key === 'white' ? 'cream' : best.key) : '', sex: t ? t.who : '' });
      return best && best.key;
    });
  }
  function rail(list, label, o) {
    o = o || {}; var turns = dress(list, o.who);
    return '<ul class="sh-rail lx-rail" aria-label="' + esc(label) + '">' + list.map(function (g, i) { return card(g, { colour: turns[i], sizes: '(min-width: 760px) 23vw, 50vw', who: o.who }); }).join('') + '</ul>';
  }
  function railHead(id, h, sub, link) {
    return '<div class="lx-hd"><div><h2 id="' + id + '">' + esc(h) + '</h2>' + (sub ? '<p class="lx-sub">' + esc(sub) + '</p>' : '') + '</div><div class="lx-hd-r">' + (link || '') +
      '<div class="sh-arrows"><button type="button" data-rail="-1" aria-label="Scroll back">' + ARROW + '</button><button type="button" data-rail="1" aria-label="Scroll forward">' + ARROW + '</button></div></div></div>';
  }
  function arrows() {
    $$('.sh-arrows').forEach(function (a) { var r = $('.sh-rail', a.closest('section')); a.hidden = !r || r.scrollWidth <= r.clientWidth + 4; });
  }
  window.addEventListener('resize', arrows);

  // ---------- /shop ----------
  var SAMPLE_NOTE = '<p class="shop-sample"><strong>Test version only.</strong> These are your products in Fourthwall, shown so you can see the layout. The live site shows the shop only when the Fourthwall shop is open.</p>';
  var F = { who: '', cat: '', line: '', sort: '', n: 24 };
  var STEP = window.innerWidth < 760 ? 12 : 24; // a phone shows two cards side by side: twelve are already six rows
  function readFilters() {
    var sp = new URLSearchParams(location.search);
    F.n = STEP;
    F.who = ['men', 'women', 'kids'].indexOf(sp.get('for')) >= 0 ? sp.get('for') : '';
    F.cat = CAT_NAME[sp.get('cat')] ? sp.get('cat') : '';
    F.line = LINES.some(function (l) { return l.key === sp.get('line'); }) ? sp.get('line') : '';
    F.sort = ['lo', 'hi'].indexOf(sp.get('sort')) >= 0 ? sp.get('sort') : '';
  }
  function writeFilters() {
    var e = [];
    if (F.who) e.push('for=' + F.who); if (F.cat) e.push('cat=' + F.cat); if (F.line) e.push('line=' + F.line); if (F.sort) e.push('sort=' + F.sort);
    try { history.replaceState(history.state, '', shopHref(e.join('&'), location.hash === '#shop-all' ? '#shop-all' : '')); } catch (x) { /* file or sandbox */ }
  }
  function matches(g) {
    if (F.who === 'kids' && g.person !== 'kids') return false;
    if (F.who === 'men' && !(g.wear && g.person === 'all')) return false;
    if (F.who === 'women' && !(g.wear && (g.person === 'all' || g.person === 'women'))) return false;
    // pink for women only, navy for men only, white for both: a piece that comes only in navy is shown to men (the knitted jumper is navy too)
    if (F.who === 'women' && g.person === 'all' && !g.colours.some(function (c) { return c.key !== 'navy' && c.key !== 'knitted'; })) return false;
    if (F.cat && g.cat !== F.cat) return false;
    if (F.line && g.lineKey !== F.line) return false;
    return true;
  }
  function mixed(g) {
    if (g.hero) return 120 + g.order / 100; // the originals follow the first eight
    if (!g.label) return g.order;
    if (g.quiet) return 290 + g.order / 1000; // they have a row of their own above the catalogue
    if (g.person === 'kids') return (/little children/i.test(g.words) ? 299 : 300) + g.order / 1000; // His words to the children come first (Matthew 19:14)
    var k = g.person === 'women' ? 1 : g.base === 'hoodie' ? 0 : g.base === 'tee' ? 2 : 3, n = LINES.length || 1;
    var round = ((LINEN[g.lineKey] || 0) - [0, 5, 9, 13][k] + n) % n;
    return 100 + round * 10 + k + (F.who === 'women' && k === 2 ? 200 : 0);
  }
  function listNow() {
    var list = GROUPS.filter(matches);
    // Featured: neighbours differ in line, kind and colour, so the shop does not read as the same words four times over.
    // For women, the women's T-shirt comes before the unisex one.
    if (!F.sort && !F.line) { var at = {}; list.forEach(function (g) { at[g.key] = mixed(g); }); list.sort(function (a, b) { return at[a.key] - at[b.key]; });
      // every third card is one with a film, for as long as there are films
      var films = list.filter(function (g) { return g.label && liveOf(g, lead(g, F.who)); }), rest = list.filter(function (g) { return films.indexOf(g) < 0; });
      list = []; while (films.length || rest.length) { if (films.length) list.push(films.shift()); list = list.concat(rest.splice(0, films.length ? 2 : rest.length)); }
    }
    else if (F.who === 'women') list.sort(function (a, b) { return (a.order - (a.person === 'women' ? 2.5 : 0)) - (b.order - (b.person === 'women' ? 2.5 : 0)); });
    // what stands higher on the same page already waits until the end
    if (!F.sort && !F.line && !F.cat && !F.who) {
      var up = START.map(function (x) { return x[0]; }).concat(RISE.map(function (x) { var h = GROUPS.filter(function (y) { return y.key.indexOf(x[1] + '--') === 0 && y.key.indexOf(x[0]) > 0; })[0]; return h ? h.key : ''; }), HERO_SCENES.map(function (x) { var w = wearing(x); return w ? w.g.key : ''; }));
      list = list.filter(function (g) { return up.indexOf(g.key) < 0; }).concat(list.filter(function (g) { return up.indexOf(g.key) >= 0; }));
    }
    // Each line stands once, on one piece. Choosing a kind, a line or an order shows every one.
    if (!F.sort && !F.line && !F.cat) { var had = {}; list = list.filter(function (g) { if (!g.label || g.person === 'kids') return true; if (had[g.lineKey]) return false; return (had[g.lineKey] = true); }); }
    if (F.sort === 'lo') list.sort(function (a, b) { return a.price - b.price || a.order - b.order; });
    if (F.who === 'women' && !F.sort && !F.line) {
      var cream = function (g) { return shotColours(g, 'women').some(function (c) { return c.key === 'cream'; }); }, all = GROUPS.filter(matches), pinks = [], creams = [];
      if (!F.cat) list = list.map(function (g) { if (!g.label || cream(g)) return g; return all.filter(function (h) { return h.lineKey === g.lineKey && h.label && cream(h); })[0] || g; });
      list.forEach(function (g) { (g.label && cream(g) ? creams : pinks).push(g); });
      list = []; while (pinks.length || creams.length) { if (pinks.length) list.push(pinks.shift()); if (creams.length) list.push(creams.shift()); }
    }
    if (F.sort === 'hi') list.sort(function (a, b) { return b.price - a.price || a.order - b.order; });
    return list;
  }

  // the page came with its opening (lib/front.mjs): the prices are added, and a picture whose piece is gone leads to the whole shop
  function heroTags() {
    $$('.lx-hero-pic').forEach(function (a) {
      var w = wearing(a.getAttribute('data-scene')), i = $('.lx-hero-tag i', a);
      if (w) { a.setAttribute('href', groupHref(w.g, w.c)); i.textContent = kindSay(w.g) + ' \u00b7 ' + priceText(w.g); }
      else { a.setAttribute('href', shopHref('', '#shop-all')); i.parentNode.textContent = ''; }
    });
  }
  // Each of the three pictures plays that same person's five seconds, again and again. Under it stand the name and the price of what is on it,
  // and the picture leads there. On a phone only the one in the middle moves.
  function wearing(name) {
    var x = SONG.filter(function (y) { return y[2] === name; })[0], g = x && songGroup(x); if (!g) return null;
    return { g: g, c: x[1] };
  }
  function heroLive() {
    var hero = $('.lx-hero-pics'), stop = $('[data-hero-stop]'); if (!hero || STILL || !('IntersectionObserver' in window)) return;
    var one = window.innerWidth < 760, panels = $$(one ? '.lx-hero-pic.mid' : '.lx-hero-pic', hero), seen = false, held = false, going = false;
    var P = panels.map(function (a) { return { a: a, v: null, t: 0 }; });
    function play(p) {
      if (!going) return; if (p.v) { start(p.v); return; }
      var v = p.v = liveVideo(p.a.getAttribute('data-scene')); v.loop = true;
      v.addEventListener('playing', function () { v.classList.add('on'); stop.hidden = false; });
      $('.lx-hero-frame', p.a).appendChild(v); start(v);
    }
    function set() {
      var on = seen && !held && !document.hidden; if (on === going) return; going = on;
      P.forEach(function (p, i) { clearTimeout(p.t); if (!on) { if (p.v) p.v.pause(); } else if (p.v) start(p.v); else p.t = setTimeout(function () { play(p); }, i * 1700); }); // not all three on the same moment of the film
    }
    stop.addEventListener('click', function () { held = !held; stop.textContent = held ? 'Play' : 'Pause'; set(); });
    document.addEventListener('visibilitychange', set);
    var io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (!document.contains(hero)) { seen = false; io.disconnect(); } set(); }, { threshold: one ? 0.5 : 0.2 });
    var go = function () { setTimeout(function () { io.observe(hero); }, 500); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
  // The laundromat film opens the shop (lib/front.mjs). It starts by itself without sound, when the page has come, and goes round. The button, or a
  // tap on the film, starts it again from the front with sound; after four rounds, or out of sight, it is silent again.
  // Graham, 24 December 2026, 4.09 pm: "put the first 90-second video on the website ... and replace the 5-second video? And when it plays, make it
  // full screen by default, and then make it go back from full screen when it finishes." It moves in its place, silent; a press fills the screen, from the
  // beginning and with sound, which a browser allows only after a press. At the end, or when somebody leaves it, the page is as it was.
  // Graham, 24 December 2026, 4.15 pm: "maybe have it so they can buy from the film?" Under the picture, never on it, stands what is worn in the scene.
  // A size chosen there goes into the bag while the film plays on. While somebody chooses, the piece stays, whatever the film does.
  function filmBuy(v, bagNow) {
    var bar = document.createElement('div'), at = -1, x = null, g = null, c = null, w = null, open = false;
    bar.className = 'lx-buy'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'What is worn in this scene');
    bar.innerHTML = '<div class="lx-buy-more" hidden></div><div class="lx-buy-row"><span class="lx-buy-pic"></span><p><b></b><span></span></p><button type="button" class="lx-buy-go">Buy this</button><a class="lx-buy-go" hidden>Open</a></div><p class="lx-buy-said" role="status"></p>';
    var more = $('.lx-buy-more', bar), go = $('button.lx-buy-go', bar), a = $('a.lx-buy-go', bar), said = $('.lx-buy-said', bar);
    function sizes() { return g ? sizesOf(c ? c.p : g.items[0], c) : []; }
    function scene(n) {
      if (open || n === at) return; at = n; x = SONG[n]; g = x[2] ? songGroup(x) : null; w = songNow(n);
      c = g ? g.colours.filter(function (k) { return k.key === x[1]; })[0] || lead(g) : null;
      var pp = g ? pics(g, c) : null, ph = pp && (pp.back || pp.a);
      $('.lx-buy-pic', bar).innerHTML = ph ? img(ph.src, '', { sizes: '64px', w: 128 }) : ''; shown(bar);
      $('b', bar).textContent = w.name; $('p > span', bar).textContent = g ? (w.kind ? w.kind + ' \u00b7 ' : '') + priceText(g) : 'On the book\u2019s website';
      go.hidden = !g; a.hidden = !!g; a.setAttribute('href', w.href);
    }
    function shut() { open = false; more.hidden = true; more.innerHTML = ''; go.textContent = 'Buy this'; go.setAttribute('aria-expanded', 'false'); scene(Math.min(SONG.length - 1, Math.floor(v.currentTime / 5))); }
    function put(size) {
      var keep = ST, name = title(g); ST = { g: g, colour: c ? c.key : '', size: size, all: false };
      var p = c ? c.p : g.items[0], k = variantOf(p, c);
      if (k && k.out) { ST = keep; said.textContent = 'That size is sold out at the moment.'; return; }
      putIn(k, size, 1); ST = keep; count('Bag: ' + g.piece.slug + (g.label ? ', ' + g.lineKey : '')); once('Opening film: into the bag'); saveBag(); drawBag();
      shut(); said.innerHTML = '<span>In your bag: ' + esc(name) + (size ? ', ' + esc(size) : '') + '.</span> <button type="button" data-buy-bag>See your bag</button>';
    }
    go.addEventListener('click', function () {
      if (open) { shut(); return; }
      said.textContent = ''; var sz = sizes(); if (sz.length < 2) { put(''); return; }
      open = true; go.textContent = 'Close'; go.setAttribute('aria-expanded', 'true'); more.hidden = false;
      var p = c ? c.p : g.items[0], vs = varsOf(p, c);
      more.innerHTML = '<p>Choose a size' + (c && g.colours.length > 1 ? ' in ' + esc(c.label.toLowerCase()) : '') + '. ' + (g.person === 'all' && g.base ? 'Unisex sizing. ' : '') + (chartOf(g) === FLEECE ? 'This one runs small: order one size up.' : '') + '</p><div>' + sz.map(function (s) {
        var k = vs.filter(function (q) { return q.s === s; })[0], out = k && k.out;
        return '<button type="button" data-buy-size="' + esc(s) + '"' + (out ? ' disabled' : '') + '>' + esc(s) + '</button>';
      }).join('') + '</div><a href="' + esc(w.href) + '">Sizes, colours and more pictures</a>';
      $('[data-buy-size]:not([disabled])', more).focus();
    });
    bar.addEventListener('click', function (e) {
      var s = e.target.closest('[data-buy-size]'); if (s) { put(s.getAttribute('data-buy-size')); go.focus(); }
      if (e.target.closest('[data-buy-bag]')) bagNow();
    });
    var t = function () { scene(Math.min(SONG.length - 1, Math.floor(v.currentTime / 5))); };
    v.addEventListener('timeupdate', t); v.addEventListener('seeked', t); t();
    return bar;
  }
  function filmLive() {
    var box = $('[data-film]'), b = $('[data-film-sound]'), stop = $('.lx-film-stop'); if (!box || !b) return;
    var a = $('[data-film-wear]'), v = null, big = null, seen = false, held = false, full = false, at = -1, room = null, roomT = 0;
    var FILM = '/song/somebody-told-me-90-v3.mp4', WIDE = '/song/somebody-told-me-90-wide-v3.mp4';
    var ABOUT = 'The film Somebody told me: a gospel song in ninety seconds. In eighteen places somebody asks, such as: Who told you? The answer comes on the back of the clothes, on a card, or in a free prayer.';
    function wear() {
      var n = v ? Math.min(SONG.length - 1, Math.floor(v.currentTime / 5)) : 0; if (n === at) return; at = n;
      var x = SONG[n], g = x[2] ? songGroup(x) : null, w = songNow(n);
      a.setAttribute('href', w.href); $('b', a).textContent = w.name; $('span', a).textContent = g ? ' \u00b7 ' + priceText(g) : '';
    }
    function make() {
      if (v) return; v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; v.tabIndex = -1; v.preload = 'auto';
      v.setAttribute('aria-label', ABOUT); v.src = FILM;
      ['play', 'pause'].forEach(function (t) { v.addEventListener(t, show); });
      v.addEventListener('playing', function () { v.classList.add('on'); stop.hidden = false; light(); });
      v.addEventListener('timeupdate', wear);
      v.addEventListener('webkitendfullscreen', back);
      box.insertBefore(v, b);
    }
    // the room behind the film takes the colours of the scene: a very small copy of the picture, drawn large and soft
    function light() {
      if (room || !v) return; room = document.createElement('canvas'); room.width = 12; room.height = 16; room.className = 'lx-film-room'; room.setAttribute('aria-hidden', 'true');
      box.parentNode.insertBefore(room, box); var c = room.getContext('2d');
      roomT = setInterval(function () { if (!v.paused && !full && !document.hidden) { try { c.globalAlpha = 0.3; c.drawImage(v, 0, 0, 12, 16); room.classList.add('on'); } catch (e) { clearInterval(roomT); } } }, 160);
    }
    function show() {
      stop.setAttribute('aria-label', (v.paused ? 'Play' : 'Pause') + ' the film without sound');
      $('path', stop).setAttribute('d', v.paused ? 'M8 5v14l11-7z' : 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z');
    }
    function set() { if (full) return; if (seen && !held && !document.hidden) { if (!v && STILL) return; make(); if (v.paused) start(v); } else if (v && !v.paused) v.pause(); }
    function shown() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    // the page as it was: silent, in its place
    function back() {
      if (!full) return; full = false; var m = big && $('video', big), where = 0; // somebody who leaves early finds the scene, and the piece in it, on the page
      if (m) { if (!m.ended) where = m.currentTime; m.pause(); m.removeAttribute('src'); m.load(); big.remove(); big = null; } else if (v && !v.ended) where = v.currentTime;
      if (v) { v.muted = true; v.loop = true; v.controls = false; v.currentTime = where; }
      set(); b.focus({ preventScroll: true });
    }
    function leave() {
      once('Opening film: to the end'); shut();
    }
    function shut() {
      if (shown()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (v && v.webkitDisplayingFullscreen) v.webkitExitFullscreen();
      else back();
    }
    function fill() {
      if (full) return; once('Opening film: full screen');
      var m = document.createElement('video'), ask = m.requestFullscreen || m.webkitRequestFullscreen;
      if (ask) { // computers, Android, iPad: a player of its own, wide on a wide screen
        full = true; if (v) v.pause();
        big = document.createElement('div'); big.className = 'lx-film-big'; big.innerHTML = '<button type="button" class="lx-show-x" aria-label="Close the film">' + CROSS + '</button>';
        m.controls = true; m.playsInline = true; m.setAttribute('playsinline', ''); m.setAttribute('controlslist', 'nodownload nofullscreen'); m.disablePictureInPicture = true; m.setAttribute('aria-label', ABOUT);
        m.src = window.innerWidth > window.innerHeight && window.innerWidth >= 760 ? WIDE : FILM;
        m.addEventListener('ended', leave); $('button', big).addEventListener('click', shut); big.appendChild(m);
        big.appendChild(filmBuy(m, function () { shut(); setTimeout(openBag, 60); })); document.body.appendChild(big);
        var no = function () { if (full) { back(); songShow(); } }, p;
        try { p = ask.call(big); } catch (e) { no(); return; }
        if (p && p.catch) p.catch(no);
        start(m); return;
      }
      make();
      if (v.webkitEnterFullscreen) { // iPhone: the film itself opens in the phone's own player, which has its own way out
        full = true; v.loop = false; v.muted = false; v.addEventListener('ended', leave, { once: true });
        var open = function () { try { v.currentTime = 0; v.webkitEnterFullscreen(); } catch (e) { back(); songShow(); } };
        start(v); if (v.readyState >= 1) open(); else v.addEventListener('loadedmetadata', open, { once: true });
        return;
      }
      songShow();
    }
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (t) { document.addEventListener(t, function () { if (full && big && !shown()) back(); }); });
    b.innerHTML = soundText(false); wear();
    box.addEventListener('click', fill);
    stop.addEventListener('click', function () { held = !v.paused; if (held) v.pause(); else start(v); });
    document.addEventListener('visibilitychange', set);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; set(); }, { threshold: 0.35 });
    var go = function () { io.observe(box); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
  // ---------- the film "Somebody told me" ----------
  // Graham, 23 December 2026: "can we add a video for some of them in the shop? or maybe have that 90 second video play?"
  // Ninety seconds, eighteen scenes of five seconds, in this order: [the group or the piece, the colour, the scene's own file],
  // or [an address on the book's website, what to call it]. A scene with a file also plays on its own piece's page.
  var SONG = [
    ['heavyweight-t-shirt--it-is-finished', 'cream', 'laundry'],
    ['premium-hoodie--jesus-christ-is-the-same-yesterday-and-today-and-forever', 'navy', 'arcade'],
    ['heavyweight-t-shirt--taking-jesus-at-his-word', 'navy', 'balls'],
    ['womens-relaxed-t-shirt--jesus-is-the-healer', 'pink', 'disco'],
    ['premium-hoodie--at-the-name-of-jesus-every-knee-should-bow', 'pink', 'pottery'],
    ['heavyweight-hoodie--jesus-is-the-healer', 'navy', 'bench'],
    ['candle', '', 'candle'],
    ['greeting-card', '', 'greeting'],
    ['/#book', 'The book'],
    ['/podcast', 'The podcast, free'],
    ['/pray', 'The free prayer'],
    ['womens-relaxed-t-shirt--moved-with-compassion', 'pink', 'roses'],
    ['/audiobook', 'The audiobook, free'],
    ['premium-crew-jumper--heal-the-sick', 'pink', 'bumper'],
    ['premium-crew-jumper--i-am-willing', 'cream', 'falls'],
    ['premium-hoodie--let-us-fix-our-eyes-on-jesus', 'pink', 'stage'],
    ['premium-crew-jumper--greater-things-than-these', 'pink', 'bounce'],
    ['/wear', 'What the code opens']
  ];
  // The five second scenes of "That's impossible! Not with Jesus!", each beside the piece that is seen in it (Graham, 24 December 2026,
  // 11.46 pm: use the little films with the things we sell). The group: [the scene, what is asked, what is answered].
  // Files: /song/item/<scene>-v1.mp4, a lighter -v1s.mp4 for phones, and -v1.webp. The seventeen from the film are v2 since they have the choir; their pictures stay v1. A scene goes only where its own piece is seen.
  var ITEM = {
    'the-cushion-from-the-boat-in-the-storm--x': ['cushion', 'How can I sleep in this?', 'Even storms obey!'],
    'the-crumbs-a-bowl-for-the-dog--x': ['crumbs', 'Is there some for us?', 'Yes, and so much more!'],
    'bucket-hat--jesus-is-the-healer': ['hat', 'What did you catch all day?', 'Nothing, till He came!'],
    'organic-ribbed-beanie--jesus-is-the-healer': ['beanie', 'How many are left?', 'God has counted all three!'],
    'every-word-of-mark-1-000-piece-puzzle--x': ['mark', 'Will it hold me up?', 'Every single word!'],
    'cork-coaster--he-sent-forth-his-word-and-healed-them': ['coaster', 'That\u2019s impossible!', 'Not with Jesus!'],
    'hand-out-card--someone-prayed-for-you-today': ['card', 'Who left this for me?', 'Someone prayed for you!'],
    'the-hem-a-knitted-blanket-with-a-fringe-to-hold--x': ['hem', 'How long will it rain?', 'Jesus stops the rain!'],
    'crew-socks--how-beautiful-are-the-feet': ['socks', 'Where are you off to?', 'I have good news!'],
    'prayer-journal--what-i-asked-what-he-did': ['journal', 'Is anybody there?', 'Yes, and He loves you!'],
    'is-someone-sick-knock-the-front-garden-sign--x': ['sign', 'Who would come to me?', 'Everybody came!'],
    'soy-candle--your-word-is-a-lamp-to-my-feet': ['candle', 'That\u2019s impossible!', 'Not with Jesus!'],
    'knitted-blessing-blanket--may-the-lord-bless-you-and-keep-you': ['blanket', 'Is there room for me?', 'There is room for all!'],
    'ninety-nine-and-one-the-lost-sheep-puzzle--x': ['bus', 'Who goes back for one?', 'Jesus always does!'],
    'the-mat-a-rug-for-coming-home--x': ['mat', 'Can I still come home?', 'Love runs all the way!'],
    'poster--i-am-willing': ['poster', 'How did you get out?', 'He said, \u201cI am willing!\u201d'],
    '2027-wall-calendar--a-year-of-healing-scripture': ['calendar', 'What comes after Friday?', 'Sunday! Jesus lives!'],
    'what-does-it-say-the-puzzle-you-can-scan--x': ['code', 'That\u2019s impossible!', 'Not with Jesus!'],
    // three scenes of their own, not from that film: [.., what stands under them, where it leads, its words]
    'the-last-piece-a-puzzle-for-a-hospital-table--x': ['lastpiece', 'How do we pass the time?', 'Save the last piece for him!', 'Do the puzzle together. Before you go home, say one short prayer beside the bed.', '/prayer/beside-a-hospital-bed', 'A free prayer for the bedside'],
    'where-jesus-healed-a-map-in-pieces--x': ['healedmap', 'Where did He heal the sick?', 'Everywhere He went!', 'Every place on this map has its story. Twelve of them are told on one street, free to read.', '/healings', 'Read the twelve stories'],
    'not-by-sight-the-almost-impossible-puzzle--x': ['notbysight', 'What if I just can\u2019t see?', 'Walk by faith, not by sight!', 'For the days when nothing seems to fit, there is a free prayer.', '/prayer/when-you-have-doubts', 'When you have doubts'],
    // 25 December 2026: fourteen more, each with its own verse and a page to read; their files end in -v1
    'mug--jesus-is-the-healer': ['mug', 'What\u2019s new this morning?', 'His mercies are new!', '\u201cThey are new every morning; great is Your faithfulness!\u201d Lamentations 3:23', '/pray#tonight', 'A free prayer for tonight'],
    'enamel-camp-mug--i-lift-up-my-eyes-to-the-hills': ['enamel', 'Where does my help come from?', 'He made all those hills!', '\u201cMy help comes from the LORD, the Maker of heaven and earth.\u201d Psalm 121:2', '/prayer/when-you-cannot-sleep', 'When you cannot sleep'],
    'insulated-water-bottle--jesus-is-the-healer': ['bottle', 'Who is thirsty here?', 'Come to Me and drink!', '\u201cIf anyone is thirsty, let him come to Me and drink.\u201d John 7:37', '/prayer/when-you-are-worn-out', 'When you are worn out'],
    'organic-cotton-tote--jesus-is-the-healer': ['tote', 'Is it all too much?', 'Give it all to Him!', '\u201cCast all your anxiety on Him, because He cares for you.\u201d 1 Peter 5:7', '/prayer/when-worry-will-not-leave', 'When worry will not leave'],
    'embroidered-cap--jesus-is-the-healer': ['cap', 'Where\u2019s the road today?', 'Right across the sea!', 'The LORD \u201cmakes a way in the sea and a path through the surging waters\u201d. Isaiah 43:16', '/prayer/when-they-say-it-is-impossible', 'When they say it is impossible'],
    'tough-phone-case-for-samsung--jesus-is-the-healer': ['case', 'Any news for me?', 'God has sent His word!', '\u201cHe sent forth His word and healed them; He rescued them from the Pit.\u201d Psalm 107:20', '/prayer/while-you-wait-for-results', 'While you wait for results'],
    'knitted-jumper--jesus-is-the-healer': ['jumper', 'What are you made of?', 'He knit every stitch!', '\u201cYou knit me together in my mother\u2019s womb.\u201d Psalm 139:13', '/pray#tonight', 'A free prayer for tonight'],
    'jigsaw-puzzle-100-large-pieces--green-pastures': ['puzzle', 'Where can I lie down?', 'Green pastures for you!', '\u201cHe makes me lie down in green pastures; He leads me beside quiet waters.\u201d Psalm 23:2', '/prayer/when-you-are-worn-out', 'When you are worn out'],
    'kids-hoodie--let-the-little-children-come-to-me': ['khood', 'Who\u2019s at the front door?', 'Let the children come!', '\u201cLet the little children come to Me, and do not hinder them!\u201d Matthew 19:14', '/prayer-for-my-sick-child', 'A prayer for my sick child'],
    'kids-hoodie--i-am-willing': ['khood', 'Who\u2019s at the front door?', 'Let the children come!', '\u201cLet the little children come to Me, and do not hinder them!\u201d Matthew 19:14', '/prayer-for-my-sick-child', 'A prayer for my sick child'],
    'kids-t-shirt--jesus-is-the-healer': ['ktee', 'How big is Jesus?', 'He fills all the sky!', 'He \u201cascended above all the heavens, in order to fill all things.\u201d Ephesians 4:10', '/jesus', 'Who is Jesus?'],
    'poster--we-love-because-he-first-loved-us': ['p1jn', 'Who was here before?', 'Jesus loved us first!', 'Before the room, before the house, before the first morning.', '/jesus', 'Who is Jesus?'],
    'poster--for-i-am-the-lord-who-heals-you': ['pex', 'What is His name, then?', 'The Lord who heals you!', 'He told them His name beside bitter water, in a desert. Exodus 15:26', '/40/3', 'Read the story'],
    'poster--he-heals-all-your-diseases': ['ps103', 'What do I forget?', 'All the gifts He gave!', '\u201cBless the LORD, O my soul, and do not forget all His kind deeds.\u201d Psalm 103:2', '/40/11', 'Do not forget, a morning to read'],
    '52-prayers-for-the-sick-to-print-at-home--x': ['cards52', 'What if I\u2019ve no words?', 'Pray these fifty-two!', 'One for each week. Write their name in the gap. You can read all of them first.', '/cards', 'Read all 52 here, free']
  };
  // Sound: never by itself, one film at a time, and never from a film that cannot be seen. The same button everywhere.
  var SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>';
  function soundText(on) { return SPEAKER + (on ? '<path d="M16 10l4 4M20 10l-4 4"/></svg>Turn sound off' : '<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/></svg>Play with sound'); }
  document.addEventListener('volumechange', hush, true); document.addEventListener('play', hush, true);
  function hush(e) { var v = e.target; if (v.tagName === 'VIDEO' && !v.muted && !v.paused) $$('video').forEach(function (o) { if (o !== v && !o.muted) { o.muted = true; o.dispatchEvent(new Event('hushed')); } }); }
  var NODATA = !!(navigator.connection && navigator.connection.saveData), songIO = null;
  function songGroup(x) { return GKEY[x[0]] || GROUPS.filter(function (g) { return g.piece.slug === x[0]; })[0] || null; }
  function sceneOf(g, c) {
    if (ITEM[g.key]) return 'item/' + ITEM[g.key][0];
    var x = SONG.filter(function (s) { return s[2] && songGroup(s) === g && (!s[1] || (c && c.key === s[1])); })[0];
    return x ? x[2] : '';
  }
  function songNow(n) {
    var x = SONG[n], g = x[2] ? songGroup(x) : null;
    if (g) return { href: groupHref(g, x[1]), name: title(g), kind: g.label || g.hero ? g.kind : '' };
    if (x[2]) return { href: '#shop-all', name: 'Everything in the shop', kind: '' };
    var a = x[0].split('#');
    return { href: BOOK + a[0] + '?utm_source=label&utm_content=song' + (a[1] ? '#' + a[1] : ''), name: x[1], kind: '' };
  }
  // Every film shows one steady button with the shop's address. Here it really is one: this link lies over it and goes to the clothes.
  function filmShop() { return '<a class="lx-film-shop" href="#shop-all" data-film-shop><span class="vh">See the whole shop</span></a>'; }
  // the words of both films, to read: for a person who does not hear them, or keeps the sound off
  var SUNG = [['Who told you?', 'Somebody told me!'], ['Where did you read it?', 'Right on his back!'], ['Who told him?', 'Somebody told him!'], ['What did it say?', 'Jesus is the healer!'], ['Say it louder!', 'Jesus is the healer!'], ['Who needs to hear it?', 'Somebody I love.'], ['Is she still sick?', 'Yes, she is.'], ['What do I bring her?', 'Bring her a prayer.'], ['What do I say?', 'It\u2019s all in the book.'], ['What if I\u2019m frightened?', 'Go anyway.'], ['Can I pray for you?', 'Yes, please do.'], ['Who came to see you?', 'Somebody came!'], ['What you gonna do?', 'Tell somebody!'], ['Who you gonna tell?', 'Everybody!'], ['Where will you wear it?', 'Everywhere I go!'], ['Who\u2019s coming with you?', 'Everybody!'], ['Say it again!', 'Tell somebody!'], ['One more time!', 'Tell somebody!']];
  var WORN_SUNG = [['What did you say?', 'I didn\u2019t say a word!'], ['Who\u2019s behind you?', 'Somebody new!'], ['What does it say?', 'Jesus is the healer!'], ['What does it do?', 'Opens a prayer!'], ['What will you do?', 'Turn myself around!'], ['What will you say?', 'Can I pray for you?']];
  function readWords(list) { return '<details class="lx-words"><summary>Read the words of the song</summary><ol>' + list.map(function (w) { return '<li>' + w[0] + ' <b>' + w[1] + '</b></li>'; }).join('') + '</ol></details>'; }
  // the film itself opens the shop; here is only what comes after it
  function passOn() {
    return '<section class="lx-song on lx-pass">' + tellHtml('song') + '<div class="sh-wide">' + readWords(SUNG) + '</div></section>';
  }
  // a film plays without sound while it can be seen, and stops when it cannot; not for a person who asked for less motion or less data
  function playSeen(v) {
    if (REDUCE || NODATA || !('IntersectionObserver' in window)) return;
    songIO = songIO || new IntersectionObserver(function (es) { es.forEach(function (e) {
      var f = e.target;
      if (e.isIntersecting) { if (!f.hasAttribute('data-held')) { var p = f.play(); if (p && p.catch) p.catch(function () { /* the browser waits for a press */ }); } }
      else if (!f.paused) { f.setAttribute('data-auto', ''); f.pause(); f.muted = true; }
    }); }, { threshold: 0.35 });
    songIO.observe(v);
  }
  function song() {
    var v = $('#lx-song'), a = $('.lx-song-now'), b = $('[data-song]'), box = $('.lx-song'), phone = window.innerWidth < 760, at = -1; if (!v) return;
    function now() {
      var n = Math.min(SONG.length - 1, Math.floor(v.currentTime / 5)); if (n === at) return; at = n;
      var x = songNow(n); a.setAttribute('href', x.href); $('b', a).textContent = x.name; $('i', a).textContent = x.kind;
    }
    now(); v.addEventListener('timeupdate', now); v.addEventListener('seeked', now);
    v.addEventListener('pause', function () { if (v.hasAttribute('data-auto')) v.removeAttribute('data-auto'); else if (!v.ended) v.setAttribute('data-held', ''); });
    v.addEventListener('play', function () { v.removeAttribute('data-held'); });
    function label() { b.innerHTML = soundText(!v.muted && !v.paused); }
    ['volumechange', 'play', 'pause'].forEach(function (n) { v.addEventListener(n, label); });
    function loud() {
      if (!v.muted && !v.paused) { v.muted = true; return; }
      count('Film: with sound'); box.classList.add('on'); v.controls = true; v.loop = false; v.muted = false; if (!phone || v.ended) v.currentTime = 0; v.play();
      if (v.getBoundingClientRect().top < 0 || v.getBoundingClientRect().bottom > window.innerHeight + 80) v.scrollIntoView({ block: 'center', behavior: REDUCE ? 'auto' : 'smooth' });
    }
    b.addEventListener('click', loud);
    // On a phone the song waits for a press: it is ninety seconds long, and it is somebody's own data.
    if (phone) {
      v.controls = false; var big = $('.lx-song-big', box); big.hidden = false; big.addEventListener('click', loud);
      v.addEventListener('play', function () { big.hidden = true; });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting && !v.paused) { v.pause(); v.muted = true; } }).observe(v);
    } else { box.classList.add('on'); playSeen(v); }
  }
  // ---------- the song opens the shop ----------
  // Graham, 24 December 2026: "how can we use that first song the best? I think it's pretty cool to have it open and feature on the shop on the iPhone."
  // The opening already moves, and its scenes are the song's own. One button on it plays the whole song, with sound, over the page; the clothes stay
  // where they are underneath. What is on the screen has its name and price below, and a press opens it.
  function songShow() {
    var d = document.createElement('dialog'); d.className = 'lx-show'; d.setAttribute('aria-label', 'The song Somebody told me');
    d.innerHTML = '<div class="lx-show-in"><button type="button" class="lx-show-x" aria-label="Close the song">' + CROSS + '</button>' +
      '<video playsinline controls controlslist="nodownload" width="720" height="1280" poster="/song/somebody-told-me-90-v3.webp" src="/song/somebody-told-me-90-v3.mp4" aria-label="A gospel song in ninety seconds. People in eighteen places ask who told you. The answer comes on the back of the clothes, on a card, or in a free prayer."></video>' +
      '<a class="lx-song-now" href="#"><span>On screen now</span><b></b><i></i>' + ARROW + '</a></div>';
    document.body.appendChild(d);
    var v = $('video', d), a = $('.lx-song-now', d), at = -1;
    function now() { var n = Math.min(SONG.length - 1, Math.floor(v.currentTime / 5)); if (n === at) return; at = n; var x = songNow(n); a.setAttribute('href', x.href); $('b', a).textContent = x.name; $('i', a).textContent = x.kind; }
    function shut() { if (d.open) d.close(); }
    now(); v.addEventListener('timeupdate', now); v.addEventListener('seeked', now);
    v.addEventListener('ended', function () { count('Song: to the end'); shut(); var st = document.getElementById('start'); if (st) st.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth' }); });
    a.addEventListener('click', function () { count('Song: opened ' + $('b', a).textContent); if (a.getAttribute('href').charAt(0) === '#') shut(); });
    $('.lx-show-x', d).addEventListener('click', shut); d.addEventListener('click', function (e) { if (e.target === d) shut(); });
    d.addEventListener('close', function () { v.pause(); v.removeAttribute('src'); v.load(); d.remove(); document.documentElement.classList.remove('lx-still'); var b = $('[data-hero-song]'); if (b) b.focus({ preventScroll: true }); });
    document.documentElement.classList.add('lx-still');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    count('Song: played at the top'); var p = v.play(); if (p && p.catch) p.catch(function () { /* the film's own button is there */ });
  }
  // Whoever comes from one of the films has heard the song: the clothes in it come first for them, each with its own scene.
  var FROM_FILM = /[?&]utm_[a-z]+=[^&]*(somebody|song|film|reel|short|video)/i.test(location.search);
  // ---------- after an order ----------
  // Fourthwall's own page after paying and its emails cannot be changed (its help pages, read 24 December 2026). But the name at the top of
  // both leads here, by way of the shop's old address, and most people come back in the same browser. So the shop asks one question, and a
  // yes empties the bag and leads on to something free. The mark is only a time, in the buyer's own browser.
  var OUT = 'lx-out', AFTER = '';
  function outAt() { try { return +localStorage.getItem(OUT) || 0; } catch (e) { return 0; } }
  function outMark(t) { try { if (t) localStorage.setItem(OUT, t); else localStorage.removeItem(OUT); } catch (e) { /* private mode */ } }
  function afterOrder() {
    if (AFTER === 'no') return '';
    if (AFTER === 'yes') {
      var to = function (path, name, words) { return '<li><a href="' + bookTo(path, '?utm_source=label&amp;utm_medium=after-order') + '" data-after="' + path + '"><b>' + name + '</b><span>' + words + '</span></a></li>'; };
      return '<section class="lx-sec lx-after" aria-labelledby="after-h"><div class="sh-wide"><h2 id="after-h" tabindex="-1">Thank you.</h2><p>Your order is confirmed by email. While you wait, choose one of these. All of them are free.</p><ul>' +
        to('/pray#tonight', 'Pray for someone now', 'A short prayer. You say their name.') +
        to('/send', 'Send someone a prayer', 'Choose the words, then send them. It takes less than a minute.') +
        to('/audiobook', 'Listen to the book', 'The whole audiobook, on your phone.') +
        to('/wear', 'What to say when they ask', 'Somebody will read what you wear.') +
        to('/podcast', 'Hear a short talk', 'Each one answers a question that people ask.') +
        to('/40', 'Forty days of prayer', 'One verse, one prayer and one person each morning.') + '</ul></div></section>';
    }
    var ago = Date.now() - outAt(), from = '';
    try { from = document.referrer && !sessionStorage.getItem(OUT) ? new URL(document.referrer).host : ''; } catch (e) { from = ''; }
    // back from the pay page's own address, or back by themselves within three days of pressing "Check out"
    if (!(S.shopUrl && from && S.shopUrl.indexOf('//' + from) > 0) && !(ago > 45000 && ago < 2592e5)) return '';
    once('After an order: asked');
    return '<section class="lx-sec lx-after" aria-labelledby="after-h"><div class="sh-wide"><h2 id="after-h">Did you just order?</h2><p class="lx-on-go"><button type="button" class="btn navy" data-ordered="yes">Yes, I ordered</button><button type="button" class="btn line" data-ordered="no">' + (BAG.length ? 'Not yet, open my bag' : 'No') + '</button></p></div></section>';
  }
  function ordered(yes) {
    AFTER = yes ? 'yes' : 'no'; outMark(0); count('After an order: ' + AFTER);
    try { sessionStorage.setItem(OUT, AFTER); } catch (e) { /* private mode */ } // so that a reload does not ask twice
    var was = $('.lx-after'); if (yes) { BAG = []; saveBag(); drawBag(); }
    if (was) was.outerHTML = afterOrder();
    if (yes) { var h = $('#after-h'); if (h) h.focus({ preventScroll: true }); } else if (BAG.length) openBag(); else { var m = $('#start-h'); if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); } }
  }
  function inTheFilm() {
    var got = {}, list = SONG.filter(function (x) { var g = x[2] && songGroup(x); if (!g || !g.base || got[g.key]) return false; got[g.key] = 1; return true; }); if (list.length < 4) return '';
    return '<section class="lx-sec" id="in-the-film" aria-labelledby="film-in-h"><div class="sh-wide"><div class="lx-hd"><div><h2 id="film-in-h">The clothes in the film</h2><p class="lx-sub">Each one, in its own scene.</p></div></div>' +
      '<ul class="lx-start-grid">' + list.map(function (x) { return card(songGroup(x), { colour: x[1], sizes: '(min-width: 760px) 23vw, 46vw' }); }).join('') + '</ul></div></section>';
  }
  // v4, 25 December 2026: eleven scenes without the code laid over them; the shop's address stays, as in every film.
  // v3, 24 December 2026: each scene now ends on its own answer; until then its last half second was a blurred change to the next scene
  function sceneTile(name, i) {
    var it = name.indexOf('item/') === 0 && Object.keys(ITEM).map(function (k) { return ITEM[k]; }).filter(function (x) { return 'item/' + x[0] === name; })[0];
    var file = '/song/' + name + (it ? '-v1' : /^(laundry|candle)$/.test(name) ? '-v3' : '-v4'), light = window.innerWidth < 760 ? 's' : ''; // a phone gets a lighter film
    return '<figure class="lx-gf lx-scene' + (it ? ' item' : '') + '" data-i="' + i + '"' + (it ? ' style="--p:url(' + file + '.webp)"' : '') + '><video data-scene playsinline muted loop preload="none" width="720" height="1280" poster="' + file + '.webp" src="' + (it && !it[4] ? '/song/' + name + (/^(calendar|hat)$/.test(it[0]) ? '-v3' : '-v2') : file) + light + '.mp4" aria-label="' + (it ? esc('A film of five seconds' + (it[4] ? '' : ', with this piece in it') + '. Somebody asks: ' + it[1] + ' The answer: ' + it[2]) : 'A five second film of this piece, with a line from the song Somebody told me') + '"></video>' +
      '<div class="lx-scene-b"><button type="button" data-scene-play aria-label="Stop the film">Stop</button><button type="button" class="lx-sound" data-scene-sound>' + soundText(false) + '</button></div></figure>';
  }
  function scene() {
    var v = $('video[data-scene]'); if (!v) return;
    var p = $('[data-scene-play]'), s = $('[data-scene-sound]');
    function show() { p.textContent = v.paused ? 'Play' : 'Stop'; p.setAttribute('aria-label', (v.paused ? 'Play' : 'Stop') + ' the film'); s.innerHTML = soundText(!v.muted); }
    show(); ['play', 'pause', 'volumechange'].forEach(function (t) { v.addEventListener(t, show); });
    p.addEventListener('click', function () { if (v.paused) { v.removeAttribute('data-held'); v.play(); } else { v.setAttribute('data-held', ''); v.pause(); } });
    s.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) { v.removeAttribute('data-held'); v.currentTime = 0; v.play(); } });
    playSeen(v);
  }

  // for whoever did not come for clothes
  function doors() {
    return '<nav class="lx-doors" aria-label="Came for something else?"><ul class="sh-wide">' + [
      ['/gifts-for-someone-who-is-sick', ICONS.box, 'A gift for someone sick'],
      [BOOK + '/pray?utm_source=label&amp;utm_content=door#tonight', ICONS.cross, 'A free prayer, now'],
      ['/books', ICONS.word, 'The book, to buy or hear']
    ].map(function (d) { return '<li><a href="' + d[0] + '">' + d[1] + '<span>' + d[2] + '</span></a></li>'; }).join('') + '</ul></nav>';
  }
  // What happens when you wear it: one film of 33 seconds with its own song (/mnt/project-files/shop-reels/wear/ in the project's files).
  // Tall on a phone, wide on a computer. The words beside it light up in time; a press on one goes to its place in the film.
  var WORN = [ // [the second it begins, the words, the line under them]
    [0, 'They read your back.', 'In a queue. On a train. You do not say a word.'],
    [10, 'They scan the code.', 'One look with a phone, and a free prayer opens.'],
    [20, 'You turn around.', '\u201cCan I pray for you?\u201d']
  ];
  function wornFilm() {
    var wide = !window.matchMedia || matchMedia('(min-width: 860px)').matches, f = '/song/wear-' + (wide ? 'wide' : 'tall') + '-v2';
    return '<section class="lx-worn" aria-labelledby="film-h"><div class="lx-worn-bg" aria-hidden="true"><i style="background-image:url(' + f + '.webp)"></i></div>' +
      '<div class="sh-wide lx-worn-in' + (wide ? ' wide' : '') + '"><h2 id="film-h">What happens when you wear it</h2>' +
      '<div class="lx-worn-deck"><video playsinline muted loop preload="none" width="' + (wide ? 1600 : 720) + '" height="' + (wide ? 900 : 1280) + '" poster="' + f + '.webp" src="' + f + '.mp4" aria-label="A film of 33 seconds with a song. What did you say? I did not say a word. Somebody reads the back of the clothes, scans the code, and a prayer opens. Then the one who wears it turns around and asks: Can I pray for you?"></video>' + filmShop() + '</div>' +
      '<ol class="lx-worn-steps">' + WORN.map(function (w, n) {
        return '<li><button type="button" data-worn="' + n + '"><b>' + w[1] + '</b><span>' + w[2] + '</span><i aria-hidden="true"></i></button></li>';
      }).join('') + '</ol>' +
      '<div class="lx-worn-go"><button type="button" class="btn lx-sound" data-worn-sound></button><button type="button" class="lx-worn-stop" data-worn-stop>Stop</button><a href="' + BOOK + '/wear?utm_source=label&amp;utm_content=worn#wearing">What to say when they ask ' + ARROW + '</a></div>' +
      readWords(WORN_SUNG) + '<p class="lx-worn-ai">The people, places and song are made with artificial intelligence. The clothes and their words are the ones in the shop.</p></div></section>';
  }
  function worn() {
    var box = $('.lx-worn'); if (!box) return;
    var v = $('video', box), bs = $$('[data-worn]', box), snd = $('[data-worn-sound]'), stop = $('[data-worn-stop]'), at = -1, held = REDUCE || NODATA || !('IntersectionObserver' in window), loud = false, seen = false;
    function label() { stop.textContent = held ? 'Play' : 'Stop'; snd.innerHTML = soundText(loud); }
    function run() {
      v.muted = !loud; v.loop = !loud; // with sound it plays once, then goes on without
      var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') { held = true; label(); } }); // a phone saving its battery waits for a press
    }
    // a press below the film brings the film back on the screen
    function near() { if (!seen) $('.lx-worn-in').scrollIntoView({ block: 'start', behavior: REDUCE ? 'auto' : 'smooth' }); }
    function from(t) { if (v.readyState) v.currentTime = t; else if (t) v.addEventListener('loadedmetadata', function () { v.currentTime = t; }, { once: true }); }
    function light() {
      var t = v.currentTime, n = WORN.length - 1; while (n && WORN[n][0] > t) n--;
      if (n !== at) { at = n; bs.forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'step'); else { b.removeAttribute('aria-current'); b.style.setProperty('--t', 0); } }); }
      var end = n + 1 < WORN.length ? WORN[n + 1][0] : v.duration || 33; bs[n].style.setProperty('--t', Math.min(1, (t - WORN[n][0]) / (end - WORN[n][0])));
    }
    ['timeupdate', 'seeked'].forEach(function (e) { v.addEventListener(e, light); });
    v.addEventListener('ended', function () { loud = false; label(); from(0); if (seen && !held) run(); });
    v.addEventListener('click', function () { held = !held; if (held) v.pause(); else run(); label(); });
    v.addEventListener('hushed', function () { loud = false; v.loop = true; label(); });
    bs.forEach(function (b, i) { b.addEventListener('click', function () { held = false; near(); from(WORN[i][0]); run(); label(); }); });
    stop.addEventListener('click', function () { held = !held; if (held) v.pause(); else { near(); run(); } label(); });
    snd.addEventListener('click', function () { loud = !loud; if (loud) { count('Worn: with sound'); held = false; near(); from(0); run(); } else { v.muted = true; v.loop = true; } label(); });
    light(); label();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { if (!held) run(); } else { v.pause(); if (loud) { loud = false; label(); } } }, { threshold: 0.4 }).observe($('.lx-worn-deck'));
    else seen = true;
  }
  function people() {
    var tiles = [
      ['men', 'Men', { src: '/shop-people/eb478043.webp' }, 'A man with open arms in sunflowers, in the navy hoodie'],
      ['women', 'Women', { src: '/shop-people/07828f08.webp' }, 'A woman dancing in the pink T-shirt'],
      ['kids', 'Kids', photo("Kids' T-Shirt: Jesus is the healer", 'navy', 0), "The navy kids' T-shirt laid out with shorts and shoes"]
    ].filter(function (t) { return t[2]; });
    if (tiles.length < 3) return '';
    return '<section class="lx-sec lx-people" aria-labelledby="ppl-h"><div class="sh-wide">' +
      '<div class="lx-hd"><div><h2 id="ppl-h">Shop by person</h2></div></div>' +
      '<ul class="lx-tiles">' + tiles.map(function (t) {
        return '<li><a class="lx-tile" href="' + esc(shopHref('for=' + t[0], '#shop-all')) + '" data-for="' + t[0] + '"><span class="lx-tile-pic">' +
          img(t[2].src, t[3], { sizes: '(min-width: 760px) 32vw, 88vw' }) + '</span><span class="lx-tile-t"><b>' + t[1] + '</b><span>See them ' + ARROW + '</span></span></a></li>';
      }).join('') + '</ul></div></section>';
  }
  // The choice of a line, one to a screen (24 December 2026: "Similar standard to the videos"). A person in the piece, the line in large letters, and
  // the real back that comes out of the picture. On a phone each is one swipe; on a computer the whole list stands beside it.
  function sayPick(l) {
    var hit = null; l.groups.some(function (g) { var c = lead(g, ''), s = shotOf(g, c); return s ? (hit = { g: g, c: c, s: s, b: pics(g, c).back }) : false; });
    return hit;
  }
  function linesRail() {
    var list = LINES.map(function (l) { return { l: l, p: sayPick(l) }; }).filter(function (x) { return x.p; }); if (list.length < 3) return '';
    return '<section class="lx-say" id="lines" aria-labelledby="lines-h"><div class="lx-say-room" aria-hidden="true"></div><div class="sh-wide lx-say-in">' +
      '<div class="lx-say-side"><h2 id="lines-h">What will your back say?</h2><ol class="lx-say-list">' + list.map(function (x, i) {
        return '<li><button type="button" data-say="' + i + '"' + (i ? '' : ' aria-current="true"') + '>' + esc(x.l.words) + '</button></li>'; }).join('') + '</ol></div>' +
      '<ul class="lx-say-track" aria-label="The lines">' + list.map(function (x, i) {
        var l = x.l, lo = Math.min.apply(null, l.groups.map(function (g) { return g.price; }));
        return '<li data-i="' + i + '"' + (i ? '' : ' class="on"') + '><div class="lx-say-stage"><span class="card-pic lx-say-pic">' + img(x.p.s.src, x.p.s.alt, { sizes: '(min-width: 960px) 34rem, 84vw' }) + '</span>' +
          (x.p.b ? '<span class="lx-say-back">' + img(x.p.b.src, 'The back: ' + l.words, { sizes: '(min-width: 960px) 17rem, 44vw' }) + '</span>' : '') + '</div>' +
          '<h3>' + esc(l.words).split(' ').map(function (w, k) { return '<span style="--k:' + k + '">' + w + '</span>'; }).join(' ') + '</h3><p>' + (l.ref ? esc(l.ref) + ' \u00b7 ' : '') + 'from ' + money(lo) + '</p>' +
          '<button type="button" class="btn lx-btn-gold" data-line="' + esc(l.key) + '" aria-label="' + esc('See all ' + l.groups.length + ' pieces: ' + l.words) + '">See all ' + l.groups.length + ' pieces</button></li>';
      }).join('') + '</ul></div></section>';
  }
  function sayLive() {
    var box = $('.lx-say'); if (!box) return; var track = $('.lx-say-track', box), room = $('.lx-say-room', box), all = $$('li', track), btns = $$('[data-say]', box);
    function on(i) {
      all.forEach(function (e, k) { e.classList.toggle('on', k === i); });
      btns.forEach(function (e, k) { if (k === i) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
      var im = $('.lx-say-pic img', all[i]), u = im && im.getAttribute('data-raw'); if (u) room.style.backgroundImage = 'url("' + opt(u, 128) + '")';
    }
    btns.forEach(function (e, i) { e.addEventListener('click', function () { track.scrollTo({ left: all[i].offsetLeft - all[0].offsetLeft, behavior: REDUCE ? 'auto' : 'smooth' }); on(i); }); });
    if (!('IntersectionObserver' in window)) return;
    if (!REDUCE) box.classList.add('moves');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) on(+e.target.getAttribute('data-i')); }); }, { root: track, threshold: 0.6 });
    new IntersectionObserver(function (es, me) { if (es[0].isIntersecting) { me.disconnect(); all.forEach(function (e) { io.observe(e); }); } }, { rootMargin: '0px 0px -15% 0px' }).observe(track);
  }
  function catalogue() {
    var lineOpts = '<option value="">Every line</option>' + LINES.map(function (l) { return '<option value="' + esc(l.key) + '">' + esc(l.words + (l.ref ? ' (' + l.ref + ')' : '')) + '</option>'; }).join('');
    return '<section class="lx-sec lx-catalogue" id="shop-all" aria-labelledby="all-h">' +
      '<div class="sh-wide"><div class="lx-hd lx-hd-cat"><div><h2 id="all-h">Everything in the shop</h2><p class="lx-sub lx-count" aria-live="polite"></p></div>' +
      '<div class="lx-sels">' + (LINES.length ? '<label class="lx-sel"><span class="vh">Line</span><select id="lx-line">' + lineOpts + '</select></label>' : '') +
      '<label class="lx-sel"><span class="vh">Sort</span><select id="lx-sort"><option value="">Featured</option><option value="lo">Price, low to high</option><option value="hi">Price, high to low</option></select></label></div></div></div>' +
      '<div class="lx-bar"><div class="sh-wide lx-bar-in">' +
      '<div class="lx-seg" role="group" aria-label="Who it is for">' + PEOPLE.map(function (k) {
        return '<button type="button" data-who="' + k[0] + '" aria-pressed="false">' + k[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="lx-chips" role="group" aria-label="What kind">' + [['', 'Everything']].concat(CATS).filter(function (c) { return !c[0] || GROUPS.some(function (g) { return g.cat === c[0]; }); }).map(function (c) {
        return '<button type="button" class="lx-chip" data-cat="' + c[0] + '" aria-pressed="false">' + esc(c[1]) + '</button>';
      }).join('') + '</div>' +
      '</div></div>' +
      '<div class="sh-wide"><p class="lx-active" hidden></p><ul class="lx-grid"></ul>' +
      '<p class="lx-none" hidden>Nothing matches all of those. <button type="button" class="lx-clear">Show everything</button></p>' +
      '<p class="lx-more" hidden><button type="button" class="btn line" data-more>Show more</button></p><p class="lx-ai">The people and places are made with artificial intelligence. The designs are the real ones.</p></div></section>';
  }
  // the quieter collection: the same front, the line small on the back, a small code low down
  function quietRail() {
    var by = {}, keys = [], list = [];
    GROUPS.filter(function (g) { return g.quiet; }).forEach(function (g) { if (!by[g.lineKey]) { by[g.lineKey] = []; keys.push(g.lineKey); } by[g.lineKey].push(g); });
    if (!keys.length) return '';
    // neighbours differ in line and in kind of piece
    for (var n = 0; n < 4; n++) keys.forEach(function (k, i) { var a = by[k], g = a[(n + i) % 4]; if (g) list.push(g); });
    return '<section class="lx-sec lx-quiet" id="quieter" aria-labelledby="quiet-h"><div class="sh-wide">' +
      railHead('quiet-h', 'The quieter collection', 'The same front. The line is smaller on the back, with a small code low down. It opens the same free prayer.') +
      rail(list, 'The quieter collection') + '</div></section>';
  }
  // The books (lib/books.mjs) and the course (lib/course.mjs) are written in the page itself, as templates, and put in their places here.
  function kept(box, k) { var t = $('#kept-' + k, box); return t ? t.innerHTML : ''; }
  // A price that changes at one moment: both stand in the page, and the server's clock says which one is shown. It turns over while the page is open too.
  function dated() {
    if (!$('[data-until]')) return;
    var off = 0, turn = function () {
      var now = Date.now() + off, next = 0;
      $$('[data-until]').forEach(function (e) { var t = Date.parse(e.getAttribute('data-until')); e.hidden = now >= t; if (t > now && (!next || t < next)) next = t; });
      $$('[data-from]').forEach(function (e) { e.hidden = now < Date.parse(e.getAttribute('data-from')); });
      if (next && next - now < 2e9) setTimeout(turn, next - now + 50);
    };
    fetch('/api/now', { cache: 'no-store' }).then(function (x) { return x.json(); }).then(function (x) { off = x.now - Date.now(); }).catch(function () { /* the device's own clock, then */ }).then(turn);
  }
  // "What would you like to spend?" Graham, 24 December 2026: "They can select their price, and we give them a range of options within their budget range".
  // Each amount has its own short list: single pieces (one, by the start of their key), things that go well together (sets: every piece in one size, at
  // its own price, so nothing is taken off and the margin stays), and the book or the course, which are sold on their own pages. Prices are always read
  // from the shop; whatever costs more than the amount, or is sold out, is left out. Not yet shown to Graham: it shows only on a test page.
  var BUDGET_ON = true;
  var BUDGET = {
    15: { one: ['greeting-card', 'cork-coaster--by-his-stripes', 'hand-out-card'], more: ['paperback', 'audio'] },
    30: { one: ['mug--', 'crew-socks'], sets: [['For somebody in bed', 'A card to write in, and a coaster for the glass beside it.', ['greeting-card', 'cork-coaster--for-i-am']], ['Two for the table', 'Two coasters, each with a verse about healing.', ['cork-coaster--by-his-stripes', 'cork-coaster--he-sent']]], more: ['course'] },
    50: { one: ['womens-relaxed-t-shirt--it-is-written', 'heavyweight-t-shirt--i-am-willing', 'the-last-piece', 'embroidered-cap'], sets: [['Light for a dark evening', 'A candle, and a card to write in.', ['soy-candle', 'greeting-card']]], more: ['hardcover'] },
    80: { one: ['premium-hoodie--it-is-written', 'premium-crew-jumper--it-is-finished', 'the-hem'], sets: [['For a hospital table', 'A puzzle of 100 large pieces, and a mug.', ['the-last-piece', 'mug--']]], more: ['heirloom'] },
    100: { one: ['knitted-jumper', 'premium-hoodie--by-his-stripes'], sets: [['For the one who cares for somebody', 'A candle, a mug, a coaster and a card.', ['soy-candle', 'mug--', 'cork-coaster--jesus', 'greeting-card']], ['A year of praying', 'A calendar with a verse for each month, and a journal for what you asked and what He did.', ['2027-wall-calendar', 'prayer-journal']]], more: ['course100'] },
    150: { one: ['knitted-jumper'], sets: [['A long evening at home', 'The whole Gospel of Mark as a puzzle, a candle and a camp mug.', ['every-word-of-mark', 'soy-candle', 'enamel-camp-mug']], ['For somebody sick at home', 'A puzzle for the bed table, a candle, a mug and a card.', ['the-last-piece', 'soy-candle', 'mug--', 'greeting-card']], ['A year of praying, by candlelight', 'A calendar, a journal, a candle and a card.', ['2027-wall-calendar', 'prayer-journal', 'soy-candle', 'greeting-card']]] }
  };
  var COURSE_ON = false; // the course is not on sale (31 December 2026): see lib/course.mjs before you switch it on
  var KEPT_ON = { // sold on their own pages, so never in the bag
    paperback: ['The book, in paperback', 'US$14.99 on Amazon', '/buy/paperback', 'Buy on Amazon', '/covers/book-paperback-v1.webp'],
    audio: ['The audiobook', 'US$14.99, or free', '/audiobook', 'Get the audiobook', '/covers/book-audio-v1.webp'],
    hardcover: ['The book, in hardcover', 'US$39.99 on Amazon', '/buy/hardcover', 'Buy on Amazon', '/covers/book-hardcover-v1.webp'],
    heirloom: ['The Heirloom Edition', 'US$79.99 on Amazon', '/buy/heirloom', 'Buy on Amazon', '/covers/book-heirloom-v1.webp'],
    course: ['The course', 'US$25 until 31 December', '/course', 'Pre-order the course', '/covers/course-rain-v1.webp', 'until'],
    course100: ['The course', 'US$100', '/course', 'Get the course', '/covers/course-rain-v1.webp', 'from']
  };
  function byStart(k) { return GROUPS.filter(function (g) { return g.key.indexOf(k) === 0; })[0]; }
  function firstOf(g) { // the piece in its smallest price, in the colour on its card
    var c = lead(g), p = g.items.filter(function (x) { return !c || varsOf(x, c).length; })[0] || g.items[0];
    var v = varsOf(p, c).filter(function (x) { return !x.out; }).sort(function (a, b) { return a.p - b.p; })[0];
    return v ? { g: g, c: c, p: p, v: v } : null;
  }
  function setOf(x) { var l = x[2].map(function (k) { var g = byStart(k); return g && firstOf(g); }); return l.every(Boolean) ? l : null; }
  function sumOf(l) { return l.reduce(function (a, i) { return a + i.v.p; }, 0); }
  function budget() {
    if (!BUDGET_ON) return '';
    return '<section class="bd" id="budget" aria-labelledby="budget-h"><div class="sh-wide"><h2 id="budget-h">What would you like to spend?</h2><div class="bd-ch" role="group" aria-labelledby="budget-h">' +
      Object.keys(BUDGET).map(function (n) { return '<button type="button" class="bd-b" data-budget="' + n + '" aria-pressed="false">US$' + n + '</button>'; }).join('') +
      '</div><p class="bd-say" role="status"></p><ul class="bd-row"></ul></div></section>';
  }
  function budgetShow(n) {
    var sec = $('#budget'), b = BUDGET[n], html = [];
    $$('[data-budget]', sec).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-budget') === String(n))); });
    (b.sets || []).forEach(function (x, i) {
      var l = setOf(x); if (!l || sumOf(l) > n) return;
      var all = 'Put ' + (l.length === 2 ? 'both' : 'all ' + ['three', 'four'][l.length - 3]) + ' in the bag';
      html.push('<li class="bd-li"><div class="bd-pics bd-' + l.length + '">' + l.map(function (it) { return '<a href="' + esc(groupHref(it.g, it.c && it.c.key)) + '">' + img(pics(it.g, it.c).a.src, it.g.kind + (it.g.words ? ', ' + it.g.words : ''), { sizes: '(min-width: 760px) 14vw, 40vw', w: 384 }) + '</a>'; }).join('') +
        '</div><h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p><p class="bd-p">' + money(sumOf(l)) + ' together</p><button type="button" class="btn navy" data-set="' + n + '.' + i + '" aria-label="' + all + ': ' + esc(x[0]) + '">' + all + '</button></li>');
    });
    var ones = b.one.map(byStart).filter(function (g) { return g && g.price <= n; }), turns = dress(ones);
    ones = ones.map(function (g, i) { return card(g, { colour: turns[i], sizes: '(min-width: 1100px) 22vw, (min-width: 760px) 30vw, 46vw' }); });
    var more = (b.more || []).filter(function (k) { return COURSE_ON || k.indexOf('course') !== 0; }).map(function (k) {
      var x = KEPT_ON[k];
      return '<li class="bd-li bd-kept"' + (x[5] ? ' data-' + x[5] + '="2027-01-01T08:00:00Z"' + (x[5] === 'from' ? ' hidden' : '') : '') + '><div class="bd-cover"><img src="' + x[4] + '" alt="" loading="lazy" decoding="async"></div><h3>' + x[0] + '</h3><p class="bd-p">' + x[1] + '</p><a class="btn line" href="' + BOOK + x[2] + '?utm_source=label&amp;utm_medium=budget&amp;utm_content=' + k + '">' + x[3] + '</a></li>';
    });
    var row = $('.bd-row', sec); row.innerHTML = ones.slice(0, 2).concat(html, ones.slice(2), more).join('');
    $('.bd-say', sec).textContent = 'For US$' + n + ' or less. Postage is added before you pay.';
    wire(row); dated(); count('Budget: ' + n);
  }
  function setIn(at) {
    var w = at.split('.'), x = BUDGET[w[0]].sets[+w[1]], l = setOf(x); if (!l) return;
    l.forEach(function (i) {
      var pp = pics(i.g, i.c), ph = pp.back || pp.a, line = BAG.filter(function (b) { return b.k === i.v.id; })[0];
      if (line) line.q = Math.min(20, line.q + 1);
      else BAG.push({ k: i.v.id, v: i.v.id, slug: i.g.piece.slug, g: i.g.key, t: title(i.g), o: [i.g.words, i.v.s].filter(Boolean).join(', '), p: i.v.p, im: ph ? ph.src : i.p.image, q: 1 });
    });
    count('Budget set: ' + x[0]); saveBag(); drawBag(); openBag();
  }
  // The deer in the shop. Graham said yes to it on 24 December 2026 ("Yes, all twelve": one deer runs from page to page of our websites).
  // It waits on its first picture until somebody presses, plays once without sound, and rests on its last. With less movement only the last one shows.
  function deer() {
    var at = '/covers/deer-coat-v1-', alt = 'A shopkeeper hangs hats and jumpers on a coat stand that turns out to be a living deer. It walks off with the clothes, and she runs after it, laughing.';
    var pic = '<img src="' + at + (REDUCE ? 'last' : 'first') + '.webp" width="720" height="1280" loading="lazy" decoding="async" alt="' + alt + '">';
    return '<section class="dr" aria-labelledby="deer-h"><div class="sh-wide dr-in"><div class="dr-pic"' + (REDUCE ? '' : ' data-deer') + '>' + pic + '</div>' +
      '<div class="dr-t"><h2 id="deer-h">Gladness and joy will overtake them.</h2><p class="dr-c">Isaiah 35:10</p>' +
      (REDUCE ? '' : '<button type="button" class="btn navy" data-deer>Press the hat</button>') +
      '<p class="sh-small">The deer, the lady and her shop are made with artificial intelligence.</p></div></div></section>';
  }
  function deerRuns() {
    var box = $('.dr-pic'), im = box && $('img', box), b = $('button[data-deer]'); if (!im || $('video', box)) return;
    var v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true');
    v.disablePictureInPicture = true; v.tabIndex = -1; v.src = '/covers/deer-coat-v1' + (window.innerWidth < 760 ? 's' : '') + '.mp4';
    v.addEventListener('playing', function () { v.classList.add('on'); im.src = im.src.replace('first', 'last'); });
    v.addEventListener('ended', function () { if (b) b.textContent = 'See it again'; setTimeout(function () { v.remove(); }, 300); });
    v.addEventListener('error', function () { v.remove(); });
    box.appendChild(v); start(v); count('Deer: hat pressed');
  }
  // The puzzles, and the things that were really there. In this order; anything new goes last.
  var PUZZLES = [/ninety-nine/i, /what does it say/i, /last piece/i, /every word of mark/i, /not by sight/i, /where jesus healed/i];
  var THERE = [/^the cushion/i, /^the hem/i, /^come, have breakfast/i, /^the mat\b/i, /^the crumbs/i, /someone sick/i];
  function rowOf(marks, any) {
    var at = function (g) { for (var i = 0; i < marks.length; i++) if (marks[i].test(g.kind)) return i; return any && any.test(g.kind) ? 90 : -1; };
    return GROUPS.filter(function (g) { return !g.base && at(g) >= 0; }).sort(function (a, b) { return at(a) - at(b); });
  }
  function inRow(g) { return rowOf(PUZZLES, /puzzle/i).indexOf(g) >= 0 || (rowOf(THERE).length > 2 && rowOf(THERE).indexOf(g) >= 0); }
  function thereRail() {
    var list = rowOf(THERE);
    if (list.length < 3) return '';
    return '<section class="lx-sec lx-gifts" id="there" aria-labelledby="there-h"><div class="sh-wide">' +
      railHead('there-h', 'Things that were really there', 'There was a cushion in the boat. There was a mat. There were crumbs.', '<a class="lx-link" href="/impossible">See them in a film</a>') + rail(list, 'Things that were really there') + '</div></section>';
  }
  function sickGift() {
    return '<section class="lx-sec lx-sick" aria-labelledby="sick-h"><div class="sh-wide"><h2 id="sick-h">Do you know someone who is sick?</h2><p>Pray first. It costs nothing. Then see what you could send.</p><p class="lx-on-go"><a class="btn navy" href="/gifts-for-someone-who-is-sick">Gifts for someone who is sick</a></p></div></section>';
  }
  function giftsRail() {
    var rank = function (g) { var k = g.kind.toLowerCase(); for (var i = 0; i < GIFT_ORDER.length; i++) if (k.indexOf(GIFT_ORDER[i]) >= 0) return i; return 99; };
    var list = GROUPS.filter(function (g) { return !g.base && !/socks/i.test(g.kind) && !inRow(g); }).sort(function (a, b) { return rank(a) - rank(b) || a.order - b.order; });
    list = rowOf(PUZZLES, /puzzle/i).concat(list); if (list.length < 4) return '';
    return '<section class="lx-sec lx-gifts" id="gifts" aria-labelledby="gifts-h"><div class="sh-wide">' +
      '<span id="puzzles"></span>' + railHead('gifts-h', 'Puzzles, and gifts for the home', 'The whole Gospel of Mark. A code you build, then scan. One lost sheep.', '<a class="lx-link" href="' + esc(shopHref('cat=home', '#shop-all')) + '" data-cat-go="home">See all</a>') +
      rail(list.slice(0, 16), 'Puzzles, and gifts for the home') + '</div></section>';
  }
  function trust() {
    return '<section class="lx-trust" aria-label="How the shop works"><ul class="sh-wide">' +
      '<li>' + ICONS.who + '<span><b>Who is behind it</b>Graham Marsland, in Australia. He wrote the book <i>How to Pray for the Sick and Expect a Miracle</i>.</span></li>' +
      // Graham's yes on 24 December 2026. When the app is open: "for the prayer app". No share, no amount, and no word of a gift: it is a purchase.
      '<li>' + ICONS.cross + '<span><b>Where it helps</b>When you buy here, you help pay for the prayer app we are building, so that every person can use it free.</span></li>' +
      '<li>' + ICONS.made + '<span><b>Made for you</b>Clothes are made in about 2 to 5 working days, ' + arrives() + '.</span></li>' +
      '<li>' + ICONS.back + '<span><b>If something is wrong</b>Tell us within 30 days if it is faulty or damaged. It is replaced or refunded. <a href="' + esc(S.shopUrl.replace(/\/+$/, '')) + '/contact">Write to us</a></span></li>' +
      '<li>' + ICONS.lock + '<span><b>Secure checkout</b>By our shop partner, Fourthwall. You can pay by card, PayPal or Google Pay.</span></li>' +
      '<li>' + ICONS.globe + '<span><b>Prices in US dollars</b>Your bank changes it to your own money.</span></li>' +
      '<li>' + ICONS.box + '<span><b>Posted to you</b>Postage and any tax are shown at checkout, before you pay.</span></li>' +
      '</ul><div class="sh-wide"><p class="sh-small">Nothing sold here is a promise of healing. Please keep seeing your doctor. The people and places in many pictures are made with artificial intelligence. The designs are the real ones.</p></div></section>';
  }
  function verse() {
    return '<section class="sh-verse"><div class="wrap">' + EMBLEM + '<blockquote>Your word is a lamp to my feet and a light to my path.</blockquote><cite>Psalm 119:105</cite></div></section>';
  }

  // The order of the front page (Graham, 23 December 2026: "Think about how the shop displays on mobile and what's the best sequence
  // for everyone", "never confusing or hard", "without being distracting"). First the way into the clothes, then four pieces (on a phone their
  // tops stand on the first screen: of the first 12 phones only one came as far as them), a door for whoever came for something else, the story, everything, gifts, the song. The books stand before everything. Nothing is said twice.
  function shopPage(box) {
    readFilters();
    var early = $$('.lx-start .lx-card', box).map(function (li) { return [li.querySelector('a').getAttribute('href'), $('.card-pic img', li)]; });
    var books = kept(box, 'books'), course = kept(box, 'course');
    var hero = $('.lx-hero', box); while (hero.nextSibling) hero.nextSibling.remove();
    heroTags();
    hero.insertAdjacentHTML('afterend', (S.sample ? '<div class="sh-wide">' + SAMPLE_NOTE + '</div>' : '') + afterOrder() + (FROM_FILM ? inTheFilm() + doors() + startHere() : startHere() + doors()) + course + deer() + budget() + people() + wornFilm() + linesRail() + books + catalogue() + getUp() + sickGift() + thereRail() + giftsRail() + passOn() + trust() + verse());
    // the first four stand on the page already (lib/front.mjs): the same pictures stay, so nothing goes blank when the list comes
    $$('#start .lx-card').forEach(function (li) {
      var now = $('.card-pic img', li), was = early.filter(function (e) { return e[0] === $('.lx-lk', li).getAttribute('href'); })[0];
      if (!was || !now) return;
      was[1].alt = now.alt; was[1].setAttribute('data-raw', now.getAttribute('data-raw')); now.replaceWith(was[1]);
    });
    document.body.classList.add('lx');
    draw(true);
    wire(box);
    if (!S.sample) facts();
    song(); dated(); heroLive(); filmLive(); rise(); worn(); sayLive();
    var hs = $('[data-hero-song]'); if (hs) hs.addEventListener('click', songShow);
    if (FROM_FILM) once('Front: came from a film');
    window.addEventListener('scroll', function down() { if (window.scrollY > 150) { window.removeEventListener('scroll', down); once('Front: moved down'); } }, { passive: true });
    // how far down the front page people come: the four pieces, and everything in the shop
    [['#start', 'Front: four pieces seen'], ['#shop-all', 'Front: whole shop seen']].forEach(function (x) {
      var e = $(x[0]); if (!e || !('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (es) { if (es.some(function (k) { return k.isIntersecting; })) { io.disconnect(); once(x[1]); } }, { rootMargin: '0px 0px -40% 0px' }); io.observe(e);
    });
    if (window.lpPlace) lpPlace(S);
    var back = null;
    try { back = JSON.parse(sessionStorage.getItem('lx-back') || 'null'); } catch (e) { back = null; }
    var nav = performance && performance.getEntriesByType ? (performance.getEntriesByType('navigation')[0] || {}).type : '';
    if (back && nav === 'back_forward') { if (back.n > F.n) { F.n = back.n; draw(); } window.scrollTo(0, back.y || 0); }
    else if (location.hash === '#song-h') window.scrollTo(0, 0); // the film is the first thing on the page
    else if (location.hash === '#in-the-film' && document.getElementById('in-the-film')) document.getElementById('in-the-film').scrollIntoView();
    else if (location.hash === '#shop-all' || F.who || F.cat || F.line) { var a = document.getElementById('shop-all'); if (a) a.scrollIntoView(); }
  }
  // the catalogue: the filters, the count, the cards
  function draw(soft) {
    var grid = $('.lx-grid'); if (!grid) return;
    var list = listNow(), shownN = Math.min(list.length, F.n);
    var apply = function () {
      var turns = dress(list.slice(0, shownN), F.who);
      grid.innerHTML = list.slice(0, shownN).map(function (g, i) { return card(g, { colour: turns[i], rise: !soft || i >= shownN - STEP, eager: false, who: F.who }); }).join('');
      $$('[data-who]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-who') === F.who ? 'true' : 'false'); });
      $$('.lx-chip').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === F.cat ? 'true' : 'false'); });
      var ls = $('#lx-line'); if (ls) ls.value = F.line; var ss = $('#lx-sort'); if (ss) ss.value = F.sort;
      $$('.lx-line').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-line') === F.line ? 'true' : 'false'); });
      var n = list.length, el = $('.lx-count'); if (el) el.textContent = n + (n === 1 ? ' piece' : ' pieces') + (shownN < n ? ', ' + shownN + ' shown' : '');
      var act = $('.lx-active'), bits = [];
      if (F.who) bits.push(PEOPLE.filter(function (k) { return k[0] === F.who; })[0][1]);
      if (F.cat) bits.push(CAT_NAME[F.cat]);
      if (F.line) { var l = LINES.filter(function (k) { return k.key === F.line; })[0]; if (l) bits.push('\u201c' + l.words + '\u201d'); }
      if (act) { act.hidden = !bits.length; act.innerHTML = bits.length ? 'Showing: ' + esc(bits.join(', ')) + ' <button type="button" class="lx-clear">Clear</button>' : ''; }
      var none = $('.lx-none'); if (none) none.hidden = !!n;
      var more = $('.lx-more'); if (more) { more.hidden = shownN >= n; var b = $('button', more); if (b) b.textContent = 'Show ' + Math.min(STEP, n - shownN) + ' more of ' + (n - shownN); }
      wire(grid);
    };
    if (soft || REDUCE || !document.startViewTransition) apply();
    else { try { var t = document.startViewTransition(apply); t.ready.catch(function () {}); t.finished.catch(function () {}); } catch (e) { apply(); } }
  }
  function setF(k, v, jump) {
    F[k] = v; F.n = STEP;
    if (k === 'who' && v === 'kids' && F.cat && ['hoodies', 't-shirts'].indexOf(F.cat) < 0) F.cat = '';
    writeFilters(); draw();
    if (jump) { var a = document.getElementById('shop-all'); if (a) a.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth' }); }
  }
  function facts() {
    if (document.getElementById('shop-facts')) return;
    var el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'shop-facts';
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: PIECES.filter(current).map(function (x, i) {
      return { '@type': 'ListItem', position: i + 1, url: 'https://jesusisthehealer.shop/shop/' + x.slug, name: x.title + (x.words ? ': ' + x.words : '') };
    }) });
    document.head.appendChild(el);
  }
  window.addEventListener('pagehide', function () {
    if (!ON_SHOP) return;
    try { sessionStorage.setItem('lx-back', JSON.stringify({ y: window.scrollY, n: F.n })); } catch (e) { /* private mode */ }
  });

  // ---------- /shop/<slug>: the piece page ----------
  var ST = null, GAL = [];
  function chosen() {
    var g = ST.g, c = g.colours.filter(function (k) { return k.key === ST.colour; })[0] || lead(g, g.person === 'women' ? 'women' : '') || null;
    var p = c ? c.p : g.items[0];
    return { g: g, c: c, p: p };
  }
  function isPhone(g) { return /case/i.test(g.kind); }
  function varsOf(p, c) { return (p.variants || []).filter(function (v) { return !c || !v.c || v.c === c.key; }); }
  function sizesOf(p, c) {
    var out = [];
    varsOf(p, c).forEach(function (v) { if (v.s && out.indexOf(v.s) < 0) out.push(v.s); });
    if (!out.length && p.sizes) out = p.sizes.slice();
    return out;
  }
  function variantOf(p, c) {
    var vs = varsOf(p, c), sz = sizesOf(p, c);
    if (sz.length > 1) return ST.size ? vs.filter(function (v) { return v.s === ST.size; })[0] || null : null;
    return vs[0] || null;
  }
  function priceNow(p, c) {
    var v = variantOf(p, c);
    if (v && v.p != null) return { t: money(v.p), sure: true };
    var ps = varsOf(p, c).map(function (v) { return v.p; }).filter(function (n) { return n != null; });
    if (!ps.length) return { t: (p.from ? 'From ' : '') + money(p.price), sure: !p.from };
    var lo = Math.min.apply(null, ps), hi = Math.max.apply(null, ps);
    return { t: (hi > lo ? 'From ' : '') + money(lo), sure: hi === lo };
  }
  // the same line in another fit (unisex, women's relaxed, kids'), and the other lines on the same kind of piece
  function fitsOf(g) {
    if (!g.base) return [];
    var seen = {}, out = [];
    [g].concat(GROUPS).forEach(function (h) {
      if (h.base === g.base && h.lineKey === g.lineKey && h.hero === g.hero && h.quiet === g.quiet && !seen[h.person]) { seen[h.person] = 1; out.push(h); }
    });
    return out.sort(function (a, b) { var r = { all: 0, women: 1, kids: 2 }; return r[a.person] - r[b.person]; });
  }
  function fitName(h, list) {
    if (h.person === 'women') return "Women's relaxed";
    if (h.person === 'kids') return "Kids'";
    return list.some(function (k) { return k.person === 'women'; }) ? 'Unisex' : 'Adult';
  }
  function linesOf(g) { return GROUPS.filter(function (h) { return h.kind === g.kind && h.quiet === g.quiet; }); }
  // the same piece with the other size of code
  function otherBack(g) { return GROUPS.filter(function (h) { return g.label && h.kind === g.kind && h.lineKey === g.lineKey && h.quiet !== g.quiet; })[0] || null; }
  var SENDI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14M21 3l-6.5 18L10 14 3 9.5z"/></svg>';
  function gallery(ch) {
    var all = photosOf(ch.g, ch.c), max = 6;
    var list = ST.all || all.length <= max + 1 ? all : all.slice(0, max), n = list.length;
    GAL = all;
    var film = told(ch.g) ? '' : sceneOf(ch.g, ch.c); // a piece with its own words plays its film beside them (cine)
    var back = ch.g.base && !ch.g.quiet ? pics(ch.g, ch.c).back : null, bi = back ? all.map(function (p) { return p.src; }).indexOf(back.src) : -1;
    var h = '<div class="lx-gal c' + (n + (film ? 1 : 0)) + '" role="group" aria-label="' + esc('Pictures of ' + title(ch.g)) + '">' + list.map(function (ph, i) {
      return (film && i === 1 ? sceneTile(film, 1) : '') + '<figure class="lx-gf" data-i="' + (film && i ? i + 1 : i) + '"><button type="button" class="g-z" data-z="' + i + '" aria-label="' + esc('See larger: picture ' + (i + 1) + ' of ' + all.length) + '">' +
        img(ph.src, ph.alt || title(ch.g), { eager: i < 2, sizes: '(min-width: 960px) 28vw, ' + (OWN.test(ph.src) ? '50vw' : '70vw'), w: 828, style: i === 0 ? 'view-transition-name: pp-hero' : '' }) + '</button>' +
        (i === 0 && bi > 0 ? '<button type="button" class="g-z lx-leap" data-z="' + bi + '" aria-label="See the back, larger">' + img(back.src, '', { eager: true, sizes: '(min-width: 960px) 15rem, 40vw' }) + '</button>' : '') +
        (ph.caption ? '<figcaption>' + esc(ph.caption) + '</figcaption>' : '') + '</figure>';
    }).join('') + (film && n === 1 ? sceneTile(film, 1) : '') + '</div>';
    if (n > 1 || film) h += '<p class="lx-gal-n" aria-hidden="true"><span id="lx-gi">1</span> / ' + (n + (film ? 1 : 0)) + '</p>';
    h += '<div class="lx-tell lx-onpic"><button type="button" class="lx-send" data-tell="piece" aria-label="Send this piece to somebody">' + SENDI + '<span>Send</span></button><p class="lx-tell-said" role="status"></p></div>';
    if (n < all.length) h += '<p class="g-more"><button type="button" class="btn line" data-gmore>See all ' + all.length + ' pictures</button></p>';
    if ((ch.g.ai && !ch.g.quiet) || shotOf(ch.g, ch.c)) h += '<p class="sh-small g-ai">Some pictures show the real design in a scene made with artificial intelligence.</p>';
    return h;
  }
  // one design in many sizes, for a team or a family: a number beside each size, and one press puts them all in the bag. Closed until it is asked for.
  function teamList(g, p, c, sz, fits) {
    if (!g.base || sz.length < 2 || p._file) return '';
    var what = [fits.length > 1 ? fitName(g, fits) : '', c && g.colours.length > 1 ? c.label : ''].filter(Boolean).join(', ');
    return '<details class="lx-team"' + (ST.teamOpen ? ' open' : '') + '><summary>Ordering for a team or a family?</summary><div><p>Say how many of each size' + (what ? ' in <b>' + esc(what) + '</b>' : '') + '. Then put them all in the bag at once.</p><ul>' +
      sz.map(function (s) {
        var v = varsOf(p, c).filter(function (k) { return k.s === s; })[0], n = ST.team[s] || 0;
        return '<li><b>' + esc(s) + '</b><span>' + (v && v.out ? 'Sold out' : money(v && v.p != null ? v.p : p.price)) + '</span>' + (v && v.out ? '' :
          '<div class="bag-q"><button type="button" data-tq="-1" data-s="' + esc(s) + '" aria-label="' + esc('One fewer, size ' + s) + '"' + (n ? '' : ' disabled') + '>\u2212</button><i role="status" aria-label="' + esc('Size ' + s + ': ' + n) + '">' + n + '</i>' +
          '<button type="button" data-tq="1" data-s="' + esc(s) + '" aria-label="' + esc('One more, size ' + s) + '"' + (n >= 20 ? ' disabled' : '') + '>+</button></div>') + '</li>';
      }).join('') + '</ul><button type="button" class="btn navy" data-team-add></button>' +
      (fits.length > 1 || g.colours.length > 1 ? '<p class="sh-small">For another ' + [fits.length > 1 ? 'fit' : '', g.colours.length > 1 ? 'colour' : ''].filter(Boolean).join(' or ') + ', put these in the bag first. Then choose it above and do the same.</p>' : '') + '</div></details>';
  }
  // the sizes with a number beside them, that can be bought now
  function teamPicks() {
    var ch = chosen(); if (!ch.g.base) return [];
    return sizesOf(ch.p, ch.c).map(function (s) { return { s: s, n: ST.team[s] || 0, v: varsOf(ch.p, ch.c).filter(function (k) { return k.s === s; })[0] }; })
      .filter(function (t) { return t.n && t.v && !t.v.out; });
  }
  function teamSum() {
    var d = $('.lx-team'); if (!d) return;
    var ch = chosen(), n = 0, sum = 0; teamPicks().forEach(function (t) { n += t.n; sum += t.n * (t.v.p != null ? t.v.p : ch.p.price); });
    var b = $('[data-team-add]', d); b.disabled = !n; b.textContent = n ? 'Put ' + n + ' in the bag  \u00b7  ' + money(sum) : 'Put them in the bag';
    $$('[data-tq]', d).forEach(function (q) {
      var k = ST.team[q.getAttribute('data-s')] || 0, up = q.getAttribute('data-tq') === '1';
      q.disabled = up ? k >= 20 : !k;
      if (up) { var i = q.previousSibling; i.textContent = k; i.setAttribute('aria-label', 'Size ' + q.getAttribute('data-s') + ': ' + k); }
    });
    var bar = $('#sh-stick'); if (bar) bar.classList.toggle('off', d.open); // one button for one job: the bar at the foot adds one piece
  }
  function teamAdd() {
    var picks = teamPicks(); if (!picks.length) return;
    picks.forEach(function (t) { putIn(t.v, t.s, t.n); });
    ST.team = {}; ST.teamOpen = false; var d = $('.lx-team'); if (d) d.open = false;
    count('Team: added'); inBag();
  }
  // Care: the printer's own advice for printed and for embroidered pieces (help.printful.com, Care instructions, read 24 December 2026).
  // A knitted piece has none there, so nothing is said.
  function careOf(g) {
    if (/cap/i.test(g.kind)) return 'Wash it by hand in lukewarm water with a mild detergent. Do not use bleach.';
    if (/beanie/i.test(g.kind)) return 'Wash it cold and inside out, on a gentle cycle, with a mild detergent. Do not wring it out. Do not steam the embroidery.';
    return g.base && !/knitted/i.test(g.kind) ? 'Wash it cold and inside out, on a gentle cycle, with a mild detergent and similar colours. Leave out fabric softener. Hang it to dry, or tumble dry on low. Never iron over the print, and do not dry-clean it.' : '';
  }
  function info(ch) {
    var g = ch.g, p = ch.p, w = p.words || {}, look = p.look || {}, sz = sizesOf(p, ch.c), fits = fitsOf(g), lines = linesOf(g), h = '';
    h += '<p class="lx-pd-kind">' + esc(g.label || g.hero ? kindSay(g) : (CAT_NAME[g.cat] || '')) + (g.hero && g.base ? ' <span class="lx-badge in">The original</span>' : '') + '</p>';
    h += '<h1 class="lx-pd-t">' + esc(title(g)) + '</h1>';
    if (g.label || g.hero) { if (g.ref) h += '<p class="lx-pd-ref">' + esc(g.ref) + '</p>'; }
    else if (g.words) h += '<p class="lx-pd-w">' + esc(g.words) + (g.ref ? ' <span class="lx-pd-ref in">' + esc(g.ref) + '</span>' : '') + '</p>';
    h += '<p class="lx-pd-price" id="sh-price"></p>';
    if (lines.length > 1) h += '<div class="opt"><p class="opt-l"><label for="lx-pl"><b>' + (g.label ? 'Line on the back' : g.base ? 'Line' : 'Design') + '</b></label><span>' + lines.length + ' to choose from</span></p>' +
      '<div class="lx-sel full"><select id="lx-pl">' + lines.map(function (k) {
        return '<option value="' + esc(k.key) + '"' + (k === g ? ' selected' : '') + '>' + esc(k.words + (k.ref ? ' (' + k.ref + ')' : '')) + '</option>';
      }).join('') + '</select></div></div>';
    if (fits.length > 1) h += '<div class="opt"><p class="opt-l" id="ol-f"><b>Fit</b><span>' + esc(fitName(g, fits)) + '</span></p><div class="seg" role="group" aria-labelledby="ol-f">' + fits.map(function (k) {
      return '<button type="button" class="pill" data-fit="' + esc(k.key) + '" aria-pressed="' + (k === g) + '">' + esc(fitName(k, fits)) + '</button>';
    }).join('') + '</div></div>';
    var ob = otherBack(g);
    if (ob) h += '<div class="opt"><p class="opt-l" id="ol-b"><b>Code on the back</b><span>' + (g.quiet ? 'Small, low down' : 'Large') + '</span></p><div class="seg" role="group" aria-labelledby="ol-b">' + [g.quiet ? ob : g, g.quiet ? g : ob].map(function (k) {
      return '<button type="button" class="pill" data-fit="' + esc(k.key) + '" aria-pressed="' + (k === g) + '">' + (k.quiet ? 'Small' : 'Large') + '</button>';
    }).join('') + '</div></div>';
    if (g.colours.length > 1) h += '<div class="opt"><p class="opt-l" id="ol-c"><b>Colour</b><span>' + esc(ch.c ? ch.c.label : '') + '</span></p><div class="seg" role="group" aria-labelledby="ol-c">' + g.colours.map(function (c) {
      return '<button type="button" class="sw" data-colour="' + esc(c.key) + '" title="' + esc(c.label) + '" aria-label="' + esc(c.label) + '" aria-pressed="' + (ch.c && c.key === ch.c.key) + '" style="--c:' + esc(c.hex) + '"><i></i></button>';
    }).join('') + '</div></div>';
    if (sz.length > 1 && isPhone(g)) h += '<div class="opt sizes"><p class="opt-l"><label for="sh-phone"><b>Your phone</b></label></p><div class="lx-sel full"><select id="sh-phone"><option value="">Choose your phone</option>' +
      sz.map(function (s) { return '<option' + (s === ST.size ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></div></div>';
    else if (sz.length > 1) h += '<div class="opt sizes"><p class="opt-l" id="ol-s"><b>Size</b><span id="sh-size">' + esc(ST.size) + '</span></p><div class="seg" role="group" aria-labelledby="ol-s">' + sz.map(function (s) {
      var gone = varsOf(p, ch.c).some(function (v) { return v.s === s && v.out; });
      return '<button type="button" class="pill" data-size="' + esc(s) + '" aria-pressed="' + (s === ST.size) + '"' + (gone ? ' data-out="1"' : '') + '>' + esc(s) + (gone ? '<span class="vh"> (sold out)</span>' : '') + '</button>';
    }).join('') + '</div>' + (g.base ? '<p class="sh-small opt-note">' + (g.person === 'all' ? 'Unisex sizing. ' : '') + (chartOf(g) === FLEECE ? 'Runs small: order one size up. ' : '') + (chartOf(g) ? '<button type="button" class="lx-guide" data-guide>Size guide</button>' : '') + '</p>' : '') + (chartOf(g) ? '<p class="lx-fit-now" id="lx-fit-now" role="status">' + fitNow(g) + '</p>' + fitBox(g) : '') + '</div>';
    if (g.kind === 'Knitted Jumper') h += '<p class="lx-plain"><b>The back is plain navy.</b> There is no line and no code on it. The words are knitted into the front.</p><p class="lx-plain">We do not have this maker\u2019s measurements yet, and it cannot be sent back because of its size. <a href="/shop/crew">The crew jumper</a> has a full size guide.</p>';
    if (look.note && sz.length < 2) h += '<p class="sh-small opt-note">' + esc(look.note) + '</p>';
    h += '<p class="sh-err" id="sh-err" role="alert"></p>';
    h += '<div class="pdp-buy"><button class="btn navy" id="sh-add" type="button" data-add>Add to bag<span></span></button></div>' + teamList(g, p, ch.c, sz, fits);
    h += '<ul class="lx-facts">' + (g.base && FEEL[g.kind.replace('\u2019', "'")] ? '<li>' + ICONS.cloth + '<span>' + FEEL[g.kind.replace('\u2019', "'")] + '</span></li>' : '') + '<li>' + ICONS.made + (p._file ? 'Files to print, sent by email when you order' : '<span>Made for you when you order' + madeIn(g) + (postOf(g) ? ', ' + arrives() : '') + '</span>') + '</li>' +
      (p._file ? '' : '<li>' + ICONS.box + '<span>' + (postOf(g) ? postLine(postOf(g)) : 'Postage is shown at checkout, before you pay') + '</span></li>' +
        '<li>' + ICONS.back + '<span>Faulty or damaged? Tell us within 30 days, and it is replaced or refunded.' + (sz.length > 1 ? ' It is made for you, so it cannot be sent back because of its size. If you see a mistake soon after you order, you can still change it.' : '') + '</span></li>') +
      '<li>' + ICONS.lock + 'Secure checkout by Fourthwall, in US dollars</li>' +
      '<li>' + ICONS.who + '<span>From Graham Marsland in Australia, who wrote the book <i>How to Pray for the Sick and Expect a Miracle</i></span></li></ul>' +
      (g.person === 'kids' ? '<p class="lx-child">Something free for a child: <a href="' + BOOK + '/light-a-window?utm_source=label&amp;utm_medium=piece&amp;utm_content=kids">Light a window</a></p>' : '') +
      '<div class="lx-tell one"><button type="button" class="btn line" data-tell="piece">Tell somebody about this one</button><p class="lx-tell-said" role="status"></p></div>';
    return h;
  }
  // what a careful buyer reads before paying: under the picture and the button, not between them
  function rest(ch) {
    var g = ch.g, p = ch.p, w = p.words || {}, h = '<div class="sh-wide lx-rest"><div class="lx-rest-a"><h2>Before you buy</h2>';
    // There are no reviews yet, and none is ever invented: this says so, and says what a buyer can rely on in their place.
    h += '<div class="lx-true"><p><b>A new shop, and honest about it.</b> There are no reviews here yet, and we will never write our own.' +
      (p._file ? '' : ' The designs in the pictures are the real ones. The sizes and materials are the maker\u2019s own figures. A faulty piece is replaced or refunded.') + '</p><p><a href="/postage-and-returns">Postage, returns and how to reach us</a></p></div>';
    // Graham's own words as the founder (23 December 2026), on the piece that he bought. Never shown as a customer's review.
    if (g.key === 'heavyweight-hoodie--jesus-is-the-healer' && ch.c && ch.c.key === 'navy') h += '<blockquote class="lx-founder"><p>\u201cI ordered one and it fit and it\u2019s good.\u201d</p><cite>Graham Marsland, who wrote the book and began this label</cite></blockquote>';
    h += '</div><div class="lx-acc">';
    var cine = told(g), more = (w.more || []).filter(function (m) { return !cine || m !== verseOf(g, w); });
    if ((!cine && w.gospel) || more.length) h += '<details open><summary>' + (p._file ? 'About it' : cine ? 'What is on it' : 'The words on it') + '</summary><div>' + (w.gospel && !cine ? '<p class="lead">' + esc(w.gospel) + '</p>' : '') +
      more.map(function (m) { return '<p>' + esc(m) + '</p>'; }).join('') + '</div></details>';
    h += sizeTable(g);
    if (w.receive) h += '<details><summary>' + (g.base ? 'Fabric and fit' : 'What you receive') + '</summary><div><p>' + esc(w.receive) + '</p></div></details>';
    if (careOf(g)) h += '<details><summary>Washing and care</summary><div><p>' + careOf(g) + '</p></div></details>';
    if (g.label) h += '<details><summary>The code on the back</summary><div><p>' + (g.quiet ? 'The line sits small on the back, and lower down is a small code, two inches across.' : 'Under the line on the back is a large code.') + ' Anyone who points a phone at it is taken to a short, free prayer for the sick, at howtoprayforthesickandexpectamiracle.com.</p></div></details>';
    if ((g.label || g.hero) && !told(g)) h += '<details><summary>When someone asks about it</summary><div><p>Ask them, \u201cCan I pray for you?\u201d Then ask, \u201cWhat would you like Jesus to do for you?\u201d You do not need to be a pastor. <a href="' + BOOK + '/wear?utm_source=label&amp;utm_content=piece#wearing">What to say, step by step</a></p></div></details>';
    if (p._file) h += '<details><summary>Paid for and sent by email</summary><div><p>This is a download. Nothing is sent in the post. Our shop partner Fourthwall takes the payment and emails the files to you. Any tax is worked out at checkout. The checkout is in US dollars, and your bank changes it to your own money.</p></div></details>';
    else h += '<details><summary>Postage and delivery</summary><div>' + postTable(g) + '<p>' + (postOf(g) ? 'Making it takes about 2 to 5 working days. After that, delivery takes about 3 to 7 working days inside the United States, and about 2 to 4 weeks to other countries.' : 'It is made for you' + madeIn(g) + ', then posted. The checkout shows the postage to your address before you pay.') + '</p>' +
      '<p>The checkout shows the exact postage and any tax before you pay. Some countries charge import duty, which the buyer pays. The checkout is in US dollars, and your bank changes it to your own money. Our shop partner, Fourthwall, takes the payment and posts your order to you.</p></div></details>' +
      '<details><summary>If something is wrong</summary><div><p>If the piece is faulty or damaged, tell us within 30 days of receiving it, with a clear photograph. Fourthwall replaces it or refunds it.</p><p>Each piece is made for you, so it cannot be sent back because of its size' + (chartOf(g) ? '. Please look at the size guide first' : '') + '. If you notice a mistake soon after you order, the link in your confirmation email lets you change it until we begin to make it. Your rights under the law where you live stay the same.</p><p><a href="' + esc(S.shopUrl.replace(/\/+$/, '')) + '/pages/returns-faq">The full returns page</a> \u00b7 <a href="' + esc(S.shopUrl.replace(/\/+$/, '')) + '/contact">Write to us</a></p></div></details>';
    h += '<p class="sh-small lx-fine">' + (p.scripture ? 'Scripture from the Berean Standard Bible. ' : '') + 'Nothing sold here is a promise of healing.</p></div></div>';
    return h;
  }
  // The words of the piece, told as in the films (24 December 2026): the line in large letters, its verse, and the piece in its own scene.
  function told(g) { var w = g.items[0].words || {}; return !!(g.wear && g.base && (g.label || g.hero) && w.gospel); }
  function verseOf(g, w) { return (w.more || []).filter(function (m) { return g.ref && /\d+:\d+(-\d+)?\.?$/.test(m); })[0] || ''; }
  function cine(ch) {
    var g = ch.g, w = ch.p.words || {}, it = ITEM[g.key];
    // a thing that has its scene: what is asked and what is answered, and the way to the whole film
    if (it && !told(g)) return '<section class="lx-cine lx-asked" aria-labelledby="cine-h"><div class="lx-say-room" aria-hidden="true" style="background-image:url(/song/item/' + it[0] + '-v1.webp)"></div><div class="sh-wide lx-cine-in"><div class="lx-cine-w">' +
      '<p class="lx-asked-q">' + esc(it[1]) + '</p><h2 id="cine-h">' + esc(it[2]) + '</h2><p class="lx-cine-g">' + ((it[3] || '').replace(/ (\d+:\d+)$/, '\u00a0$1') || 'Eighteen people ask. Eighteen times, Jesus is the answer. It takes ninety seconds.') + '</p><p><a class="btn lx-btn-gold" href="' + (it[4] ? BOOK + it[4] : '/impossible') + '?utm_source=label&amp;utm_medium=piece&amp;utm_content=' + it[0] + '">' + (it[5] || 'See the whole film') + '</a></p></div></div></section>';
    if (g.piece.slug === 'greeting-card') return '<section class="lx-cine lx-asked" aria-labelledby="cine-h"><div class="lx-say-room" aria-hidden="true" style="background-image:url(/song/greeting-v4.webp)"></div><div class="sh-wide lx-cine-in"><div class="lx-cine-w">' +
      '<h2 id="cine-h">What do I write?</h2><p class="lx-cine-g">Say where they are today, and start with words that are ready for you. Change any of them. They are free.</p><p><a class="btn lx-btn-gold" href="/gifts-for-someone-who-is-sick#gw-h">Find the words</a></p></div></div></section>';
    if (!told(g)) return '';
    var film = sceneOf(g, ch.c), one = photosOf(g, ch.c)[0], v = verseOf(g, w);
    var at = (/(?:[1-3] )?[A-Z][a-z]+ \d+:\d+(?:-\d+)?\.?$/.exec(v) || [''])[0], said = v.slice(0, v.length - at.length).trim(); // the words stay exact; three points show that the sentence began earlier or goes on
    if (/^[a-z]/.test(said)) said = '\u2026 ' + said; if (/[,;]$/.test(said)) said += ' \u2026'; if (said.split('\u201c').length > said.split('\u201d').length) said += '\u201d';
    return '<section class="lx-cine' + (film ? ' film' : '') + '" aria-labelledby="cine-h"><div class="lx-say-room" aria-hidden="true"' + (one ? ' style="background-image:url(&quot;' + esc(opt(one.src, 128)) + '&quot;)"' : '') + '></div><div class="sh-wide lx-cine-in">' +
      '<div class="lx-cine-w"><h2 id="cine-h">' + esc(g.words).split(' ').map(function (t, k) { return '<span style="--k:' + k + '">' + t + '</span>'; }).join(' ') + '</h2>' +
      (said ? '<p class="lx-cine-v">' + esc(said) + '</p><p class="lx-cine-r">' + esc(at) + '</p>' : '') + '<p class="lx-cine-g">' + esc(w.gospel) + '</p></div>' + (film ? sceneTile(film, 0) : '') + '</div></section>';
  }
  function cineLive() {
    var c = $('.lx-cine'); if (!c || REDUCE || !('IntersectionObserver' in window)) return;
    c.classList.add('moves'); new IntersectionObserver(function (es, me) { if (es[0].isIntersecting) { me.disconnect(); c.classList.add('on'); } }, { threshold: 0.25 }).observe(c);
  }
  // The stranger's side of it (24 December 2026): hold a phone over the code in the maker's own picture, and the page that the code opens comes up.
  // Every code on the clothes opens /wear (read with a code reader). The picture on the phone is that page as it is: take it again when /wear changes.
  // Where the code sits in the maker's picture of a back, as a part of its width and height, measured on the pictures.
  var CODE_AT = { 'Premium Hoodie': 0.606, 'Heavyweight Hoodie': 0.585, "Kids' Hoodie": 0.606, 'Premium Crew Jumper': 0.565, 'Heavyweight Crew Sweatshirt': 0.528, 'Heavyweight T-Shirt': 0.475, "Women's Relaxed T-Shirt": 0.44 };
  function scan(ch) {
    var g = ch.g, y = CODE_AT[g.kind], back = y && !g.quiet && pics(g, ch.c).back; if (!back) return '';
    return '<section class="lx-scan" aria-labelledby="scan-h"><div class="sh-wide lx-scan-in"><div class="lx-scan-w"><h2 id="scan-h">Now be the stranger behind you.</h2><p>Somebody reads your back and takes out a phone. Hold it over the code.</p>' +
      '<p class="lx-scan-go"><button type="button" class="btn navy" data-scan aria-expanded="false">Scan the code</button></p>' +
      '</div>' +
      '<div class="lx-scan-st" data-scan-stage style="--cy:' + y + '"><div class="lx-scan-c">' + img(back.src, 'The back of the ' + g.kind.toLowerCase() + ', with its code', { sizes: '(min-width: 960px) 50rem, 170vw', w: 1200 }) + '</div>' +
      '<div class="lx-ph" aria-hidden="true"><i></i><img src="/covers/wear-page-v1.webp" alt="" width="780" height="1440" loading="lazy"></div></div><div class="lx-scan-said" role="status"></div></div></section>';
  }
  function scanDone() {
    var x = $('.lx-scan'); if (!x || x.classList.contains('open')) return;
    x.classList.remove('hold'); x.classList.add('open'); count('Scan: opened');
    var b = $('[data-scan]', x); b.textContent = 'Scan it again'; b.setAttribute('aria-expanded', 'true');
    $('.lx-scan-said', x).innerHTML = '<p><b>It opens a free prayer.</b> For them, or for someone they love. No email is asked for.</p><p><a class="lx-link" href="' + BOOK + '/wear?utm_source=label&amp;utm_medium=scan">Open the real page</a></p>';
  }
  function scanGo() {
    var x = $('.lx-scan'), st = $('.lx-scan-st', x), b = $('[data-scan]', x);
    if (x.classList.contains('open')) { x.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.textContent = 'Scan the code'; $('.lx-scan-said', x).innerHTML = ''; st.style.removeProperty('--px'); st.style.removeProperty('--py'); return; }
    var r = st.getBoundingClientRect(); if (r.bottom > window.innerHeight || r.top < 0) st.scrollIntoView({ block: 'center', behavior: REDUCE ? 'auto' : 'smooth' });
    if (REDUCE) { scanDone(); return; }
    x.classList.add('hold'); setTimeout(scanDone, 1150);
  }
  // ---------- when they speak to you (25 December 2026) ----------
  // The doubt that stops a shy buyer is not the size: it is the stranger. Four things that people say, and an answer short enough to remember.
  // One true sentence about each line, checked against its passage. A line that is not here is only read aloud.
  var STORY = {
    'It is written': 'Jesus said it to the tempter, when He was hungry in the wilderness.',
    'I am willing': 'Jesus touched a man with leprosy, and said it to him.',
    'It is finished': 'Jesus said it on the cross.',
    'Greater things than these': 'Jesus said it about the people who would believe in Him.',
    'By His stripes we are healed': 'Isaiah wrote it, hundreds of years before the cross.',
    'God, who cannot lie': 'Paul wrote it to his friend Titus, about a promise.',
    'Jesus Christ is the same yesterday and today and forever': 'It is in the letter to the Hebrews.',
    'Heal the sick': 'Jesus said it to His twelve disciples, when He sent them out.',
    'I am watching over My word': 'God said it to Jeremiah, who had seen the branch of an almond tree.',
    'I asked, and Jesus did what He said He would do': 'It is a sentence from a book about praying for the sick.',
    'Taking Jesus at His word': 'A father did that. His son was sick, and he walked home on one sentence from Jesus. It is in John 4.',
    'A word from Jesus was enough': 'A Roman officer asked Him for only a word. It is in Matthew 8.',
    'Moved with compassion': 'A man with leprosy came to Jesus, and this is what Jesus felt.',
    'At the name of Jesus every knee should bow': 'Paul wrote it to the church in Philippi.',
    'God anointed Jesus of Nazareth': 'Peter said it in the house of a Roman officer.',
    'Let us fix our eyes on Jesus': 'It is in the letter to the Hebrews, about running a race.',
    'Let the little children come to Me': 'Jesus said it when His disciples tried to keep the children away.'
  };
  function talks(g) {
    var plain = g.kind === 'Knitted Jumper', w = g.hero ? 'Jesus is the healer' : g.words;
    return [
      [plain ? 'What does your jumper say?' : 'What does your back say?', '\u201cIt says, \u2018' + w + '.\u2019 ' + (STORY[g.words] && !g.hero ? STORY[g.words] + ' ' : '') + 'Is there somebody you know who is sick?\u201d', 'You have asked them one question. Now listen.'],
      ['My mum is sick.', '\u201cI am sorry. What is her name? Can I pray for her now?\u201d', 'If they say yes: \u201cJesus, You asked a blind man, \u2018What do you want Me to do for you?\u2019 I do not have all the words, but I know what I want. I want her well. Please heal her. In the name of Jesus. Amen.\u201d She keeps seeing her doctor.'],
      ['Do you believe that?', '\u201cYes, I do. People brought the sick to Jesus, and He healed them. So I ask Him.\u201d', 'You do not have to win an argument. You only say what you believe.'],
      ['No, thank you.', '\u201cThat is fine. Have a good day.\u201d', 'Smile, and mean it. Nobody owes you a conversation.']
    ];
  }
  function talk(ch) {
    var g = ch.g; if (!told(g)) return '';
    return '<section class="lx-talk" aria-labelledby="talk-h"><div class="lx-talk-in"><h2 id="talk-h">And if they speak to you?</h2><p class="lx-talk-p">Press what they say. See what you can say back.</p>' +
      '<div class="lx-talk-q" role="group" aria-labelledby="talk-h">' + talks(g).map(function (x, i) { return '<button type="button" data-talk="' + i + '" aria-pressed="false">' + esc(x[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="lx-talk-a" role="status"></div><p class="lx-talk-shy">' + (g.kind === 'Knitted Jumper' ? 'You do not have to say anything. You can also just wear it.' : 'You do not have to say anything. The code on your back opens a free prayer without a word from you.') + '</p>' +
      '<p><a class="lx-link" href="' + BOOK + '/wear?utm_source=label&amp;utm_content=piece#wearing">What to say, step by step</a></p></div></section>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-talk]'); if (!b || !ST) return; var x = talks(ST.g)[+b.getAttribute('data-talk')]; if (!x) return;
    $$('[data-talk]').forEach(function (k) { k.setAttribute('aria-pressed', k === b ? 'true' : 'false'); });
    $('.lx-talk-a').innerHTML = '<p class="you"><i>You</i>' + esc(x[1]) + '</p><p class="then">' + esc(x[2]) + '</p>'; once('Talk: pressed');
  });
  // with a mouse the phone follows the hand, and opens when it is over the code
  function scanLive() {
    var st = $('[data-scan-stage]'); if (!st) return;
    st.addEventListener('click', scanGo);
    if (REDUCE || !window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var over = 0;
    st.addEventListener('pointermove', function (e) {
      var x = $('.lx-scan'), r = st.getBoundingClientRect(); if (x.classList.contains('open') || x.classList.contains('hold')) return;
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      x.classList.add('hand'); st.style.setProperty('--px', px); st.style.setProperty('--py', py);
      var on = Math.abs(px - 0.5) < 0.09 && Math.abs(py - 0.45) < 0.08;
      if (on && !over) over = setTimeout(scanGo, 260); if (!on && over) { clearTimeout(over); over = 0; }
    });
    st.addEventListener('pointerleave', function () { clearTimeout(over); over = 0; $('.lx-scan').classList.remove('hand'); st.style.removeProperty('--px'); st.style.removeProperty('--py'); });
  }
  // PART: the page has drawn itself from what it carried (window.lxOne, api/piece.mjs), and the whole list is still on its way
  var PART = false;
  function stub(g) { return g.items.some(function (p) { return p.stub; }); }
  // the design that this address opens on
  function wanted(x) {
    var sp = new URLSearchParams(location.search), g = GKEY[sp.get('g') || ''] || null;
    if (!g) {
      var gs = groupsOfPiece(x), want = sp.get('c') || '', cut = (sp.get('f') || '').toLowerCase();
      if (cut === 'women') g = gs.filter(function (k) { return k.person === 'women'; })[0] || null;
      if (!g && want) g = gs.filter(function (k) { return k.colours.some(function (c) { return c.key === want; }); })[0] || null;
      g = g || gs[0];
    }
    return g || null;
  }
  // what a buyer can choose, to see whether the whole list says something else than the page did
  function sig(g) { return JSON.stringify([g.colours.map(function (c) { return [c.key, (c.photos || []).length]; }), g.items.map(function (p) { return [p.id, p.price, p.variants]; })]); }
  // the whole list has come: the page stays as it stands, and what was missing is put under it
  function pieceRest(box, was) {
    ST.g = GKEY[ST.g.key]; if (!ST.g) { missing(box); return; }
    if (sig(ST.g) !== was) { drawPiece(); stickyBar(); } else afterPiece(ST.g);
    drawBag();
  }
  function afterPiece(g) { var after = $('.lx-pd-after'); if (after && !PART) { after.innerHTML = sameLine(g) + moreLike(g) + leadsOn(g); wire(after); } }
  function piecePage(box) {
    var x = pieceBySlug(box.getAttribute('data-piece')), g = x && wanted(x), sp = new URLSearchParams(location.search);
    if (!g) { missing(box); return; }
    // Until 24 December 2026 the cream pieces were called white here. A link in a post from before then shows the cream one, and opens on it.
    if (sp.get('c') === 'white' && /[?&]utm_/.test(location.search) && !sp.get('s') && g.colours.some(function (c) { return c.key === 'cream'; })) sp.set('c', 'cream');
    ST = { g: g, colour: sp.get('c') || '', size: sp.get('s') || '', all: false, team: {}, teamOpen: false }; // a size in the address comes from a product list (/products.xml)
    if (!g.colours.some(function (c) { return c.key === ST.colour; })) { var c0 = lead(g, g.person === 'women' ? 'women' : ''); ST.colour = c0 ? c0.key : ''; }
    if (ST.size) { var ch0 = chosen(); if (sizesOf(ch0.p, ch0.c).indexOf(ST.size) < 0) ST.size = ''; }
    box.innerHTML = '<div class="sh-wide">' + (S.sample ? SAMPLE_NOTE : '') +
      '<nav class="sh-crumbs" aria-label="Where you are"><a href="' + esc(shopHref()) + '">Shop</a><span aria-hidden="true">/</span><a id="lx-crumb" href="#"></a></nav>' +
      '<div class="lx-pd"><div class="lx-pd-media"></div><div class="lx-pd-info"></div></div></div><div class="lx-pd-cine"></div><div class="lx-pd-scan"></div><div class="lx-pd-rest"></div><div class="lx-pd-after"></div>';
    document.body.classList.add('lx');
    var served = document.title;
    drawPiece();
    if (!sp.get('g')) document.title = served; // the piece's own address keeps the title written for searches
    stickyBar();
    wire(box);
  }
  function missing(box) {
    box.innerHTML = '<div class="sh-wide"><div class="narrow center stack shop-soon"><h1 class="lede">This piece is not in the shop at the moment.</h1><p class="shop-soon-go"><a class="btn navy" href="' + esc(shopHref()) + '">See the whole shop</a></p></div></div>';
  }
  function drawPiece(focusSel) {
    var ch = chosen(), g = ch.g;
    var media = $('.lx-pd-media'), inf = $('.lx-pd-info');
    media.innerHTML = gallery(ch); inf.innerHTML = info(ch);
    var ci = $('.lx-pd-cine'), re = $('.lx-pd-rest'), html = cine(ch), fresh = !re.innerHTML;
    if (ci.told !== html) { ci.told = html; ci.innerHTML = html; cineLive(); scene(); }
    var sc = $('.lx-pd-scan'), sh = scan(ch) + talk(ch); if (sc.told !== sh) { sc.told = sh; sc.innerHTML = sh; scanLive(); }
    var open = $$('details[open] > summary', re).map(function (e) { return e.textContent; });
    re.innerHTML = rest(ch);
    if (!fresh) $$('details', re).forEach(function (e) { e.open = open.indexOf($('summary', e).textContent) >= 0; });
    var first = $('img', media); if (first) first.classList.remove('fd'); // it stands on the page already: no second fading in
    var cr = $('#lx-crumb'); if (cr) { cr.textContent = CAT_NAME[g.cat] || 'Shop'; cr.setAttribute('href', shopHref('cat=' + g.cat, '#shop-all')); }
    afterPiece(g);
    shown(media); shown(sc); galWatch(); if (!ci.told) scene(); setPrice(); watchAdd(); teamSum();
    var sb = $('#sh-stick b'); if (sb) sb.textContent = title(g);
    try { history.replaceState(history.state, '', groupHref(g, ch.c && ch.c.key)); } catch (e) { /* sandbox */ }
    document.title = title(g) + (g.label || g.hero ? ' · ' + kindSay(g) : '') + (title(g) === 'Jesus is the healer' || title(g).length > 34 ? '' : ' · Jesus is the healer');
    if (focusSel) { var again = $(focusSel, inf) || $(focusSel, media); if (again) again.focus({ preventScroll: true }); }
  }
  function sameLine(g) {
    if (!(g.label || g.hero) || !g.base) return '';
    var list = GROUPS.filter(function (h) { return h !== g && h.lineKey === g.lineKey && h.base; });
    if (!list.length) return '';
    return '<section class="lx-sec" aria-labelledby="same-h"><div class="sh-wide">' + railHead('same-h', '\u201c' + g.words + '\u201d on other pieces', '') + rail(list, 'The same line on other pieces') + '</div></section>';
  }
  // from a piece of clothing to the prayer, the audiobook and the book
  // Where the book opens each line on the clothes: [chapter, its title, how the sentence goes on]. Checked in the book's own text on
  // 23 December 2026. A line that is not here is not in the book word for word, and keeps the general sentence. Do not add one unchecked.
  // "Jesus is the healer" is the whole book's subject and not a line in it, so that piece says only how the book begins.
  var CH = { 1: 'Chapter One, The God Who Heals', 2: 'Chapter Two, By His Stripes', 3: 'Chapter Three, Lay Hands on the Sick', 4: 'Chapter Four, He Sent His Word',
    9: 'Chapter Nine, In the Name of Jesus Christ of Nazareth', 10: 'Chapter Ten, Moved with Compassion', 12: 'Chapter Twelve, What I Have Seen' };
  var CHAPTER = { 'Jesus is the healer': 1, 'I am willing': 1, 'Jesus Christ is the same yesterday and today and forever': 1, 'God anointed Jesus of Nazareth': 1,
    'It is finished': 2, 'By His stripes we are healed': 2, 'Greater things than these': 3, 'Heal the sick': 3,
    'It is written': 4, 'I am watching over My word': 4, 'Taking Jesus at His word': 4, 'A word from Jesus was enough': 4,
    'At the name of Jesus every knee should bow': 9, 'Moved with compassion': 10, 'I asked, and Jesus did what He said He would do': 12 };
  // What belongs to each piece on the book's website: a prayer, a film, an episode of the podcast, something to read. Written by
  // lib/connections.build.mjs from lib/connections.json (one table for both websites). Do not edit by hand.
  var WAYS_ON = {"lines":{"Jesus is the healer":{"pray":["/pray#tonight","The free prayer for tonight"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/what-is-jesus-like","What is Jesus like?"],"read":["/jesus","Who is Jesus?"]},"It is written":{"pray":["/cards#his-word","When you want to pray His Word"],"watch":["/watch/how-do-i-pray-for-them","How do I pray for them?"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/healing-scriptures","Sixteen healing scriptures"]},"I am willing":{"pray":["/cards#willing","When you wonder if He is willing"],"watch":["/films#i-am-willing","“I am willing”, the man with leprosy"],"listen":["/podcast/is-jesus-still-the-same-today","Is Jesus still the same today?"],"read":["/is-it-gods-will-to-heal-me","Is it God’s will to heal me?"]},"It is finished":{"pray":["/cards#pierced","When you look at the cross"],"watch":["/watch/who-pays","Who pays for your healing?"],"listen":["/podcast/what-did-jesus-carry-for-us","What did Jesus carry for us?"],"read":["/40/39","By His stripes, one morning of the forty days"]},"Greater things than these":{"pray":["/cards#ordinary","When you feel too ordinary to pray"],"watch":["/films#in-the-name-of-jesus","“In the name of Jesus”, at the temple gate"],"listen":["/podcast/is-it-really-my-place-to-pray-for-the-sick","Is it really my place to pray for the sick?"],"read":["/how-to-pray-for-a-sick-friend","How to pray for a sick friend"]},"By His stripes we are healed":{"pray":["/cards#pierced","When you look at the cross"],"watch":["/watch/who-pays","Who pays for your healing?"],"listen":["/podcast/what-did-jesus-carry-for-us","What did Jesus carry for us?"],"read":["/40/39","By His stripes, one morning of the forty days"]},"God, who cannot lie":{"pray":["/prayer/when-you-have-doubts","When you have doubts"],"watch":["/watch/downhill","Fourteen questions, one answer"],"listen":["/podcast/what-do-i-do-with-my-doubts","What do I do with my doubts?"],"read":["/healing-scriptures","Sixteen healing scriptures"]},"Jesus Christ is the same yesterday and today and forever":{"pray":["/cards#same","When you wonder if He still heals"],"watch":["/watch/a-new-year","What will this new year bring?"],"listen":["/podcast/is-jesus-still-the-same-today","Is Jesus still the same today?"],"read":["/40/1","The same Jesus, the first of the forty days"]},"Heal the sick":{"pray":["/hand","Put your hand here, and pray for them"],"watch":["/watch/one-two-three-pray","How do you lift somebody?"],"listen":["/podcast/is-it-really-my-place-to-pray-for-the-sick","Is it really my place to pray for the sick?"],"read":["/40/22","Freely give, one morning of the forty days"]},"I am watching over My word":{"pray":["/cards#his-word","When you want to pray His Word"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/40/12","He sent His word, one morning of the forty days"]},"I asked, and Jesus did what He said He would do":{"pray":["/cards#not-asked","When you have not asked Him yet"],"watch":["/films#call-him","“Call him”, the man who would not be quiet"],"listen":["/podcast/does-god-still-heal-today","Does God still heal today?"],"read":["/healings","Twelve who asked Jesus for somebody else"]},"Taking Jesus at His word":{"pray":["/prayer/for-someone-far-away","For someone who is far away"],"watch":["/watch/downhill","Fourteen questions, one answer"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/healings#official","A father walked home with only a word"]},"A word from Jesus was enough":{"pray":["/prayer/for-someone-far-away","For someone who is far away"],"watch":["/films#i-am-willing","“I am willing”, the man with leprosy"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/healings#centurion","A soldier asked from far away"]},"Moved with compassion":{"pray":["/cards#compassion","When you wonder if He cares"],"watch":["/films#i-am-willing","“I am willing”, the man with leprosy"],"listen":["/podcast/why-did-jesus-heal","Why did Jesus heal?"],"read":["/40/5","He saw them, one morning of the forty days"]},"At the name of Jesus every knee should bow":{"pray":["/cards#his-name","When you pray in His name"],"watch":["/films#in-the-name-of-jesus","“In the name of Jesus”, at the temple gate"],"listen":["/podcast/why-do-christians-pray-in-jesus-name","Why do Christians pray “in Jesus’ name”?"],"read":["/jesus","Who is Jesus?"]},"God anointed Jesus of Nazareth":{"pray":["/pray#tonight","The free prayer for tonight"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/why-did-jesus-heal","Why did Jesus heal?"],"read":["/40/2","He went around doing good, one of the forty days"]},"Let us fix our eyes on Jesus":{"pray":["/prayer/when-worry-will-not-leave","When worry will not leave you"],"watch":["/watch/what-do-i-bring","What do I bring?"],"listen":["/podcast/what-is-jesus-like","What is Jesus like?"],"read":["/jesus","Who is Jesus?"]},"Let the little children come to Me":{"pray":["/prayer-for-my-sick-child","A prayer for my sick child"],"watch":["/films#daughter","“Daughter”, a father and a crowd"],"listen":["/podcast/does-god-love-my-child-more-than-i-do","Does God love my child more than I do?"],"read":["/healings#jairus","A father fell at His feet"]}},"pieces":{"crew-socks--how-beautiful-are-the-feet":{"pray":["/hand","Put your hand here, and pray for them"],"watch":["/watch/one-two-three-pray","How do you lift somebody?"],"listen":["/podcast/is-it-really-my-place-to-pray-for-the-sick","Is it really my place to pray for the sick?"],"read":["/how-to-pray-for-a-sick-friend","How to pray for a sick friend"]},"2027-wall-calendar--a-year-of-healing-scripture":{"pray":["/evening","One short prayer each evening"],"watch":["/watch/a-new-year","What will this new year bring?"],"listen":["/podcast/how-long-do-i-keep-asking","How long do I keep asking?"],"read":["/40","Forty days of praying for the sick"]},"soy-candle--your-word-is-a-lamp-to-my-feet":{"pray":["/night","A lamp to light when you cannot sleep"],"watch":["/watch/still-awake","Who is still awake?"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/healing-scriptures","Sixteen healing scriptures"]},"cork-coaster--he-sent-forth-his-word-and-healed-them":{"pray":["/cards#his-word","When you want to pray His Word"],"watch":["/watch/downhill","Fourteen questions, one answer"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/40/12","He sent His word, one morning of the forty days"]},"cork-coaster--by-his-stripes-you-are-healed":{"pray":["/cards#stand","When you need something to stand on"],"watch":["/watch/who-pays","Who pays for your healing?"],"listen":["/podcast/what-did-jesus-carry-for-us","What did Jesus carry for us?"],"read":["/healing-scriptures","Sixteen healing scriptures"]},"cork-coaster--for-i-am-the-lord-who-heals-you":{"pray":["/cards#heals","When you want to know who He is"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/does-god-want-me-well","Does God want me well?"],"read":["/40/3","The LORD who heals, one of the forty days"]},"poster--for-i-am-the-lord-who-heals-you":{"pray":["/cards#heals","When you want to know who He is"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/does-god-want-me-well","Does God want me well?"],"read":["/40/3","The LORD who heals, one of the forty days"]},"enamel-camp-mug--i-lift-up-my-eyes-to-the-hills":{"pray":["/prayer/when-you-cannot-sleep","When you cannot sleep"],"watch":["/watch/still-awake","Who is still awake?"],"listen":["/podcast/how-long-do-i-keep-asking","How long do I keep asking?"],"read":["/night","The prayer for two in the morning"]},"jigsaw-puzzle-100-large-pieces--green-pastures":{"pray":["/prayer/when-you-are-worn-out","When you are worn out"],"watch":["/watch/press-play","What do I say to her?"],"listen":["/podcast/how-do-i-love-them-well-while-they-are-sick","How do I love them well while they are sick?"],"read":["/someone-i-love-is-sick","Someone you love is sick"]},"knitted-blessing-blanket--may-the-lord-bless-you-and-keep-you":{"pray":["/cards#bless","A prayer to bless someone"],"watch":["/watch/what-do-i-bring","What do I bring?"],"listen":["/podcast/how-do-i-love-them-well-while-they-are-sick","How do I love them well while they are sick?"],"read":["/send","Free words to send with it"]},"the-hem-a-knitted-blanket-with-a-fringe-to-hold--x":{"pray":["/cards#reach","When you are reaching for Him"],"watch":["/films#daughter","“Daughter”, the woman who touched His cloak"],"listen":["/podcast/can-i-reach-out-to-jesus-myself","Can I reach out to Jesus myself?"],"read":["/40/8","“Daughter”, one morning of the forty days"]},"the-cushion-from-the-boat-in-the-storm--x":{"pray":["/prayer/when-you-cannot-sleep","When you cannot sleep"],"watch":["/watch/still-awake","Who is still awake?"],"listen":["/podcast/what-do-i-hold-on-to-when-the-symptoms-shout","What do I hold on to when the symptoms shout?"],"read":["/night","The prayer for two in the morning"]},"the-crumbs-a-bowl-for-the-dog--x":{"pray":["/prayer-for-my-sick-child","A prayer for my sick child"],"watch":["/watch/what-do-i-bring","What do I bring?"],"listen":["/podcast/can-i-keep-asking-for-my-child","Can I keep asking for my child?"],"read":["/healings#mother","A mother would not go home"]},"the-mat-a-rug-for-coming-home--x":{"pray":["/hand","Put your hand here, and pray for them"],"watch":["/watch/one-two-three-pray","How do you lift somebody?"],"listen":["/podcast/what-did-jesus-carry-for-us","What did Jesus carry for us?"],"read":["/healings#friends","Four friends opened a roof"]},"is-someone-sick-knock-the-front-garden-sign--x":{"pray":["/pray#tonight","The free prayer for tonight"],"watch":["/watch/how-do-i-pray-for-them","How do I pray for them?"],"listen":["/podcast/what-do-i-say-when-i-pray-for-someone-i-love","What do I say when I pray for someone I love?"],"read":["/how-to-pray-for-a-sick-friend","How to pray for a sick friend"]},"ninety-nine-and-one-the-lost-sheep-puzzle--x":{"pray":["/prayer/when-you-feel-alone","When you feel alone"],"watch":["/watch/rise-up","Can dry bones dance?"],"listen":["/podcast/can-i-reach-out-to-jesus-myself","Can I reach out to Jesus myself?"],"read":["/jesus","Who is Jesus?"]},"the-last-piece-a-puzzle-for-a-hospital-table--x":{"pray":["/prayer/beside-a-hospital-bed","Beside a hospital bed"],"watch":["/watch/press-play","What do I say to her?"],"listen":["/podcast/how-do-i-love-them-well-while-they-are-sick","How do I love them well while they are sick?"],"read":["/someone-i-love-is-sick","Someone you love is sick"]},"every-word-of-mark-1-000-piece-puzzle--x":{"pray":["/cards#willing","When you wonder if He is willing"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/is-jesus-still-the-same-today","Is Jesus still the same today?"],"read":["/healings","Twelve who asked Jesus for somebody else"]},"not-by-sight-the-almost-impossible-puzzle--x":{"pray":["/prayer/when-you-have-doubts","When you have doubts"],"watch":["/watch/downhill","Fourteen questions, one answer"],"listen":["/podcast/what-do-i-do-with-my-doubts","What do I do with my doubts?"],"read":["/crowd","Where are you in the crowd?"]},"where-jesus-healed-a-map-in-pieces--x":{"pray":["/prayer/for-someone-far-away","For someone who is far away"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/why-did-jesus-heal","Why did Jesus heal?"],"read":["/healings","Twelve who asked Jesus for somebody else"]},"poster--he-heals-all-your-diseases":{"pray":["/cards#kind-deeds","When you need to remember His kindness"],"watch":["/films","Four healings, told in the words of the Bible"],"listen":["/podcast/does-god-want-me-well","Does God want me well?"],"read":["/40/11","Do not forget, one morning of the forty days"]},"poster--we-love-because-he-first-loved-us":{"pray":["/cards#compassion","When you wonder if He cares"],"watch":["/watch/what-do-i-bring","What do I bring?"],"listen":["/podcast/what-is-jesus-like","What is Jesus like?"],"read":["/jesus","Who is Jesus?"]},"hand-out-card--someone-prayed-for-you-today":{"pray":["/pray#tonight","The free prayer for tonight"],"watch":["/watch/ask-him-now","Who can pray for the sick?"],"listen":["/podcast/how-do-i-lead-my-church-to-pray-for-the-sick","How do I lead my church to pray for the sick?"],"read":["/church/kit","The free church kit"]},"greeting-card--praying-for-you":{"pray":["/send","Free words to send"],"watch":["/watch/press-play","What do I say to her?"],"listen":["/podcast/what-do-i-say-when-i-pray-for-someone-i-love","What do I say when I pray for someone I love?"],"read":["/someone-i-love-is-sick","Someone you love is sick"]},"prayer-journal--what-i-asked-what-he-did":{"pray":["/evening","One short prayer each evening"],"watch":["/films#call-him","“Call him”, the man who would not be quiet"],"listen":["/podcast/how-long-do-i-keep-asking","How long do I keep asking?"],"read":["/40","Forty days of praying for the sick"]},"52-prayers-for-the-sick-to-print-at-home--x":{"pray":["/cards","Read all 52 here, free"],"watch":["/watch/how-do-i-pray-for-them","How do I pray for them?"],"listen":["/podcast/what-do-i-actually-say-when-i-pray","What do I actually say when I pray?"],"read":["/how-to-pray-for-a-sick-friend","How to pray for a sick friend"]}}};
  var WAY_ICON = {
    pray: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c2.2 2.6 3.2 4.4 3.2 6a3.2 3.2 0 0 1-6.4 0c0-1.6 1-3.4 3.2-6z"/><path d="M9 13.5h6V21H9z"/></svg>',
    watch: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10.2 9.2v5.6l4.6-2.8z"/></svg>',
    listen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.4" height="6" rx="1.6"/><rect x="16.6" y="14" width="4.4" height="6" rx="1.6"/></svg>',
    read: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C9.5 4.6 6.5 4.2 3.5 4.6v13.600c3-.4 6 0 8.5 1.9 2.5-1.9 5.5-2.3 8.5-1.9V4.600c-3-.4-6 0-8.5 1.9zM12 6.5v13.600"/></svg>'
  };
  var WAY_NAME = { pray: 'Pray', watch: 'Watch', listen: 'Listen', read: 'Read' };
  function bookTo(path, marks) { var a = path.split('#'); return BOOK + a[0] + marks + (a[1] ? '#' + a[1] : ''); }
  function waysOn(g) { return WAYS_ON.pieces[g.key] || WAYS_ON.lines[g.words] || WAYS_ON.lines['Jesus is the healer']; }
  // from a piece to what belongs to it, to the chapter behind its line, the audiobook and the printed book
  function leadsOn(g) {
    var n = g.base && CHAPTER[g.words], from = '?utm_source=label&amp;utm_medium=piece&amp;utm_content=' + (n ? 'line-' + g.lineKey : 'piece-foot'), w = waysOn(g);
    return '<section class="lx-sec lx-on" aria-labelledby="on-h"><div class="sh-wide"><h2 id="on-h">' + (n ? (g.kind === 'Knitted Jumper' ? 'Somebody will ask. Then what?' : 'Somebody will read your back. Then what?') : 'There is more behind it.') + '</h2><p>All four are free.</p>' +
      '<ul class="lx-ways">' + ['pray', 'watch', 'listen', 'read'].map(function (k) { return '<li><a href="' + esc(bookTo(w[k][0], '?utm_source=label&utm_medium=piece&utm_content=' + k)) + '" data-way="' + k + '">' + WAY_ICON[k] + '<span><b>' + WAY_NAME[k] + '</b>' + esc(w[k][1]) + '</span></a></li>'; }).join('') + '</ul>' +
      '<p>' + (n ? (g.hero ? 'The book begins with ' : '\u201c' + esc(g.words) + '\u201d is in ') + CH[n] + '. ' : 'It all comes from a book. ') + 'How to Pray for the Sick and Expect a Miracle, by Graham Marsland.</p>' +
      '<p class="lx-on-go"><a class="btn navy" href="' + BOOK + '/free-copy' + from + '">Hear the book free</a><a class="btn line" href="' + BOOK + '/buy/paperback' + from + '">Buy the paperback on Amazon</a></p></div></section>';
  }
  function moreLike(g) {
    var list = GROUPS.filter(function (h) { return h.cat === g.cat && h.lineKey !== g.lineKey; });
    if (g.base) list = list.filter(function (h) { return h.kind === g.kind; }).concat(list.filter(function (h) { return h.kind !== g.kind; }));
    if (list.length < 4) GROUPS.forEach(function (h) { if (!h.base && h !== g && list.indexOf(h) < 0) list.push(h); });
    if (!list.length) return '';
    return '<section class="lx-sec" aria-labelledby="more-h"><div class="sh-wide">' + railHead('more-h', 'More to see', '', '<a class="lx-link" href="' + esc(shopHref()) + '">The whole shop</a>') +
      rail(list.slice(0, 10), 'More to see') + '</div></section>';
  }
  function setPrice() {
    var ch = chosen(), pr = priceNow(ch.p, ch.c);
    var el = $('#sh-price'); if (el) el.textContent = pr.t;
    var sp = $('#sh-add span'); if (sp) sp.textContent = pr.sure ? pr.t : '';
    var bp = $('#sh-stick-p'); if (bp) bp.textContent = pr.t;
  }
  function say(msg) { var e = $('#sh-err'); if (e) e.textContent = msg; }
  function putIn(v, size, n) {
    var ch = chosen(), g = ch.g, p = ch.p, c = ch.c, o = [];
    if (g.label || g.hero) o.push(g.words);
    if (g.quiet) o.push('Small code');
    var fits = fitsOf(g); if (fits.length > 1) o.push(fitName(g, fits));
    if (c && g.colours.length > 1) o.push(c.label);
    if (size) o.push(size);
    var pp = pics(g, c), ph = pp.back || pp.a;
    var key = v ? v.id : g.key + '|' + o.join('|');
    var line = BAG.filter(function (l) { return l.k === key; })[0];
    NEWLINE = line ? BAG.indexOf(line) : BAG.length;
    if (line) line.q = Math.min(20, line.q + n);
    else BAG.push({ k: key, v: v ? v.id : '', slug: g.piece.slug, g: g.key, t: g.label || g.hero ? g.kind : title(g), o: o.join(', ') || g.words || '', p: v && v.p != null ? v.p : p.price, im: ph ? ph.src : p.image, q: n });
  }
  function inBag() {
    var g = ST.g;
    count('Bag: ' + g.piece.slug + (g.label ? ', ' + g.lineKey : ''));
    var pic = seenPic(), from = pic && pic.getBoundingClientRect(), src = pic && (pic.currentSrc || pic.src);
    say(''); saveBag(); drawBag(); openBag(); teamSum(); if (from) flyIn(src, from);
  }
  // ---------- small movements where a hand touches; none of them for people who asked for less movement ----------
  // the picture on the screen; if none is there, the button that was pressed has no picture to send
  function seenPic() {
    if (REDUCE) return null;
    return $$('.lx-gal .lx-gf img').filter(function (e) { var q = e.getBoundingClientRect(); return !e.closest('.lx-leap') && q.width && q.left > -q.width / 2 && q.right < innerWidth + q.width / 2 && q.bottom > 80 && q.top < innerHeight - 80; })[0] || null;
  }
  // the piece leaves its picture and lands in its line in the bag
  function flyIn(src, from) {
    var li = NEWLINE != null && $$('.bag-li img', BAGD)[NEWLINE], el = document.createElement('img');
    if (!li || !el.animate || !el.showPopover) return;
    var q = li.getBoundingClientRect(), d = BAGD.getBoundingClientRect(), left = innerWidth - d.width + (q.left - d.left);
    if (q.top > innerHeight - 40) return;
    el.src = src; el.alt = ''; el.className = 'lx-fly'; el.setAttribute('popover', 'manual'); el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'left:' + left + 'px;top:' + q.top + 'px;width:' + q.width + 'px;height:' + q.height + 'px';
    document.body.appendChild(el); try { el.showPopover(); } catch (e) { el.remove(); return; }
    var k = Math.max(from.width / q.width, 1), dx = from.left + from.width / 2 - left - q.width / 2, dy = from.top + from.height / 2 - q.top - q.height / 2;
    li.style.opacity = 0;
    var end = function () { li.style.opacity = ''; var f = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }); f.onfinish = f.oncancel = function () { el.remove(); }; };
    var a = el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: 0.95 }, { transform: 'translate(' + dx * 0.45 + 'px,' + (dy * 0.45 - 40) + 'px) scale(' + (1 + (k - 1) * 0.35) + ') rotate(-4deg)', offset: 0.55 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(0.3, 0.1, 0.2, 1)' });
    a.onfinish = a.oncancel = end;
  }
  // a new colour spreads over the picture from below, where the colours are
  function dye(old) {
    var im = $('.lx-gal .lx-gf img'); if (REDUCE || !old || !im || !im.animate || old === (im.currentSrc || im.src)) return;
    var box = im.parentNode, was = document.createElement('img'); was.src = old; was.alt = ''; was.className = 'lx-was'; was.setAttribute('aria-hidden', 'true'); box.insertBefore(was, im);
    im.style.opacity = 0;
    var go = function () { im.style.opacity = ''; var a = im.animate([{ clipPath: 'circle(0% at 14% 100%)' }, { clipPath: 'circle(150% at 14% 100%)' }], { duration: 640, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' }); a.onfinish = a.oncancel = function () { was.remove(); }; };
    var t = setTimeout(function () { t = 0; im.style.opacity = ''; was.remove(); }, 2500), start = function () { if (!t) return; clearTimeout(t); t = 0; go(); };
    if (im.decode) im.decode().then(start, start); else start();
  }
  function addToBag() {
    var ch = chosen(), g = ch.g, p = ch.p, c = ch.c, sz = sizesOf(p, c);
    if (sz.length > 1 && !ST.size && teamPicks().length) { teamAdd(); return; }
    if (sz.length > 1 && !ST.size) {
      say(isPhone(g) ? 'Please choose your phone first.' : 'Please choose a size first.');
      var s = $('.sizes'); if (s) { s.scrollIntoView({ block: 'center', behavior: REDUCE ? 'auto' : 'smooth' }); var f = $('select, .pill', s); if (f) f.focus({ preventScroll: true }); }
      return;
    }
    var v = variantOf(p, c);
    if (v && v.out) { say('That size is sold out at the moment. Please choose another.'); return; }
    putIn(v, sz.length > 1 ? ST.size : '', 1); inBag();
  }
  // the counter under a phone's row of pictures follows the swipe
  var galIO = null;
  function galWatch() {
    var gal = $('.lx-gal'), n = $('#lx-gi'); if (!gal || !n || !('IntersectionObserver' in window)) return;
    if (galIO) galIO.disconnect();
    galIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { n.textContent = +e.target.getAttribute('data-i') + 1; gal.parentNode.classList.toggle('on-film', e.target.classList.contains('lx-scene')); } }); }, { root: gal, threshold: 0.6 });
    $$('figure', gal).forEach(function (f) { galIO.observe(f); });
  }
  // on a phone, a bar at the foot of the screen with the name, the price and "Add to bag" whenever the main button is out of view
  var addIO = null;
  function stickyBar() {
    var bar = $('#sh-stick');
    if (!bar) { bar = document.createElement('div'); bar.id = 'sh-stick'; bar.className = 'sh-stick'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Price and bag'); document.body.appendChild(bar); document.body.classList.add('has-stick'); }
    bar.innerHTML = '<div><b>' + esc(title(ST.g)) + '</b><span id="sh-stick-p"></span></div><button class="btn navy" type="button" data-add>Add to bag</button>';
    setPrice(); watchAdd(); teamSum();
  }
  // Where the page speaks of a person who is sick, no price stands beside it: the bar at the foot goes away (John 2:16).
  // At "Is somebody you love sick?" it goes for good; at "And if they speak to you?" it comes back afterwards.
  var hushIO = null, HUSH = { talk: false, tn: false };
  function hushBar() {
    var bar = $('#sh-stick'); if (!bar || !('IntersectionObserver' in window)) return;
    if (hushIO) hushIO.disconnect();
    hushIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.target.classList.contains('tn')) HUSH.tn = e.isIntersecting || e.boundingClientRect.top < 0; else HUSH.talk = e.isIntersecting; });
      $('#sh-stick').classList.toggle('hush', HUSH.tn || HUSH.talk);
    }, { rootMargin: '-25% 0px -25% 0px' });
    [$('.tn'), $('.lx-talk')].forEach(function (x) { if (x) hushIO.observe(x); });
  }
  function watchAdd() {
    hushBar();
    var add = $('#sh-add'), bar = $('#sh-stick'); if (!add || !bar || !('IntersectionObserver' in window)) return;
    if (addIO) addIO.disconnect();
    addIO = new IntersectionObserver(function (es) { bar.classList.toggle('show', !es[0].isIntersecting); }); // from the first screen: the button itself is far below the picture
    addIO.observe(add);
  }
  function switchGroup(h, focusSel) {
    if (stub(h)) { location.href = groupHref(h, ST.colour); return; }
    var keep = ST.colour; ST.g = h; ST.all = false;
    if (!h.colours.some(function (c) { return c.key === keep; })) { var c0 = lead(h, h.person === 'women' ? 'women' : ''); ST.colour = c0 ? c0.key : ''; }
    var ch = chosen(); if (ST.size && sizesOf(ch.p, ch.c).indexOf(ST.size) < 0) ST.size = '';
    say(''); drawPiece(focusSel);
  }

  // ---------- the larger picture ----------
  var LB = null, lbi = 0;
  function lightbox(i) {
    if (!window.HTMLDialogElement) { window.open(GAL[i].src, '_blank', 'noopener'); return; }
    if (!LB) {
      LB = document.createElement('dialog'); LB.className = 'sh-lb'; LB.setAttribute('aria-label', 'Picture, large');
      LB.innerHTML = '<button type="button" class="lb-x" data-close aria-label="Close">' + CROSS + '</button><button type="button" class="lb-pv" aria-label="Previous picture">' + ARROW + '</button>' +
        '<img alt=""><button type="button" class="lb-nx" aria-label="Next picture">' + ARROW + '</button><p class="lb-n" aria-live="polite"></p>';
      document.body.appendChild(LB);
      LB.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') lbGo(-1); if (e.key === 'ArrowRight') lbGo(1); });
    }
    lbi = i; lbShow();
    try { LB.showModal(); } catch (e) { window.open(GAL[i].src, '_blank', 'noopener'); }
  }
  function lbShow() {
    var ph = GAL[lbi], im = $('img', LB);
    im.removeAttribute('data-fell'); im.setAttribute('data-raw', ph.src); im.src = opt(ph.src, 1200); im.alt = ph.alt || '';
    $('.lb-n', LB).textContent = (lbi + 1) + ' of ' + GAL.length;
    $('.lb-pv', LB).hidden = $('.lb-nx', LB).hidden = GAL.length < 2;
  }
  function lbGo(d) { if (GAL.length < 2) return; lbi = (lbi + d + GAL.length) % GAL.length; lbShow(); }

  // ---------- the bag ----------
  // It lives in the buyer's own browser (localStorage). Nothing about the buyer is sent to us or stored by us.
  var BAG = [], BAGD = null, NEWLINE = null;
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function loadBag() {
    var b = [];
    try { b = JSON.parse(localStorage.getItem('hp-bag') || '[]'); } catch (e) { b = []; }
    BAG = Array.isArray(b) ? b.filter(function (l) { return l && typeof l.k === 'string' && typeof l.t === 'string' && l.q > 0 && l.q <= 20; }) : [];
  }
  function saveBag() { try { localStorage.setItem('hp-bag', JSON.stringify(BAG)); } catch (e) { /* private mode: the bag lasts while the page is open */ } }
  // prices always from Fourthwall: each line is checked against the shop's variants, and a line that is no longer for sale is taken out
  function freshBag() {
    var vars = {};
    S.products.forEach(function (p) { (p.variants || []).forEach(function (v) { vars[v.id] = v; }); });
    if (!Object.keys(vars).length) return;
    BAG = BAG.filter(function (l) { return !l.v || (vars[l.v] && !vars[l.v].out); });
    BAG.forEach(function (l) { if (l.v && vars[l.v].p != null) l.p = vars[l.v].p; });
    saveBag();
  }
  function bagCount() { return BAG.reduce(function (a, l) { return a + l.q; }, 0); }
  // what a stranger wants to know before the pay page, in three short lines
  function bagFacts() {
    var posts = BAG.map(function (l) { var t = GKEY[l.g] && postOf(GKEY[l.g]); return t ? (HERE >= 0 ? t[HERE] : Math.min.apply(null, t)) : 0; }), most = Math.max.apply(null, posts);
    var files = BAG.length && BAG.every(function (l) { var g = GKEY[l.g]; return g && g.items[0]._file; }); // only things to print at home
    return '<ul class="lx-facts bag-facts"><li>' + ICONS.box + '<span>' + (files ? 'No postage. The files come to you by email. You see any tax before you pay.' : most ? 'Postage begins at about US$' + most + (HERE >= 0 ? ' to ' + POST_TO[HERE] : '') + (bagCount() > 1 ? ' for one piece, and more pieces add to it' : '') + '. You see it, and any tax, before you pay.' : 'You see the postage and any tax before you pay.') + '</span></li>' +
      (most ? '<li>' + ICONS.made + '<span>Clothes: made in about 2 to 5 working days, ' + arrives() + '.</span></li>' : '') +
      '<li>' + ICONS.back + '<span>Faulty or damaged? Tell us within 30 days, and it is replaced or refunded.</span></li></ul>';
  }
  function drawBag() {
    var n = bagCount(), b = $('#sh-bagn'); if (b) { b.textContent = n; b.hidden = !n; }
    var btn = $('#sh-bagbtn'); if (btn) btn.setAttribute('aria-label', n ? 'Bag, ' + n + (n === 1 ? ' item' : ' items') : 'Bag, empty');
    if (!BAGD) return;
    var sum = BAG.reduce(function (a, l) { return a + l.q * l.p; }, 0);
    $('.bag-in', BAGD).innerHTML = BAG.length ? BAG.map(function (l, i) {
      return '<div class="bag-li"><img src="' + esc(opt(l.im, 384)) + '" data-raw="' + esc(l.im) + '" alt="" width="72" height="96"><div><b>' + esc(l.t) + '</b><span>' + esc(l.o) + '</span>' +
        '<div class="bag-q"><button type="button" data-q="-1" data-i="' + i + '" aria-label="' + esc('One fewer: ' + l.t) + '">−</button><i aria-label="Quantity">' + l.q + '</i>' +
        '<button type="button" data-q="1" data-i="' + i + '" aria-label="' + esc('One more: ' + l.t) + '"' + (l.q >= 20 ? ' disabled' : '') + '>+</button>' +
        '<button type="button" class="bag-rm" data-rm="' + i + '">Remove<span class="vh"> ' + esc(l.t) + '</span></button></div></div><em>' + money(l.p * l.q) + '</em></div>';
    }).join('') : '<div class="bag-empty">' + EMBLEM + '<p>Your bag is empty.</p><button type="button" class="btn line" data-close>Keep looking</button><p>The prayer is free. <a class="lx-link" href="' + BOOK + '/pray?utm_source=label&amp;utm_medium=bag&amp;utm_content=empty#tonight">Pray for somebody sick tonight</a></p></div>';
    $('.bag-ft', BAGD).innerHTML = BAG.length ? '<p class="bag-sub"><span>Subtotal</span><b>' + money(sum) + '</b></p>' + (window.lpBag ? lpBag(BAG, S) : '') + bagFacts() +
      '<button type="button" class="btn navy" data-checkout>Check out</button><button type="button" class="btn line" data-close>Keep shopping</button><p class="sh-small bag-note" role="status"></p>' +
      '<p class="sh-small bag-trust">' + ICONS.lock + 'Secure checkout by Fourthwall</p><p class="sh-small bag-pray">Is this for somebody sick? <a href="' + BOOK + '/pray?utm_source=label&amp;utm_medium=bag&amp;utm_content=full#tonight" target="_blank" rel="noopener">Pray for them too, free<span class="vh"> (opens beside the shop)</span></a></p>' : '';
  }
  function openBag() {
    if (!BAGD) {
      BAGD = document.createElement('dialog'); BAGD.className = 'sh-bag'; BAGD.setAttribute('aria-labelledby', 'bag-h');
      BAGD.innerHTML = '<div class="bag-hd"><h2 id="bag-h">Your bag</h2><button type="button" class="lb-x" data-close aria-label="Close the bag">' + CROSS + '</button></div><div class="bag-in"></div><div class="bag-ft"></div>';
      document.body.appendChild(BAGD);
    }
    drawBag();
    if (!BAGD.open) { try { BAGD.showModal(); } catch (e) { BAGD.setAttribute('open', ''); } }
  }
  function closeD(d) {
    if (!d || !d.open) return;
    if (d !== BAGD || REDUCE) { d.close(); return; }
    var done = function () { d.removeEventListener('animationend', done); d.classList.remove('out'); d.close(); };
    d.addEventListener('animationend', done); d.classList.add('out');
    setTimeout(function () { if (d.open) done(); }, 500);
  }
  function checkout() {
    var note = BAGD && $('.bag-note', BAGD);
    if (PART) { if (note) note.textContent = 'One moment.'; setTimeout(checkout, 200); return; } // an open offer is reckoned from the whole list
    var ok = BAG.length && BAG.every(function (l) { return UUID.test(l.v); }) && S && /^https:\/\//.test(S.shopUrl || '');
    if (!ok) { if (note) note.textContent = 'This test version shows sample products, so the checkout cannot open from here.'; return; }
    count('Check out'); outMark(Date.now());
    // Fourthwall's checkout link: variant ids and quantities only; no key, nothing about the buyer
    location.href = S.shopUrl.replace(/\/+$/, '') + '/cart/checkout?products=' + BAG.map(function (l) { return l.v + ':' + l.q; }).join(',') + (window.lpCoupon ? lpCoupon(BAG, S) : '');
  }

  // ---------- the header and footer on the shop's pages ----------
  function shopChrome() {
    var top = $('header.top'), wrap = top && $('.wrap', top); var btn = $('#sh-bagbtn'); if (!wrap || !btn) return;
    // the header stays at the top while scrolling; on narrower screens only its first row stays, and the links scroll away
    var nav = $('nav[aria-label="Site"]', wrap), below = document.createElement('div');
    below.className = 'sh-below'; top.parentNode.insertBefore(below, top.nextSibling);
    var mq = window.matchMedia ? matchMedia('(max-width: 74rem)') : null;
    function place() { if (!nav) return; if (mq && mq.matches) { if (nav.parentNode !== below) below.appendChild(nav); } else if (nav.parentNode !== wrap) wrap.insertBefore(nav, btn); hd(); }
    function hd() { document.documentElement.style.setProperty('--sh-hd', top.offsetHeight + 'px'); }
    place(); if (mq) { if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place); }
    window.addEventListener('resize', hd);
    var care = $('footer .care');
    if (care && !$('footer .shop-lines')) {
      var d = document.createElement('div'); d.className = 'shop-lines';
      d.innerHTML = '<p class="care">Nothing sold here is a promise of healing.</p><p class="care">Prices and the checkout are in US dollars. Each piece is made when you order it. Our shop partner, Fourthwall, takes the payment and posts your order to you.</p>';
      care.parentNode.insertBefore(d, care.nextSibling);
    }
    drawBag();
  }

  // ---------- what a click does ----------
  document.addEventListener('click', function (ev) {
    var t = ev.target, c = function (s) { return t.closest ? t.closest(s) : null; }, b;
    if ((b = c('[data-close]'))) { closeD(b.closest('dialog')); return; }
    if (t === BAGD || t === LB) { closeD(t); return; }
    if (c('#sh-bagbtn')) { openBag(); return; }
    if (c('[data-film-shop]')) { count('Film: to the shop'); return; }
    if ((b = c('.card-dot'))) { dotPick(b); return; }
    if ((b = c('[data-rail]'))) { var r = $('.sh-rail', b.closest('section')); if (r) r.scrollBy({ left: +b.getAttribute('data-rail') * r.clientWidth * 0.8, behavior: REDUCE ? 'auto' : 'smooth' }); return; }
    if ((b = c('[data-q]'))) { var l = BAG[+b.getAttribute('data-i')]; if (l) { l.q = Math.min(20, l.q + +b.getAttribute('data-q')); if (l.q < 1) BAG.splice(+b.getAttribute('data-i'), 1); saveBag(); drawBag(); } return; }
    if ((b = c('[data-rm]'))) { BAG.splice(+b.getAttribute('data-rm'), 1); saveBag(); drawBag(); var f = BAGD && $('.bag-in button, .bag-ft button', BAGD); if (f) f.focus(); return; }
    if (c('[data-checkout]')) { checkout(); return; }
    if ((b = c('[data-ordered]'))) { ordered(b.getAttribute('data-ordered') === 'yes'); return; }
    if ((b = c('[data-after]'))) { count('After an order: ' + b.getAttribute('data-after')); return; }
    if (c('.lb-pv')) { lbGo(-1); return; }
    if (c('.lb-nx')) { lbGo(1); return; }
    if ((b = c('[data-tell]'))) { tell(b); return; }
    if (ON_SHOP && $('.lx-grid')) {
      if ((b = c('[data-for]'))) { ev.preventDefault(); F.cat = ''; F.line = ''; setF('who', b.getAttribute('data-for'), true); return; }
      if ((b = c('[data-who]'))) { setF('who', b.getAttribute('data-who')); return; }
      if ((b = c('.lx-chip'))) { setF('cat', b.getAttribute('data-cat')); return; }
      if ((b = c('[data-cat-go]'))) { ev.preventDefault(); F.who = ''; F.line = ''; setF('cat', b.getAttribute('data-cat-go'), true); return; }
      if ((b = c('[data-line]'))) { F.who = ''; F.cat = ''; setF('line', b.getAttribute('data-line'), true); return; }
      if (c('.lx-clear')) { F.who = ''; F.cat = ''; setF('line', ''); return; }
      if (c('[data-more]')) { F.n += STEP; draw(true); return; }
    }
    // the card's picture becomes the piece page's picture (browsers with view transitions between pages)
    if ((b = c('a[data-piece-link]'))) {
      $$('[style*="pp-hero"]').forEach(function (e) { e.style.viewTransitionName = ''; });
      var im = $('.card-pic img', b); if (im && !REDUCE) im.style.viewTransitionName = 'pp-hero';
      return;
    }
    if ((b = c('[data-book]'))) { count('Book: ' + b.getAttribute('data-book')); return; }
    if (c('[data-deer]')) { deerRuns(); return; }
    if ((b = c('[data-budget]'))) { budgetShow(+b.getAttribute('data-budget')); return; }
    if ((b = c('[data-set]'))) { setIn(b.getAttribute('data-set')); return; }
    if (c('[data-course]')) { count('Course: opened from the shop'); return; }
    // every way over to the book's website is counted, by where it stands and where it goes
    if ((b = c('a[href^="' + BOOK + '"]'))) { var way = new URL(b.href), q = way.searchParams; count('Over to the book site: ' + (q.get('utm_medium') || q.get('utm_content') || 'link') + ', /' + way.pathname.split('/').slice(1, 3).join('/')); return; }
    if (!ST) return;
    if (c('[data-scan]')) { scanGo(); return; }
    if ((b = c('[data-find-pick]'))) { findPick(b.getAttribute('data-find-pick')); return; }
    if (c('[data-guide]')) { var sg = $('#lx-sizes'); if (sg) { sg.open = true; sg.scrollIntoView({ block: 'center', behavior: REDUCE ? 'auto' : 'smooth' }); $('summary', sg).focus({ preventScroll: true }); } return; }
    if (c('[data-add]')) { addToBag(); return; }
    if ((b = c('[data-tq]'))) { var ts = b.getAttribute('data-s'); ST.team[ts] = Math.max(0, Math.min(20, (ST.team[ts] || 0) + +b.getAttribute('data-tq'))); teamSum(); return; }
    if (c('[data-team-add]')) { teamAdd(); return; }
    if ((b = c('[data-z]'))) { lightbox(+b.getAttribute('data-z')); return; }
    if (c('[data-gmore]')) { ST.all = true; drawPiece('.g-z[data-z="6"]'); return; }
    if ((b = c('[data-fit]'))) { var h = GKEY[b.getAttribute('data-fit')]; if (h && h !== ST.g) switchGroup(h, '[data-fit="' + h.key + '"]'); return; }
    if ((b = c('[data-colour]'))) {
      ST.colour = b.getAttribute('data-colour'); say('');
      var ch = chosen(); if (ST.size && sizesOf(ch.p, ch.c).indexOf(ST.size) < 0) ST.size = '';
      var pi = $('.lx-gal .lx-gf img:not(.lx-was)'), old = pi && (pi.currentSrc || pi.src);
      drawPiece('[data-colour="' + ST.colour + '"]'); dye(old); return;
    }
    if ((b = c('[data-size]'))) {
      ST.size = b.getAttribute('data-size'); once('Size chosen');
      $$('[data-size]').forEach(function (e) { e.setAttribute('aria-pressed', e === b ? 'true' : 'false'); });
      var sz = $('#sh-size'); if (sz) sz.textContent = ST.size;
      say(b.getAttribute('data-out') ? 'That size is sold out at the moment. Please choose another.' : ''); setPrice(); fitDraw();
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t) return;
    if (t.id === 'lx-line') { setF('line', t.value); return; }
    if (t.id === 'lx-sort') { setF('sort', t.value); return; }
    if (t.id === 'lx-pl' && ST) { var h = GKEY[t.value]; if (h) switchGroup(h, '#lx-pl'); return; }
    if (t.id === 'sh-phone' && ST) { ST.size = t.value; say(''); setPrice(); }
  });
  document.addEventListener('toggle', function (ev) {
    if (!ST || !ev.target.classList || !ev.target.classList.contains('lx-team')) return;
    ST.teamOpen = ev.target.open; if (ST.teamOpen) once('Team: opened'); teamSum();
  }, true);
  // the back way from a piece page to the shop: its first picture shrinks back into its card (where the browser keeps the page)
  window.addEventListener('pageswap', function (e) {
    if (!ON_PIECE || REDUCE || !e.activation || !e.activation.entry) return;
    try { if (new URL(e.activation.entry.url).pathname !== '/') return; } catch (x) { return; }
    $$('[style*="pp-hero"]').forEach(function (el) { el.style.viewTransitionName = ''; });
    var g = $('.lx-gal img'); if (g) g.style.viewTransitionName = 'pp-hero';
  });
  window.addEventListener('pagereveal', function (e) {
    if (!ON_SHOP || REDUCE || !e.viewTransition || !window.navigation || !navigation.activation || !navigation.activation.from) return;
    var m = /[?&]g=([^&]+)/.exec(navigation.activation.from.url); if (!m) return;
    var im = $('.lx-grid .lx-card[data-g="' + decodeURIComponent(m[1]) + '"] .card-pic img'); if (!im) return;
    $$('[style*="pp-hero"]').forEach(function (el) { el.style.viewTransitionName = ''; });
    im.style.viewTransitionName = 'pp-hero';
    e.viewTransition.ready.catch(function () {});
    e.viewTransition.finished.then(function () { im.style.viewTransitionName = ''; }, function () { im.style.viewTransitionName = ''; });
  });
  window.addEventListener('pageshow', function (e) {
    $$('a[data-piece-link] img').forEach(function (im) { if (!e.persisted || !ON_SHOP) im.style.viewTransitionName = ''; });
    if (e.persisted) { loadBag(); drawBag(); }
  });

  // ---------- start ----------
  if (!window.fetch) return;
  // on the shop's pages, the "opens soon" words wait for the answer, so an open shop does not flash them first
  var soon = $$('[data-shop-closed]'); soon.forEach(function (e) { e.style.visibility = 'hidden'; });
  // no shop: the front page says so, and there is no bag
  function closed(shut) {
    if (PART) { // the list did not come: the page still sells what it carries. The shop is closed: nothing to buy.
      PART = false; if (!shut) return;
      S = null; $$('[data-add], .lx-team, #sh-stick').forEach(function (e) { e.remove(); });
    }
    if (S) return; var b = $('#sh-bagbtn'); if (b) b.remove(); if (ON_SHOP) { $$('[data-shop-closed]').forEach(function (e) { e.hidden = false; }); $$('[data-shop-open]').forEach(function (e) { e.hidden = true; }); } }
  function settle() { soon.forEach(function (e) { e.style.visibility = ''; }); }
  // the short list has two pictures for each colour; where the back is the third, it comes from /api/backs (never waited for longer than 0.4 seconds)
  var backs = ON_PIECE ? null : fetch('/api/backs?v=3').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
  function withBacks(s) {
    if (!s || !s.products) return s;
    function put(b) {
      s.products.forEach(function (p) { var x = b[p.id]; if (x) (p.colours || []).forEach(function (c) { if (x[c.key] && c.photos && c.photos.length === 2) c.photos.push({ src: x[c.key].src, set: x[c.key].set, kind: 'back', alt: p.name + ', the back', caption: '' }); stages(p); }); });
      return s;
    }
    // when they come late, the cards already drawn take them up
    backs.then(function (b) {
      put(b);
      $$('.lx-card[data-g^="premium-hoodie"] .card-dot[aria-pressed="true"], .lx-card[data-g$="--jesus-is-the-healer"] .card-dot[aria-pressed="true"]').forEach(function (d) {
        if (!$('.lx-inset', d.closest('.lx-card'))) dotPick(d);
      });
    });
    return Promise.race([backs, new Promise(function (ok) { setTimeout(ok, 400, {}); })]).then(put);
  }
  if ($('.gf-open')) scene(); // the gifts page is written by the server, its film included
  // a piece's page carries its own design inside it, and shows it at once
  if (ON_PIECE && window.lxOne && !ASK && $('[data-piece]')) {
    try {
      setData(window.lxOne);
      var x1 = pieceBySlug($('[data-piece]').getAttribute('data-piece')), g1 = x1 && wanted(x1);
      if (g1 && !stub(g1)) {
        PART = true; settle(); loadBag(); shopChrome();
        $$('[data-shop-closed]').forEach(function (e) { e.hidden = true; });
        $$('[data-shop-open]').forEach(function (e) { e.hidden = false; });
        piecePage($('[data-piece]'));
      } else S = null;
    } catch (e) { PART = false; S = null; if (window.console) console.error('piece', e); }
  }
  // asked for in the head of the page already (lib/shell.mjs); asked again here only if that failed
  Promise.resolve(window.lxList).then(function (s) { return s && s.products ? s : fetch('/api/shop' + '?view=list' + (ON_PIECE ? '&full=' + encodeURIComponent(path.split('/')[2]) : '') + (ASK ? '&state=' + ASK : ''), { headers: { accept: 'application/json' } }).then(function (r) { return r.json(); }); }).then(function (s) { return ON_PIECE ? s : withBacks(s); }).then(function (s) {
    settle();
    // nothing from the shop while the Fourthwall shop is closed: no link, no section, no buy button (/shop says it opens soon)
    if (!s || !s.on || s.open === false || !s.products || !s.products.length) { closed(!!s && !!s.on && s.open === false); return; } // a list that failed says on: false
    if (PART) { var was = sig(ST.g); setData(s); PART = false; freshBag(); pieceRest($('[data-piece]'), was); return; }
    setData(s);
    $$('[data-shop-closed]').forEach(function (e) { e.hidden = true; });
    $$('[data-shop-open]').forEach(function (e) { e.hidden = false; });
    var box = $('[data-shop-page]');
    if (!box && $('[data-shop-bag]')) { loadBag(); freshBag(); shopChrome(); dated(); }
    if (box) {
      loadBag(); freshBag(); shopChrome();
      if (box.hasAttribute('data-piece')) piecePage(box);
      else if (box.hasAttribute('data-piece-missing')) missing(box);
      else shopPage(box);
    }
  }).catch(function (e) { settle(); closed(); if (window.console) console.error('shop', e); });
})();
