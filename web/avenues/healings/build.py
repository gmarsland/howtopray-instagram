"""Builds healings.html, and town.svg for the link picture. Verses are read from the Berean Standard Bible file, never typed,
and every quotation inside a story is checked against the passage named beside it."""
import json, math, random, re, sys, html
from stories import S, CHIPS
BSB = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dl/bsb/BSB.json'
B = {b['name']: {c['chapter']: {v['verse']: v['text'] for v in c['verses']} for c in b['chapters']} for b in json.load(open(BSB))['books']}
R = random.Random(12)

# ---- the town: flat paper houses on a hillside above a lake, drawn from the far ones to the near ones
W, H = 1000, 900
def ridge(y, amp, n, seed):
    r = random.Random(seed); pts = [(i * W / n, y + amp * (math.sin(i * 1.7 + seed) * .6 + r.uniform(-.4, .4))) for i in range(n + 1)]
    return pts
def poly(pts, base): return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + f'L{W} {base}L0 {base}Z'
def torn(pts, col, op=.5):  # the pale torn edge of a sheet of paper
    r = random.Random(len(pts)); p = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for k in range(6): p.append((x0 + (x1 - x0) * k / 6, y0 + (y1 - y0) * k / 6 + r.uniform(-1.6, 1.6)))
    p.append(pts[-1]); return f'<path d="M{"L".join(f"{x:.0f} {y:.1f}" for x, y in p)}" fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="2.2"/>'
def house(x, y, s, wide=1.0, tone=0):
    """x, y is the foot of the near corner; s is the scale."""
    w, d, h = 62 * s * wide, 34 * s, 58 * s; k = .42
    f = ['#33496f', '#2c4166', '#3a5078'][tone % 3]; g = ['#1c2f50', '#182a49', '#213558'][tone % 3]; roof = ['#4a618b', '#425981', '#536a94'][tone % 3]
    A = (x, y); Bx = (x + w, y - w * .1); C = (x - d, y - d * k)
    P = lambda *q: 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in q) + 'Z'
    up = lambda p: (p[0], p[1] - h); D = (x + w - d, y - w * .1 - d * k)
    out = f'<path d="{P(A, Bx, up(Bx), up(A))}" fill="{f}"/><path d="{P(A, C, up(C), up(A))}" fill="{g}"/><path d="{P(up(A), up(Bx), up(D), up(C))}" fill="{roof}"/>'
    m = 4.5 * s; ia, ib, ic, idd = (x, y - h - m * 1.1), (x + w - m * 2.4, y - w * .1 - h - m * .9), (x - d + m * 1.6, y - d * k - h - m * .1), (x + w - d - m, y - w * .1 - d * k - h + m * .1)
    out += f'<path d="{P(ia, ib, idd, ic)}" fill="#2a3e62"/><path d="M{x:.1f} {y-h:.1f}L{x+w:.1f} {y-w*.1-h:.1f}" stroke="#8b9cbb" stroke-opacity=".5" stroke-width="{1.3*s:.1f}"/>'
    wx, wy, ww, wh = x + w * .2, y - h * .3, w * .2, h * .32   # window
    q = lambda X, Y: (X, Y - (X - x) * .1)
    win = P(q(wx, wy - wh), q(wx + ww, wy - wh), q(wx + ww, wy), q(wx, wy))
    dx, dw, dh = x + w * .58, w * .23, h * .6
    door = P(q(dx, y), q(dx + dw, y), q(dx + dw, y - dh), q(dx, y - dh))
    cx, cy = q(wx + ww / 2, wy - wh / 2)
    halo = f'<circle class="halo" cx="{cx:.0f}" cy="{cy:.0f}" r="{70*s:.0f}" fill="url(#g)"/>'
    spill = f'<path class="spill" d="{P(q(dx, y), q(dx + dw, y), (dx + dw * 2.1, y + 26 * s), (dx - dw * .3, y + 30 * s))}" fill="url(#s)"/>'
    return out, f'<path class="win" d="{win}"/><path class="win" d="{door}"/>', halo, spill
PLACES = [  # id, x, y, scale, width: far to near
 ('official', 880, 360, .62, 1), ('centurion', 560, 384, .68, 1.05), ('sisters', 322, 408, .74, 1), ('ears', 116, 452, .84, 1), ('again', 600, 474, .9, 1.05), ('unnamed', 440, 462, .82, .95),
 ('mother', 236, 540, 1.04, 1), ('jairus', 588, 588, 1.14, 1.2), ('unsure', 834, 566, 1.12, 1), ('simon', 92, 668, 1.26, 1.1), ('friends', 390, 710, 1.32, 1.2), ('sunset', 716, 720, 1.42, 1.15), ('last', 372, 846, 1.45, 1)]
