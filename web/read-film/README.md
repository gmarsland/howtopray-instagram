# web/read-film: the book opens on /read

One short film, five seconds, without sound, in two shapes (1600 x 900 for wide screens, 900 x 1600 for phones). Night; the lamp comes on; the film waits on the closed book. When the visitor scrolls, or presses "Open the book", the cover and the first pages turn, as in the real hardcover, and it rests on "A Word Before We Begin". While the visitor reads it becomes morning in the room.

- `step.mjs`: `export default (get, root)`. Run it after every other step that writes `public/read.html`. It takes out the old room and the drawn book, and writes `/films/read-film-v1/`.
- The page is whole without the film: still pictures stand under it. Less motion, no script: the open book, still. Saved data or a slow line: picture over picture, no film.
- "Hear Graham read it" and the place that the phone keeps are in `read.js`, which is not touched.
- The pictures are drawn in Blender from the real cover and the real first pages. No generated pictures, no people. `maker/` has the scripts.
- A changed film gets a new name (`-v2`) and a new folder, never the same name: the files are kept by browsers for a long time.
- To go back: take the step out.
- Tested in Chromium at 320 (letters twice as large), 360, 375, 390 (letters half as large again), 430, 820, 844 x 390 and 1366 wide, with less motion and without script. Not tested: a real phone, Safari.
