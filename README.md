# The podcast: sources and the weekly episode

For the podcast of the book *How to Pray for the Sick and Expect a Miracle* by Graham Marsland.
This branch (`podcast-src`) holds everything needed to build the podcast pages and feed and to release one new
episode a week. The built site lives in the branch `podcast-site`, which the Vercel project `howtopray-podcast`
serves; the main site shows it at https://howtoprayforthesickandexpectamiracle.com/podcast.

Graham, 2 December 2026: *"Prepare the show and the 24 episodes for Spotify and Apple Podcasts. A new episode each
week."* (His plan for YouTube changed at 4.56 pm the same day: see below.)

## The feed

`https://howtoprayforthesickandexpectamiracle.com/podcast/feed.xml` (also served directly at
`https://howtopray-podcast.vercel.app/podcast/feed.xml`). Apple Podcasts and Spotify read this one address, so a new
episode reaches both once it is in the feed. Owner email in the feed: graham@howtoprayforthesickandexpectamiracle.com
(Graham's choice, 2 December 2026).

**YouTube never takes the feed.** Graham, 2 December 2026, 4.56 pm: "On YouTube the episodes are full length videos,
never a podcast. So do not send the feed to YouTube and do not make a podcast in YouTube Studio." Each episode becomes
a full length video, made in the podcast chat and uploaded by Graham (order, titles and words:
`claude/youtube-journey-2026-12-02.md` in the project). Every new weekly episode becomes one too.

## How a new episode is made

1. **Plan it.** `plan/lens_plan.py` holds every episode: the listener, the question, three things from the book, the
   book's prayer and the Scripture. The lenses keep turning: A, B, C … H, then A again. Episodes 25 to 32 were
   planned on 2 December 2026, each section first checked against the book in the notebook.
   Run `python3 plan/lens_plan.py`, then `python3 plan/make_covers.py <outdir>` for the covers.
2. **Make it in the notebook** (Graham's Gemini notebook, through Chrome): tick only that episode's book parts,
   Audio Overview, Deep Dive, English, Default, and paste its text from `plan/lens_episodes.json` into
   "What should the AI hosts focus on in this episode?". `notebook/page_functions.js` does this
   (`__sendLens(n, 'now')`, then `__nameNext('')` to name it "Episode N: Title"); load the episode data first
   with `window.__lens = <notebook/lens_25_32.json>`.
3. **Graham listens.** Only an episode he approves goes further. He downloads it from the notebook and attaches
   the file (the notebook's audio cannot be fetched from the workspace).
4. **Finish and queue it:** `python3 add_episode.py N <file.m4a> "<Graham's words, with the date>"`. This adds
   his opening and closing (from `voice/`), checks loudness (-16 LUFS) and peak (MP3 at or under -1 dBTP), copies
   the MP3 to `media/audio/` and marks the episode approved and queued. Commit and push this branch.
5. **Each week** the scheduled task releases the lowest-numbered queued episode:
   `python3 release_next.py --push`, then a production deployment of `podcast-site` (below).
   It releases nothing if nothing is queued (exit 3) or if an episode went out in the last five days (exit 4).

A queued episode is not on the website, in the feed or in the built covers until its week.

## Deploying podcast-site

Vercel MCP `create_deployment`, team `team_j1aE7VP1Hs5M8dmdQ752dnbg`, with
`{"name": "howtopray-podcast", "project": "prj_ydOkpTLfmSREovHTzqT4lrYd5ltd", "target": "production",
"gitSource": {"type": "github", "org": "gmarsland", "repo": "howtopray-instagram", "ref": "podcast-site"}}`.
Then check the feed at the direct address: the new episode is the first item and its MP3 answers 200.

## Files

| Path | What it is |
|---|---|
| `build.py` | builds the pages, the chooser and `feed.xml` into `out/` (`PREVIEW=1` for Graham's preview) |
| `release_next.py` | the weekly release |
| `add_episode.py`, `finish.py` | finish an approved episode and queue it |
| `episodes.json` | every episode's title, slug, lens, Scripture, description and picture |
| `site_state.json` | for each episode: approved, seconds, queued, published, and Graham's words |
| `media/audio/`, `media/covers/` | finished MP3s; covers at 400, 1000 and 3000 pixels |
| `voice/` | Graham's opening and closing, 48 kHz mono float |
| `plan/` | the episode plan, the covers script and the book outline |
| `notebook/` | the notebook helpers and the data for Episodes 25 to 32 |

The house rules for everything here: no promise of healing and no timing, no blame for anyone still sick, the face of
Jesus never shown, the two voices always named as made with artificial intelligence, and every episode heard and
approved by Graham before it can be queued.
