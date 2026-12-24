"""The long YouTube video of a chapter read by Graham, 16:9, the words on screen lighting sentence by sentence.

Usage: python3 tools/longvideo.py plan/chapter-one.json AUDIO.mp3 TRANSCRIPT.json OUT_DIR
The audio is cut whole from the audiobook file (never changed): the chapter from its start to the end of
"Stand on this", then the closing prayer ("Pray with me" to "amen"); the book's own text is on screen."""
import json, re, sys, html, difflib, pathlib, subprocess, tempfile
from playwright.sync_api import sync_playwright

W, H, FPS = 1920, 1080, 30
END_SECONDS, XFADE, GAP = 20.0, 0.8, 1.0
NAVY, GOLD, DGOLD, CREAM, PAPER = "#13233f", "#d6b668", "#7d5f1c", "#f5f0e4", "#faf7f0"
NUM = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "ten": "10", "eighteen": "18", "first": "1"}


def toks(s):
    s = s.lower().replace("’", "'").replace("‘", "'")
    s = re.sub(r"[:\-–]", " ", s)
    out = []
    for w in re.sub(r"[^a-z0-9' ]", " ", s).split():
        w = w.strip("'")
        if w.endswith("'s"):
            w = w[:-2]
        out.append(NUM.get(w, w))
    return [w for w in out if w]


def sentences(t):
    parts = re.sub(r"([.?!:][”’)]?)\s+(?=[“‘(A-Z])", "\\1\n", t.strip()).split("\n")
    out = []
    for p in parts:   # keep "(Matthew 12:15)." style tails and very short pieces with what went before
        if out and (len(p.split()) < 2 or p.startswith("(")):
            out[-1] += " " + p
        else:
            out.append(p)
    return out


def units_of(blocks):
    """Every unit is one lit step: (block index, part, display text, spoken tokens)."""
    U = []
    for bi, b in enumerate(blocks):
        t = b["type"]
        if t == "title":
            U.append(dict(b=bi, part="h", text=f"{b['label']}. {b['h']}.", say=toks(f"{b['label']} {b['h']}")))
            U.append(dict(b=bi, part="sub", text=b["sub"], say=toks(b["sub"])))
        elif t in ("epi", "verse"):
            for s in sentences(b["text"]):
                U.append(dict(b=bi, part="text", text=s, say=toks(s)))
            U.append(dict(b=bi, part="ref", text=b["ref"], say=toks(b["say"])))
        elif t == "h3":
            U.append(dict(b=bi, part="h3", text=b["text"], say=toks(b["text"])))
        elif t in ("stand", "prayer"):
            U.append(dict(b=bi, part="label", text=b["label"], say=toks(b.get("say", b["label"]))))
            for s in sentences(b["text"]):
                U.append(dict(b=bi, part="text", text=s, say=toks(s)))
        else:
            for s in sentences(b["text"]):
                U.append(dict(b=bi, part="text", text=s, say=toks(s)))
    return U


def align(U, words, lo, hi):
    """Start and end time of each unit from the word timings in [lo, hi)."""
    ws = [w for w in words if lo <= w[0] < hi]
    heard, wi = [], []
    for i, w in enumerate(ws):
        for t in toks(w[2]):
            heard.append(t); wi.append(i)
    book, ui = [], []
    for k, u in enumerate(U):
        for t in u["say"]:
            book.append(t); ui.append(k)
    sm = difflib.SequenceMatcher(None, book, heard, autojunk=False)
    first, last = {}, {}
    matched = 0
    for a, b, n in sm.get_matching_blocks():
        for j in range(n):
            k = ui[a + j]; w = ws[wi[b + j]]
            first.setdefault(k, w[0]); last[k] = w[1]; matched += 1
    starts = [first.get(k) for k in range(len(U))]
    # fill gaps by interpolation between known neighbours
    known = [k for k in range(len(U)) if starts[k] is not None]
    for k in range(len(U)):
        if starts[k] is None:
            p = max([j for j in known if j < k], default=None); q = min([j for j in known if j > k], default=None)
            if p is None:
                starts[k] = ws[0][0]
            elif q is None:
                starts[k] = last.get(p, starts[p]) + 0.3
            else:
                starts[k] = starts[p] + (starts[q] - starts[p]) * (k - p) / (q - p)
    for k in range(1, len(U)):
        starts[k] = max(starts[k], starts[k - 1] + 0.05)
    end = max(last.values())
    after = [w[0] for w in words if w[0] > end + 0.01]
    return starts, end, (after[0] if after else end + 2.0), matched / max(1, len(book))


