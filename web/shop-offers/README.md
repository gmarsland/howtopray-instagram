# Tell me when an offer opens

The email side of the short offers in the shop. Files here go to the book's website (Vercel project how-to-pray-for-the-sick) at build:
`lib-offers.js` to `lib/offers.js`, `api-offers.js` to `api/offers.js`, `api-offers-send.js` to `api/offers-send.js`. `shop-offers.mjs` changes the two sign-up files and /privacy.
`test.mjs` tries it all without Resend: put it beside `api/` and `lib/` with the site's own `lib/util.js` and `lib/resend.js`, then `node test.mjs`.
