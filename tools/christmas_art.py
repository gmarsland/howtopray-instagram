"""Draws the Christmas prayer pictures and the two link pictures (23 December 2026).
Writes pages.json, one HTML page a picture; photograph each at its own size with Playwright."""
import math, random
F='/tmp/xm/node_modules/@fontsource/gelasio/files/gelasio-latin-%s-%s.woff2'
import base64
def ff(w,s): return "@font-face{font-family:Gelasio;font-weight:%s;font-style:%s;src:url(data:font/woff2;base64,%s)}"%(w,s,base64.b64encode(open(F%(w,s),'rb').read()).decode())
FONTS=''.join(ff(w,s) for w in(400,500,700) for s in('normal','italic'))
NAVY,PANEL,GOLD,CREAM='#13233f','#1a2b49','#d6b668','#f5f0e4'
def scene(W,H,cx,cy,r,ground,seed=7,town=1.0,ray=.93,clear=None):
    """gold line art on navy: the sun-cross as the star, over a small town with one lit window"""
    R=random.Random(seed); o=[]
    o.append(f'<defs><radialGradient id="sky" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{H*.75}"><stop offset="0" stop-color="#2c4b74"/><stop offset=".45" stop-color="#1b3256"/><stop offset="1" stop-color="{NAVY}"/></radialGradient>'
      f'<linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0dca4"/><stop offset=".35" stop-color="{GOLD}"/><stop offset=".6" stop-color="#b8923f"/><stop offset="1" stop-color="#ecd595"/></linearGradient>'
      f'<radialGradient id="glow"><stop offset="0" stop-color="#f0dca4" stop-opacity=".55"/><stop offset="1" stop-color="#f0dca4" stop-opacity="0"/></radialGradient></defs>')
    o.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    # long rays
    n=48
    for i in range(n):
        a=2*math.pi*i/n
        L=r*(5.2 if i%4==0 else 3.6 if i%2==0 else 2.7)
        if i==n//4: L=(ground-cy)*ray           # the ray that points down to the house
        x1,y1=cx+math.cos(a)*r*1.95,cy+math.sin(a)*r*1.95
        x2,y2=cx+math.cos(a)*L,cy+math.sin(a)*L
        o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="url(#foil)" stroke-width="{r*.026:.2f}" opacity="{.75 if i%4==0 else .4}"/>' if abs(math.sin(a))>1e-6 and abs(math.cos(a))>1e-6 else
                 f'<rect x="{min(x1,x2)-r*.013:.1f}" y="{min(y1,y2)-r*.013:.1f}" width="{abs(x2-x1)+r*.026:.1f}" height="{abs(y2-y1)+r*.026:.1f}" fill="{GOLD}" opacity=".8"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r*2.2}" fill="url(#glow)" opacity=".6"/>')
    s=r/13
    o.append(f'<g transform="translate({cx-32*s} {cy-32*s}) scale({s})" fill="none" stroke="#e6ca85" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13" fill="{NAVY}"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.3"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></g>')
    # stars
    for _ in range(int(W*H/16000)):
        x,y=R.uniform(W*.03,W*.97),R.uniform(H*.03,ground-60)
        if math.hypot(x-cx,y-cy)<r*3: continue
        if clear and clear[0]<x<clear[2] and clear[1]<y<clear[3]: continue
        q=R.choice([1.1,1.5,2.1]); o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q}" fill="{GOLD}" opacity="{R.uniform(.35,.9):.2f}"/>')
    # hills
    def hill(base,amp,ph,op,fill):
        p=[f'{x:.0f},{base-amp*(math.sin(x/W*math.pi*2+ph)+.5*math.sin(x/W*math.pi*4+ph*2)):.1f}' for x in range(-10,W+30,20)]
        return f'<path d="M{" L".join(p)} L{W+20},{H+20} L-20,{H+20}Z" fill="{fill}" stroke="url(#foil)" stroke-width="2.2" opacity="{op}"/>'
    o.append(hill(ground-40*town,34*town,1.2,.85,'#182b4b')); 
    # houses, flat roofed, on the ground line
    k=town
    def house(x,w,h,door=True,lit=False,dome=False):
        y=ground-h; b=[f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h+60*k:.0f}" fill="{PANEL}" stroke="url(#foil)" stroke-width="2.4"/>',
          f'<path d="M{x-5*k:.0f} {y:.0f}h{w+10*k:.0f}" stroke="{GOLD}" stroke-width="3.4" stroke-linecap="round"/>']
        if dome: b.insert(0,f'<path d="M{x+w*.22:.0f} {y:.0f}a{w*.28:.0f} {w*.28:.0f} 0 0 1 {w*.56:.0f} 0Z" fill="{PANEL}" stroke="url(#foil)" stroke-width="2.4"/>')
        ww=16*k; wx=x+w*.5-ww/2; wy=y+h*.28
        if lit:
            b.append(f'<circle cx="{wx+ww/2:.0f}" cy="{wy+ww*.7:.0f}" r="{70*k:.0f}" fill="url(#glow)"/>')
            ww=26*k; wx=x+w*.5-ww/2
            b.append(f'<path d="M{wx:.1f} {wy+ww*1.5:.1f}v-{ww:.1f}a{ww/2:.1f} {ww/2:.1f} 0 0 1 {ww:.1f} 0v{ww:.1f}Z" fill="#f3dfa6" stroke="{GOLD}" stroke-width="2"/><path d="M{wx+ww/2:.1f} {wy:.1f}v{ww*1.5:.1f}M{wx:.1f} {wy+ww*.8:.1f}h{ww:.1f}" stroke="#a98431" stroke-width="1.8"/>')
        else: b.append(f'<path d="M{wx:.1f} {wy+ww*1.4:.1f}v-{ww:.1f}a{ww/2:.1f} {ww/2:.1f} 0 0 1 {ww:.1f} 0v{ww:.1f}Z" fill="{NAVY}" stroke="{GOLD}" stroke-width="1.6" opacity=".8"/>')
        return ''.join(b)
    for dx,w,h,l,d in [(-330,80,70,0,1),(-250,96,104,0,0),(-150,84,82,0,1),(190,88,92,0,0),(270,100,70,0,1),(372,74,96,0,0),(75,120,74,0,1),(-52,104,128,1,0)]:
        o.append(house(cx+dx*k,w*k,h*k,lit=bool(l),dome=bool(d)))
    o.append(hill(ground+34*k,14*k,3.4,1,NAVY))
    def palm(x,h):
        y=ground+30*k; t=y-h; b=f'<path d="M{x} {y}q{-10*k} {-h*.5} {4*k} {-h}" />'
        for a in(-170,-145,-115,-65,-35,-10): b+=f'<path d="M{x+4*k} {t}q{math.cos(math.radians(a))*26*k:.0f} {math.sin(math.radians(a))*26*k-6*k:.0f} {math.cos(math.radians(a))*46*k:.0f} {math.sin(math.radians(a))*20*k+14*k:.0f}"/>'
        return f'<g fill="none" stroke="url(#foil)" stroke-width="{2.6}" stroke-linecap="round">{b}</g>'
    o.append(palm(cx-385*k,150*k)); o.append(palm(cx+482*k,120*k))
    return f'<svg class="art" width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{"".join(o)}</svg>'
