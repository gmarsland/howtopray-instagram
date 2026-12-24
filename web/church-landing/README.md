# The church landing page (24 December 2026)

`/church` sells the app to churches in Australia, New Zealand and the United States (each in its own dollars; a link can choose with ?c=au, ?c=nz or ?c=us), and a church reserves its place. No money is taken.

- `api-church-year.js` becomes `api/church-year.js`. It needs no new setting: it uses the email key, `REPLY_TO` and the brake (`lib/brake.js`) that the site already has. On a test version it sends nothing.
- `files/film.json` ({"mp4","poster","says","words": [lines]}), with `files/church-film.mp4` and `files/church-film.webp`, puts the film under the first screen. All three go in the list in the loader. They are not in this repository until Graham has said yes to the film, because the repository is public. Nothing of the film is downloaded before a visitor presses play.
- `step.mjs` puts the page together on the finished files. `files/` holds the words, the style, the script and the pictures.
- Never remove a commit that the website's `scripts/church-landing-load.mjs` names.
- `/church/gift` is the page a church's people open for the book and the course (`files/gift.html`, `files/gift.js`). `/church/gift#example` shows it for a church that is made up. `node make-gift.mjs '{"church":"..."}'` makes a church's code and adds its locked box to `files/gifts.json`; then release. The code is printed once: put it in the email to the church, never in this repository, which is public. The app's own code is another one, and neither opens the other.
- The small moving details begin with `lv-`, and run only where motion is welcome. Do not point out the hidden ones, on the page or in posts.
