"""A verse Graham reads, over a person who moves: the repair of 23 December 2026 for Reels that nobody watched.
The question a worried person asks is on the screen from the first frame. His voice starts at once. One phrase at a time.

Usage: python3 tools/person_verse.py ITEM.json OUT.mp4 FONTS_DIR
ITEM: {"voice": file with his reading, "picture": a moving clip without words, "question": text,
"phrases": [[start, end, "words"], ...] seconds in the voice file, in reading order, "end": [ask, small line],
"gap": seconds of silence kept between phrases (default 0.12),
"top": where the question begins, in pixels (default 1090); keep it below the words on the shirt,
"lift": true to bring the picture up a little, when the print on the shirt sits low,
"shade": "top" when the words stand over the upper half of the picture (default is the lower half)}
His voice is never changed. Listen for a stray word before the verse: two old Reels began with one."""
import json, pathlib, subprocess, sys, tempfile
W, H, FPS, LEAD, HOLD, END = 1080, 1920, 30, 0.15, 0.7, 2.7
it = json.load(open(sys.argv[1])); out = sys.argv[2]; F = pathlib.Path(sys.argv[3]).resolve()
work = pathlib.Path(tempfile.mkdtemp()); gap = it.get("gap", 0.12); top = it.get("top", 1090)
up = it.get("shade") == "top"
shade = "top:0;height:1000px;background:linear-gradient(#0b1424e6,#0b1424d9 62%,#0b142400)" if up else "top:960px;bottom:0;background:linear-gradient(#0b142400,#0b1424d9 38%,#0b1424e6)"
css = f"""@font-face{{font-family:G;font-weight:700;src:url(file://{F}/Gelasio-Bold.ttf)}}@font-face{{font-family:G;font-style:italic;src:url(file://{F}/Gelasio-Italic.ttf)}}
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;color:#f5f0e4;text-align:center;font-family:G,Georgia,serif}}
.s{{position:absolute;left:0;right:0;{shade}}}
.q{{position:absolute;left:70px;right:70px;top:{top}px;font-weight:700;font-size:96px;line-height:1.08;text-wrap:balance;text-shadow:0 3px 22px #0b1424}}
.p{{position:absolute;left:70px;right:70px;top:{top+245}px;font-style:italic;font-size:78px;line-height:1.14;color:#f7dc93;text-wrap:balance;text-shadow:0 3px 22px #0b1424}}
.e{{position:absolute;inset:0;background:#13233f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:52px;padding:0 100px 160px}}.e b{{font-size:92px;line-height:1.12;text-wrap:balance}}.e p{{font-size:44px;line-height:1.4;color:#d6b668;font-style:italic;text-wrap:balance}}svg{{width:150px}}"""
EM = '<svg viewBox="0 0 64 64" fill="none" stroke="#d6b668" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></svg>'
ph = it["phrases"]; n = len(ph); starts = []; t = LEAD
for a, b, _ in ph: starts.append(t); t += b - a + gap
person = t - gap + HOLD; total = person + END
cards = [f'<div class="s"></div><div class="q">{it["question"]}</div><div class="p">{x[2]}</div>' for x in ph]
cards.append(f'<div class="e">{EM}<b>{it["end"][0]}</b><p>{it["end"][1]}</p></div>')
for i, c in enumerate(cards): (work / f"{i}.html").write_text(f'<!DOCTYPE html><meta charset="utf-8"><style>{css}</style>{c}')
(work / "s.js").write_text("const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:%d,height:%d}});for(let i=0;i<%d;i++){await p.goto('file://%s/'+i+'.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'%s/'+i+'.png',omitBackground:true})}await b.close()})()" % (W, H, len(cards), work, work))
subprocess.run(["node", str(work / "s.js")], check=True)
d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", it["picture"]], capture_output=True, text=True).stdout)
slow = max(1.0, (person + 0.35) / (d - 0.05))
cmd = ["ffmpeg", "-y", "-v", "error", "-i", it["picture"], "-i", it["voice"]]
for i in range(len(cards)): cmd += ["-loop", "1", "-t", str(total + 1), "-i", str(work / f"{i}.png")]
lift = f",scale=1166:2074:flags=lanczos,crop={W}:{H}:43:154" if it.get("lift") else ""
fc = [f"[0:v]setpts={slow:.4f}*(PTS-STARTPTS),fps={FPS},scale={W}:{H}:flags=lanczos{lift},setsar=1,tpad=stop_mode=clone:stop_duration={END+1}[v0]"]
for i in range(n):
    a = 0 if i == 0 else starts[i] - 0.04; b = total if i == n - 1 else starts[i + 1] - 0.04
    fc.append(f"[v{i}][{i+2}:v]overlay=enable='gte(t,{a:.3f})*lt(t,{b:.3f})'[v{i+1}]")
fc.append(f"[{n+2}:v]format=yuva420p,fade=in:st={person:.3f}:d=0.25:alpha=1[e];[v{n}][e]overlay=enable='gte(t,{person:.3f})',format=yuv420p[v]")
for i, (a, b, _) in enumerate(ph): fc.append(f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,afade=in:d=0.015,adelay={round(starts[i]*1000)}:all=1[a{i}]")
fc.append("".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,loudnorm=I=-16:TP=-1.5,aresample=48000,apad=whole_dur={total:.3f}[a]")
cmd += ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-t", f"{total:.3f}", "-r", str(FPS), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True); print(out, round(total, 2), "slow", round(slow, 2))
