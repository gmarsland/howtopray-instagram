import sys,html,pathlib
sys.path[:0]=['/home/user/work/mk']
import plan,render as R
from sets import S
from playwright.sync_api import sync_playwright
OUT=pathlib.Path('out');F=R.F;W,H=1080,1350;esc=R.esc
NAVY,GOLD,CREAM,INK,DG,LG='#13233f','#d6b668','#f5f0e4','#1f3a63','#7d5f1c','#a98431'
# the gold line that runs through all five pictures: height at each edge
Y=[1218,1196,1226,1190,1222,1204]
def line(i,col,n):
    a,b=Y[i],Y[i+1];x=540;y=(a+b)/2
    dots=''.join(f'<circle cx="{456+42*k}" cy="1282" r="{8 if k==n else 5}" fill="{col if k==n else "none"}" stroke="{col}" stroke-width="2"/>' for k in range(5))
    return f'<svg class="ln" viewBox="0 0 1080 1350" style="stroke:{col}"><path d="M0 {a}C260 {a-34} 380 {y+30} 540 {y}S860 {b+34} 1080 {b}" stroke-width="3"/>{dots}</svg>'
CSS=f"""@font-face{{font-family:Gelasio;src:url(file://{F}Gelasio-Regular.ttf)}}@font-face{{font-family:Gelasio;font-weight:700;src:url(file://{F}Gelasio-Bold.ttf)}}@font-face{{font-family:Gelasio;font-style:italic;src:url(file://{F}Gelasio-Italic.ttf)}}
*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Carlito;text-wrap:balance}}
body.n{{background:{NAVY};color:{CREAM};--g:{GOLD};--l:{GOLD}}}body.c{{background:{CREAM};color:{INK};--g:{DG};--l:{LG}}}
svg{{display:block;fill:none;stroke:var(--l);stroke-linecap:round;stroke-linejoin:round}}.t{{opacity:.8}}.f{{fill:var(--l);stroke:none}}.ln{{position:absolute;inset:0;width:1080px;height:1350px}}
.box{{position:absolute;left:100px;right:100px;top:90px;bottom:200px;display:flex;flex-direction:column;justify-content:center}}
.lab{{font-weight:700;font-size:31px;letter-spacing:.2em;text-transform:uppercase;color:var(--g)}}
h1{{font:400 88px/1.12 Gelasio;margin-top:26px}}.a{{font:400 66px/1.32 Gelasio}}.v{{font:italic 400 60px/1.4 Gelasio}}
.ref{{font-weight:700;font-size:36px;letter-spacing:.12em;color:var(--g);margin-top:44px}}
.st{{display:flex;gap:34px;align-items:flex-start;margin-top:46px;font-size:50px;line-height:1.24}}.st i{{flex:none;width:76px;font:italic 400 74px/.86 Gelasio;color:var(--l)}}
.sm{{font-size:40px;line-height:1.4}}"""
def slides(s,k):
    nav=k%2==0;A,B=('n','c') if nav else ('c','n')
    t,ref=plan.quote(*s['v'])
    if t[-1] not in '.!?”': t+='.'
    n=len(t);vs=74 if n<60 else 62 if n<130 else 55
    art=lambda z,x='':f'<svg viewBox="0 0 200 200" width="{z}" height="{z}" stroke-width="{3.1 if z>300 else 4}" style="{x}">{R.M[s["art"]]}</svg>'
    q=s['q'];hs=100 if len(q)<26 else 86 if len(q)<42 else 78
    five=len(s['do'])>3
    return ref,t,[(A,f'<div class="box" style="justify-content:flex-start">{art(560,"margin:10px 0 34px -34px")}<div class="lab">{esc(s["lens"])}</div><h1 style="font-size:{hs}px">{esc(q)}</h1></div>'),
     (B,f'<div class="box">{art(210,"margin:0 0 54px -14px")}<div class="a">{esc(s["a"])}</div></div>'),
     (A,f'<div class="box"><div class="lab" style="margin-bottom:44px">God’s Word</div><div class="v" style="font-size:{vs}px">{esc(t)}</div><div class="ref">{esc(ref)}</div></div>'),
     (B,f'<div class="box"><div class="lab">{esc(s.get("head") or "One thing to do this week")}</div>'+''.join(f'<div class="st"{" style=margin-top:38px" if five else ""}><i>{i+1}</i><span>{esc(d)}</span></div>' for i,d in enumerate(s['do']))+'</div>'),
     (A,f'<div class="box"><div style="width:150px;color:var(--l);margin:0 0 44px -8px">{R.EMB.replace("<svg ","<svg width=150 height=150 ")}</div><div class="a" style="font-size:72px;font-style:italic">Jesus is the healer.</div><div class="sm" style="margin-top:36px;font-size:46px">{esc(s["end"])}{"" if "doctor" in s["end"] else "<br>Keep seeing your doctor."}</div><div class="lab" style="margin-top:64px;font-size:29px">Hear this question talked through, free</div><div class="sm" style="margin-top:16px">The podcast is at the link in my profile. Its two voices are made with artificial intelligence.</div><div class="sm" style="margin-top:26px;font-size:31px;opacity:.82">Scripture: Berean Standard Bible</div></div>')]
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');pg=b.new_page(viewport={'width':W,'height':H});pathlib.Path('x.html').write_text('x');pg.goto('file:///home/user/work/ig/x.html')
        for k,s in enumerate(S):
            if len(sys.argv)>1 and s['id'] not in sys.argv[1:]: continue
            ref,t,sl=slides(s,k);print(s['id'],'|',ref,'|',t)
            for i,(c,h) in enumerate(sl):
                pg.set_content(f'<style>{CSS}</style><body class="{c}">{line(i,GOLD if c=="n" else LG,i)}{h}</body>');pg.evaluate('document.fonts.ready')
                o=pg.evaluate("(()=>{const b=document.querySelector('.box'),r=b.getBoundingClientRect();let top=1e9,bot=0,rt=0;for(const e of b.querySelectorAll('*')){const q=e.getBoundingClientRect();if(!q.width)continue;top=Math.min(top,q.top);bot=Math.max(bot,q.bottom);if(e.tagName!='path')rt=Math.max(rt,q.right)}return [top,bot,rt]})()")
                if o[1]>1160 or o[0]<50 or o[2]>1000: print('  LOOK',s['id'],i+1,[round(x) for x in o])
                pg.screenshot(path=str(OUT/f'episode-{s["id"]}_slide-{i+1}_1080x1350.png'))
        b.close()
