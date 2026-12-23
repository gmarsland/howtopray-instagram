"""Eight layouts for single-verse posts, so that the feed does not look the same every day.
Feed 1080 x 1350, Story 1080 x 1920, Pinterest pin 1080 x 1920. Same brand everywhere: navy, gold, cream and paper; Gelasio and Carlito.
Story words stay between y 250 and y 1450, clear of Instagram's top bar, the reply bar and the link sticker.
A pin has the Story's large words, uses the whole height, and carries the website's address at the foot.

Layouts: classic (the first design, navy with a double gold frame), paper, headline, dawn, split, highlight, arch, modern.
"headline", "highlight" and "modern" pick out a key phrase, which must be an exact part of the verse.

Usage: python3 tools/layouts.py plan/styles.json media/v2
plan/styles.json lists {"slug", "title", "verse", "ref", "key", "feed": layout or null, "story": layout or null, "pin": layout or null}.
Every verse must already be checked word for word against the Berean Standard Bible (see README rule 1)."""
import json, pathlib, re, sys, html as H
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gen_carousels import NAVY, GOLD, GOLD_D, GOLD_LINE, CREAM, PAPER, EMBLEM, FONTS
import gen_stories, verse_posts

LAYOUTS = ["classic", "paper", "headline", "dawn", "split", "highlight", "arch", "modern"]
SIZES = {"feed": (1080, 1350, 120, 150), "story": (1080, 1920, 250, 470), "pin": (1080, 1920, 130, 190)}  # width, height, safe top, safe bottom
ADDRESS = "HowToPrayForTheSickAndExpectAMiracle.com"


def esc(s):
    return H.escape(s, quote=False)


def marked(verse, key, cls="k"):
    v = esc(verse)
    if key:
        k = esc(key)
        assert k in v, f"key phrase not in verse: {key!r}"
        v = v.replace(k, f'<span class="{cls}">{k}</span>', 1)
    return v


def split_ref(ref):
    r = ref.replace("From ", "")
    m = re.match(r"^(.*?)\s+(\d+:[\d–\-]+)$", r)
    if not m:  # not a Bible reference, e.g. "Chapter Two": the last word goes large
        w = ref.split()
        return "", " ".join(w[:-1]), w[-1]
    return ("From " if ref.startswith("From ") else ""), m.group(1), m.group(2)


def base_css(W, Hh):
    return FONTS + f"""
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{Hh}px;overflow:hidden}}
body{{font-family:Carlito,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;position:relative}}
.c *{{text-wrap:balance}} .verse{{text-wrap:pretty}}
.label{{font-weight:700;letter-spacing:.32em;text-transform:uppercase}}
.orn{{display:flex;align-items:center;gap:16px}} .orn span{{display:block;width:64px;height:1.5px}} .orn i{{display:block;width:12px;height:12px;transform:rotate(45deg)}}
"""


