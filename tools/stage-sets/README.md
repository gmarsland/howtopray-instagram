# Stage sets behind the shop's plain pictures (24 December 2026)

Made in Blender (`pip install bpy`), without an image model and without credits. The real product picture is never redrawn.

- `stage.py jobs.json 1`: the sets behind the clothes. One job is one picture: name `piece|colour|back or front`. The shadow has the shape of the piece (`sil/`).
- `gift.py`: the sets behind the gifts (rail, bench, tiles, garden, table).
- `pzm.py`, `pzp.py`, `pzr.py`, `co.py`: the puzzles and the white coaster, cut from their old cream or grey ground and laid on a table of their own.

The scripts were run in `/tmp/b` and name that folder. Results go to `web/label-site/public/sets`; then `node lib/sets.build.mjs`. The shop puts them in place in `web/label-site/lib/stage.mjs`.
Files in `/sets` are kept by browsers for a year: a changed picture needs a new name.
