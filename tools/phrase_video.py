"""One phrase at a time, very large, as Graham reads it. The first test of this look: week of 23 December 2026.
Everything else (the cut, the sound, the end card) is the same as in series.py, so only the words on the screen differ.

Usage: python3 tools/phrase_video.py ITEMS.json AUDIO_DIR TRANSCRIPT_DIR OUT_DIR [slug,slug]
Each item is a series.py item with one segment, and "phrases": the segment's text cut into the parts to show, in order.
The parts joined with spaces must be exactly the text. Graham's voice is never changed: one whole stretch of his reading."""
import json, pathlib, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import layouts
from gen_carousels import NAVY, GOLD, CREAM
from reels import words_of, end_card_html, FPS, END_SECONDS, XFADE
from series import align, TRANSCRIPTS


def frame_html(item, phrase, ref):
    return f"""<!doctype html><html><head><meta charset=utf-8><style>{layouts.base_css(1080, 1920)}
body{{background:{NAVY}}}
.top{{position:absolute;left:100px;right:100px;top:270px;text-align:center}}
.label{{font-size:28px;color:{GOLD}}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{item.get('title_px', 72)}px;line-height:1.15;color:{GOLD};margin-top:18px;text-wrap:balance}}
.c{{position:absolute;left:100px;right:100px;top:560px;bottom:640px;display:flex;align-items:center;justify-content:center;text-align:center}}
.fit{{font-weight:700;font-size:150px;line-height:1.1;color:{CREAM};text-wrap:balance}}
.ref{{position:absolute;left:0;right:0;top:1330px;text-align:center;font-weight:700;font-size:34px;letter-spacing:.2em;color:{GOLD}}}
</style></head><body><div class="top"><div class="label">{layouts.esc(item['label'])}</div><div class="title">{layouts.esc(item['title']).replace('|', '<br>')}</div></div>
<div class="c"><div class="fit">{layouts.esc(phrase)}</div></div><div class="ref">{layouts.esc(ref).upper()}</div></body></html>"""


def build(item, audio_dir, tr_dir, out_dir, browser):
    seg, = item["segments"]
    assert " ".join(item["phrases"]) == seg["text"], item["slug"]
    tr = json.load(open(pathlib.Path(tr_dir) / f"{TRANSCRIPTS[item['audio']]}.json"))
    al = align([w for s in tr["segments"] for w in s["words"]], seg["text"], seg.get("range"))
    a0 = max(al["prev_end"] + 0.05, al["times"][0] - 0.3)
    a1 = min(al["t_end"] + 0.45, al["next_start"] - 0.06)
    work = pathlib.Path(tempfile.mkdtemp(prefix=f"phr-{item['slug']}-"))
    pg = browser.new_page(viewport={"width": 1080, "height": 1920})
    frames, k = [], 0
    for i, p in enumerate(item["phrases"]):
        pg.set_content(frame_html(item, p, seg["ref"]), wait_until="load")
        pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(80)
        size, over = pg.evaluate(layouts.FIT_JS, [60, 1])
        wide = pg.evaluate("document.querySelector('.fit').scrollWidth > document.querySelector('.c').clientWidth + 1")
        assert not over and not wide, (p, size)
        f = work / f"p{i:02d}.png"; pg.screenshot(path=str(f))
        frames.append((0.0 if i == 0 else al["times"][k] - a0 - 0.05, f)); k += len(words_of(p))
    pg.set_content(end_card_html(item.get("church")), wait_until="load"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(80)
    endf = work / "end.png"; pg.screenshot(path=str(endf)); pg.close()
    voice = a1 - a0
    main_len, total = voice + 0.4, voice + 0.4 + END_SECONDS - XFADE
    lines = [f"file '{f}'\nduration {(frames[i + 1][0] if i + 1 < len(frames) else main_len) - t:.3f}" for i, (t, f) in enumerate(frames)]
    (work / "list.txt").write_text("\n".join(lines + [f"file '{frames[-1][1]}'"]) + "\n")
    out = pathlib.Path(out_dir) / f"{item['slug']}_{item['layout']}_1080x1920.mp4"
    cover = pathlib.Path(out_dir) / f"{item['slug']}_{item['layout']}_cover_1080x1920.jpg"
    fc = (f"[0:v]fps={FPS},format=yuv420p,trim=duration={main_len:.3f},setpts=PTS-STARTPTS[a];"
          f"[1:v]fps={FPS},format=yuv420p,trim=duration={END_SECONDS},setpts=PTS-STARTPTS[b];"
          f"[a][b]xfade=transition=fade:duration={XFADE}:offset={main_len - XFADE:.3f}[v];"
          f"[2:a]atrim={a0:.3f}:{a1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={voice - 0.12:.3f}:d=0.12,"
          f"loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={total:.3f}[au]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"),
                    "-loop", "1", "-t", str(END_SECONDS + 0.1), "-i", str(endf), "-i", str(pathlib.Path(audio_dir) / f"{item['audio']}.mp3"),
                    "-filter_complex", fc, "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                    "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "128k", "-ac", "1",
                    "-movflags", "+faststart", "-t", f"{total:.3f}", str(out)], check=True)
    c = item.get("cover_phrase", 0)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(frames[c][1]), "-q:v", "3", str(cover)], check=True)
    return dict(file=str(out), cover=str(cover), seconds=round(total, 2), cover_offset_ms=int(frames[c][0] * 1000) + 400,
                score=al["score"], cut=[round(a0, 2), round(a1, 2)], heard=al["heard"])


if __name__ == "__main__":
    only = set(sys.argv[5].split(",")) if len(sys.argv) > 5 else None
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for it in json.load(open(sys.argv[1])):
            if "phrases" in it and (not only or it["slug"] in only):
                print(it["slug"], json.dumps(build(it, sys.argv[2], sys.argv[3], sys.argv[4], b)), flush=True)
        b.close()