def frame(W,H,i=34): return f'<svg class="art" width="{W}" height="{H}"><g fill="none" stroke="{GOLD}"><rect x="{i}" y="{i}" width="{W-2*i}" height="{H-2*i}" stroke-width="2"/><rect x="{i+11}" y="{i+11}" width="{W-2*i-22}" height="{H-2*i-22}" stroke-width="1" opacity=".7"/></g></svg>'
CSS=FONTS+f'''*{{margin:0;box-sizing:border-box}}body{{position:relative;overflow:hidden;background:{NAVY};color:{CREAM};font-family:Carlito;text-align:center}}
.art{{position:absolute;inset:0}}.b{{position:absolute;left:0;right:0}}.k{{font-weight:700;letter-spacing:.3em;margin-right:-.3em;text-transform:uppercase;color:{GOLD}}}
h1{{font:500 80px/1.12 Gelasio;color:{CREAM};text-wrap:balance}}.g{{color:{GOLD};font-style:italic}}.v{{font-family:Gelasio;font-style:italic;text-wrap:balance}}
.gap{{display:inline-block;width:3.1em;border-bottom:2.5px solid {GOLD};transform:translateY(-.12em)}}.p p{{text-wrap:pretty}}'''
EM=lambda s:f'<svg width="{s}" height="{s}" viewBox="0 0 64 64" fill="none" stroke="{GOLD}" stroke-width="1.9" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.4"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>'
gap='<span class="gap"></span>'
PR=[f'Father, thank You for sending Jesus. His name is Immanuel, God with us.',
 'When Jesus saw the sick, He had compassion on them and healed them.',
 f'I ask You to heal {gap} this Christmas. Take away the pain. Give rest tonight. Be close to everyone who loves {gap}.',
 'I trust You, and I am expecting You.','In the name of Jesus, amen.']
