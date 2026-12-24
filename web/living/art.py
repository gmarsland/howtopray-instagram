# cuts the rendered town into the few light pictures a page needs. python art.py RENDERS OUT
import sys, numpy as np
from PIL import Image, ImageFilter
R, O = sys.argv[1:3]
def grade(im, night):
    a = np.asarray(im.convert('RGBA')).astype('float32'); c = a[..., :3]; g = c.mean(-1, keepdims=True)
    lit = np.clip((c[..., 1]-c[..., 2]-60)/70, 0, 1)*np.clip((c[..., 0]-190)/50, 0, 1); c[..., 1] -= 26*lit; c[..., 2] += 14*lit  # the light is gold, not lemon
    c = g+(c-g)*(.84 if night else .92); a[..., :3] = np.clip(c if night else 255*(np.clip(c, 0, 255)/255)**.74, 0, 255); return Image.fromarray(a.astype('uint8'), 'RGBA')
def feather(im, k=.16):
    w, h = im.size; x = np.minimum(np.arange(w), np.arange(w)[::-1])/(w*k); y = np.minimum(np.arange(h), np.arange(h)[::-1])/(h*k)
    m = np.clip(np.minimum.outer(np.ones(h), x), 0, 1)*np.clip(y, 0, 1)[:, None]; m = m*m*(3-2*m)
    a = np.asarray(im).copy(); a[..., 3] = (a[..., 3]*m).astype('uint8'); return Image.fromarray(a, 'RGBA')
CROPS = {'left': (0, 46, 31, 82), 'town': (45, 43, 72, 67), 'right': (75, 43, 100, 84), 'door': (51, 47, 62, 66)}
for s in ('night', 'dawn'):
    n = s == 'night'; far, mid, bright = (grade(Image.open(f'{R}/{s}_{k}.png'), n) for k in ('far', 'mid', 'bright')); W, H = mid.size
    a = np.asarray(far).copy()
    if not n: a[..., :3] = (a[..., :3]*.5+np.array([250, 236, 208])*.5).astype('uint8')  # the hills behind stand in morning haze
    a[..., 3] = (a[..., 3]*np.clip(np.arange(H)/(H*.24), 0, 1)[:, None]**1.4).astype('uint8'); far = Image.fromarray(a, 'RGBA')
    for w in (1920, 1080):
        far.resize((w//2, w//2*9//16), 3).save(f'{O}/{s}-far-{w}.webp', quality=72, method=6)
        mid.resize((w, w*9//16), 1).save(f'{O}/{s}-mid-{w}.webp', quality=68 if w > 1500 else 66, method=6, alpha_quality=80)
    for k, (l, t, r, b) in CROPS.items():
        p = bright.crop((round(l*W/100), round(t*H/100), round(r*W/100), round(b*H/100)))
        if k == 'door': 
            q = np.asarray(p).astype('float32').copy(); q[..., :3] = np.clip(q[..., :3]*1.25+18, 0, 255); p = Image.fromarray(q.astype('uint8'), 'RGBA')
        p = feather(p, .3 if k == 'door' else .16); p.resize((p.width*5//8, p.height*5//8), 1).save(f'{O}/{s}-{k}.webp', quality=62, method=6)
    try:
        p = feather(grade(Image.open(f'{R}/{s}_out.png'), n), .2); p.resize((p.width*5//8, p.height*5//8), 1).save(f'{O}/{s}-out.webp', quality=62, method=6)
    except FileNotFoundError: pass
