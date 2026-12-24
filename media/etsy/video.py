"""Short silent videos for the Etsy listings: a two second moving scene, then the
piece's own pictures with a slow push in. 1080 x 1440, 30 a second, no sound, no address.

Pictures: PH (from the shop's own list) and PICS (by colour). Scenes: MOM.
    python3 video.py            every listing
    python3 video.py mug sign   only these
"""
import subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageFilter

PH, PICS, MOM = Path('/tmp/ph'), Path('/tmp/pics'), Path('/tmp/mom')
OUT = Path(__file__).parent / 'video'
W, H, FPS = 1080, 1440, 30
HOLD, FADE = 54, 10          # frames a picture stands, frames of a cross fade
CREAM = (245, 240, 228)

# scene, then pictures: name, or (name, centre x, centre y, zoom) for a close look
V = {
 'hoodie-navy': (None, ['hoodie-navy_0', 'hoodie-navy_1', 'hoodie-navy_4', 'hoodie-navy_5']),
 'w-tee-light': (None, ['w-tee-light_1', 'w-tee-light_2', 'w-tee-light_3', 'w-tee-light_4', 'w-tee-light_5']),
 'w-tee-navy': (None, ['w-tee-navy_0', 'w-tee-navy_1', 'w-tee-navy_2', 'w-tee-navy_3', 'w-tee-navy_5']),
 'tee-navy': (None, ['tee-navy_0', 'tee-navy_1', 'tee-navy_4', 'tee-navy_6']),
 'tee-light': ('heavyweight-t-shirt-jesus-is-the-healer-white', ['tee-light_0', 'tee-light_1', 'tee-light_4', 'tee-light_5']),
 'hoodie-light': (None, ['hoodie-light_0', 'hoodie-light_1', 'hoodie-light_3', 'hoodie-light_4', 'hoodie-light_6']),
 'crew-light': ('heavyweight-crew-sweatshirt-jesus-is-the-healer-pink', ['crew-light_2', 'crew-light_3', 'crew-light_0']),
 'crew-same-navy': ('ad821dde', ['crew-same-navy_1', 'crew-same-navy_5', 'crew-same-navy_6']),
 'crew-same-light': (None, ['17d90c0e_Cream_0', '17d90c0e_Pink_0', '17d90c0e_White_0', '17d90c0e_Cream_1']),
 'tee-written': (None, ['32bd6ba6_Cream_0', '32bd6ba6_Pink_0', '32bd6ba6_White_0', '32bd6ba6_Cream_1']),
 'knit-navy': ('knitted-jumper-jesus-is-the-healer', ['knit-navy_1', 'knit-navy_2', ('knit-navy_1', .5, .52, 2)]),
 'kids-children-navy': ('kids-hoodie-let-the-little-children-come-to-me-navy', ['kids-children-navy_1', 'kids-children-navy_2', 'kids-children-navy_0']),
 'cushion': ('the-cushion-from-the-boat-in-the-storm', ['cushion_0', 'cushion_1', ('cushion_0', .5, .6, 1.9), ('cushion_1', .5, .45, 1.9)]),
 'sign': ('is-someone-sick-knock-the-front-garden-sign', ['sign_0', ('sign_0', .5, .38, 1.35), 'sign_2']),
 'mat': ('the-mat-a-rug-for-coming-home', ['mat_0', ('mat_0', .5, .5, 2.4), ('mat_0', .22, .5, 2.4), 'mat_1']),
 'mug': ('mug-jesus-is-the-healer', ['mug_1', 'mug_2', 'mug_3']),
 'last-piece': ('the-last-piece-a-puzzle-for-a-hospital-table', ['last-piece_5', 'last-piece_0', ('last-piece_0', .45, .3, 2), 'last-piece_2']),
 'hem': ('the-hem-a-knitted-blanket-with-a-fringe-to-hold', ['hem_0', ('hem_0', .5, .74, 1.8), ('hem_0', .5, .84, 3)]),
 'blessing': ('knitted-blessing-blanket-may-the-lord-bless-you-and-keep-you', ['blessing_1', 'blessing_2', 'blessing_3']),
 'bowl': ('the-crumbs-a-bowl-for-the-dog', ['bowl_1', 'bowl_2', 'bowl_4', 'bowl_5']),
 'mark': ('every-word-of-mark-1-000-piece-puzzle', ['mark_5', 'mark_0', ('mark_0', .5, .5, 2.2), 'mark_2']),
 'scan': (None, ['scan_5', 'scan_1', 'scan_4', 'scan_2']),
 'sight': ('not-by-sight-the-almost-impossible-puzzle', ['sight_5', 'sight_0', 'sight_4', 'sight_2']),
 'sheep': ('ninety-nine-and-one-the-lost-sheep-puzzle', ['sheep_5', 'sheep_0', 'sheep_4', 'sheep_2']),
 'map': ('where-jesus-healed-a-map-in-pieces', ['map_5', 'map_0', 'map_4', 'map_2']),
 'pastures': ('jigsaw-puzzle-100-large-pieces-green-pastures', ['pastures_1', 'pastures_2', 'pastures_3', 'pastures_4']),
 'calendar': ('2027-wall-calendar-a-year-of-healing-scripture', ['calendar_1', 'calendar_2', 'calendar_5', 'calendar_6', 'calendar_3']),
 'candle': ('soy-candle-your-word-is-a-lamp-to-my-feet', ['candle_1', 'candle_2', 'candle_3']),
 'camp-mug': ('enamel-camp-mug-i-lift-up-my-eyes-to-the-hills', ['camp-mug_1', 'camp-mug_2', 'camp-mug_3']),
 'bottle': ('insulated-water-bottle-jesus-is-the-healer', ['bottle_1', 'bottle_2', 'bottle_3']),
 'tote': ('organic-cotton-tote-jesus-is-the-healer', ['tote_1', 'tote_2', 'tote_3', 'tote_5']),
 'journal-book': ('prayer-journal-what-i-asked-what-he-did', ['journal-book_1', 'journal-book_2', ('journal-book_1', .5, .55, 1.8)]),
 'socks': ('crew-socks-how-beautiful-are-the-feet', ['socks_2', 'socks_0', ('socks_1', .5, .45, 1.8)]),
 'poster-diseases': ('poster-he-heals-all-your-diseases', ['poster-diseases_1', 'poster-diseases_2', 'poster-diseases_3']),
 'poster-willing': ('poster-i-am-willing', ['poster-willing_1', 'poster-willing_2', 'poster-willing_3']),
 'poster-heals': ('poster-for-i-am-the-lord-who-heals-you', ['poster-heals_1', 'poster-heals_2', 'poster-heals_3']),
 'poster-love': ('poster-we-love-because-he-first-loved-us', ['poster-love_1', 'poster-love_2', 'poster-love_3']),
}


