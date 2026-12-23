"""Verse Reels in Graham's own voice, cut from the finished audiobook (file 19, "Healing Scriptures to Stand On").
1080 x 1920, 30 frames a second, H.264 and AAC. The verse is drawn in one of the layouts in layouts.py; each phrase
lights up as Graham reads it (times from the word-by-word transcript), then an end card: "Jesus is the healer.",
read by Graham Marsland, from the audiobook, and the website.

Never patch, change or imitate Graham's voice: only cut whole stretches of his own reading (audiobook rule).
The words on screen are the checked Berean Standard Bible text from bank/verse_bank.json, which is what he reads.

Usage: python3 tools/reels.py plan/reels.json AUDIO.mp3 TRANSCRIPT.json media/reels
Each item: {"slug", "title", "verse", "ref", "key", "layout", "ref_tokens": n}
  after (optional): search the transcript only from this second, when the same words are read twice in the file.
  ref_tokens: how many spoken words of the reference after the verse to keep (0 when he reads a longer passage
  than the post shows, so the spoken reference would not match the one on screen).
The audio and the transcript are in the private repository gmarsland/audiobook-check: the MP3 on branch site-audio
(audio/audiobook/19 Healing Scriptures to Stand On.mp3, SHA-256 756e3642...), the transcript on main
(out/fin5-book-19.json, which matches that file's length). Never commit the audiobook audio to this public repository."""
import json, pathlib, re, subprocess, sys, difflib, tempfile, shutil
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import layouts
from gen_carousels import NAVY, GOLD, CREAM, EMBLEM, FONTS

FPS = 30
END_SECONDS = 3.2
XFADE = 0.5


def norm(w):
    w = w.lower().replace("’", "'").strip()
    w = re.sub(r"[^a-z0-9']", "", w).strip("'")
    return {"you've": "youve"}.get(w, w)


def words_of(text):
    return [w for w in re.split(r"\s+", text.strip()) if w]


def locate(tr_words, verse, ref_tokens, after=0.0):
    """Find the verse in the transcript. Returns (t_start, t_end, per-display-word start times, spoken-ref text)."""
    toks = [norm(w[2]) for w in tr_words]
    vw = words_of(verse)
    vt = [norm(w) for w in vw]
    n = len(vt)
    best = (0, 0)
    for i in range(len(toks)):
        if tr_words[i][0] < after:
            continue
        for L in (n - 2, n - 1, n, n + 1, n + 2):
            if L <= 0 or i + L > len(toks):
                continue
            win = toks[i:i + L]
            r = difflib.SequenceMatcher(None, vt, win, autojunk=False).ratio()
            r += 0.03 * (win[0] == vt[0]) + 0.03 * (win[-1] == vt[-1])  # whole words at both ends, so no word is cut
            if r > best[0]:
                best = (r, i, L)
    score, i, L = best
    window = toks[i:i + L]
    sm = difflib.SequenceMatcher(None, vt, window, autojunk=False)
    times = [None] * n
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            times[a + k] = tr_words[i + b + k][0]
    # first and last words: use the window edges if they did not match
    if times[0] is None:
        times[0] = tr_words[i][0]
    for k in range(n):
        if times[k] is None:
            prev = max(j for j in range(k) if times[j] is not None)
            nxt = next((j for j in range(k + 1, n) if times[j] is not None), None)
            t_next = times[nxt] if nxt is not None else tr_words[i + L - 1][1]
            times[k] = times[prev] + (t_next - times[prev]) * (k - prev) / ((nxt if nxt is not None else n) - prev)
    end_idx = i + L - 1
    t_end = tr_words[end_idx][1]
    ref_text, t_ref = "", None
    if ref_tokens:
        seg = tr_words[end_idx + 1:end_idx + 1 + ref_tokens]
        ref_text = " ".join(w[2].strip() for w in seg)
        t_ref = seg[0][0]
        t_end = seg[-1][1]
    nxt_start = tr_words[end_idx + 1 + ref_tokens][0] if end_idx + 1 + ref_tokens < len(tr_words) else t_end + 1
    return dict(score=round(score, 3), t0=tr_words[i][0], t_end=t_end, next_start=nxt_start, times=times,
                heard=" ".join(w[2].strip() for w in tr_words[i:i + L]), ref_heard=ref_text, t_ref=t_ref)


