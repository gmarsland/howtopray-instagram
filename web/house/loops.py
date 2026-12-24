# Small silent films for the windows, without a visible seam: the two moments that look most alike are found, and the film goes round between them.
# Where no two moments are alike, the film goes forward and then back.
# python3 loops.py OUT NAME=FILE ...
import sys, subprocess, numpy as np
out = sys.argv[1]
for a in sys.argv[2:]:
    n, f = a.split('='); w, h = 48, 77; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps=24,crop=768:1229:0:20,scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    p = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32); N = len(p); x = 5; best = (1e9, 0, 0)
    for i in range(0, max(1, N-2*x-62)):
        for j in range(i+62, N-x): d = float(np.mean(np.abs(p[i:i+x]-p[j:j+x]))) - .012*(j-i); best = min(best, (d, i, j))
    _, i, j = best; g = f"[0:v]fps=24,crop=768:1229:0:20,scale=480:768:flags=lanczos,format=yuv420p,split[a][b];[a]trim=start_frame={i+x}:end_frame={j+x},setpts=PTS-STARTPTS[m];[b]trim=start_frame={i}:end_frame={i+x},setpts=PTS-STARTPTS[s];[m][s]xfade=fade:duration={(x-1)/24}:offset={(j-i-x)/24}"
    if best[0] > 8: j = min(N, 84); g = f"[0:v]fps=24,crop=768:1229:0:20,scale=480:768:flags=lanczos,format=yuv420p,trim=end_frame={j},setpts=PTS-STARTPTS,split[a][b];[b]reverse,trim=start_frame=1:end_frame={j-1},setpts=PTS-STARTPTS[c];[a][c]concat"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', g, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-movflags', '+faststart', f'{out}/{n}.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{out}/{n}.mp4', '-frames:v', '1', '-quality', '74', f'{out}/{n}.webp'], check=True); print(n, i, j, N, round(best[0], 2))