def page(layout, size, d):
    W, Hh, T, B = SIZES[size]
    story = size != "feed"  # tall: a Story or a pin
    title_lines = esc(d["title"]).replace("|", "<br>")
    title_one = esc(d["title"]).replace("|", " ")
    verse = esc(d["verse"])
    ref = esc(d["ref"])
    css = base_css(W, Hh)
    label = esc(d.get("label") or "Stand on this")
    healer_footer = {"story": "", "pin": f'<div class="foot">{ADDRESS}</div>'}.get(
        size, f'<div class="foot">Jesus is the healer. &nbsp;·&nbsp; {ADDRESS}</div>')
    healer_inline = '<div class="healer">Jesus is the healer.</div>' if story else ""

    if layout == "paper":
        css += f"""
body{{background:{PAPER};color:{NAVY}}}
body:before{{content:"";position:absolute;inset:52px;border:1.5px solid {GOLD_LINE}}}
.c{{position:absolute;left:140px;right:140px;top:{T + 20}px;bottom:{B + 20}px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left}}
.label{{font-size:25px;color:{GOLD_D}}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{58 if story else 50}px;line-height:1.18;color:{GOLD_D};margin-top:16px}}
.q{{font-family:Gelasio;font-weight:700;font-size:{300 if story else 250}px;line-height:1;height:{150 if story else 120}px;color:{GOLD};margin-top:{40 if story else 30}px}}
.verse{{font-family:Gelasio;font-size:{64 if story else 58}px;line-height:1.38;color:{NAVY}}}
.ref{{display:flex;align-items:center;gap:22px;margin-top:{48 if story else 38}px;font-weight:700;font-size:{32 if story else 29}px;letter-spacing:.2em;color:{NAVY}}}
.ref span{{display:block;width:80px;height:2px;background:{GOLD}}}
.healer{{font-family:Gelasio;font-style:italic;font-size:50px;color:{GOLD_D};margin-top:56px}}
.foot{{position:absolute;left:0;right:0;bottom:90px;text-align:center;font-size:26px;color:{GOLD_D};letter-spacing:.03em}}
"""
        body = f"""<div class="c"><div class="label">{label}</div><div class="title">{title_lines}</div><div class="q">“</div>
<div class="verse fit">{verse}</div><div class="ref"><span></span>{ref.upper()}</div>{healer_inline}</div>{healer_footer}"""

    elif layout == "headline":
        css += f"""
body{{background:{GOLD};color:{NAVY}}}
.wm{{position:absolute;width:{900 if story else 760}px;height:{900 if story else 760}px;right:-{240 if story else 220}px;top:{T - 60}px;color:{NAVY};opacity:.07}}
.c{{position:absolute;left:120px;right:120px;top:{T}px;bottom:{B}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}}
.label{{font-size:25px;color:{NAVY};opacity:.85}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{50 if story else 42}px;line-height:1.2;margin-top:14px}}
.bar{{width:100px;height:3px;background:{NAVY};margin:{40 if story else 30}px auto}}
.key{{font-family:Gelasio;font-weight:700;font-size:{118 if story else 104}px;line-height:1.06;letter-spacing:-.01em;max-width:860px}}
.verse{{font-family:Gelasio;font-size:{40 if story else 34}px;line-height:1.45;margin-top:{44 if story else 34}px;max-width:800px;opacity:.92}}
.ref{{font-weight:700;font-size:{30 if story else 27}px;letter-spacing:.2em;margin-top:{30 if story else 22}px}}
.healer{{font-family:Gelasio;font-style:italic;font-size:48px;margin-top:44px}}
.foot{{position:absolute;left:0;right:0;bottom:88px;text-align:center;font-size:26px;color:{NAVY};letter-spacing:.03em}}
"""
        key = esc(d.get("key") or re.split(r"(?<=[.!?])\s", d["verse"])[0])
        body = f"""<div class="wm">{EMBLEM}</div><div class="c"><div class="label">{label}</div><div class="title">{title_one}</div><div class="bar"></div>
<div class="key fit">{key[0].upper() + key[1:]}</div><div class="verse">{verse}</div><div class="ref">{ref.upper()}</div>{healer_inline}</div>{healer_footer}"""

    elif layout == "dawn":
        hill = Hh - (300 if story else 230)
        css += f"""
body{{background:linear-gradient(180deg,#0b1629 0%,{NAVY} 34%,#24365a 58%,#6b5a3c 80%,#c9a75d 93%,#e9d29a 100%)}}
.sun{{position:absolute;left:50%;top:{hill - 150}px;width:520px;height:520px;margin-left:-260px;border-radius:50%;
background:radial-gradient(circle,#fff6dc 0%,#f3dc9d 34%,rgba(214,182,104,.55) 52%,rgba(214,182,104,0) 72%)}}
svg.rays{{position:absolute;left:0;top:0;width:{W}px;height:{Hh}px}}
svg.hills{{position:absolute;left:0;bottom:0;width:{W}px;height:{Hh - hill + 60}px}}
.c{{position:absolute;left:120px;right:120px;top:{T}px;bottom:{max(B, (Hh - hill) + (130 if story else 90))}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}}
.label{{font-size:25px;color:{GOLD}}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{64 if story else 54}px;line-height:1.15;color:{GOLD};margin-top:18px}}
.verse{{font-family:Gelasio;font-size:{60 if story else 54}px;line-height:1.42;color:{CREAM};margin-top:{44 if story else 34}px;max-width:840px}}
.orn{{margin:{34 if story else 26}px auto 20px}} .orn span,.orn i{{background:{GOLD}}}
.ref{{font-weight:700;font-size:{32 if story else 29}px;letter-spacing:.2em;color:{GOLD}}}
.healer{{font-family:Gelasio;font-style:italic;font-size:48px;color:{GOLD};margin-top:34px}}
.foot{{position:absolute;left:0;right:0;bottom:70px;text-align:center;font-size:26px;color:{CREAM};letter-spacing:.03em;opacity:.9}}
"""
        cx, cy = W / 2, hill + 110
        rays = "".join(
            f'<line x1="{cx}" y1="{cy}" x2="{cx + 1500 * __import__("math").cos(a)}" y2="{cy - 1500 * __import__("math").sin(a)}"/>'
            for a in [i * 3.14159 / 18 for i in range(2, 17)])
        hills = (f'<svg class="hills" viewBox="0 0 {W} {Hh - hill + 60}" preserveAspectRatio="none">'
                 f'<path d="M0 120 C 220 40, 380 60, 560 110 S 900 40, {W} 90 L {W} 2000 L 0 2000 Z" fill="#1a2b4a"/>'
                 f'<path d="M0 170 C 260 110, 470 150, 640 180 S 930 120, {W} 160 L {W} 2000 L 0 2000 Z" fill="#0e1a30"/></svg>')
        body = f"""<div class="sun"></div><svg class="rays" stroke="#f3dc9d" stroke-opacity=".10" stroke-width="3">{rays}</svg>{hills}
<div class="c"><div class="label">{label}</div><div class="title">{title_lines}</div><div class="verse fit">{verse}</div>
<div class="orn"><span></span><i></i><span></span></div><div class="ref">{ref.upper()}</div>{healer_inline}</div>{healer_footer}"""

    elif layout == "split":
        frm, book, cv = split_ref(d["ref"])
        top_h = 760 if story else 560
        css += f"""
body{{background:{PAPER}}}
.top{{position:absolute;left:0;right:0;top:0;height:{top_h}px;background:{NAVY};display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:{70 if story else 58}px;text-align:center}}
.top .label{{font-size:25px;color:{GOLD};margin-bottom:{30 if story else 20}px}}
.book{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{78 if story else 66}px;color:{GOLD};line-height:1}}
.cv{{font-family:Carlito;font-weight:700;font-size:{210 if story else 180}px;line-height:.95;color:{CREAM};letter-spacing:-.01em;margin-top:6px}}
.seam{{position:absolute;left:0;right:0;top:{top_h - 9}px;display:flex;justify-content:center}}
.seam i{{display:block;width:18px;height:18px;background:{GOLD};transform:rotate(45deg)}}
.c{{position:absolute;left:130px;right:130px;top:{top_h + 50}px;bottom:{B}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{50 if story else 42}px;line-height:1.2;color:{GOLD_D}}}
.verse{{font-family:Gelasio;font-size:{56 if story else 48}px;line-height:1.42;color:{NAVY};margin-top:{30 if story else 22}px;max-width:840px}}
.healer{{font-family:Gelasio;font-style:italic;font-size:46px;color:{GOLD_D};margin-top:36px}}
.foot{{position:absolute;left:0;right:0;bottom:66px;text-align:center;font-size:25px;color:{GOLD_D};letter-spacing:.03em}}
"""
        bigtop = bool(re.match(r"^\d", cv)) or bool(re.match(r"^Chapter \w+$", d["ref"]))
        if not bigtop:  # a long source line: the question goes large at the top, the source small below
            css += f".q{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{68 if story else 58}px;line-height:1.12;color:{CREAM};max-width:880px;text-wrap:balance}}"
        top_inner = (f'<div class="book">{esc(frm + book)}</div><div class="cv">{esc(cv)}</div>' if bigtop
                     else f'<div class="q">{title_one}</div>')
        under = title_one if bigtop else ref
        body = f"""<div class="top"><div class="label">{label}</div>{top_inner}</div>
<div class="seam"><i></i></div><div class="c"><div class="title">{under}</div><div class="verse fit">{verse}</div>{healer_inline}</div>{healer_footer}"""

    elif layout == "highlight":
        css += f"""
body{{background:#fffdf8;background-image:repeating-linear-gradient(180deg,transparent 0 63px,#efeadf 63px 65px)}}
body:after{{content:"";position:absolute;top:0;bottom:0;left:104px;width:3px;background:{GOLD};opacity:.7}}
.c{{position:absolute;left:150px;right:120px;top:{T + 10}px;bottom:{B + 10}px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left}}
.label{{font-size:25px;color:{GOLD_D}}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{54 if story else 46}px;line-height:1.18;color:{NAVY};margin-top:14px}}
.verse{{font-family:Gelasio;font-size:{66 if story else 60}px;line-height:1.42;color:{NAVY};margin-top:{48 if story else 36}px}}
.k{{background:linear-gradient(176deg,transparent 0 46%,rgba(214,182,104,.78) 46% 90%,transparent 90%);
-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 6px;margin:0 -6px}}
.ref{{font-family:Gelasio;font-style:italic;font-size:{42 if story else 38}px;color:{GOLD_D};margin-top:{40 if story else 30}px}}
.healer{{font-family:Gelasio;font-style:italic;font-size:48px;color:{NAVY};margin-top:44px}}
.foot{{position:absolute;left:150px;right:0;bottom:80px;font-size:26px;color:{GOLD_D};letter-spacing:.03em;background:#fffdf8;padding:6px 0}}
"""
        body = f"""<div class="c"><div class="label">{label}</div><div class="title">{title_one}</div>
<div class="verse fit">{marked(d['verse'], d['key'])}</div><div class="ref">{ref}</div>{healer_inline}</div>{healer_footer}"""

    elif layout == "arch":
        aw = 840 if story else 760
        at, ab = (T + 150, B + 140) if story else (T + 110, B + 60)
        css += f"""
body{{background:{CREAM}}}
.arch{{position:absolute;left:{(W - aw) // 2}px;width:{aw}px;top:{at}px;bottom:{ab}px;background:{NAVY};border-radius:{aw // 2}px {aw // 2}px 0 0}}
.arch:before{{content:"";position:absolute;inset:20px;border:1.5px solid {GOLD};border-radius:{aw // 2 - 20}px {aw // 2 - 20}px 0 0;border-bottom:none}}
.tt{{position:absolute;left:100px;right:100px;top:{T}px;height:{at - T - 10}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}}
.label{{font-size:25px;color:{GOLD_D}}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{52 if story else 44}px;line-height:1.15;color:{NAVY};margin-top:10px}}
.c{{position:absolute;left:{(W - aw) // 2 + 80}px;right:{(W - aw) // 2 + 80}px;top:{at + (230 if story else 190)}px;bottom:{ab + 60}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}}
.em{{position:absolute;left:50%;margin-left:-45px;top:{at + 90}px;width:90px;height:90px;color:{GOLD}}}
.verse{{font-family:Gelasio;font-size:{58 if story else 50}px;line-height:1.42;color:{CREAM}}}
.orn{{margin:{30 if story else 24}px auto 18px}} .orn span,.orn i{{background:{GOLD}}}
.ref{{font-weight:700;font-size:{30 if story else 27}px;letter-spacing:.2em;color:{GOLD}}}
.below{{position:absolute;left:0;right:0;top:{Hh - ab + (36 if story else 24)}px;text-align:center}}
.healer2{{font-family:Gelasio;font-style:italic;font-size:{50 if story else 40}px;color:{GOLD_D}}}
.addr{{font-size:25px;color:{GOLD_D};letter-spacing:.03em;margin-top:10px}}
"""
        body = f"""<div class="tt"><div class="label">{label}</div><div class="title">{title_lines if story else title_one}</div></div>
<div class="arch"></div><div class="em">{EMBLEM}</div><div class="c"><div class="verse fit">{verse}</div><div class="orn"><span></span><i></i><span></span></div><div class="ref">{ref.upper()}</div></div>
<div class="below"><div class="healer2">Jesus is the healer.</div>{'' if size == "story" else f'<div class="addr">{ADDRESS}</div>'}</div>"""

    elif layout == "modern":
        css += f"""
body{{background:{NAVY}}}
.bar{{position:absolute;left:100px;top:{T + 10}px;bottom:{B + 10}px;width:10px;background:{GOLD}}}
.c{{position:absolute;left:150px;right:110px;top:{T + 10}px;bottom:{B + 10}px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left}}
.label{{font-size:25px;color:{GOLD}}}
.title{{font-family:Gelasio;font-style:italic;font-weight:500;font-size:{54 if story else 46}px;line-height:1.18;color:{CREAM};margin-top:14px;opacity:.92}}
.verse{{font-family:Carlito;font-weight:700;font-size:{78 if story else 70}px;line-height:1.2;color:{CREAM};margin-top:{50 if story else 38}px;letter-spacing:-.005em}}
.k{{color:{GOLD}}}
.ref{{font-weight:700;font-size:{32 if story else 29}px;letter-spacing:.22em;color:{GOLD};margin-top:{40 if story else 30}px}}
.healer{{font-family:Gelasio;font-style:italic;font-size:48px;color:{GOLD};margin-top:40px}}
.em{{position:absolute;right:96px;bottom:{(B - 40) if story else 140}px;width:72px;height:72px;color:{GOLD};opacity:{'0' if story else '1'}}}
.foot{{position:absolute;left:150px;bottom:88px;font-size:26px;color:{GOLD};letter-spacing:.03em}}
"""
        body = f"""<div class="bar"></div><div class="c"><div class="label">{label}</div><div class="title">{title_one}</div>
<div class="verse fit">{marked(d['verse'], d['key'])}</div><div class="ref">{ref.upper()}</div>{healer_inline}</div><div class="em">{EMBLEM}</div>{healer_footer}"""

    elif layout == "classic":
        assert size != "pin", "classic has no pin"
        r = esc(d["ref"].upper())
        h = gen_stories.html(title_lines, verse, r) if story else verse_posts.feed_html(title_one, verse, r)
        return h.replace(">STAND ON THIS<", f">{label.upper()}<")
    else:
        raise ValueError(layout)
    if size == "pin":  # Pinterest shows a pin small, so its small words are larger
        css += ".label{font-size:32px} .title{font-size:64px} .foot,.addr{font-size:36px}\n"
    return f"<!doctype html><html><head><meta charset=utf-8><style>{css}</style></head><body>{body}</body></html>"