KARAOKE_JS = """() => {
  const root = document.querySelector('.verse');
  let last = null;
  const walk = (node) => {
    for (const ch of [...node.childNodes]) {
      if (ch.nodeType === 3) {
        const parts = ch.textContent.split(/(\\s+)/);
        const frag = document.createDocumentFragment();
        for (const p of parts) {
          if (!p) continue;
          if (/^\\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
          else if (!/[A-Za-z0-9]/.test(p) && last) { last.textContent += p; }
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); last = s; }
        }
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    }
  };
  walk(root);
  const st = document.createElement('style');
  st.textContent = '.w{opacity:.24;transition:none} .w.on{opacity:1} .ref.dim{opacity:.24}';
  document.head.appendChild(st);
  return document.querySelectorAll('.verse .w').length;
}"""

LIGHT_JS = """([n, refOn]) => {
  document.querySelectorAll('.verse .w').forEach((e, i) => e.classList.toggle('on', i < n));
  const r = document.querySelector('.ref'); if (r) r.classList.toggle('dim', !refOn);
}"""


def end_card_html(church=False):
    W, H = 1080, 1920
    extra = ('<div class="d">For your church: This Sunday, in ten minutes.<br>Free, at the website address, then /church/kit</div>' if church else "")
    return f"""<!doctype html><html><head><meta charset=utf-8><style>{FONTS}
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:{W}px;height:{H}px;overflow:hidden;background:{NAVY}}}
body{{font-family:Carlito,sans-serif;-webkit-font-smoothing:antialiased}}
.f1,.f2{{position:absolute;border:2px solid {GOLD}}} .f1{{inset:46px}} .f2{{inset:58px;border-width:1px;opacity:.75}}
.c{{position:absolute;left:120px;right:120px;top:250px;bottom:470px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}}
.em{{width:120px;height:120px;color:{GOLD}}}
.h{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:84px;color:{GOLD};margin-top:40px}}
.bar{{width:120px;height:3px;background:{GOLD};margin:48px auto}}
.by{{font-size:38px;line-height:1.45;color:{CREAM}}} .by i{{font-family:Gelasio;font-style:italic;color:{GOLD}}}
.a{{font-weight:700;font-size:31px;letter-spacing:.04em;color:{GOLD};margin-top:56px}}
.d{{font-size:30px;color:{CREAM};opacity:.85;margin-top:26px}}
</style></head><body><div class="f1"></div><div class="f2"></div><div class="c"><div class="em">{EMBLEM}</div>
<div class="h">Jesus is the healer.</div><div class="bar"></div>
<div class="by">Read by Graham Marsland, from the audiobook of<br><i>How to Pray for the Sick and Expect a Miracle</i></div>
<div class="a">HowToPrayForTheSickAndExpectAMiracle.com</div><div class="d">Keep seeing your doctor.</div>{extra}</div></body></html>"""


def phrases(vw):
    """Indices where a new phrase starts: after , ; : . ? ! or every 6 words."""
    starts, count = [0], 0
    for k, w in enumerate(vw[:-1]):
        count += 1
        if re.search(r"[,;:.?!”]$", w) or count >= 6:
            starts.append(k + 1); count = 0
    return starts


