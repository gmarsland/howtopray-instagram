"""Full length video, version (a): NotebookLM's own video with Graham's opening and closing (2 December 2026).

Graham, 4.56 pm: "NotebookLM's own video from the same chapter and the same instruction, with my opening and closing
added, checked frame by frame (the face of Jesus never shown, no healing shown as real, every Scripture right) ...
Both end with the website's address in the middle of the last 20 seconds, keeping the sides clear for the end screen."

    python3 make_a.py 22 <notebook video file>

Opening: Graham's opening over the FULL LENGTH cover. Then the notebook's video, its sound brought to the same level as
the episodes (-20 LUFS, the same gentle compression, -16 LUFS). Closing: Graham's closing over the cover, the last
20 seconds over the end card (the address in the middle 640 pixels). True-peak limit -1.5 dBTP, as every episode.
Also writes one frame every 2 seconds of the notebook's part into frames/, for the frame-by-frame check.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, '/home/claude/podfinish')
import finish  # noqa: E402  (decode, filt, lufs; SR = 48000)
import make_b  # noqa: E402  (stills)

SR = finish.SR
END = 20.0
ENC = ['-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30']


def run(args):
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-v', 'error'] + args, check=True)


def still(png, seconds, dst):
    run(['-framerate', '30', '-i', str(png), '-vf', f'format=yuv420p,loop=-1:1,trim=duration={seconds:.3f}'] + ENC + [str(dst)])


def main():
    n, src = int(sys.argv[1]), Path(sys.argv[2])
    e = make_b.EPS[n]
    out = HERE / 'out' / ('%02d' % n)
    out.mkdir(parents=True, exist_ok=True)
    if not (out / 'main.png').exists():
        make_b.stills(n, out)
    rec = Path('/home/claude/podrec')
    opening = np.fromfile(rec / 'opening_final.f32', np.float32).astype(np.float64)
    closing = np.fromfile(rec / 'closing_final.f32', np.float32).astype(np.float64)

    # the notebook's sound, at the episodes' level (no trimming, so the pictures stay in step)
    x = finish.decode(src)
    i0, _, _ = finish.lufs(x)
    x = x * 10 ** ((-20 - i0) / 20)
    x = finish.filt(x, 'acompressor=threshold=0.05:ratio=2.5:attack=8:release=150:knee=4:makeup=1')
    i1, _, _ = finish.lufs(x)
    x = x * 10 ** ((-16 - i1) / 20)
    gap1, gap2 = np.zeros(int(0.4 * SR)), np.zeros(int(0.8 * SR))
    whole = np.concatenate([opening, gap1, x, gap2, closing])
    whole = finish.filt(whole, 'aresample=192000,alimiter=limit=0.8414:attack=1:release=50:level=disabled,aresample=48000')
    fi, ftp, _ = finish.lufs(whole)
    wav = out / 'a-sound.wav'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', str(wav)],
                   input=whole.astype(np.float32).tobytes(), check=True)

    t_open = (len(opening) + len(gap1)) / SR
    t_nb = len(x) / SR
    t_close = (len(gap2) + len(closing)) / SR
    assert t_close > END + 1, 'the closing is shorter than the end card'
    still(out / 'main.png', t_open, out / 'a1.mp4')
    run(['-i', str(src), '-an', '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=#13233f,'
         f'fps=30,trim=duration={t_nb:.3f},setpts=PTS-STARTPTS,format=yuv420p'] + ENC + [str(out / 'a2.mp4')])
    still(out / 'main.png', t_close - END, out / 'a3.mp4')
    run(['-framerate', '30', '-i', str(out / 'main.png'), '-framerate', '30', '-i', str(out / 'end.png'),
         '-filter_complex', '[0]format=yuv420p,loop=-1:1,trim=duration=1,settb=AVTB[p];'
                            f'[1]format=yuv420p,loop=-1:1,trim=duration={END},settb=AVTB[q];'
                            '[p][q]xfade=transition=fade:duration=1:offset=0,format=yuv420p[v]',
         '-map', '[v]'] + ENC + [str(out / 'a4.mp4')])
    (out / 'a-list.txt').write_text(''.join(f"file 'a{k}.mp4'\n" for k in (1, 2, 3, 4)))
    run(['-f', 'concat', '-safe', '0', '-i', str(out / 'a-list.txt'), '-c', 'copy', str(out / 'a-video.mp4')])
    final = out / ('full-length-%02d-a.mp4' % n)
    title = '%s | Full length' % e['title']
    run(['-i', str(out / 'a-video.mp4'), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart',
         '-metadata', 'title=' + title, '-metadata', 'artist=Graham Marsland', str(out / 'a-final.tmp.mp4')])
    (out / 'a-final.tmp.mp4').rename(final)
    frames = out / 'frames'
    frames.mkdir(exist_ok=True)
    run(['-i', str(src), '-vf', 'fps=1/2,scale=640:-2', str(frames / 'f%04d.jpg')])
    print(json.dumps({'file': str(final), 'title': title, 'opening_s': round(t_open, 2), 'notebook_s': round(t_nb, 2),
                      'closing_s': round(t_close, 2), 'lufs': fi, 'true_peak': ftp,
                      'frames': len(list(frames.glob('*.jpg')))}))


if __name__ == '__main__':
    main()
