# New pages for people who know someone who is sick

- `night/` is /night, the 2 am prayer. `build.py` puts the words and the voice's loudness from `2am.json` into `night.src.html`. The voice is Graham Marsland's own, from his audiobook.
- `hand/` is /hand, "Put your hand here".
- `evening/` is /evening, tonight's prayer, and the calendar files. `build.py` holds the 30 prayers and reads the verses from the Berean Standard Bible file.
- `link/` holds the pictures shown when a page is shared.
- `build-step.mjs` is the last step of the website's build. It reads these files at one fixed commit and checks each one.

To change a page: change the source, run its `build.py`, commit, then put the new commit and SHA-1 numbers in `build-step.mjs`.
