# New pages for people who know someone who is sick

- `night/` is /night, the 2 am prayer. `build.py` puts the words and the voice's loudness from `2am.json` into `night.src.html`. The voice is Graham Marsland's own, from his audiobook.
- `hand/` is /hand, "Put your hand here".
- `evening/` is /evening, tonight’s prayer. The calendar buttons put the same prayers in a phone’s own calendar. Graham approved the 30 prayers on 23 December 2026; a changed or new one needs his yes again. `build.py` holds the 30 prayers and reads the verses from the Berean Standard Bible file.
- `healings/` is /healings, twelve people who asked Jesus for someone else. `stories.py` holds the words; `build.py` draws the town, checks every quotation against the Berean Standard Bible file and writes the page. The voice pieces are cut from Graham Marsland's own audiobook.
- `hardest/` is /hardest, one question with six answers, and `api-hardest.js`, which counts them (it is api/hardest.js on the website). `stories.py` holds the words; `build.py` checks every quotation and writes the page.
- `link/` holds the pictures shown when a page is shared.
- `build-step.mjs` is the last step of the website's build. It reads these files at one fixed commit and checks each one.

To change a page: change the source, run its `build.py`, commit, then put the new commit and SHA-1 numbers in `build-step.mjs`.