def load(name):
    p = next(q for q in (PH / f'{name}.img', PICS / f'{name}.jpg', Path(name)) if q.exists())
    im = Image.open(p)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        a = im.getchannel('A')
        if a.getextrema()[0] < 255:       # a cut-out: put it on cream, with a soft shadow
            bg = Image.new('RGB', im.size, CREAM)
            s = a.resize((im.width // 8, im.height // 8)).filter(ImageFilter.GaussianBlur(5)).resize(im.size)
            off = Image.new('L', im.size, 0)
            off.paste(s.point(lambda v: v * 0.22), (0, im.height // 90))
            bg.paste((60, 50, 30), (0, 0), off)
            bg.paste(im, (0, 0), a)
            return bg
    return im.convert('RGB')


def look(shot, i, n):
    """Frame i of n of a picture: a slow push in, on parts of a pixel so that it never shakes."""
    im, cx, cy, z = shot
    z = z * (1 + 0.07 * i / n)
    base = min(im.width / W, im.height / H)
    w, h = W * base / z, H * base / z
    x = min(max(cx * im.width - w / 2, 0), im.width - w)
    y = min(max(cy * im.height - h / 2, 0), im.height - h)
    return im.resize((W, H), Image.BILINEAR if w < W * 1.5 else Image.HAMMING, box=(x, y, x + w, y + h))


def make(key, table=V, out=OUT):
    scene, pics = table[key]
    clips = []
    if scene:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(MOM / f'm-{scene}.mp4'), '-an', '-vf',
                              f'fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},unsharp=5:5:0.4',
                              '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
        size = W * H * 3
        fr = [raw[i:i + size] for i in range(0, len(raw), size)]
        clips.append((len(fr), lambda i, f=fr: Image.frombytes('RGB', (W, H), f[i])))
    for p in pics:
        name, cx, cy, z = p if isinstance(p, tuple) else (p, .5, .5, 1)
        shot = (load(name), cx, cy, z)
        clips.append((HOLD, lambda i, s=shot: look(s, i, HOLD)))
    f = out / f'{key}.mp4'
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                           '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p',
                           '-movflags', '+faststart', str(f)], stdin=subprocess.PIPE)
    total = 0
    for c, (n, get) in enumerate(clips):
        for i in range(FADE if c else 0, n):
            im = get(i)
            if i >= n - FADE and c + 1 < len(clips):
                k = i - (n - FADE)
                im = Image.blend(im, clips[c + 1][1](k), (k + 1) / (FADE + 1))
            ff.stdin.write(im.tobytes())
            total += 1
    ff.stdin.close()
    assert ff.wait() == 0
    assert 3 <= total / FPS <= 15, (key, total / FPS)
    return key, round(total / FPS, 2), f.stat().st_size // 1024


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as e:
        for r in e.map(make, sys.argv[1:] or list(V)):
            print(*r, flush=True)