CSS = f"""
@font-face{{font-family:G;src:local('Gelasio')}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{background:{PAPER};color:{NAVY};font-family:Gelasio,serif;position:relative}}
.frame{{position:absolute;inset:28px;border:1.5px solid {GOLD};opacity:.55}}
.top{{position:absolute;top:58px;left:110px;right:110px;display:flex;justify-content:space-between;font-family:Carlito,sans-serif;
 font-weight:700;letter-spacing:.22em;font-size:21px;color:{DGOLD};text-transform:uppercase}}
.foot{{position:absolute;bottom:52px;left:0;right:0;text-align:center;font-style:italic;font-size:24px;color:{DGOLD}}}
.body{{position:absolute;top:150px;bottom:120px;left:0;right:0;display:flex;align-items:center;justify-content:center}}
.col{{width:1480px;font-size:var(--fs,46px);line-height:1.52}}
.col>*+*{{margin-top:.62em}}
.u{{opacity:.26;transition:none}}
.u.on{{opacity:1}}
h3{{font-style:italic;font-weight:400;color:{DGOLD};font-size:1.08em;display:flex;align-items:center;gap:.6em}}
h3::after{{content:'';flex:0 0 90px;height:2px;background:{GOLD}}}
.verse{{border-left:3px solid {GOLD};padding-left:1.1em;font-style:italic}}
.ref{{display:block;font-style:normal;font-family:Carlito,sans-serif;font-weight:700;letter-spacing:.16em;font-size:.56em;color:{DGOLD};
 text-transform:uppercase;margin-top:.55em}}
.box{{border:2px solid {GOLD};padding:1.1em 1.3em;background:#fff8}}
.lab{{display:block;font-family:Carlito,sans-serif;font-weight:700;letter-spacing:.24em;font-size:.5em;color:{DGOLD};text-transform:uppercase;margin-bottom:.6em}}
body.navy{{background:{NAVY};color:{CREAM}}}
body.navy .top,body.navy .foot{{color:{GOLD}}}
body.navy .ref,body.navy .lab{{color:{GOLD}}}
.title{{text-align:center}}
.title .lab{{font-size:28px;margin-bottom:22px;color:{GOLD}}}
.title .h{{font-size:120px;line-height:1.05}}
.title .sub{{font-style:italic;color:{GOLD};font-size:50px;margin-top:22px}}
.title .rule{{width:120px;height:2px;background:{GOLD};margin:56px auto 46px}}
.title .epi{{font-style:italic;font-size:48px}}
.title .ref{{font-size:24px;margin-top:20px}}
.stand{{text-align:center;background:{NAVY};color:{CREAM};border:2px solid {GOLD};padding:1.2em 1.6em;font-size:1.22em;line-height:1.45}}
.stand .lab{{color:{GOLD};font-size:.42em}}
"""

TOP = ("<div class='frame'></div><div class='top'><span>Chapter One · The God Who Heals</span>"
       "<span>How to Pray for the Sick and Expect a Miracle</span></div>"
       "<div class='foot'>Read by Graham Marsland, from the audiobook</div>")


def page_html(blocks, page, U):
    """page: list of (block index, [unit indexes of that block on this page])."""
    e = html.escape
    navy = any(blocks[bi]["type"] == "title" for bi, _ in page)
    parts = []
    for bi, ks in page:
        b = blocks[bi]
        span = lambda k: f"<span class='u' data-k='{k}'>{e(U[k]['text'])}</span>"
        if b["type"] == "title":
            parts.append(f"<div class='title'><span class='lab'>{e(b['label'])}</span>"
                         f"<div class='h u' data-k='{ks[0]}'>{e(b['h'])}</div><div class='sub u' data-k='{ks[1]}'>{e(b['sub'])}</div><div class='rule'></div>")
        elif b["type"] == "epi":
            parts.append(f"<div class='epi'>{' '.join(span(k) for k in ks if U[k]['part'] == 'text')}</div>"
                         + "".join(f"<span class='ref u' data-k='{k}'>{e(U[k]['text'])}</span>" for k in ks if U[k]['part'] == 'ref') + "</div>")
        elif b["type"] == "h3":
            parts.append(f"<h3 class='u' data-k='{ks[0]}'>{e(b['text'])}</h3>")
        elif b["type"] == "verse":
            parts.append("<div class='verse'>" + " ".join(span(k) for k in ks if U[k]["part"] == "text")
                         + "".join(f"<span class='ref u' data-k='{k}'>{e(U[k]['text'])}</span>" for k in ks if U[k]["part"] == "ref") + "</div>")
        elif b["type"] == "stand":
            parts.append("<div class='stand'>" + "".join(f"<span class='lab u' data-k='{k}'>{e(U[k]['text'])}</span>" for k in ks if U[k]["part"] == "label")
                         + " ".join(span(k) for k in ks if U[k]["part"] == "text") + "</div>")
        elif b["type"] == "prayer":
            parts.append("<div class='box'>" + "".join(f"<span class='lab u' data-k='{k}'>{e(U[k]['text'])}</span>" for k in ks if U[k]["part"] == "label")
                         + " ".join(span(k) for k in ks if U[k]["part"] == "text") + "</div>")
        else:
            parts.append("<p>" + " ".join(span(k) for k in ks) + "</p>")
    return (f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body class='{'navy' if navy else ''}'>{TOP}"
            f"<div class='body'><div class='col'>{''.join(parts)}</div></div></body></html>")


