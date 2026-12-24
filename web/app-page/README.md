# The app's own page: /the-app

One idea: the page is the app. It begins at two in the morning and ends in the light. The film is first and opens full screen.

- `make.mjs` holds the words and writes `page.html`. `files/app.css` is the look, `files/app.js` is what moves.
- `step.mjs` puts it all in the website, last in the build. `files.json` lists every file with its sha1: `node list.mjs` after any change.
- The website reads one fixed commit through `scripts/app-page-load.mjs`. Never remove a commit named in website-launch.md.
- Files are served from `/films/app-v1/` and kept a year by browsers. A changed film or picture needs a new name; for app.css and app.js raise the number after `?`.
