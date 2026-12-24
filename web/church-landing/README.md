# The church landing page (24 December 2026)

`/church` sells the app to churches in Australia, New Zealand and the United States (each in its own dollars; a link can choose with ?c=au, ?c=nz or ?c=us), and a church reserves its place. No money is taken.

- `api-church-year.js` becomes `api/church-year.js`. It needs no new setting: it uses the email key, `REPLY_TO` and the brake (`lib/brake.js`) that the site already has. On a test version it sends nothing.
- `files/film.json` ({"mp4","poster","says","words"}), when it is there, puts a film under the first screen; add it to the list in the loader.
- `step.mjs` puts the page together on the finished files. `files/` holds the words, the style, the script and the pictures.
- Never remove a commit that the website's `scripts/church-landing-load.mjs` names.
