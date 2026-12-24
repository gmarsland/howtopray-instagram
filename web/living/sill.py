# cuts the window sill and the soft town outside it into the few light pictures a page needs. python sill.py SILLS TOWN OUT
import sys, numpy as np
from PIL import Image, ImageFilter
S, T, O = sys.argv[1:4]
def grade(im, k):
    a = np.asarray(im.convert('RGBA')).astype('float32'); c = a[..., :3]; g = c.mean(-1, keepdims=True); a[..., :3] = np.clip(g+(c-g)*k, 0, 255); return Image.fromarray(a.astype('uint8'), 'RGBA')
def feather(im, k):
    w, h = im.size; x = np.minimum(np.arange(w), np.arange(w)[::-1])/(w*k); y = np.minimum(np.arange(h), np.arange(h)[::-1])/(h*k); m = np.minimum(np.clip(x, 0, 1)[None], np.clip(y, 0, 1)[:, None]); m = m*m*(3-2*m)
    a = np.asarray(im).copy(); a[..., 3] = (a[..., 3]*m).astype('uint8'); return Image.fromarray(a, 'RGBA')
for n in ('night-cup', 'night-letter', 'night-glasses', 'first-cloth', 'first-cup', 'first-sprig', 'morning-sprig'):
    im = grade(Image.open(f'{S}/{n}.png'), .8 if n[0] != 'm' else .9)
    for w in (1920, 1080): im.resize((w, round(im.height*w/im.width)), 1).save(f'{O}/{n}-{w}.webp', quality=70, method=6, alpha_quality=80)
for n in ('night', 'first'): im = feather(grade(Image.open(f'{S}/{n}-bright.png'), .8), .2); im.resize((im.width//2, im.height//2), 1).save(f'{O}/{n}-glow.webp', quality=64, method=6)
# the town outside, out of focus: every lit window becomes a soft round light
def soft(name, r=7):
    W, H = 960, 540; far, mid = (Image.open(f'{T}/{name}_{k}.png').convert('RGBA').resize((W, H), 1) for k in ('far', 'mid')); a = np.asarray(far).astype('float32').copy(); a[..., 3] *= np.clip(np.arange(H)/(H*.24), 0, 1)[:, None]**1.4
    im = Image.alpha_composite(Image.fromarray(a.astype('uint8'), 'RGBA'), mid); a = np.asarray(im).astype('float32')/255; al = a[..., 3:]; c = (a[..., :3]**2.2)*al; yy, xx = np.mgrid[-r:r+1, -r:r+1]; k = (xx*xx+yy*yy <= r*r+1).astype('float32'); k /= k.sum()
    pad = lambda z: np.pad(z, ((r, r), (r, r)), 'edge'); f = lambda z: np.fft.irfft2(np.fft.rfft2(pad(z))*np.fft.rfft2(np.pad(k, ((0, z.shape[0]-1), (0, z.shape[1]-1)))[:z.shape[0]+2*r, :z.shape[1]+2*r]), s=(z.shape[0]+2*r, z.shape[1]+2*r))[2*r:, 2*r:]
    A = np.clip(f(al[..., 0]), 1e-4, 1); C = np.stack([f(c[..., i]) for i in range(3)], -1)/A[..., None]; C = np.clip(C, 0, 1)**(1/2.2); lit = np.clip((C[..., :1]-C[..., 2:]-.04)*3.4, 0, 1)*(name == 'night'); C = C*(1-lit)+lit*C.max(-1, keepdims=True)*np.array([1.04, .78, .42]); return C, np.clip(A, 0, 1)   # lit windows are gold
def out(c, a, name): Image.fromarray((np.dstack([np.clip(c, 0, 1), np.clip(a, 0, 1)])*255).astype('uint8'), 'RGBA').crop((0, 0, 960, 360)).save(f'{O}/{name}-outside.webp', quality=62, method=6, alpha_quality=70)
c, a = soft('night'); g = c.mean(-1, keepdims=True); out(g+(c-g)*.86, a, 'night')
y = np.linspace(0, 1, 540)[:, None, None]; warm = np.array([.86, .56, .45]); lit = np.clip((c[..., :1]-c[..., 2:]-.12)*5, 0, 1); base = (g+(c-g)*.4)*np.array([1.05, .92, 1.12])+warm*(.26*np.exp(-((y-.42)/.12)**2)); out(base*(1-lit)+(g+(c-g)*.8)*lit, a, 'first')
c, a = soft('dawn'); g = c.mean(-1, keepdims=True); c = 1-(1-(g+(c-g)*.9)**.8)*.6; y = np.arange(540)/540; a = a*(np.clip((y-.2)/.24, 0, 1)**1.3)[:, None]; out(c*np.array([1.01, .985, .94]), a, 'morning')