FIT_JS = """([minSize, grow]) => {
  const c = document.querySelector('.c'); const f = document.querySelector('.fit');
  if (!c || !f) return null;
  let s = parseFloat(getComputedStyle(f).fontSize);
  const over = () => c.scrollHeight > c.clientHeight + 1;
  const max = s * grow;
  while (!over() && s < max) { s += 2; f.style.fontSize = s + 'px'; }
  while (over() && s > minSize) { s -= 2; f.style.fontSize = s + 'px'; }
  return [s, over()];
}"""

# How far each layout may enlarge a short verse to fill its space (1 = never larger than its set size).
GROW = {"paper": 1.25, "headline": 1.15, "dawn": 1.2, "split": 1.25, "highlight": 1.25, "arch": 1.15, "modern": 1.5}


def grow(layout, size):
    return GROW.get(layout, 1) * (1.25 if size == "pin" else 1)

BOUNDS_JS = """() => { let t=1e9,b=0; for (const e of document.querySelectorAll('.c *, .tt *, .below *, .foot, .top *')) {
  const r=e.getBoundingClientRect(); if (r.height && getComputedStyle(e).opacity !== '0') { t=Math.min(t,r.top); b=Math.max(b,r.bottom);} }
  return [Math.round(t), Math.round(b)]; }"""


def render(items, out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    report = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pages = {s: b.new_page(viewport={"width": SIZES[s][0], "height": SIZES[s][1]}) for s in SIZES}
        for d in items:
            for size in SIZES:
                layout = d.get(size)
                if not layout:
                    continue
                pg = pages[size]
                pg.set_content(page(layout, size, d), wait_until="load")
                pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(100)
                fit = pg.evaluate(FIT_JS, [34, grow(layout, size)])
                top, bottom = pg.evaluate(BOUNDS_JS)
                name = f"{d['slug']}_{layout}_{size}_{SIZES[size][0]}x{SIZES[size][1]}.png"
                pg.screenshot(path=str(out / name))
                ok = (fit is None or not fit[1]) and (size != "story" or (top >= 240 and bottom <= 1460))
                report[name] = {"fit": fit, "top": top, "bottom": bottom, "ok": ok}
        b.close()
    return report


if __name__ == "__main__":
    items = json.load(open(sys.argv[1]))
    rep = render(items, sys.argv[2])
    bad = {k: v for k, v in rep.items() if not v["ok"]}
    print(json.dumps(rep, indent=0))
    print("PROBLEMS:", json.dumps(bad) if bad else "none")