pr=lambda fs,g:f'<div class="p" style="font-size:{fs}px;line-height:1.42">'+''.join(f'<p style="margin-top:{0 if i==0 else g}px">{p}</p>' for i,p in enumerate(PR))+'</div>'
P={}
P['ig-1']=(1080,1350,scene(1080,1350,540,345,62,1130,ray=.3,clear=(90,590,990,880))+frame(1080,1350)+
 f'<div class="b" style="top:606px;padding:0 120px"><p class="k" style="font-size:30px">This Christmas</p><h1 style="font-size:88px;margin-top:26px">A prayer for someone who is <span class="g">sick</span></h1></div>')
P['ig-2']=(1080,1350,frame(1080,1350)+f'<div class="b" style="top:0;height:1350px;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:0 125px">{EM(120)}<p class="v" style="font-size:66px;line-height:1.4;margin-top:56px">“…they will call Him Immanuel” (which means, “God with us”).</p><p class="k" style="font-size:32px;letter-spacing:.16em;margin-top:52px">From Matthew 1:23</p><p style="font-size:40px;line-height:1.4;margin-top:64px;color:#dfe3ea">He is with you in the hospital ward, in the quiet house, and at the table with the empty chair.</p></div>')
P['ig-3']=(1080,1350,frame(1080,1350)+f'<div class="b" style="top:0;height:1350px;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:0 125px">{EM(84)}<p class="k" style="font-size:28px;margin:30px 0 36px">Pray this now</p>{pr(46,24)}<p class="v" style="font-size:42px;color:{GOLD};margin-top:44px">Jesus is the healer.</p><p style="font-size:28px;margin-top:14px;color:#c9cfdb">Say their name in the space. Keep seeing your doctor.</p><p style="position:absolute;bottom:88px;font-size:26px;color:{GOLD}">HowToPrayForTheSickAndExpectAMiracle.com/christmas</p></div>')
P['pin']=(1000,1500,scene(1000,1500,500,215,44,1400,town=.85,ray=.135,clear=(60,380,940,1240))+frame(1000,1500,28)+f'<div class="b" style="top:395px;padding:0 95px"><p class="k" style="font-size:26px">This Christmas</p><h1 style="font-size:66px;margin:16px 0 30px">A prayer for someone who is <span class="g">sick</span></h1>{pr(37,16)}<p style="font-size:25px;margin-top:26px;color:{GOLD}">Jesus is the healer. Keep seeing your doctor.</p></div>')
P['og']=(1200,630,scene(1200,630,880,170,40,560,town=.6,clear=(50,140,560,430))+f'<div class="b" style="left:70px;right:auto;width:600px;top:150px;text-align:left"><p class="k" style="font-size:22px">This Christmas</p><h1 style="font-size:68px;margin-top:18px">A prayer for someone who is <span class="g">sick</span></h1></div>')
P['og-send']=(1200,630,frame(1200,630,26)+f'<div class="b" style="top:0;height:630px;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:0 150px">{EM(120)}<h1 style="font-size:78px;margin-top:26px" class="g">I prayed for you today</h1><p style="font-size:34px;margin-top:24px;color:{CREAM}">Send a prayer to someone who is sick</p><p class="v" style="font-size:28px;margin-top:22px;color:{GOLD}">Jesus is the healer.</p></div>')
if __name__=='__main__':
    import json
    json.dump({n:[w,h,f'<style>{CSS}body{{width:{w}px;height:{h}px}}</style>{body}'] for n,(w,h,body) in P.items()},open('pages.json','w'))
