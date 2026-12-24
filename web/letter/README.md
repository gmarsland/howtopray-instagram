# The letter with a little film

On /send a person may add a film of five seconds. The friend opens it like a sealed letter at /for-you/<letter>/<film>#<first name>. A sender may add their own name too (#to=...&from=...). Names stand only after the #.

- `src/` is what a person edits: `clips.json` (the films and their words), `who.json` (which film for whom), the page, the styles and the scripts. `src/build.mjs` makes `public/` and `parts.json`.
- `step.mjs` puts the letters under /for-you and one line on /send. It runs in the website's build after the step that makes /send.
- `files.json` holds the sha1 of each file. The build reads one fixed commit and stops if a file differs.
