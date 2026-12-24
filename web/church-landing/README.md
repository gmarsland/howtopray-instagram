# The church landing page (24 December 2026)

`/church` sells the app to churches in Australia, New Zealand and the United States (each in its own dollars; a link can choose with ?c=au, ?c=nz or ?c=us), and a church reserves its place or, in Australia, orders and pays on `/church/order`.

- `api-church-year.js` becomes `api/church-year.js`. It needs no new setting: it uses the email key, `REPLY_TO` and the brake (`lib/brake.js`) that the site already has. On a test version it sends nothing.
- The film under the first screen: `film.json` ({"mp4","poster","says","words": [lines]}), `church-film.mp4` and `church-film.webp`. This repository is public, so they are here only locked, in `locked/` (AES-256-GCM: 12 bytes of start value, 16 bytes of seal, then the file). The key is in the loader, in the website's private build, and never here. Without the key the page is built without the film. To take the film away: take the key out of the loader and release. Nothing of the film is downloaded before a visitor presses play.
- `step.mjs` puts the page together on the finished files. `files/` holds the words, the style, the script and the pictures.
- Never remove a commit that the website's `scripts/church-landing-load.mjs` names.
- `/church/gift` is the page a church's people open for the book and the course (`files/gift.html`, `files/gift.js`). `/church/gift#example` shows it for a church that is made up. `node make-gift.mjs '{"church":"..."}'` makes a church's code and adds its locked box to `files/gifts.json`; then release. The code is printed once: put it in the email to the church, never in this repository, which is public. The app's own code is another one, and neither opens the other.
- The small moving details begin with `lv-`, and run only where motion is welcome. Do not point out the hidden ones, on the page or in posts.

## The page since 24 December 2026, second part
One night in a church, until morning. Order: film, Lois (`#see`), the sign (`#sign`), the offer strip, Sunday to "He knows" (`#app`), what each person receives (`#gets`, `#course`), the price on a paper roll (`#price`), pray into it first (`#pray`), reserve and all promises (`#yes`), free for everyone (`#free`), pass it on (`#share`), questions (`#book`), the pastor at the door.
- New scenes in `files/scenes/`: qr, kitchen, hospital, get, money, turn, duel, lock. Each plays once, without sound, when it is on the screen. All lettering in them (the church's name, the code, the lit sign, the paper roll) is real text or drawing laid over the film.
- The code on the church screen is a real one and opens /church.
- Nobody's name or number is asked for when the page is passed on. The visitor sends it from their own phone.
- Never say or hint that God wants a church to buy. "Yes, no and not now are all good answers."

## Orders, since 25 December 2026
- `/church/order` (`files/order.*`), `api-church-order.js` (the address `/api/church-order`) and `lib-church-order.js` (prices, days, Stripe, the letters). `terms.js` holds the words of the order. A church in Australia pays on Stripe's own page. New Zealand and the United States reserve.
- The price is worked out on the server. The days are in `lib-church-order.js`: 25% less until 1 January 2027, 7 pm Melbourne; the page closes to orders at the end of 31 January 2027.
- To stop the sale at once: `CHURCH_ORDERS=off` in Vercel, then a new build. Reserving goes on.
- Our letter is always the tax invoice. Stripe's paper is the receipt. GST is a line of its own, because the key may not write tax rates; if it may one day, the code uses Stripe's own way.
- Money back: a credit note on the invoice in Stripe, or a plain refund when there is no invoice.
- To try an order without cost: on a test version only, with the reference "NO COST TEST". The live site refuses it.
- Tests: `node --test test/order.test.mjs` with `SITE_COPY` set to a copy of the finished site.
- `/church/leaders` is one page to print. `/church/app/try.htm` is the walk through the app; `make-try.mjs` makes it. It ends in .htm so that later build steps leave it alone.
- The thirteen films for the church screen are at `/church#screen`.
