"""The film at the top of the Etsy shop: three windows side by side, one piece after another. 1920 x 1080, no address.
    python3 shopfilm.py <fonts folder>"""
import subprocess, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).parent
MOM, OUT, FPS = Path('/tmp/mom'), HERE / 'shop/shop-film.mp4', 30
W, H, G = 1920, 1080, 6
PW = (W - 2 * G) // 3
SETS = [
 ('heavyweight-crew-sweatshirt-jesus-is-the-healer-pink', 'enamel-camp-mug-i-lift-up-my-eyes-to-the-hills', 'knitted-jumper-jesus-is-the-healer'),
 ('mug-jesus-is-the-healer', 'heavyweight-t-shirt-jesus-is-the-healer-white', 'soy-candle-your-word-is-a-lamp-to-my-feet'),
 ('the-cushion-from-the-boat-in-the-storm', 'organic-cotton-tote-jesus-is-the-healer', 'jigsaw-puzzle-100-large-pieces-green-pastures'),
 ('insulated-water-bottle-jesus-is-the-healer', 'knitted-blessing-blanket-may-the-lord-bless-you-and-keep-you', 'crew-socks-how-beautiful-are-the-feet'),
 ('prayer-journal-what-i-asked-what-he-did', 'is-someone-sick-knock-the-front-garden-sign', 'poster-for-i-am-the-lord-who-heals-you'),
 ('ninety-nine-and-one-the-lost-sheep-puzzle', '52-prayers-for-the-sick-to-print-at-home', 'kids-hoodie-let-the-little-children-come-to-me-navy'),
]


def clip(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(MOM / f'm-{n}.mp4'), '-an', '-vf',
                          f'fps={FPS},scale=-2:{H}:flags=lanczos,crop={PW}:{H},unsharp=5:5:0.4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    s = PW * H * 3
    return [raw[i:i + s] for i in range(0, len(raw), s)]


def title(big, small):
    from base64 import b64encode
    face = lambda w, s: f"@font-face{{font-family:Gelasio;font-weight:{w};font-style:{s};src:url(data:font/woff2;base64,{b64encode(open(f'{sys.argv[1]}/gelasio-latin-{w}-{s}.woff2', 'rb').read()).decode()})}}"
    rays = ''.join(f'<path d="M0 -30V-{37 if i % 3 else 43}" transform="rotate({i * 30})"/>' for i in range(12))
    html = f"""<!doctype html><meta charset=utf-8><style>{face(600, 'normal')}{face(400, 'italic')}*{{margin:0}}body{{width:{W}px;height:{H}px;background:radial-gradient(circle at 50% 42%,#2b4670,#13233f 72%);color:#f5f0e4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}}</style>
    <svg viewBox="-50 -50 100 100" width=230 height=230><g fill=none stroke=#d6b668 stroke-width=2.6 stroke-linecap=round><circle r=21 />{rays}<path d="M0 -12V12M-7 -4H7"/></g></svg>{big}<div style="font:52px Carlito;color:#d6b668;margin-top:44px">{small}</div>"""
    Path('/tmp/t.html').write_text(html)
    subprocess.run(['node', '-e', "const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});await p.goto('file:///tmp/t.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'/tmp/t.png'});await b.close()})()"], check=True)
    return Image.open('/tmp/t.png').convert('RGB')


NAME = '<div style="font:600 200px/1 Gelasio;letter-spacing:.04em;margin-top:20px">JESUS</div><div style="font:italic 400 108px/1.1 Gelasio">is the healer.</div>'
first = title('<div style="font:600 104px/1.15 Gelasio;margin-top:40px">Somebody you love is sick,<br>and you want to pray.</div>', 'Something to wear, something to give, something to pray')
last = title(NAME, 'Clothes, gifts and prayers for somebody you love')
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an',
                       '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT)], stdin=subprocess.PIPE)
put = lambda im: ff.stdin.write(im.tobytes())


def frame(clips, i):
    im = Image.new('RGB', (W, H), (214, 182, 104))
    for c, fr in enumerate(clips):
        im.paste(Image.frombytes('RGB', (PW, H), fr[min(i, len(fr) - 1)]), (c * (PW + G), 0))
    return im


for i in range(66): put(first)
prev = first
for s in SETS:
    cl = [clip(n) for n in s]
    n = 60
    for i in range(n):
        im = frame(cl, i)
        if i < 9: im = Image.blend(prev, im, (i + 1) / 10)
        put(im)
    prev = im
for i in range(84): put(Image.blend(prev, last, min(1, (i + 1) / 12)))
ff.stdin.close(); print(ff.wait(), OUT.stat().st_size // 1024)
