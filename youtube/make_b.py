"""Full length video, version (b): the finished episode's sound over its cover (2 December 2026).

Graham, 4.56 pm: "the finished episode's sound over its cover ... Both end with the website's address in the middle
of the last 20 seconds, keeping the sides clear for the end screen."

    python3 make_b.py 22        writes out/NN/full-length-NN-b.mp4, the 1280 x 720 thumbnail and the stills
"""
import json, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
COVERS = Path('/home/claude/podcast-covers/out2/covers/3000')
COVERS_NEW = Path('/home/claude/podcast-covers/out3/covers/3000')
FINISHED = Path('/home/claude/podfinish/out')
EPS = {e['number']: e for e in json.load(open('/home/claude/podsite/episodes.json'))['episodes']}
NAVY, GOLD, CREAM = '#13233f', '#d6b668', '#f5f0e4'
END = 20.0
FONTS = """
@font-face{font-family:Gelasio;src:url(file:///usr/share/fonts/truetype/google-fonts/ofl/gelasio/Gelasio[wght].ttf);font-weight:400 700}
@font-face{font-family:Gelasio;src:url(file:///usr/share/fonts/truetype/google-fonts/ofl/gelasio/Gelasio-Italic[wght].ttf);font-weight:400 700;font-style:italic}
@font-face{font-family:Carlito;src:url(file:///usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf);font-weight:700}
"""
EMBLEM = ('<svg viewBox="0 0 64 64" width="120" height="120" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">'
          '<circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.4">'
          '<path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>')


def cover_path(n):
    # the YouTube cover: the episode's own cover with "FULL LENGTH" in place of "THE PODCAST" (Graham, 4.56 pm:
    # "On YouTube the episodes are full length videos, never a podcast")
    out = HERE / 'covers' / ('episode-%02d-full-length.png' % n)
    if out.exists():
        return out
    out.parent.mkdir(exist_ok=True)
    import importlib.util
    spec = importlib.util.spec_from_file_location('mc', '/home/claude/podcast-covers/make_covers.py')
    mc = importlib.util.module_from_spec(spec); spec.loader.exec_module(mc)
    assert mc.HEAD.count('<b>THE PODCAST</b>') == 1
    mc.HEAD = mc.HEAD.replace('<b>THE PODCAST</b>', '<b>FULL LENGTH</b>')
    e = next(x for x in mc.load()[1] if x['number'] == n)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1500, 'height': 1500}, device_scale_factor=2)
        pg.set_content(mc.cover(e), wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200)
        pg.screenshot(path=str(out)); b.close()
    return out


def page(body, w=1920, h=1080):
    return (f'<!doctype html><html><head><meta charset=utf-8><style>{FONTS}*{{margin:0;padding:0;box-sizing:border-box}}'
            f'html,body{{width:{w}px;height:{h}px;overflow:hidden;background:{NAVY};color:{CREAM};text-align:center}}</style></head>'
            f'<body>{body}</body></html>')


def stills(n, out):
    import base64, io
    from PIL import Image
    buf = io.BytesIO()
    Image.open(cover_path(n)).convert('RGB').resize((1000, 1000), Image.LANCZOS).save(buf, 'PNG')
    cov = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    main = page(f'<img src="{cov}" style="position:absolute;left:460px;top:40px;width:1000px;height:1000px">')
    # the end card: everything inside the middle 640 pixels, so the end screen's boxes can sit on either side
    end = page(
        '<div style="position:absolute;left:640px;width:640px;top:0;height:1080px;display:flex;flex-direction:column;'
        'align-items:center;justify-content:center;gap:0">'
        f'<div style="color:{GOLD}">{EMBLEM}</div>'
        '<div style="font:500 54px/1.15 Gelasio;margin-top:34px">Pray tonight, free.</div>'
        '<div style="font:400 italic 34px/1.3 Gelasio;color:#c9cfdb;margin-top:14px">And read the first chapter.</div>'
        f'<div style="width:84px;height:2px;background:{GOLD};margin:44px 0 40px"></div>'
        f'<div style="font:700 50px/1.18 Carlito;letter-spacing:.01em;color:{GOLD}">HowToPrayForTheSick<br>AndExpectAMiracle.com</div>'
        '<div style="font:500 italic 36px/1.2 Gelasio;margin-top:56px">Jesus is the healer.</div>'
        '</div>')
    thumb = page(f'<img src="{cov}" style="position:absolute;left:280px;top:0;width:720px;height:720px">', 1280, 720)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name, html, w, h in (('main', main, 1920, 1080), ('end', end, 1920, 1080), ('thumbnail', thumb, 1280, 720)):
            pg = b.new_page(viewport={'width': w, 'height': h})
            pg.set_content(html, wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200)
            pg.screenshot(path=str(out / f'{name}.png'))
            pg.close()
        b.close()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out / 'thumbnail.png'), '-q:v', '2', str(out / f'thumbnail-{n:02d}.jpg')], check=True)


def run(args):
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-v', 'error'] + args, check=True)


def main():
    n = int(sys.argv[1])
    e = EPS[n]
    out = HERE / 'out' / ('%02d' % n)
    out.mkdir(parents=True, exist_ok=True)
    wav = next(FINISHED.glob('Episode %02d - *.wav' % n))
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)],
                               capture_output=True, text=True, check=True).stdout)
    stills(n, out)
    enc = ['-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-r', '30']
    body = round(dur - END, 3)
    run(['-framerate', '30', '-i', str(out / 'main.png'), '-vf', f'format=yuv420p,loop=-1:1,trim=duration={body}'] + enc
        + [str(out / 'seg1.tmp.mp4')])
    (out / 'seg1.tmp.mp4').rename(out / 'seg1.mp4')
    run(['-framerate', '30', '-i', str(out / 'main.png'), '-framerate', '30', '-i', str(out / 'end.png'),
         '-filter_complex', '[0]format=yuv420p,loop=-1:1,trim=duration=1,settb=AVTB[a];'
                            f'[1]format=yuv420p,loop=-1:1,trim=duration={END},settb=AVTB[b];'
                            '[a][b]xfade=transition=fade:duration=1:offset=0,format=yuv420p[v]',
         '-map', '[v]'] + enc + [str(out / 'seg2.tmp.mp4')])
    (out / 'seg2.tmp.mp4').rename(out / 'seg2.mp4')
    (out / 'list.txt').write_text("file 'seg1.mp4'\nfile 'seg2.mp4'\n")
    run(['-f', 'concat', '-safe', '0', '-i', str(out / 'list.txt'), '-c', 'copy', str(out / 'video.tmp.mp4')])
    (out / 'video.tmp.mp4').rename(out / 'video.mp4')
    final = out / ('full-length-%02d-b.mp4' % n)
    title = '%s | Full length' % e['title']
    run(['-i', str(out / 'video.mp4'), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart',
         '-metadata', 'title=' + title, '-metadata', 'artist=Graham Marsland', str(final.with_suffix('.tmp.mp4'))])
    final.with_suffix('.tmp.mp4').rename(final)
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate',
                            '-of', 'json', str(final)], capture_output=True, text=True, check=True).stdout
    print(json.dumps({'file': str(final), 'title': title, 'audio_s': round(dur, 2), 'probe': json.loads(probe)}))


if __name__ == '__main__':
    main()
