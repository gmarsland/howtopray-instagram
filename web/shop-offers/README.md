# Tell me when an offer opens

The email side of the short offers in the shop. Files here go to the book's website (Vercel project how-to-pray-for-the-sick) at build:
`lib-offers.js` to `lib/offers.js`, `lib-brake.js` to `lib/brake.js`, `api-offers.js` to `api/offers.js`, `api-offers-send.js` to `api/offers-send.js`. `shop-offers.mjs` changes the two sign-up files and /privacy.
`test.mjs` tries it all without Resend: put it beside `api/` and `lib/` with the site's own `lib/util.js` and `lib/resend.js`, and a stand-in `@vercel/blob`, then `node test.mjs`.

A sign-up is refused unless it comes from the shop. Asks are counted in the private Blob store: 3 an hour for one visitor, 20 an hour and 60 a day for everyone. The free book's form and the forty days' form refuse other websites and more than 20 an hour from one visitor.

The test never touches the real server. Never send a test from outside it to an invented address: the live server would write to that address.
