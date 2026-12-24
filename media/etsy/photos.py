"""The pictures of each Etsy listing, best first, 1500 x 2000 (or the size they have), cut-outs laid on a real ground.
    python3 photos.py [keys]    writes pictures/<key>-<n>.jpg"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
from video import V, load, look, PICS, PH
FP, ST, OUT = Path('/tmp/fp'), Path('/tmp/st'), Path(__file__).parent / 'pictures'
W, H = 1500, 2000

# a cut-out standing in its coloured scene: (cut-out, scene)
SCENE = {
 'kids-children-navy': ('m-kids-hoodie-let-the-little-children-come-to-me-navy', '0285a1d9'),
 'hem': ('m-the-hem-a-knitted-blanket-with-a-fringe-to-hold', 'cf2398cb'),
 'cushion': ('m-the-cushion-from-the-boat-in-the-storm', 'c286b4c7'),
 'bowl': ('m-the-crumbs-a-bowl-for-the-dog', '85b1b08f'),
 'mat': ('m-the-mat-a-rug-for-coming-home', '101fd77c'),
 'sign': ('m-is-someone-sick-knock-the-front-garden-sign', 'ac0be131'),
}
# a finished scene, as it is
FULL = {'mark': 'every-word-of-mark-1-000-piece-puzzle', 'scan': 'what-does-it-say-the-puzzle-you-can-scan',
 'sight': 'not-by-sight-the-almost-impossible-puzzle', 'sheep': 'ninety-nine-and-one-the-lost-sheep-puzzle',
 'map': 'where-jesus-healed-a-map-in-pieces', 'last-piece': 'the-last-piece-a-puzzle-for-a-hospital-table', 'crew-same-navy': 'ad821dde'}

P = {   # after the scene, in this order; (name, x, y, zoom) is a close look
 'hoodie-navy': ['hoodie-navy_0', 'hoodie-navy_1', 'hoodie-navy_5', 'hoodie-navy_4', ('hoodie-navy_0', .5, .6, 2)],
 'w-tee-light': ['w-tee-light_0', 'w-tee-light_1', 'w-tee-light_2', 'w-tee-light_3', 'w-tee-light_4', 'w-tee-light_5'],
 'w-tee-navy': ['w-tee-navy_1', 'w-tee-navy_0', 'w-tee-navy_2', 'w-tee-navy_3', 'w-tee-navy_4', 'w-tee-navy_5'],
 'tee-navy': ['tee-navy_0', 'tee-navy_1', 'tee-navy_6', 'tee-navy_4', 'tee-navy_5', ('tee-navy_1', .5, .5, 1.9)],
 'tee-light': ['fp:heavyweight-t-shirt-jesus-is-the-healer-white', 'tee-light_0', 'tee-light_1', 'tee-light_3', 'tee-light_4', 'tee-light_5'],
 'hoodie-light': ['hoodie-light_0', 'hoodie-light_3', 'hoodie-light_1', 'hoodie-light_6', 'hoodie-light_4', 'hoodie-light_5'],
 'crew-light': ['crew-light_2', 'crew-light_1', 'crew-light_3', 'crew-light_0'],
 'crew-same-navy': ['crew-same-navy_1', 'crew-same-navy_6', 'crew-same-navy_5', 'crew-same-navy_0', 'crew-same-navy_2'],
 'crew-same-light': ['17d90c0e_Cream_0', '17d90c0e_Pink_0', '17d90c0e_Cream_1', '17d90c0e_White_0', '17d90c0e_White_1', '17d90c0e_Pink_1'],
 'tee-written': ['32bd6ba6_Pink_0', '32bd6ba6_Cream_0', '32bd6ba6_Cream_1', '32bd6ba6_White_0', '32bd6ba6_White_1', '32bd6ba6_Pink_1'],
 'knit-navy': ['knit-navy_1', 'knit-navy_0', 'knit-navy_2', ('knit-navy_1', .5, .52, 2)],
 'kids-children-navy': ['kids-children-navy_1', 'kids-children-navy_2', 'kids-children-navy_0'],
 'cushion': ['cushion_0', 'cushion_1', ('cushion_0', .5, .6, 1.9), ('cushion_1', .5, .45, 1.9)],
 'sign': ['sign_0', ('sign_0', .5, .38, 1.35), 'sign_2', 'sign_3'],
 'mat': ['mat_0', ('mat_0', .5, .5, 2.4), ('mat_0', .22, .5, 2.4), 'mat_1', 'mat_2'],
 'mug': ['mug_0', 'mug_1', 'mug_2', 'mug_3'],
 'last-piece': ['last-piece_5', 'last-piece_0', ('last-piece_0', .45, .3, 2), 'last-piece_2', 'last-piece_4'],
 'hem': ['hem_0', ('hem_0', .5, .74, 1.8), ('hem_0', .5, .84, 3)],
 'blessing': ['blessing_1', 'blessing_0', 'blessing_2', 'blessing_3'],
 'bowl': ['bowl_1', 'bowl_0', 'bowl_2', 'bowl_3', 'bowl_4', 'bowl_5'],
 'mark': ['mark_5', 'mark_0', 'mark_4', 'mark_2', 'mark_1'], 'scan': ['scan_5', 'scan_0', 'scan_4', 'scan_2', 'scan_1'],
 'sight': ['sight_5', 'sight_0', 'sight_4', 'sight_2', 'sight_1'], 'sheep': ['sheep_5', 'sheep_0', 'sheep_4', 'sheep_2', 'sheep_1'],
 'map': ['map_5', 'map_0', 'map_4', 'map_2', 'map_1'],
 'pastures': ['pastures_1', 'pastures_0', 'pastures_2', 'pastures_3', 'pastures_4'],
 'calendar': [f'calendar_{i}' for i in range(8)],
 'candle': [f'candle_{i}' for i in (1, 0, 2, 3)], 'camp-mug': [f'camp-mug_{i}' for i in range(4)],
 'bottle': [f'bottle_{i}' for i in (3, 0, 1, 2)], 'tote': [f'tote_{i}' for i in range(6)],
 'journal-book': [f'journal-book_{i}' for i in range(3)], 'socks': ['socks_1', 'socks_2', 'socks_0'],
 **{k: [f'{k}_{i}' for i in range(4)] for k in ('poster-diseases', 'poster-willing', 'poster-heals', 'poster-love')},
}


def picture(p):
    name, cx, cy, z = p if isinstance(p, tuple) else (p, .5, .5, 1)
    im = load(str(FP / f'm-{name[3:]}.img') if name.startswith('fp:') else name)
    b = min(im.width / W, im.height / H) / z
    w, h = W * b, H * b
    x, y = min(max(cx * im.width - w / 2, 0), im.width - w), min(max(cy * im.height - h / 2, 0), im.height - h)
    return im.resize((W, H), Image.LANCZOS, box=(x, y, x + w, y + h))


def scene(k):
    if k in FULL:
        return Image.open(FP / f'm-{FULL[k]}.img').convert('RGB').resize((W, H), Image.LANCZOS)
    cut, bg = SCENE[k]
    g = Image.open(ST / f'{bg}.webp').convert('RGB').resize((W, H), Image.LANCZOS)
    c = Image.open(FP / f'{cut}.img').convert('RGBA').resize((W, H), Image.LANCZOS)
    a = c.getchannel('A')
    s = a.resize((W // 8, H // 8)).filter(ImageFilter.GaussianBlur(4)).resize((W, H)).point(lambda v: v * 0.42)
    m = Image.new('L', (W, H), 0)
    m.paste(s, (6, 26))
    g.paste((25, 25, 40), (0, 0), m)
    g.paste(c, (0, 0), a)
    return g


if __name__ == '__main__':
    for k in sys.argv[1:] or P:
        L = ([scene(k)] if k in SCENE or k in FULL else []) + [picture(p) for p in P[k]]
        for i, im in enumerate(L, 1):
            im.save(OUT / f'{k}-{i}.jpg', quality=88)
        print(k, len(L), flush=True)
