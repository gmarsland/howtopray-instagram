#!/usr/bin/env python3
"""Cut a film's upright (1080 x 1920) version into short clips for YouTube Shorts.

Graham, 22 December 2026: "Can you cut the youtube videos that we made so far into
shorts", then "and post these"; he chose several clips per film.

Each clip is one stretch of the film's picture, then a short dissolve to the film's
own closing card (with its heading replaced, see `card`), held to the end. The sound
is one or more stretches of the film's own sound, joined in quiet places with short
fades, so every word is whole. Nothing is added to the picture but the card.

Usage: python3 tools/film_clips.py SPEC.json OUT_DIR
SPEC.json: {"source": path, "card": path to a 1080 x 1920 PNG,
            "clips": [{"slug": ..., "picture": [from, to],
                       "sound": [[from, to], ...]}]}
Times are in seconds of the source film.
"""
import json
import subprocess
import sys
from pathlib import Path

FADE = 0.3     # dissolve from the film to the card
EDGE = 0.10    # fade at each join in the sound
TAIL = 0.4     # silence held on the card at the end


def run(cmd):
    print(" ".join(cmd))
    subprocess.run(cmd, check=True)


def cut(spec, clip, out_dir):
    src, card = spec["source"], spec["card"]
    p0, p1 = clip["picture"]
    sounds = clip["sound"]
    total = sum(b - a for a, b in sounds) + TAIL
    film_len = p1 - p0
    card_len = total - (film_len - FADE)
    f = []
    f.append(f"[0:v]trim=start={p0}:end={p1},setpts=PTS-STARTPTS,fps=24,settb=1/24,"
             f"format=yuv420p,setsar=1[v0]")
    # the card is a full-range RGB picture; bring it into the film's BT.709 video range
    f.append(f"[1:v]trim=duration={card_len:.3f},setpts=PTS-STARTPTS,fps=24,settb=1/24,"
             f"scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1[v1]")
    f.append(f"[v0][v1]xfade=transition=fade:duration={FADE}:offset={film_len - FADE:.3f}[v]")
    labels = []
    for i, (a, b) in enumerate(sounds):
        d = b - a
        f.append(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,"
                 f"afade=t=in:d={EDGE if i else 0.03},afade=t=out:st={d - EDGE:.3f}:d={EDGE}[a{i}]")
        labels.append(f"[a{i}]")
    f.append("".join(labels) + f"concat=n={len(sounds)}:v=0:a=1,apad=whole_dur={total:.3f}[a]")
    out = Path(out_dir) / f"{clip['slug']}_1080x1920.mp4"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
         "-i", src, "-loop", "1", "-framerate", "24", "-i", card,
         "-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]",
         "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high",
         "-pix_fmt", "yuv420p", "-r", "24", "-g", "48",
         "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
         "-t", f"{total:.3f}", "-movflags", "+faststart", str(out)])
    return out


def main():
    spec = json.load(open(sys.argv[1]))
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    for clip in spec["clips"]:
        print(cut(spec, clip, out_dir))


if __name__ == "__main__":
    main()
