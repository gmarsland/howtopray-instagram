"""Upright videos of one or more passages of Graham's own reading, cut whole from the finished audiobook,
with the words lighting up as he reads them. Used for the "Stand on this" and "From the book" series.
(Single verses from file 19 use reels.py.)

Usage: python3 tools/series.py plan/series.json AUDIO_DIR TRANSCRIPT_DIR media/reels [slug,slug]
AUDIO_DIR holds the finished MP3s named by their number (05.mp3 ...), from gmarsland/audiobook-check branch site-audio.
TRANSCRIPT_DIR holds the word-timing files on main (out/*.json); TRANSCRIPTS below names the one that matches each MP3's
length (checked 2 December 2026: every pair within 0.05 s).

Each item: {"slug", "series", "layout", "label", "audio": "05", "segments": [{
    "text": the words exactly as the book prints them (they are what is shown),
    "title", "ref", "key" (optional, an exact part of the text to pick out),
    "range": [from, to] seconds to search within (optional),
    "anchors": {"word index": seconds} (optional, where the transcript missed words),
    "lead_in": seconds to start the cut before the first word (optional, e.g. to keep a spoken heading),
    "ref_tokens": spoken words of a reference to keep after the text (optional),
    "max_words": words per page (optional, default 44)}],
  "title_px": size of the title (optional; larger, so the point can be read at once),
  "verse_px": size of the whole verse under the key words of the headline layout (optional),
  "hook": true to light the first phrase from the first frame (optional),
  "church": true for one line for churches on the end card (optional)}
Graham's voice is never changed: each segment is one whole stretch of the recording; segments are joined with a short fade."""
import json, pathlib, re, subprocess, sys, tempfile, difflib
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import layouts
from reels import norm, words_of, KARAOKE_JS, LIGHT_JS, end_card_html, phrases, FPS, END_SECONDS, XFADE

TRANSCRIPTS = {"04": "fin4-book-04", "05": "final-book-05", "06": "sigh-book-06", "07": "fin2-book-07", "08": "fin4-book-08",
               "09": "final-book-09", "10": "fin2-book-10", "11": "fin4-book-11", "12": "fin4-book-12", "13": "fin4-book-13",
               "14": "fin4-book-14", "15": "sigh2-book-15", "16": "sigh2-book-16", "17": "fin4-book-17", "18": "sigh2-book-18",
               "19": "fin5-book-19"}


def align(W, text, rng=None, ref_tokens=0, anchors=None):
    """Times for every display word of text, found in transcript words W (optionally within rng)."""
    idx = [i for i, w in enumerate(W) if rng is None or (rng[0] <= w[0] <= rng[1])]
    toks = [norm(W[i][2]) for i in idx]
    dw = words_of(text)
    dt = [norm(w) for w in dw]
    # find the window: best match of the first and last 8 display tokens, then align everything between
    def find(seq, lo=0):
        best = (-1, None)
        n = len(seq)
        for s in range(lo, len(toks) - n + 1):
            r = difflib.SequenceMatcher(None, seq, toks[s:s + n], autojunk=False).ratio()
            if r > best[0]:
                best = (r, s)
        return best
    k = min(8, len(dt))
    r1, s = find(dt[:k])
    r2, e = find(dt[-k:], s)
    e = e + k
    # a first or last word the transcript heard differently ("fowler" for "Father") is still part of the reading:
    # take one more word at either end when it follows on without a pause, so no word is cut
    for _ in range(2):
        if dt[-1] != toks[e - 1] and e < len(toks) and W[idx[e]][0] - W[idx[e - 1]][1] < 0.4:
            e += 1
    if dt[0] != toks[s] and s > 0 and W[idx[s]][0] - W[idx[s - 1]][1] < 0.4 and not anchors:
        s -= 1
    sm = difflib.SequenceMatcher(None, dt, toks[s:e], autojunk=False)
    times = [None] * len(dw)
    for a, b, size in sm.get_matching_blocks():
        for j in range(size):
            times[a + j] = W[idx[s + b + j]][0]
    if anchors:
        for kk, v in anchors.items():
            times[int(kk)] = v
    if times[0] is None:
        times[0] = W[idx[s]][0]
    last_known = len(dw) - 1
    end_time = W[idx[e - 1]][1]
    for j in range(len(dw)):
        if times[j] is None:
            p = max(q for q in range(j) if times[q] is not None)
            nx = next((q for q in range(j + 1, len(dw)) if times[q] is not None), None)
            tn = times[nx] if nx is not None else end_time
            times[j] = times[p] + (tn - times[p]) * (j - p) / ((nx if nx is not None else len(dw)) - p)
    for j in range(1, len(dw)):  # never go backwards
        times[j] = max(times[j], times[j - 1])
    end_i = idx[e - 1]
    t_end = W[end_i][1]
    ref_heard = ""
    if ref_tokens:
        seg = W[end_i + 1:end_i + 1 + ref_tokens]
        ref_heard = " ".join(w[2].strip() for w in seg)
        t_end = seg[-1][1]
        end_i += ref_tokens
    nxt = W[end_i + 1][0] if end_i + 1 < len(W) else t_end + 1
    matched = sum(size for _, _, size in sm.get_matching_blocks())
    heard = " ".join(W[idx[i]][2].strip() for i in range(s, e))
    return dict(times=times, t_end=t_end, next_start=nxt, score=round(matched / len(dw), 3), heard=heard, ref_heard=ref_heard,
                prev_end=W[idx[s] - 1][1] if idx[s] > 0 else 0.0)