DARK = [(208, 366, .5), (412, 356, .5), (440, 368, .56), (684, 360, .54), (724, 370, .6), (504, 342, .42), (944, 386, .66), (26, 396, .6), (76, 404, .66), (388, 398, .6), (700, 452, .8), (916, 482, .9), (30, 530, .95), (936, 520, .95), (150, 560, 1.02), (724, 512, .92), (942, 690, 1.28), (30, 780, 1.4)]
def town(link=True):
    o = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="A small town of paper houses beside a lake at night">',
     '<defs><radialGradient id="g"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset=".45" stop-color="#d6b668" stop-opacity=".2"/><stop offset="1" stop-color="#d6b668" stop-opacity="0"/></radialGradient>'
     '<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient>'
     '<radialGradient id="k" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="#d6b668" stop-opacity=".42"/><stop offset="1" stop-color="#d6b668" stop-opacity="0"/></radialGradient></defs>',
     f'<rect width="{W}" height="{H}" fill="#13233f"/><rect y="0" width="{W}" height="236" fill="url(#k)"/>']
    for _ in range(26):
        x, y, r = R.uniform(20, 980), R.uniform(8, 150), R.uniform(.8, 2)
        o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#d6b668" opacity="{R.uniform(.35,.9):.2f}"/>')
    a = ridge(196, 34, 7, 3); b = ridge(232, 26, 9, 8)
    o += [f'<path d="{poly(a, 320)}" fill="#22365a"/>', torn(a, '#c9b27a', .6), f'<path d="{poly(b, 320)}" fill="#1a2c4d"/>', torn(b, '#8fa0bd', .35)]
    o.append(f'<path d="M0 262H{W}V318H0Z" fill="#24406b"/>' + ''.join(f'<path d="M{x} {y}h{l}" stroke="#d6b668" stroke-opacity=".{q}" stroke-width="1.6" stroke-linecap="round"/>' for x, y, l, q in [(452, 270, 96, 6), (470, 279, 64, 5), (436, 288, 120, 35), (482, 298, 44, 3), (180, 284, 40, 15), (760, 292, 60, 15)]))
    for y, amp, n, sd, c in [(312, 9, 8, 2, '#1f3459'), (404, 15, 7, 5, '#1b2f52'), (504, 18, 6, 6, '#172947'), (614, 20, 6, 9, '#13233e'), (742, 20, 5, 4, '#0f1d36')]:
        rr = ridge(y, amp, n, sd); low = [(x, yy + 7) for x, yy in rr]
        o.append(f'<path d="{poly(rr, H)}" fill="#40567f"/><path d="{poly(low, H)}" fill="{c}"/>' + torn(rr, '#a9b6cf', .55))
    # the road, from the lake to the last house: wide near us, narrow far away
    c = [(470, 318), (512, 356), (486, 398), (392, 432), (366, 470), (470, 512), (520, 552), (470, 600), (300, 640), (300, 690), (470, 748), (590, 800), (560, 850), (440, 900)]
    fine = []
    for i in range(len(c) - 1):
        p0, p1, p2, p3 = c[max(0, i - 1)], c[i], c[i + 1], c[min(len(c) - 1, i + 2)]
        for k in range(8):
            t = k / 8; f = lambda j: .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3)
            fine.append((f(0), f(1)))
    def strip(m):
        L, Q = [], []
        for i, (x, y) in enumerate(fine):
            (xa, ya), (xb, yb) = fine[max(0, i - 1)], fine[min(len(fine) - 1, i + 1)]; dx, dy = xb - xa, yb - ya; l = math.hypot(dx, dy) or 1
            w = (2 + 23 * ((y - 316) / 584) ** 1.25) * m; L.append((x - dy / l * w, y + dx / l * w * .62)); Q.append((x + dy / l * w, y - dx / l * w * .62))
        return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in L + Q[::-1]) + 'Z'
    o.append(f'<path d="{strip(1)}" fill="#3b5077"/><path class="road" d="{strip(1.5)}" fill="#d6b668"/><path class="road" d="{strip(.78)}" fill="#ffdc92"/>')
    things = []
    def tree(x, y, s): return f'<path d="M{x} {y-54*s:.0f}Q{x+15*s:.0f} {y-20*s:.0f} {x+7*s:.0f} {y}H{x-7*s:.0f}Q{x-15*s:.0f} {y-20*s:.0f} {x} {y-54*s:.0f}Z" fill="#0c182d"/><path d="M{x} {y-54*s:.0f}Q{x+15*s:.0f} {y-20*s:.0f} {x+7*s:.0f} {y}H{x}Z" fill="#22375c"/>'
    for x, y, s in [(256, 384, .6), (352, 372, .5), (636, 392, .62), (806, 380, .55), (906, 392, .6), (60, 440, .75), (520, 470, .7), (816, 470, .8), (180, 470, .75), (334, 540, .95), (356, 548, .8), (700, 566, 1), (950, 590, 1.1), (30, 640, 1.15), (218, 664, 1.2), (246, 672, .95), (560, 690, 1.15), (860, 716, 1.35), (892, 726, 1.05), (110, 800, 1.5), (150, 812, 1.2), (724, 838, 1.5), (300, 850, 1.3)]:
        things.append((y, tree(x, y, s)))
    for i, (x, y, s) in enumerate(DARK):
        h = house(x, y, s, 1, i); things.append((y, h[0]))
    for i, (id, x, y, s, wide) in enumerate(PLACES):
        body, win, halo, spill = house(x, y, s, wide, i + 1); inner = f'{body}{win}{spill}{halo}'
        t = next((q['title'] for q in S if q['id'] == id), 'One more house')
        if id == 'last': g = f'<g class="last">{inner}</g>'
        else: g = f'<g data-w="{id}">{inner}</g>'
        if link: g = f'<a href="{"/hand?utm_source=healings" if id == "last" else "#" + id}" aria-label="{html.escape(t)}">{g}</a>'
        things.append((y, g))
    o += [svg for _, svg in sorted(things, key=lambda z: z[0])]
    o.append('</svg>'); return ''.join(o)

