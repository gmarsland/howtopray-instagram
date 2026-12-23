# howtopray-instagram

Posts for the Instagram account **howtoprayforthesick** and the YouTube channel **How to Pray for the Sick and Expect a Miracle** (Graham Marsland), and the one log of how each did. Buffer publishes the posts and fetches each picture and video from this repository, so **never move, rename or delete a file under `media/`** once it has been scheduled.

## Accounts

| What | Value |
|---|---|
| Buffer organisation | "My organization", `6b071ecb19a2723798376b26` (Free plan: at most 10 scheduled posts **per channel**, so Instagram and YouTube each have their own 10; checked on Buffer's pricing page, 2 December 2026) |
| Buffer channel: Instagram | howtoprayforthesick (professional), `6b0720e88541f09ecba09267` |
| Buffer channel: YouTube | How to Pray for the Sick and Expect a Miracle, `6b0fae7a8541f09ecb173d79` (connected by Graham, 2 December 2026) |
| Buffer time zone | Australia/Melbourne (the Buffer account's zone). **The posting slots are US Eastern time (America/New_York)**: work out each `dueAt` from the Eastern time with Python `zoneinfo`, so daylight saving in either country is handled; any correct offset is accepted by Buffer |
| Website | howtoprayforthesickandexpectamiracle.com, Vercel team "Infinite Intelligence" `team_j1aE7VP1Hs5M8dmdQ752dnbg` |
| Picture addresses | `https://raw.githubusercontent.com/gmarsland/howtopray-instagram/main/<path>` |

## What Graham decided (25 and 26 November 2026)

1. **(Since 23 December 2026: one Reel a day and no new Stories; see "Changed on 23 December 2026".)** **Two posts a day for a US audience, both at 08:00 US Eastern time (America/New_York), every day** (Graham, 26 November 2026: "I'd rather they get it at 8 a.m. on their way to work ... just pick one time zone and we'll stick to that ... the biggest"). Eastern time holds about 47% of Americans, the most of any US zone. The Story and the feed post go out together at 08:00 Eastern: 07:00 Central, 05:00 Pacific, and 00:00 (midnight, the next day) in Melbourne while both countries keep their current clocks. More only when the numbers show it helps (see "When to change"), and never more than three a day without Graham's say.
   - Why these numbers (research, 26 November 2026): Buffer's study of 2.1 million posts found reach per post about 12% higher at 3 to 5 feed posts a week than at 1 to 2, 18% higher at 6 to 9 and 24% higher at 10 or more, with follower growth rising the same way; so one feed post every day (7 a week). Stories mostly reach people who already follow, so one a day until the account has followers. The 2026 timing studies disagree (Buffer: Thursday 9 am, Wednesday 12 pm and 6 pm; Metricool: 8 pm Monday and Tuesday; Later: 5 am); Graham has fixed the time at 08:00 Eastern.
   - **A second Story a day** (also 08:00 Eastern: the day's feed picture with the prayer link) once the account passes 200 followers, because Stories are seen by followers.
2. **Nothing posts until the website is live.**
3. **Scripture posts and wording Graham has approved go out by themselves.** The five prayer cards are approved as written. **Any new prayer in Graham's voice is saved only as a Buffer draft, for his OK.** Never schedule one.
4. Remember what works and lean towards it.
5. **Video first** (Graham, 2 December 2026, 3.49 pm: "the instagram strategy needs to be video first, with some posts scattered every 5-6 videos", and "we can use audio from the audiobook for the videos"). The daily feed post is a **Reel**; about one in every six feed posts is a **still** (a picture in one of the layouts, or a prayer-card carousel). Never more than six Reels in a row without a still, and never two stills in a row while Reels are waiting.
   - Why: on 2 December every queued picture had reached 1 or 2 people, while Graham's own Reel reached 129. Reels reach two to three times more non-followers than pictures.
   - **Graham's voice only from his own audiobook recordings**, cut whole from the finished files. Never change, patch, imitate or synthesise his voice (the audiobook's standing rule). The audiobook audio itself never goes in this repository; only the finished Reels do.
6. **Variety** (Graham, 2 December 2026: "genuine variety in style and layout so its not boring", and at 4.38 pm: "never the same series or layout two days running, and never the same verse twice in thirty days. At most one Short a day"). Eight layouts, all in the brand colours and typefaces: classic, paper, headline, dawn, split, highlight, arch, modern (`tools/layouts.py`). Four series: **verse** (a Scripture Graham reads, from audiobook file 19), **stand** ("Stand on this", one per chapter), **book** ("From the book": a passage of one to three minutes answering one question) and **still** (a picture or prayer-card carousel). No two days in a row have the same series or the same feed layout; no verse twice in 30 days (counting every verse a post shows, Stories included); a day's Story never has the same layout as that day's feed post or the Story before.
7. **YouTube beside Instagram** (Graham, 2 December 2026, 4.38 pm). Every Reel in Graham's voice also goes to YouTube as a **Short on the same day**, through Buffer: at most one Short a day, none on still days.
   - **Title** at most 100 characters. **Description** carries "Jesus is the healer.", "Keep seeing your doctor." and the address `HowToPrayForTheSickAndExpectAMiracle.com`. **Audience:** not made for kids. Category 22 (People and Blogs); a film is category 1.
   - **AI use: No** for Graham's own voice, cut whole and never changed, with words and our own art. **Yes** on both YouTube and Instagram if a video ever has a realistic picture made by AI (every film).
   - **The series, in order:** the verse videos from file 19; the fourteen "Stand on this" chapter videos (`plan/stand.json`); "From the book" (`plan/book.json`), starting with the eight answers on the podcast page. Each passage is read against the rules before use: no promise of healing, nobody blamed, nothing that could be heard as telling anyone to stop treatment.
   - **The long video:** Chapter One read by Graham, words on screen, 16:9, which **Graham uploads himself** (not through Buffer).
   - **The journey** (Graham, 2 December 2026, 4.56 pm; the order is in the project doc `claude/youtube-journey-2026-12-02.md`): on YouTube each film is followed by its own full length video (a podcast episode, **never called a podcast on YouTube**), then the next film, and every one leads to the free prayer and then the book. Films and full length videos are uploaded by Graham; the planning chat sets their end screens and playlists. **Never book a film's full length video, or anything with another voice, through Buffer: Graham's voice is the only voice in the Reels and Shorts.**
   - **Related video on each Short** (a link in a Short's description cannot be clicked): the film or full length video whose story or question matches it best. Each Reel item's `youtube.related.best` lists them, best first; use the first that is on the channel. Until any of them is up, use `youtube.related.until_then`: film 3, "In the name of Jesus", https://youtu.be/PBH1Pfe7t-o (the Chapter One long video, once it exists, where it is listed).
   - **The films on YouTube** (Graham, 2 December 2026, 5.45 pm: the first copies were replaced by versions that end on a plain card, and **the old links bRTe4Wng3E4, DEcSwowYJdI and 2_x_06qNLE4 no longer play; never use them**). Film 1, "I am willing": https://youtu.be/F94MlEUQmN4. Film 2, "Daughter": https://youtu.be/5osmNP008wc. Film 3, "In the name of Jesus": https://youtu.be/PBH1Pfe7t-o. The record is the project doc `claude/films-youtube-links.md`. Buffer cannot set a related video: it is set in YouTube Studio on each published Short (Details, Related video) by the planning chat. So the daily run lists, in its summary, each Short published since the last run with the related video to give it.
   - **Films:** (since 23 December 2026 they no longer need naming; see "Changed on 23 December 2026") each goes out only when Graham names it, as a Reel and a Short, with AI use Yes on both. The films were renumbered on 2 December 2026: "In the name of Jesus" is now **film 3** (named for Buffer that day), "My father asked" is film 7.
   - **Film clips as Shorts** (Graham, 22 December 2026, in a chat: "Can you cut the youtube videos that we made so far into shorts", then "and post these". Asked how, he chose several clips per film, posted sooner in place of planned Shorts, and Instagram Reels too for the films not yet on Instagram, on the same day as their Shorts). Each clip is a stretch of a film's upright version followed by the film's own closing words over its card, headed "Jesus is the healer." (`tools/film_clips.py`, files in `media/films/clips/`). The rules for the daily task:
     - Queue items with `kind: "short"` and `channels: ["youtube"]` are YouTube only. They are **booked by hand in the chat**; the daily task never books, moves or retries them, and only records them when it reconciles.
     - On a clip's day, the planned Reel has `youtube_replaced` in place of `youtube`: book that Reel and its Story on Instagram as usual, and **book no Short for it**.
     - A clip Short counts as "the Short before" in the 24 hours 15 minutes rule.
     - A film Reel item (`kind: "reel"`, `channels: ["instagram"]`, with `time_eastern`) is a second feed post on its day, at that Eastern time, AI use Yes, with no Short. It counts towards the three a day.
     - The related video for each clip is the film it comes from (its queue item's `youtube.related`).

## Changed on 23 December 2026 (where another part of this file differs, this part wins)

From the daily task's own instructions, which Graham's "nothing needs his approval" of 22 December 2026 stands behind, and the project's plan (`plan/growth-plan.md` and `plan/agent-rules.md` in the project files, read first on every run).

- **The goal is followers.** Book, in this order: Bible story films, single verses Graham reads, and "Stand on this". **Book no new "From the book" passages and no new Instagram Stories** unless the week's orders say otherwise. Posts already booked stay.
- **One Reel a day on Instagram at 08:00 US Eastern, and the same video as a Short on YouTube.** An empty day takes the next unbooked verse or "Stand on this" video, the held ones included, inside the 30-day verse rule and the rule on series and layouts.
- **The films no longer need naming one by one.** Only films already public on Graham's YouTube channel, at most two film posts a week, never the same cut twice, AI use Yes on both channels. "My father asked", "Carried" and "He saw me" are not to be posted yet (growth plan). Never Brian's video.
- **Three other kinds of Reel are in the queue:** `story-film` (the healing stories in a paper world, with Graham's own audiobook voice; AI use Yes; a series of its own, which this task does not count in the two film posts a week), `advertisement` (the book and the shop; AI use Yes) and `bible-story` (a short Bible story Graham reads; AI use No). Items with `words_source` were made by another thread: read that file again just before booking, and copy any change into the queue. Their video or picture is already in Buffer: attach `media[].buffer_asset`.
- **Titles** are the words a worried person would type or feel, and the first line of the caption is that same thought. Close with one simple step: the free prayer, or follow for a healing Scripture each day. Never bait.
- **Title test, 28 December to 26 January:** verse readings take a question and a moment title in turn. Titles are already in the queue; how to decide is in `plan/posts/youtube-titles/titles.md` (project files).
- **One book post a week** on Instagram, in the book's own words, on top of the daily Reel. The first is 26 December, 18:00 Eastern.
- **Long videos never go through Buffer.** Another thread uploads them in YouTube Studio.
- **Learn every day:** views, reach and watch time once a post is 48 hours old. On Mondays, the best three, the weakest three and what changes, here in `log/learning.md` and in the project file `instagram-results-log.md`; then make the change. When fewer than ten days of good videos are left, write "Videos needed: <how many, and which kind did best>" at the top of that project file.
- **Leave Graham no tasks.** Message him only if a channel is disconnected or something needs his own hand.

## The rules every post keeps

These come from the project's lens (`claude/launch-plan-summary.md`) and Instagram's own rules.

1. **True.** Every verse is checked word for word against the Berean Standard Bible (BSB) before it goes in `bank/verse_bank.json`, from a page that labels the text as BSB: biblestudytools.com/bsb, heartlight.org, or the "Berean Standard Bible" line on biblehub.com. Record the source. If a part of a verse is used, the reference says "From". If the wording cannot be confirmed, the verse is not used.
2. **Checked.** Nothing says anyone was healed. Healing is confirmed only by a doctor, and these posts never describe a person's healing.
3. **Glory to Jesus.** Scripture is the picture. No boasting about followers or numbers.
4. **Freely given.** Each post is whole: the whole verse or passage used, the whole prayer.
5. **Loves the person.** "Keep seeing your doctor." in every caption. No blame for anyone still sick.
6. **No pressure.** No promise of a result or a date. No "Type Amen", "Share if", "Do not scroll", or "follow for part two". At most five hashtags.
7. **Only what is in `plan/queue.json`,** on either channel. Never post Brian's video, a film that is not already public on Graham's YouTube channel, or anything else. Films carry `isAiGenerated: true` on both channels. Never use `shareNow` or `shareNext`; schedule with `customScheduled` and a `dueAt`. Never edit or delete a post that has already gone out.
8. **Captions in Graham's voice:** no contractions and no abbreviations.

Every feed item in `plan/queue.json` already carries its caption, and every Reel item its `youtube` title and description, written by `tools/youtube_text.py` and the batch script; use them as they are. A "Stand on this" caption gives the chapter's statement, the verse, "From Chapter <n> of my book … read by me"; a "From the book" caption gives the question, a short exact line from the passage and "If you are still sick, you are not to blame."

### Caption for a verse post (a Reel uses the same, with "Listen, then read it aloud yourself. It is what God has said." in place of "Read it aloud. It is what God has said.")

```
<Title>.

“<verse>” (<reference>)

Read it aloud. It is what God has said.

There is a free prayer for tonight at the link in my profile. Keep seeing your doctor.

<five hashtags: see "Hashtags" below>
```

### Hashtags (set 26 November 2026, at Graham's request: "for maximum impact")
Instagram allows five. They do not widen reach (Mosseri); they tell Instagram what the post is about and help it appear in hashtag search. So every post gets five chosen for that post, never one block pasted on every post:
1. `#HowToPrayForTheSick` first on every post: the account's own tag, so one tap shows everything.
2. Two for the kind of post: prayer cards `#PrayerForHealing #HealingPrayer`; single verses `#HealingScripture #BibleVerse`.
3. Two for that post's topic, words a person would really search, for example `#JesusHeals`, `#GodHeals`, `#ByHisStripes`, `#JehovahRapha`, `#PrayForTheSick`, `#LayingOnOfHands`, `#WordOfGod`, `#Psalms`, `#PraiseGod`, `#TheCross`, `#HolySpirit`, `#HowToPray`, `#ChristianEncouragement`.
Write each tag in capitals at the start of each word (screen readers read them better). No tag that claims a healing (`#Healed`, `#Miracle`, `#Testimony`) unless Graham approves that post. No duplicates. Exactly five.

A Story has no caption. It carries a link sticker to `https://howtoprayforthesickandexpectamiracle.com/pray?utm_source=instagram&utm_medium=story`.

## The daily run (what the scheduled task does, in order)

(Rebuilt for Instagram and YouTube by the setup chat, 2 December 2026, evening. Every queue item from 6 December has a `day`: its New York date, planned by the variety rules.)

1. **Get the repository.** Attach `gmarsland/howtopray-instagram` with push access and clone it. Read this file.
2. **Is the website live?** Call Vercel `get_domain_config` for the domain with the team ID. Live means `misconfigured` is false. If it is not live, add a dated line to `log/learning.md`, push, and stop. Schedule nothing.
   Then check the Story link still lands on the prayer: Vercel `list_deployments` (project `how-to-pray-for-the-sick`, target production, state READY, limit 1), then `web_fetch_vercel_url` on that deployment's URL with path `/pray`. The page must answer 200 and contain both `id='pray'` and `data-pick='me'` (the "Pray now" page with the For me and For someone else buttons). If it does not, schedule no Stories, schedule feed posts only, and tell Graham. (26 November 2026: the website was rebuilt at 10.55 am and the free prayer moved to its own page, `/pray`, which opens on "Pray now"; the Story link changed from `/#for-you` to `/pray` that day.)
3. **Reconcile.** `list_posts` for both channels (scheduled, sent, error, draft). Bring `log/scheduled.json` up to date (queue id, Buffer post id, due time, status). If a post failed, note why in `log/learning.md` and do not retry it more than once.
4. **Learn (first run of each day only).** One log for both channels (Graham: "what each reached, read weekly, and what changes as a result"). For every sent post at least 48 hours old with no row in `log/results.csv`, call `get_post` with `includeMetrics: true` and add a row with its `channel` (YouTube gives views; put them in `impressions`). Then rewrite the "Latest" section of `log/learning.md`: posts so far on each channel; average reach (or views) per post by channel, series, kind and layout, and by topic; the best and weakest three on each channel; the trend in reach per feed post and per Short (last 14 days against the 14 before). **On Mondays, read it as a week** and write under "Changes made" what changes as a result (or "no change" and why).
5. **Change only by these rules, one change at a time, and write each change and its reason in `log/learning.md`:**
   - Video first is Graham's decision (point 5 above); do not change the mix of Reels and stills. After 10 sent Reels, report in the Monday summary how Reels compare with stills on reach, shares and saves, and which layouts did best.
   - Topics: move unscheduled posts whose topic is like the best three earlier in the queue.
   - Times: fixed at 08:00 Eastern by Graham on 26 November 2026. Do not test or change the time. If the numbers suggest another time would do better, say so in the Monday summary and let Graham decide.
   - **Three a day:** propose a second daily feed post to Graham in the Monday summary (he chooses its time) when the last 14 days' average reach per feed post is at least that of the 14 days before, and the unscheduled queue holds at least 10 days of material. Never more than three a day.
6. **Top up Buffer.** Keep no more than 9 posts scheduled **on each channel**. Take the next unbooked items from `plan/queue.json` in order, **skipping any with `"held": true`** (they wait for the next plan). Book each at **08:00 US Eastern time on its `day`** (the feed post at 08:00; the Short at 08:00 or a little later, by the 24 hours 15 minutes rule under "YouTube, Short"). If a `day` has already passed, move it and every later unbooked day on by the same number of days, so the order, and with it the variety and 30-day rules, still hold; write the shift in `log/learning.md`. Check that each picture or .mp4 is committed on `main` first (or, for an item with `buffer_asset`, that Buffer lists the asset as ready). Record each booking in `log/scheduled.json` with its `channel`.
   - **Instagram, Story** (`kind: "story"`): `create_post` with `schedulingType: automatic`, `mode: customScheduled`, the `dueAt`, the image with its alt text, `metadata.instagram` `{type: "story", shouldShareToFeed: false, link: <link>}`.
   - **Instagram, Reel** (`kind: "reel"`): `assets: [{"video": {"url": <media[0].url>, "metadata": {"thumbnailOffset": <media[0].cover_offset_ms>}}}]`, the caption, `metadata.instagram` `{type: "reel", shouldShareToFeed: true, isAiGenerated: <ai>}`.
   - **Instagram, still** (`kind: "verse"` or `"carousel"`): every image with its alt text, the caption, `metadata.instagram` `{type: "post", shouldShareToFeed: true}`.
   - **YouTube, Short:** for every feed item with a `youtube` field, the same day and time, on channel `6b0fae7a8541f09ecb173d79`: `text` = `youtube.description`, `assets: [{"video": {"url": <media[0].url>}}]` (no thumbnail offset on YouTube), `metadata.youtube` `{type: "short", title: youtube.title, categoryId: youtube.categoryId, madeForKids: false, isAiGenerated: youtube.isAiGenerated, privacy: "public", notifySubscribers: true}`. Never more than one Short a day. **Leave at least 24 hours 15 minutes between Shorts** (growth chat, 21 December 2026): since 15 December Buffer has refused every Short due less than 24 hours after the last one went out (15, 17 and 19 December), and Buffer sends a few minutes late, so a fixed 08:00 fails every second day. So a Short's `dueAt` is 08:00 US Eastern on its day, or 24 hours 15 minutes after the `dueAt` of the Short before it, whichever is later. After a day with no Short it goes back to 08:00 by itself. This is for YouTube only: Instagram stays at 08:00 exactly. It ends when Buffer lifts the limit or Graham moves to a paid plan. **Book a Short only when its Reel is booked on Instagram** (in the same run or before), not days ahead of it (daily task, 9 December 2026: on 8 December the Mark 16:18 Short went out without its Reel after four days of runs left no trace; see `log/learning.md`, "Changes made").
   - **Media by asset id** (daily task, 14 December 2026: Buffer's `create_post` now attaches media by id). Upload each picture or video first with `upload_asset` and its raw.githubusercontent.com address (`url`), then attach `{"video": {"id": <asset id>, "metadata": {...}}}` or `{"image": {"id": <asset id>, "metadata": {"altText": ...}}}` in place of the `url` forms above. One upload serves both a Reel and its Short.
   - **Items with `buffer_draft_ids`** (the Mark 16:18 Reel and its Story, kept as Buffer drafts since 2 December): book them by `edit_post` on that draft with `mode: customScheduled`, the `dueAt`, `saveToDraft: false` (without it the post stays a draft; found 4 December 2026) and, for the Story, its new picture from the queue (`assets` with alt text), instead of creating a new post. Check that the result says `status: "scheduled"`.
7. **Keep the queue full.**
   - **Eight new Reels on 13, 18, 20, 21, 23, 24, 25 and 27 January 2027** (Weekly videos, 23 December 2026; `plan/weekly-2026-12-23.json`, made by `tools/series.py` and `tools/phrase_video.py`): four verses and four of a fifth series, **bible-story** (a short Bible story Graham reads, whole, from the chapters). They have no Story, and they leave free the days given to the story films and picture sets. Book each with its Short.
   - **Every day is planned to 29 January 2027** (daily task, 23 December 2026), then single picture sets and the films teaser to 22 March. From 30 January fill the days between with the held verse and "Stand on this" videos and with what Weekly videos makes. Items marked `held` carry the reason in `held_note`. Each Wednesday "Weekly videos" makes new ones; when fewer than ten days of good videos are left, write "Videos needed" at the top of the project file `instagram-results-log.md`.
   - **Reels:** this task cannot make Reels, because the audiobook audio is in the private repository gmarsland/audiobook-check (`tools/reels.py` for verses, `tools/series.py` for "Stand on this" and "From the book"). Until new ones arrive, carry on with what is queued; when only stills are left, post stills.
   - **Stills:** when fewer than 8 items are unbooked in all, add 4 new verse stills:
     - Choose healing verses not yet in the bank (the list below, or others on healing, prayer for the sick, or the faithfulness of God).
     - Check each against the BSB as in rule 1, and write a title "for the moment" (for example "When you are waiting for results"), never a promise.
     - Add them to `bank/verse_bank.json` with `checked: true` and the source.
     - Draw each with `python3 tools/layouts.py ITEMS.json media/v2` from the repo root. ITEMS.json lists `{"slug","title","verse","ref","key","feed": layout,"story": layout}`; `key` is an exact part of the verse to pick out. Choose layouts by rule 6. It needs Python Playwright, Google Chrome and the Gelasio and Carlito fonts, which this environment has. It prints PROBLEMS: none when every word fits.
     - Look at the new images. Append a feed item and a Story item for each to `plan/queue.json`, in the same shape as the others, with its `layout`.
   - Commit and push before scheduling any of them. If the push fails, do not schedule them; note it in `log/learning.md`.
8. **Commit and push** the log.
9. **Tell Graham** (one short message) only when: the website is still not live three days after this started; Buffer shows an error or the channel is disconnected; the queue cannot be refilled; or, on Mondays, a short weekly summary (posts out, reach, what is working, any change made).
10. If the project's docs can be written from the run, replace `claude/instagram-results-log.md` with the "Latest" section of `log/learning.md`.

## Healing verses not yet used (check each before use)

Matthew 4:23 · Matthew 9:35 · Matthew 15:30–31 · Mark 6:56 · Luke 4:40 · Luke 8:50 · Luke 9:11 · John 14:13–14 · Acts 3:16 · Acts 5:16 · Jeremiah 1:12 · Romans 8:11 · 2 Corinthians 1:20 · 1 John 5:14–15

Already in `bank/verse_bank.json`: check the bank before choosing. **No verse twice in 30 days** (Graham, 2 December 2026), counting every verse a post shows; each queue item lists them in `verses`.

Verses Graham reads in audiobook file 19 that are not yet Reels (for the next batch; each must be checked against the BSB first): Psalm 103:2, Isaiah 53:4, Matthew 8:2–3, Romans 8:32, John 10:10, Luke 9:1–2, John 14:13–14, John 16:23–24, Matthew 7:11, 1 John 5:14–15, Jeremiah 1:12, 2 Corinthians 1:20, Hebrews 11:6, Romans 10:17, Acts 3:16, Philippians 2:9–11, Romans 8:11, Romans 10:11. Other chapters (files 05 to 18) also have verses he reads.

## Files

- `plan/queue.json`: every post in order, with its pictures, alt text, caption and kind.
- `bank/verse_bank.json`: every verse used, with where its BSB wording was checked.
- `log/scheduled.json`: what has gone into Buffer. `log/results.csv`: the numbers for each post. `log/learning.md`: what has been learned and every change made.
- `media/films/`: the finished films, kept here so they have a lasting address. They are not in the queue and the task never schedules them (rule 7); Graham decides when a film is posted. A copy under 50 MB is kept here (GitHub refuses files over 100 MB); the full-quality masters stay in Runway.
- `media/merchandise/`: the artwork for the merchandise in the Fourthwall shop (added 26 November 2026 at Graham's request, so every chat and the website can reach it). `previews/` holds a picture of each design on the colour of its product; `print-files/` holds the full print files exactly as uploaded to Fourthwall; `index.json` lists each product with its Fourthwall id, price, Scripture and files. These are not posts: they are not in the queue and the task never schedules them (rule 7). The same files are on the page "Merchandise artwork", https://claude.ai/artifact/FLhKcQSARJs5GUgvsCQda7. Every code in them opens https://howtoprayforthesickandexpectamiracle.com/wear.
- `media/reels/`: the finished Reels (1080 x 1920, H.264 and AAC, 6 to 22 seconds) and a cover picture for each. Made on 2 December 2026 by `tools/reels.py` from audiobook file 19, "Healing Scriptures to Stand On" (gmarsland/audiobook-check: the MP3 on branch `site-audio`, SHA-256 756e3642…; the word timings in `out/fin5-book-19.json` on `main`). Each verse lights up phrase by phrase as Graham reads it, then an end card: "Jesus is the healer.", read by Graham Marsland, from the audiobook, the website and "Keep seeing your doctor." The list is `plan/reels.json`.
  Since 2 December 2026 it also holds the "Stand on this" videos (`stand-NN_<layout>…`, 21 to 38 seconds, from the chapter files, `plan/stand.json`) and the "From the book" videos (`book-<question>_<layout>…`, 58 to 110 seconds, `plan/book.json`), made by `tools/series.py`. The words on screen are the book's own text where the website has it; "Is it my fault I am still sick?" and "My child is sick" use the audiobook's words and the BSB, for Graham's look.
- `media/v2/`: Stories, still pictures and Pinterest pins in the eight layouts (`tools/layouts.py`; `pin` is 1080 x 1920 with the website's address at the foot, and `classic` has no pin). Seven new verses were added on 23 December 2026 (`plan/verse-pins-2026-12-23.json`): each has a feed picture, held in the queue, and a pin. `plan/days.json` records each planned day: series, feed layout, Story layout and verses.
- `tools/`: the scripts that draw the posts in the book's style (navy `#13233f`, gold `#d6b668`, cream `#f5f0e4`; Gelasio and Carlito).