def build(item, audio, tr_words, out_dir, browser, work):
    loc = locate(tr_words, item["verse"], item.get("ref_tokens", 0), item.get("after", 0.0))
    vw = words_of(item["verse"])
    pre, post = 0.35, 0.55
    a0 = max(0, loc["t0"] - pre)
    a1 = min(loc["t_end"] + post, loc["next_start"] - 0.06)
    dur_voice = a1 - a0
    d = dict(item)
    pg = browser.new_page(viewport={"width": 1080, "height": 1920})
    pg.set_content(layouts.page(item["layout"], "story", d), wait_until="load")
    pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(100)
    pg.evaluate(layouts.FIT_JS, [34, layouts.GROW.get(item["layout"], 1)])
    nw = pg.evaluate(KARAOKE_JS)
    assert nw == len(vw), (item["slug"], nw, len(vw))
    # states: (time, words lit, ref lit)
    states = [(0.0, 0, False)]
    for s in phrases(vw):
        states.append((loc["times"][s] - a0, None, False))
    lit_states = []
    starts = phrases(vw) + [len(vw)]
    for j, s in enumerate(starts[:-1]):
        lit_states.append((max(0.0, loc["times"][s] - a0 - 0.05), starts[j + 1], False))
    t_ref = (loc["t_ref"] - a0) if loc["t_ref"] else (loc["times"][-1] - a0 + 0.4)
    lit_states.append((t_ref, len(vw), True))
    seq = [(0.0, 0, False)] + lit_states
    frames = []
    for k, (t, n, ref_on) in enumerate(seq):
        pg.evaluate(LIGHT_JS, [n, ref_on])
        f = work / f"s{k:02d}.png"; pg.screenshot(path=str(f)); frames.append((t, f))
    pg.set_content(end_card_html(), wait_until="load"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(100)
    endf = work / "end.png"; pg.screenshot(path=str(endf)); pg.close()
    main_len = dur_voice + 0.4
    lines = []
    for k, (t, f) in enumerate(frames):
        t_next = frames[k + 1][0] if k + 1 < len(frames) else main_len
        lines.append(f"file '{f}'\nduration {max(1 / FPS, t_next - t):.3f}")
    lines.append(f"file '{frames[-1][1]}'")
    (work / "list.txt").write_text("\n".join(lines) + "\n")
    total = main_len + END_SECONDS - XFADE
    out = pathlib.Path(out_dir) / f"reel-{item['slug']}_{item['layout']}_1080x1920.mp4"
    cover = pathlib.Path(out_dir) / f"reel-{item['slug']}_{item['layout']}_cover_1080x1920.jpg"
    fc = (f"[0:v]fps={FPS},format=yuv420p,trim=duration={main_len:.3f},setpts=PTS-STARTPTS[a];"
          f"[1:v]fps={FPS},format=yuv420p,trim=duration={END_SECONDS},setpts=PTS-STARTPTS[b];"
          f"[a][b]xfade=transition=fade:duration={XFADE}:offset={main_len - XFADE:.3f}[v];"
          f"[2:a]atrim={a0:.3f}:{a1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st={dur_voice - 0.25:.3f}:d=0.25,"
          f"loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={total:.3f}[au]")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"),
           "-loop", "1", "-t", str(END_SECONDS + 0.1), "-i", str(endf), "-i", audio,
           "-filter_complex", fc, "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
           "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "128k", "-ac", "1",
           "-movflags", "+faststart", "-t", f"{total:.3f}", str(out)]
    subprocess.run(cmd, check=True)
    shutil.copy(frames[-1][1], work / "last.png")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(frames[-1][1]), "-q:v", "3", str(cover)], check=True)
    cover_ms = int(max(0, (main_len - XFADE - 0.3)) * 1000)
    return dict(file=str(out), cover=str(cover), seconds=round(total, 2), cover_offset_ms=cover_ms, match=loc["score"],
                heard=loc["heard"], ref_heard=loc["ref_heard"], audio=[round(a0, 2), round(a1, 2)])


if __name__ == "__main__":
    items = json.load(open(sys.argv[1])); audio = sys.argv[2]
    tr = json.load(open(sys.argv[3])); tr_words = [w for s in tr["segments"] for w in s["words"]]
    out = pathlib.Path(sys.argv[4]); out.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[5].split(",")) if len(sys.argv) > 5 else None
    report = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for it in items:
            if only and it["slug"] not in only:
                continue
            work = pathlib.Path(tempfile.mkdtemp(prefix=f"reel-{it['slug']}-"))
            report[it["slug"]] = build(it, audio, tr_words, out, b, work)
            print(it["slug"], json.dumps(report[it["slug"]]), flush=True)
        b.close()
    rp = out / "_report.json"
    old = json.load(open(rp)) if rp.exists() else {}
    old.update(report)
    json.dump(old, open(rp, "w"), indent=1)