# ---- the words
esc = html.escape
def quoted(s, passage):
    for q in re.findall('“([^”]+)”', s):
        k = q.rstrip('.,;')
        assert k in passage, ('not in the passage', q)
art = []
for q in S:
    b, c, a, z = q['read']; text = ' '.join(B[b][c][n] for n in range(a, z + 1))
    for s in q['story'] + [q['after']]: quoted(s, text)
    b, c, n, ref = q['verse']; v = B[b][c][n]
    hear = f'<button class="hear" data-src="/healings/{q["audio"]}.m4a" aria-pressed="false"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="#d6b668" stroke-opacity=".3" stroke-width="2"/><circle class="bar" cx="20" cy="20" r="18" pathLength="100" stroke="#d6b668" stroke-width="2.6" transform="rotate(-90 20 20)"/><path class="pl" d="M16 13l12 7-12 7z" fill="#d6b668"/><path class="pz" d="M15 13v14M25 13v14" stroke="#d6b668" stroke-width="3.4" stroke-linecap="round"/></svg>Hear Graham tell it</button>' if q.get('audio') else ''
    lamp = f'<svg class="lamp" data-w="{q["id"]}" viewBox="0 0 60 60" aria-hidden="true"><circle class="halo" cx="30" cy="30" r="30" fill="url(#g)"/><rect x="17" y="13" width="26" height="34" rx="1.5" class="win" stroke="#d6b668" stroke-width="1.8"/><path d="M30 13v34M17 30h26" stroke="#d6b668" stroke-width="1.8"/></svg>'
    art.append(f'<article id="{q["id"]}">{lamp}<p class="for">{esc(q["who"])}</p><h2>{esc(q["title"])}</h2>' + ''.join(f'<p>{esc(s)}</p>' for s in q['story']) + hear
      + f'<blockquote>{esc(v)}<cite>{esc(ref)}</cite></blockquote>' + (f'<p>{esc(q["after"])}</p>' if q['after'] else '')
      + f'<div class="pray" data-end="{q["id"]}"><b>{esc(q["did"])}</b><p>{esc(q["pray"])}</p></div><p class="for" style="margin-top:1rem">Read it in {esc(q["ref"])}</p></article>')
chips = ''.join(f'<li><a href="#{i}">{esc(t)}</a></li>' for t, i in CHIPS)
page = open('healings.src.html').read()
T = town()
for k, v in (('{{TOWN}}', T), ('{{CHIPS}}', chips), ('{{STORIES}}', '\n'.join(art))):
    assert page.count(k) == 1; page = page.replace(k, v)
open('healings.html', 'w').write(page)
print(len(S), 'stories,', len(page), 'characters')
