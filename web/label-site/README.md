# jesusisthehealer.shop

The label's own website: the shop that was at howtoprayforthesickandexpectamiracle.com/shop, moved on 23 December 2026.

- Vercel project `jesus-is-the-healer` (team `infinite-intelligence`), built from this folder.
- The pieces, prices and stock come from the book's website, `/api/shop`, passed on by `vercel.json`. The Fourthwall token stays there. **That address, `/shop-people/`, `/films/back-v1.*` and `/_vercel/image` on the book's website must keep working.**
- `public/shop-ui.js` draws the shop. `lib/shell.mjs` is the head, header and footer. `api/piece.mjs` gives each piece its title and picture for shared links.
- `build.mjs` writes the front page and copies the photographs and the film. Nothing here is a key.
- The checkout is Fourthwall's, on shop.howtoprayforthesickandexpectamiracle.com.
