# Podcast episode pages: a change waiting for the branch podcast-src

`build-py.patch` and `words/` are the change to `build.py` on the branch `podcast-src` that made the live episode pages of 23 December 2026 (every word to read, the chapters and verses, the Apple, Spotify and YouTube buttons, the church kit, the visitor counter). It also carries the line about the whole book on Spotify in every episode's notes and in the show's description (24 December 2026). It also has the slow light on the covers and aria-current on the chosen listener. It also has the foot of the rest of the website (copied from /films) and one clear next step after each episode. The live build itself is commit 0c81084.

At the next episode release, in a clone of `podcast-src` and before `release_next.py`: `git apply` the patch if build.py does not contain "Read the whole conversation", copy `words/` into the clone, and commit both. Without this, a release takes the new pages down.
