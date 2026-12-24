# The app's own page: /the-app

One idea: the page is the app. It begins at two in the morning and ends in the light. The film is first and opens full screen.

- `make.mjs` holds the words and writes the page twice: `page.html` while the app opens soon, `open.html` for when it is open to people who are invited. (The words for the day when every adult can join, with the films that say "open now", are in commit d7ba9876.) The loader chooses: its last line passes `true` as the third argument for `open.html`. `files/app.css` is the look, `files/app.js` is what moves.
- `step.mjs` puts it all in the website, last in the build. `files.json` lists every file with its sha1: `node list.mjs` after any change.
- The website reads one fixed commit through `scripts/app-page-load.mjs`. Never remove a commit named in website-launch.md.
- Files are served from `/films/app-v1/` and kept a year by browsers. A changed film or picture needs a new name; for app.css and app.js raise the number after `?`.