FIT = """(maxH) => { const c = document.querySelector('.col'); let fs = 46;
  c.style.setProperty('--fs', fs + 'px');
  while (c.scrollHeight > maxH && fs > 30) { fs -= 1; c.style.setProperty('--fs', fs + 'px'); }
  return [fs, c.scrollHeight]; }"""
LIGHT = """(upto) => { document.querySelectorAll('.u').forEach(el => el.classList.toggle('on', +el.dataset.k <= upto)); }"""


def paginate(blocks, U, max_words=78):
    by_block = {}
    for k, u in enumerate(U):
        by_block.setdefault(u["b"], []).append(k)
    pages, cur, n = [], [], 0
    wc = lambda ks: sum(len(U[k]["text"].split()) for k in ks)
    for bi, b in enumerate(blocks):
        ks = by_block[bi]
        t = b["type"]
        solo = t in ("title", "stand", "prayer")
        if t == "epi":           # the epigraph goes on the title page
            cur.append((bi, ks)); pages.append(cur); cur, n = [], 0; continue
        if solo or t == "h3":
            if cur: pages.append(cur)
            cur, n = [(bi, ks)], wc(ks)
            if solo and t != "title":
                pages.append(cur); cur, n = [], 0
            continue
        if n + wc(ks) <= max_words:
            cur.append((bi, ks)); n += wc(ks); continue
        # does not fit: split the block at sentence edges across pages
        rest = list(ks)
        while rest:
            room = max_words - n
            take = []
            while rest and (wc(take + [rest[0]]) <= room or (not take and not cur)):
                take.append(rest.pop(0))
            if take:
                cur.append((bi, take)); n += wc(take)
            if rest or n >= max_words:
                pages.append(cur); cur, n = [], 0
    if cur: pages.append(cur)
    return pages


