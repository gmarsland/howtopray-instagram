# Full length videos for YouTube (2 December 2026)

Graham, 2 December 2026, 4.56 pm: "On YouTube the episodes are full length videos, never a podcast." Order, titles and
words: `claude/youtube-journey-2026-12-02.md` in the project (22, 17 and 16 first).

- `make_b.py N`: version (b), the finished episode's sound over its cover. The cover reads FULL LENGTH instead of
  THE PODCAST; the last 20 seconds show the address in the middle 640 pixels, so the end screen boxes fit at the sides.
  Also writes a 1280 x 720 thumbnail.
- `make_a.py N <notebook video>`: version (a), the notebook's own Video Overview (Explainer, from the episode's
  chapter and instruction, plus one line asking that Jesus' face never be shown and no healing shown as real), with
  Graham's opening over the cover, his closing over the cover and then the end card. Writes a frame every 2 seconds
  for the frame-by-frame check.

Both were written in a workspace where the finished WAVs, covers and recordings lived under /home/claude; point the
paths at this branch (`voice/`, `media/`, `plan/make_covers.py`) to run them elsewhere.