def pages_of(words, max_words):
    """Split into pages at sentence ends, each at most max_words where possible."""
    pages, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        end_sentence = re.search(r"[.?!:;][”’\"')]*$", w) is not None
        if (end_sentence and len(cur) >= max_words * 0.55) or len(cur) >= max_words:
            if not end_sentence and len(cur) >= max_words:
                # back up to the last comma if there is one
                cut = max((k for k, j in enumerate(cur) if re.search(r"[,;:]$", words[j])), default=None)
                if cut is not None and cut >= len(cur) // 2:
                    pages.append(cur[:cut + 1]); cur = cur[cut + 1:]; continue
            pages.append(cur); cur = []
    if cur:
        if pages and len(cur) < 6:
            pages[-1] += cur
        else:
            pages.append(cur)
    return pages


def build(item, audio_dir, tr_dir, out_dir, browser):
    def words_for(n):
        tr = json.load(open(pathlib.Path(tr_dir) / f"{TRANSCRIPTS[n]}.json"))
        return [w for s in tr["segments"] for w in s["words"]]
    files = sorted({seg.get("audio", item["audio"]) for seg in item["segments"]})
    WS = {n: words_for(n) for n in files}
    work = pathlib.Path(tempfile.mkdtemp(prefix=f"ser-{item['slug']}-"))
    pg = browser.new_page(viewport={"width": 1080, "height": 1920})
    frames, cuts, report = [], [], []
    t_cursor = 0.0
    GAP = 0.15
    for si, seg in enumerate(item["segments"]):
        W = WS[seg.get("audio", item["audio"])]
        al = align(W, seg["text"], seg.get("range"), seg.get("ref_tokens", 0), seg.get("anchors"))
        dw = words_of(seg["text"])
        start = al["times"][0] - seg.get("lead_in", 0.0)
        a0 = max(al["prev_end"] + 0.05, start - 0.3) if not seg.get("lead_in") else start - 0.3
        a1 = min(al["t_end"] + 0.45, al["next_start"] - 0.06)
        cuts.append((a0, a1, files.index(seg.get("audio", item["audio"]))))
        report.append(dict(segment=si, score=al["score"], cut=[round(a0, 2), round(a1, 2)], heard=al["heard"], ref_heard=al["ref_heard"]))
        for page in pages_of(dw, seg.get("max_words", 44)):
            ptext = " ".join(dw[j] for j in page)
            d = dict(title=seg.get("title", item.get("title", "")), verse=ptext, ref=seg.get("ref", ""), key=seg.get("key") if seg.get("key") and seg["key"] in ptext else None,
                     label=item.get("label", "Stand on this"))
            pg.set_content(layouts.page(item["layout"], "story", d), wait_until="load")
            if item.get("title_px"):
                pg.add_style_tag(content=".title{font-size:%dpx !important}" % item["title_px"])
            if item.get("verse_px"):
                pg.add_style_tag(content=".verse{font-size:%dpx !important}" % item["verse_px"])
            pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(80)
            pg.evaluate(layouts.FIT_JS, [34, layouts.GROW.get(item["layout"], 1)])
            nw = pg.evaluate(KARAOKE_JS)
            assert nw == len(page), (item["slug"], nw, len(page), ptext)
            pw = [dw[j] for j in page]
            starts = phrases(pw) + [len(pw)]
            first_t = t_cursor + (al["times"][page[0]] - a0) if page[0] != 0 else t_cursor
            seq = [(first_t, starts[1] if item.get("hook") else 0, False)]
            for q, s0 in enumerate(starts[:-1]):
                seq.append((t_cursor + al["times"][page[s0]] - a0 - 0.05, starts[q + 1], False))
            is_last_page = page[-1] == len(dw) - 1
            if is_last_page:
                seq.append((t_cursor + (al["times"][-1] - a0) + 0.5, len(pw), True))
            for k, (t, nlit, ref_on) in enumerate(seq):
                pg.evaluate(LIGHT_JS, [nlit, ref_on])
                f = work / f"s{len(frames):03d}.png"; pg.screenshot(path=str(f)); frames.append((max(t, frames[-1][0] if frames else 0), f))
        t_cursor += (a1 - a0) + GAP
    pg.set_content(end_card_html(item.get("church")), wait_until="load"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(80)
    endf = work / "end.png"; pg.screenshot(path=str(endf)); pg.close()
    main_len = t_cursor - GAP + 0.4
    lines = []
    for k, (t, f) in enumerate(frames):
        t_next = frames[k + 1][0] if k + 1 < len(frames) else main_len
        lines.append(f"file '{f}'\nduration {max(1 / FPS, t_next - t):.3f}")
    lines.append(f"file '{frames[-1][1]}'")
    (work / "list.txt").write_text("\n".join(lines) + "\n")
    total = main_len + END_SECONDS - XFADE
    out = pathlib.Path(out_dir) / f"{item['slug']}_{item['layout']}_1080x1920.mp4"
    cover = pathlib.Path(out_dir) / f"{item['slug']}_{item['layout']}_cover_1080x1920.jpg"
    af = []
    for i, (a0, a1, fi) in enumerate(cuts):
        af.append(f"[{2 + fi}:a]atrim={a0:.3f}:{a1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={a1 - a0 - 0.12:.3f}:d=0.12,apad=pad_dur={GAP}[c{i}]")
    fc = (f"[0:v]fps={FPS},format=yuv420p,trim=duration={main_len:.3f},setpts=PTS-STARTPTS[a];"
          f"[1:v]fps={FPS},format=yuv420p,trim=duration={END_SECONDS},setpts=PTS-STARTPTS[b];"
          f"[a][b]xfade=transition=fade:duration={XFADE}:offset={main_len - XFADE:.3f}[v];" + ";".join(af) + ";" +
          "".join(f"[c{i}]" for i in range(len(cuts))) + f"concat=n={len(cuts)}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={total:.3f}[au]")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"),
           "-loop", "1", "-t", str(END_SECONDS + 0.1), "-i", str(endf)] + sum((["-i", str(pathlib.Path(audio_dir) / f"{n}.mp3")] for n in files), []) + [
           "-filter_complex", fc, "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
           "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "128k", "-ac", "1",
           "-movflags", "+faststart", "-t", f"{total:.3f}", str(out)]
    subprocess.run(cmd, check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(frames[-1][1]), "-q:v", "3", str(cover)], check=True)
    return dict(file=str(out), cover=str(cover), seconds=round(total, 2), cover_offset_ms=int(max(0, main_len - XFADE - 0.3) * 1000),
                pages=len([f for f in frames]), segments=report)


if __name__ == "__main__":
    items = json.load(open(sys.argv[1]))
    out = pathlib.Path(sys.argv[4]); out.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[5].split(",")) if len(sys.argv) > 5 else None
    rp = out / "_series_report.json"
    rep = json.load(open(rp)) if rp.exists() else {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for it in items:
            if only and it["slug"] not in only:
                continue
            rep[it["slug"]] = build(it, sys.argv[2], sys.argv[3], out, b)
            r = rep[it["slug"]]
            print(it["slug"], r["seconds"], "s", [(s["score"], s["cut"]) for s in r["segments"]], flush=True)
        b.close()
    json.dump(rep, open(rp, "w"), indent=1)
