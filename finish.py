"""Finish podcast episodes: Graham's opening + the notebook episode + Graham's closing (26 November 2026).

For each episode file from the notebook (AAC, 44.1 kHz mono, about -24 LUFS):
  1. decode to 48 kHz mono float, trim silence at the very start and end (keep 0.1 s before, 0.3 s after);
  2. bring to -20 LUFS, gentle compression (the same settings as Graham's voice), then -16 LUFS;
  3. join: opening, 0.4 s quiet, episode, 0.8 s quiet, closing;
  4. true-peak limiter at -1.5 dBTP (at 192 kHz), final loudness check;
  5. MP3, mono, 44.1 kHz, 96 kbps, with title, artist, album, track number and the episode cover.

    python3 finish.py <episode number> <notebook file> [...]
"""
import sys, json, subprocess, re
from pathlib import Path
import numpy as np

SR = 48000
HERE = Path(__file__).resolve().parent
REC = HERE / 'voice'          # Graham's opening and closing, 48 kHz mono float (.f32)
COVERS = HERE / 'media' / 'covers' / '1000'
OUT = HERE / 'finished'       # not kept in git
OUT.mkdir(exist_ok=True)
EPS = {e['number']: e for e in json.load(open(HERE / 'episodes.json'))['episodes']}


def ff(args, inp=None):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-v', 'error'] + args, input=inp,
                          capture_output=True, check=True).stdout


def decode(path):
    raw = ff(['-i', str(path), '-ac', '1', '-af', 'aresample=48000:resampler=soxr:precision=28', '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).astype(np.float64)


def filt(x, af):
    raw = ff(['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af, '-f', 'f32le', '-'], x.astype(np.float32).tobytes())
    return np.frombuffer(raw, np.float32).astype(np.float64)


def lufs(x):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True)
    t = r.stderr.decode()
    i = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', t)[-1])
    tp = float(re.findall(r'Peak:\s+(-?[\d.inf]+) dBFS', t)[-1])
    lra = float(re.findall(r'LRA:\s+(-?[\d.]+) LU', t)[-1])
    return i, tp, lra


def trim(x):
    h = int(0.02 * SR)
    n = len(x) // h
    db = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-12)
    on = np.where(db > -45)[0]
    a = max(0, on[0] * h - int(0.1 * SR))
    b = min(len(x), (on[-1] + 1) * h + int(0.3 * SR))
    y = x[a:b].copy()
    f = int(0.01 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-int(0.2 * SR):] *= np.linspace(1, 0, int(0.2 * SR))
    return y, a / SR, (len(x) - b) / SR


def finish(n, path):
    e = EPS[n]
    x = decode(path)
    raw_i, raw_tp, _ = lufs(x)
    x, cut_a, cut_b = trim(x)
    i0, _, _ = lufs(x)
    x = x * 10 ** ((-20 - i0) / 20)
    x = filt(x, 'acompressor=threshold=0.05:ratio=2.5:attack=8:release=150:knee=4:makeup=1')
    i1, _, _ = lufs(x)
    x = x * 10 ** ((-16 - i1) / 20)
    opening = np.fromfile(REC / 'opening_final.f32', np.float32).astype(np.float64)
    closing = np.fromfile(REC / 'closing_final.f32', np.float32).astype(np.float64)
    whole = np.concatenate([opening, np.zeros(int(0.4 * SR)), x, np.zeros(int(0.8 * SR)), closing])
    pre_peak = 20 * np.log10(np.abs(whole).max())
    over = (np.abs(whole) > 10 ** (-1.5 / 20)).mean() * 100
    whole = filt(whole, 'aresample=192000,alimiter=limit=0.8414:attack=1:release=50:level=disabled,aresample=48000')
    fi, ftp, flra = lufs(whole)
    base = 'Episode %02d - %s' % (n, re.sub(r'[\\/:*?"<>|]', '', e['title']).rstrip('?').strip())
    wav = OUT / (base + '.wav')
    mp3 = OUT / (base + '.mp3')
    ff(['-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', str(wav)], whole.astype(np.float32).tobytes())
    ff(['-y', '-i', str(wav), '-i', str(COVERS / ('episode-%02d.jpg' % n)),
        '-map', '0:a', '-map', '1:v', '-af', 'aresample=44100:resampler=soxr:precision=28',
        '-c:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', '-c:v', 'mjpeg', '-disposition:v', 'attached_pic',
        '-id3v2_version', '3',
        '-metadata', 'title=Episode %d: %s' % (n, e['title']),
        '-metadata', 'artist=Graham Marsland',
        '-metadata', 'album_artist=Graham Marsland',
        '-metadata', 'album=How to Pray for the Sick and Expect a Miracle: The Podcast',
        '-metadata', 'track=%d' % n,
        '-metadata', 'genre=Podcast',
        '-metadata', 'date=2026',
        '-metadata', 'comment=%s The two voices are made with artificial intelligence from the text of the book. Jesus is the healer. Keep seeing your doctor.' % e['lensTitle'],
        '-metadata:s:v', 'title=Episode %d cover' % n, '-metadata:s:v', 'comment=Cover (front)',
        str(mp3)])
    mi, mtp, _ = lufs(decode(mp3))
    secs = len(whole) / SR
    rep = {'n': n, 'notebook_s': round(len(decode(path)) / SR, 1) if False else None,
           'raw_lufs': raw_i, 'raw_tp': raw_tp, 'trimmed_start_s': round(cut_a, 2), 'trimmed_end_s': round(cut_b, 2),
           'pre_limit_peak_db': round(pre_peak, 1), 'over_ceiling_pct': round(over, 3),
           'final_lufs': fi, 'final_tp': ftp, 'final_lra': flra, 'mp3_lufs': mi, 'mp3_tp': mtp,
           'seconds': round(secs, 1), 'mp3_bytes': mp3.stat().st_size, 'mp3': mp3.name}
    print(json.dumps(rep))
    return rep


if __name__ == '__main__':
    args = sys.argv[1:]
    reps = [finish(int(args[k]), args[k + 1]) for k in range(0, len(args), 2)]
    log = HERE / 'finished.json'
    old = json.load(open(log)) if log.exists() else {}
    for r in reps:
        old[str(r['n'])] = r
    json.dump(old, open(log, 'w'), indent=1)