def main(plan, audio, tr, out_dir):
    P = json.load(open(plan)); blocks = P["blocks"]
    words = [w for s in json.load(open(tr))["segments"] for w in s["words"]]
    pi = next(i for i, b in enumerate(blocks) if b["type"] == "prayer")
    U1, U2 = units_of(blocks[:pi]), units_of(blocks[pi:])
    for u in U2:
        u["b"] += pi
    s1, end1, next1, m1 = align(U1, words, 0, 598.2)
    pray_t = next(words[i][0] for i in range(len(words) - 2) if words[i][0] > 598 and toks(words[i][2]) == ["pray"]
                  and toks(words[i + 1][2]) == ["with"] and toks(words[i + 2][2]) == ["me"])
    s2, end2, next2, m2 = align(U2, words, pray_t - 0.05, 1e9)
    a0, a1 = 0.0, min(end1 + 0.7, next1 - 0.08)
    b0, b1 = pray_t - 0.3, min(end2 + 1.2, next2 - 0.05)
    lenA = a1 - a0
    U = U1 + U2
    T = s1 + [lenA + GAP + (t - b0) for t in s2]
    main_len = lenA + GAP + (b1 - b0)
    pages = paginate(blocks, U)
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    work = pathlib.Path(tempfile.mkdtemp(prefix="long-"))
    frames, fits = [], []
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = br.new_page(viewport={"width": W, "height": H})
        for page in pages:
            ks = [k for _, kk in page for k in kk]
            pg.set_content(page_html(blocks, page, U), wait_until="load")
            pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(60)
            fits.append(pg.evaluate(FIT, H - 150 - 120 - 20))
            for j, k in enumerate(ks):
                pg.evaluate(LIGHT, k)
                f = work / f"f{len(frames):04d}.png"; pg.screenshot(path=str(f))
                t = 0.0 if not frames else T[k] - 0.12
                frames.append((max(t, frames[-1][0] + 1 / FPS) if frames else 0.0, f))
        # end card: the two end screen boxes sit at the sides, so the words stay in the middle
        pg.set_content(f"""<!doctype html><html><head><meta charset='utf-8'><style>{CSS}
          .end{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:760px;text-align:center}}
          .end .g{{font-style:italic;color:{GOLD};font-size:46px}} .end .r{{width:110px;height:2px;background:{GOLD};margin:34px auto}}
          .end .t{{font-size:38px;line-height:1.4}} .end .a{{font-size:46px;line-height:1.25;margin-top:26px;font-weight:700}}
          .end .d{{font-family:Carlito,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:{GOLD};font-size:22px;margin-top:34px}}
          </style></head><body class='navy'><div class='frame'></div><div class='end'><div class='g'>Jesus is the healer.</div><div class='r'></div>
          <div class='t'>Pray tonight, free,<br>and read the whole book:</div>
          <div class='a'>HowToPrayForTheSick<br>AndExpectAMiracle.com</div><div class='d'>Keep seeing your doctor</div></div></body></html>""", wait_until="load")
        pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(80)
        endf = work / "end.png"; pg.screenshot(path=str(endf))
        br.close()
    lines = []
    for i, (t, f) in enumerate(frames):
        tn = frames[i + 1][0] if i + 1 < len(frames) else main_len
        lines.append(f"file '{f}'\nduration {max(1 / FPS, tn - t):.3f}")
    lines.append(f"file '{frames[-1][1]}'")
    (work / "list.txt").write_text("\n".join(lines) + "\n")
    total = main_len + END_SECONDS - XFADE
    mp4 = out / "chapter-one-the-god-who-heals_1920x1080.mp4"
    fc = (f"[0:v]fps={FPS},format=yuv420p,trim=duration={main_len:.3f},setpts=PTS-STARTPTS[a];"
          f"[1:v]fps={FPS},format=yuv420p,trim=duration={END_SECONDS},setpts=PTS-STARTPTS[b];"
          f"[a][b]xfade=transition=fade:duration={XFADE}:offset={main_len - XFADE:.3f}[v];"
          f"[2:a]atrim={a0:.3f}:{a1:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={lenA - 0.15:.3f}:d=0.15,apad=pad_dur={GAP}[c0];"
          f"[2:a]atrim={b0:.3f}:{b1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={b1 - b0 - 0.4:.3f}:d=0.4[c1];"
          f"[c0][c1]concat=n=2:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={total:.3f}[au]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"),
                    "-loop", "1", "-t", str(END_SECONDS + 0.1), "-i", str(endf), "-i", audio, "-filter_complex", fc,
                    "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-preset", "medium", "-tune", "stillimage", "-crf", "20",
                    "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "160k", "-ac", "1",
                    "-movflags", "+faststart", "-t", f"{total:.3f}", str(mp4)], check=True)
    chapters = []
    for page in pages:
        b = blocks[page[0][0]]
        k = page[0][1][0]
        name = {"title": "Chapter One: The God Who Heals", "stand": "Stand on this", "prayer": "Pray"}.get(b["type"], b.get("text") if b["type"] == "h3" else None)
        if name:
            chapters.append((0.0 if b["type"] == "title" else T[k] - 0.12, name))
    chapters.append((main_len - XFADE, "Where to go next"))
    rep = dict(file=str(mp4), seconds=round(total, 2), main=round(main_len, 2), cuts=[[a0, a1], [b0, b1]], match=[round(m1, 3), round(m2, 3)],
               pages=len(pages), frames=len(frames), fits=fits, chapters=[[round(t, 2), n] for t, n in chapters],
               unit_times=[[round(T[k], 2), U[k]["text"][:50]] for k in range(len(U))], frames_dir=str(work))
    json.dump(rep, open(out / "chapter-one_report.json", "w"), indent=1, ensure_ascii=False)
    print(json.dumps({k: rep[k] for k in ("file", "seconds", "cuts", "match", "pages", "frames", "chapters")}, indent=1))
    print("fits", [f[0] for f in fits])


if __name__ == "__main__":
    main(*sys.argv[1:5])
