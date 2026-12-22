"""Full length video from a finished episode: gold line pictures on navy, the words lighting as they are spoken.
   python3 render.py NN [stills t1,t2,...]      plan in ep/NN.json"""
import json,sys,re,html,subprocess,importlib.util,pathlib,hashlib,time
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
import words
HERE=pathlib.Path(__file__).parent;SRC=pathlib.Path('/home/user/podcast-src');W,H,FPS=1920,1080,24
import os;CD=pathlib.Path(os.environ.get('MKCACHE',HERE/'cache'));CD.mkdir(exist_ok=True);XH=CD/f'x{os.getpid()}.html'   # one scratch page for each run: two runs must never share it
F='/home/user/prayer-app/assets/fonts/';NAVY,GOLD,CREAM,PANEL='#13233f','#d6b668','#f5f0e4','#1a2b49'
sp=importlib.util.spec_from_file_location('mc',SRC/'plan/make_covers.py');mc=importlib.util.module_from_spec(sp);sp.loader.exec_module(mc);M=mc.M;import motifs2;M.update(motifs2.M2);EMB=mc.EMBLEM
FONT=f"""@font-face{{font-family:Gelasio;src:url(file://{F}Gelasio-Regular.ttf)}}@font-face{{font-family:Gelasio;font-weight:700;src:url(file://{F}Gelasio-Bold.ttf)}}@font-face{{font-family:Gelasio;font-style:italic;src:url(file://{F}Gelasio-Italic.ttf)}}
*{{margin:0;box-sizing:border-box}}html,body{{background:{NAVY}}}body{{position:relative;overflow:hidden;color:{CREAM};font-family:Carlito}}svg{{display:block;fill:none;stroke:{GOLD};stroke-linecap:round;stroke-linejoin:round}}.t{{opacity:.8}}.f{{fill:{GOLD};stroke:none}}
.fr{{position:absolute;inset:30px;border:2px solid {GOLD}}}.fr2{{position:absolute;inset:40px;border:1px solid {GOLD};opacity:.55}}.cap{{letter-spacing:.2em;text-transform:uppercase;color:{GOLD}}}"""
esc=lambda s:html.escape(s,quote=False)
LX,LY,LS=130,190,640      # left picture box
TX,TY,TW,TH=880,270,920,570  # words box
def yuv(rgb):
    a=np.asarray(rgb)[...,:3].astype(np.int32);r,g,b=a[...,0],a[...,1],a[...,2]
    y=((47*r+157*g+16*b+128)>>8)+16
    q=a[::2,::2]+a[1::2,::2]+a[::2,1::2]+a[1::2,1::2];r,g,b=q[...,0],q[...,1],q[...,2]
    u=((-26*r-86*g+112*b+512)>>10)+128;v=((112*r-102*g-10*b+512)>>10)+128
    return [y.astype(np.uint8),u.astype(np.uint8),v.astype(np.uint8)]
def mix(a,b,k):   # k 0..1
    k=int(k*256);return [((p.astype(np.uint16)*(256-k)+q.astype(np.uint16)*k)>>8).astype(np.uint8) for p,q in zip(a,b)]
class Shots:
    def __enter__(s): s.p=sync_playwright().start();s.b=s.p.chromium.launch(executable_path='/opt/pw-browsers/chromium');s.pg=s.b.new_page(viewport={'width':W,'height':H});XH.write_text('<html></html>');s.pg.goto('file://'+str(XH));return s
    def __exit__(s,*a): s.b.close();s.p.stop()
    def html(s,body,w=W,h=H):
        s.pg.set_viewport_size({'width':w,'height':h});XH.write_text(f'<!doctype html><meta charset=utf-8><style>{FONT}body{{width:{w}px;height:{h}px}}</style>{body}')
        s.pg.goto('file://'+str(XH));s.pg.evaluate('document.fonts.ready')
    def png(s):
        import io;return Image.open(io.BytesIO(s.pg.screenshot())).convert('RGB')
def motif(s,key,n=44):
    c=CD/f'm-{key}.npy';q=LS//2
    def rd(): z=np.load(c,mmap_mode='r');return [[f[:LS*LS].reshape(LS,LS),f[LS*LS:LS*LS+q*q].reshape(q,q),f[LS*LS+q*q:].reshape(q,q)] for f in z]
    if c.exists(): return rd()
    s.html(f'<svg style="position:absolute;inset:0" width={LS} height={LS} viewBox="-22 -22 244 244" stroke-width=2.6><circle class=ring cx=100 cy=100 r=112 stroke-width=1.4 /><circle class=ring cx=100 cy=100 r=117 stroke-width=.6 opacity=.6 />{M[key]}</svg>',LS,LS)
    s.pg.evaluate("""()=>{window.E=[...document.querySelectorAll('svg path,svg circle,svg ellipse,svg rect,svg line')];E.forEach(e=>{e.setAttribute('pathLength',1)});
      window.go=p=>{const n=E.length;E.forEach((e,i)=>{if(e.classList.contains('f')){e.style.fillOpacity=Math.max(0,(p-.75)*4);return}
        const a=e.classList.contains('ring')?0:.12+.45*i/n,q=Math.min(1,Math.max(0,(p-a)/.43)),k=q*q*(3-2*q);e.style.strokeDasharray=k>=1?'none':(k+' 2');e.style.strokeOpacity=k>0?1:0})}}""")
    fr=[]
    for i in range(n+1): s.pg.evaluate(f'go({i/n})');fr.append(yuv(s.png()))
    z=c.with_name(f'{os.getpid()}-{c.name}');np.save(z,np.stack([np.concatenate([p.ravel() for p in f]) for f in fr]));os.replace(z,c);return rd()
def verse(s,text,ref):
    size=54 if len(text)<90 else 46 if len(text)<150 else 40 if len(text)<215 else 34 if len(text)<262 else 30
    s.html(f'<div style="position:absolute;inset:20px 0;background:{PANEL};border:2px solid {GOLD}"></div><div style="position:absolute;inset:32px 12px;border:1px solid {GOLD};opacity:.5"></div><div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:60px 62px"><svg width=64 height=64 viewBox="0 0 64 64" style="color:{GOLD};margin-bottom:26px">{EMB}</svg><div style="font:italic {size}px/1.36 Gelasio;color:{GOLD};text-wrap:balance">{esc(text)}</div><div class=cap style="font-size:25px;margin-top:32px;color:{CREAM}">{esc(ref)}</div><div style="font-size:19px;margin-top:12px;opacity:.65">Berean Standard Bible</div></div>',LS,LS)
    return yuv(s.png())
def main():
    n=int(sys.argv[1]);P=json.load(open(HERE/f'ep/{n:02d}.json'));dur,wd=words.join(n);E=next(e for e in json.load(open(SRC/'episodes.json'))['episodes'] if e['number']==n)
    title=P.get('title',E['title']);lens=E['lensTitle'];T0=P.get('open',20.6);T1=P['close'];END=dur-20.0
    ch=P['chapters'];nav=yuv(Image.new('RGB',(W,H),NAVY))
    fnt=ImageFont.truetype(F+'Gelasio-Regular.ttf',58);space=fnt.getlength(' ')
    # ---- pages of words
    pages=[];cur=[]
    def lines(ws):
        x=0;l=1
        for w in ws:
            a=fnt.getlength(w[2]);
            if x and x+a>TW: l+=1;x=0
            x+=a+space
        return l
    sents=[];c=[]
    starts=[q['t'] for q in ch]+[T1]
    for i,w in enumerate(wd):
        c.append(w);nx=wd[i+1] if i+1<len(wd) else None
        if nx is None or (re.search(r'[.?!]["”’]?$',w[2])) or any(w[0]<t<=nx[0] for t in starts): sents.append(c);c=[]
    for st in sents:
        brk=cur and (any(cur[0][0]<t<=st[0][0] for t in starts) or st[0][0]-cur[-1][1]>2.5)
        if cur and (brk or lines(cur+st)>5): pages.append(cur);cur=[]
        while lines(st)>5:
            k=max(i for i in range(1,len(st)) if lines(st[:i])<=4);cm=[i+1 for i in range(k//2,k) if st[i][2][-1] in ',;:'];k=cm[-1] if cm else k
            pages.append(st[:k]);st=st[k:]
        cur=cur+st
    if cur: pages.append(cur)
    def draw(pg):
        L=[[]];x=0
        for w in pg:
            a=fnt.getlength(w[2])
            if x and x+a>TW: L.append([]);x=0
            L[-1].append((x,a,w));x+=a+space
        lh=84;y0=(TH-lh*len(L))//2;ims=[]
        for col in ('#51607a',CREAM):
            im=Image.new('RGB',(TW+40,TH),NAVY);d=ImageDraw.Draw(im)
            for i,l in enumerate(L):
                for x,a,w in l:d.text((x,y0+i*lh),w[2],font=fnt,fill=col)
            ims.append(yuv(im))
        box=[]
        for i,l in enumerate(L):
            for x,a,w in l: box.append((w[0],int(x)//2*2-(2 if x>4 else 0),(int(x+a)+5)//2*2,(y0+i*lh)//2*2,(y0+i*lh+lh)//2*2))
        return ims,box
    with Shots() as s:
        # ---- still layers
        ticks=''.join(f'<div style="position:absolute;left:{130+1660*(q["t"]/dur):.0f}px;top:-5px;width:2px;height:12px;background:{GOLD}"></div>' for q in ch)
        base=f'<div class=fr></div><div class=fr2></div><svg width=58 height=58 viewBox="0 0 64 64" style="position:absolute;left:130px;top:78px;color:{GOLD}">{EMB}</svg><div class=cap style="position:absolute;left:206px;top:93px;font-size:22px">How to Pray for the Sick and Expect a Miracle</div><div class=cap style="position:absolute;right:130px;top:93px;font-size:22px;color:{CREAM};opacity:.8">{esc(lens)}</div><div style="position:absolute;left:130px;width:1660px;top:930px;height:2px;background:{GOLD};opacity:.45"></div><div style="position:absolute;left:0;top:930px">{ticks}</div>'
        def bg(head,who): s.html(base+f'<div style="position:absolute;left:{TX}px;top:190px;width:{TW}px;font:40px/1.2 Gelasio;color:{GOLD}">{esc(head)}</div><div style="position:absolute;left:130px;top:962px;width:1660px;text-align:center;font-size:25px;color:{CREAM};opacity:.8">{esc(who)}</div>');return yuv(s.png())
        AI='The two voices are made with artificial intelligence, from the book by Graham Marsland. Keep seeing your doctor.'
        OWN='Graham Marsland, in his own voice.'
        bgs=[(0,bg(title,OWN))]+[(q['t'],bg(q['title'],AI)) for q in ch]+[(T1,bg('Jesus is the healer',OWN))]
        big=60 if len(title)>44 else 84
        s.html(f'<div class=fr></div><div class=fr2></div><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 240px"><svg width=120 height=120 viewBox="0 0 64 64" style="color:{GOLD}">{EMB}</svg><div class=cap style="font-size:28px;margin:34px 0 30px">{esc(lens)}</div><div style="font:{big+16}px/1.18 Gelasio;text-wrap:balance">{esc(title)}</div><div style="width:120px;height:2px;background:{GOLD};margin:44px 0 34px"></div><div style="font:italic 38px Gelasio;color:{GOLD}">Full length, with the book by Graham Marsland</div></div>');card=yuv(s.png())
        lab=lambda x,t:f'<div class=cap style="position:absolute;left:{x}px;width:600px;top:120px;text-align:center;font-size:22px;opacity:.85">{t}</div>'
        s.html(f'<div class=fr></div><div class=fr2></div>{lab(70,"Watch next")}{lab(1250,"More for you")}<div style="position:absolute;left:680px;width:560px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><svg width=110 height=110 viewBox="0 0 64 64" style="color:{GOLD}">{EMB}</svg><div style="font:62px/1.15 Gelasio;margin:30px 0 14px">Pray tonight</div><div style="font:italic 34px/1.3 Gelasio;color:{GOLD}">A prayer for you, free</div><div style="width:90px;height:2px;background:{GOLD};margin:34px 0"></div><div style="font-size:35px;line-height:1.35;font-weight:700">HowToPrayForTheSick<br>AndExpectAMiracle.com</div><div style="font-size:27px;line-height:1.5;margin-top:34px">The first chapter is free there too.</div><div class=cap style="font-size:22px;margin-top:40px">Keep seeing your doctor</div></div>');end=yuv(s.png())
        left=[]   # (start, kind, frames)
        for q in ch:
            for t,k in q['pics']: left.append((t,'m',motif(s,k)))
        first=left[0][2]
        left.append((4.6,'m',motif(s,P['pic'])))
        left.append((T1,'m',motif(s,'sunrise')))
        for v in P['verses']: left.append((v['t'],'v',[verse(s,v['text'],v['ref'])],v.get('d',11)))
        if P.get('film'):
            hh=696;ww=560;x0=(LS-ww)//2
            s.html(f'<svg width={LS} height=720 viewBox="0 0 {LS} 720" stroke-width=2.5><path class=a d="M{x0} 716V280A280 268 0 0 1 {x0+ww} 280V716Z"/></svg>',LS,720);
            def arch(): 
                line=s.png();s.pg.evaluate("document.querySelector('.a').style.fill='#fff'");m=s.png();return line,m
            line,m=arch();mask=(np.asarray(m.convert('L'))>200)
            FM=[]
            sp_=P['film'].get('speed',.5)
            for t0,t1,a in P['film']['clips']:
                subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str((t1-t0)*sp_),'-i',P['film']['file'],'-vf',f'fps={FPS},crop=1080:{P["film"].get("h",1344)}:0:0,scale={ww}:-2,crop={ww}:{hh}','-f','rawvideo','-pix_fmt','rgb24','-y',str(HERE/f'cache/film-{n}-{a}.rgb')],check=True)
                fr=np.memmap(HERE/f'cache/film-{n}-{a}.rgb',np.uint8,'r').reshape(-1,hh,ww,3);FM.append((t0,t1,fr))
            ln=np.asarray(line).copy()
    # ---- timeline of the left picture
    left.sort(key=lambda q:q[0]);back=[]
    LL=[]
    for q in left:
        if q[1]=='v':
            prev=next((p for p in reversed(LL) if p[1]=='m'),None)
            LL.append((q[0],'v',q[2]));LL.append((q[0]+q[3],'k',[prev[2][-1]] if prev else [mix(q[2][0],q[2][0],0)]))
        else: LL.append(q)
    out=[]
    for q in sorted(LL,key=lambda q:q[0]): 
        if q[1]=='m':          # a picture due while a verse shows waits for it to end
            vs=[v for v in P['verses'] if v['t']<=q[0]<v['t']+v.get('d',11)]
            if vs:
                e=vs[0]['t']+vs[0].get('d',11);out=[o for o in out if not(o[1]=='k' and abs(o[0]-e)<.01)];out.append((e,'m',q[2]));continue
        out.append(q)
    LL=sorted(out,key=lambda q:q[0])
    dropped=set();mm=[(q[0]) for q in LL if q[1]=='m']
    LL=[q for q in LL if not(q[1]=='k' and any(abs(q[0]-m)<.01 for m in mm))]
    pt=[p[0][0]-.15 for p in pages]
    if 'stills' in sys.argv: want=[int(float(x)*FPS) for x in sys.argv[sys.argv.index('stills')+1].split(',')]
    else: want=None
    N=int(dur*FPS)
    if want is None:
        tmp=HERE/f'out/{n:02d}.tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r',str(FPS),'-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-i','-','-i',str(SRC/f'media/audio/episode-{n:02d}.mp3'),'-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','21','-tune','animation','-g','240','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',str(tmp)],stdin=subprocess.PIPE)
    G=[p.copy() for p in nav]
    def put(im,x,y,h=None):
        Y,U,V=im;hh,ww=Y.shape;G[0][y:y+hh,x:x+ww]=Y;G[1][y//2:(y+hh)//2,x//2:(x+ww)//2]=U;G[2][y//2:(y+hh)//2,x//2:(x+ww)//2]=V
    def cut(im,x,y,w,h): return [im[0][y:y+h,x:x+w],im[1][y//2:(y+h)//2,x//2:(x+w)//2],im[2][y//2:(y+h)//2,x//2:(x+w)//2]]
    navL=cut(nav,0,0,LS,LS)
    TC=4.4;dj=-1;last_bg=None;pi=-1;k=0;t_=time.time();lk=None;prevL=navL;curL=navL;filmon=False;tail=None
    for f in range(N):
        t=f/FPS
        if want is not None and not any(0<=w-f<=FPS*14 for w in want): continue
        if t<TC:
            if last_bg!='c': put(card,0,0);last_bg='c'
            if t<.5: a=mix(nav,card,t/.5);put(a,0,0)
            elif t<.55: put(card,0,0)
        elif t>=END:
            q=(t-END)/.6
            if last_bg!='e':snap=[p.copy() for p in G];last_bg='e'
            if q<1.1: put(mix(snap,end,min(1,q)),0,0)
        else:
            b=max(i for i in range(len(bgs)) if bgs[i][0]<=t+1e-6)
            if last_bg!=b:
                put(bgs[b][1],0,0);last_bg=b;pi=-1;put(curL if lk is not None else navL,LX,LY)
            # left
            fl=next(((a0,b0,c) for a0,b0,c in (FM if P.get('film') else []) if a0<=t<b0),None)
            i=max([i for i in range(len(LL)) if LL[i][0]<=t] or [0]);q=LL[i];fr=q[2]
            if fl:
                a0,b0,c=fl;im=ln[:704].copy();src=c[min(len(c)-1,int((t-a0)*FPS*sp_))];z=im[6:6+696,40:600];mk=mask[6:702,40:600];z[mk]=src[mk]
                r=yuv(im);e=min(1,(t-a0)/.5,(b0-t)/.5)
                if e<1:r=mix(cut(nav,0,0,LS,704),r,max(0,e))
                put(r,LX,LY-20);filmon=True
            else:
                if filmon: put(cut(nav,0,0,LS,704),LX,LY-20);filmon=False;put(curL,LX,LY)
                if lk!=i: prevL=curL;lk=i;st=t;done=False
                if not done or tail==i:
                    el=t-q[0];
                    if q[1]=='m': 
                        o=min(1,(t-st)/.35);j=int(max(0,el-.35)/2.2*(len(fr)-1))
                        r=mix(prevL,navL,o) if o<1 else fr[min(len(fr)-1,j)];done=o>=1 and j>=len(fr)-1
                    else: o=min(1,(t-st)/.6);r=mix(prevL,fr[0],o);done=o>=1
                    if done:r=fr[-1]
                    curL=r;put(r,LX,LY)
            # words
            j=max([i for i in range(len(pages)) if pt[i]<=t] or [-1])
            if j>=0:
                if j!=dj:DP=draw(pages[j]);dj=j
                (dim,lit),box=DP
                if j!=pi:
                    if (t-pt[j])<.25: put(mix(cut(nav,0,0,TW+40,TH),dim,max(.1,(t-pt[j])/.25)),TX,TY);
                    else: pi=j;put(dim,TX,TY);lit_done=set()
                if j==pi:
                    for m,(w0,x0_,x1_,y0_,y1_) in enumerate(box):
                        if m in lit_done or t<w0:continue
                        o=min(1,(t-w0)/.16);x1_=min(x1_,TW+40);y1_=min(y1_,TH)
                        put(mix(cut(dim,x0_,y0_,x1_-x0_,y1_-y0_),cut(lit,x0_,y0_,x1_-x0_,y1_-y0_),o),TX+x0_,TY+y0_)
                        if o>=1:lit_done.add(m)
            # progress
            xe=130+int(1660*t/dur)//2*2;G[0][928:934,130:xe]=172;G[1][464:467,65:xe//2]=92;G[2][464:467,65:xe//2]=150
        if want is None:
            for p in G: ff.stdin.write(p.tobytes())
        elif f in want:
            Image.merge('YCbCr',[Image.fromarray(np.clip((G[0].astype(np.int32)-16)*255//219,0,255).astype(np.uint8)),Image.fromarray(G[1].repeat(2,0).repeat(2,1)),Image.fromarray(G[2].repeat(2,0).repeat(2,1))]).convert('RGB').save(HERE/f'out/{n:02d}-{f//FPS:04d}.jpg',quality=88)
    if want is None:
        ff.stdin.close();ff.wait();tmp.rename(HERE/f'out/{n:02d}.mp4');print(n,'done',round(time.time()-t_),'s',(HERE/f'out/{n:02d}.mp4').stat().st_size>>20,'MB')
if __name__=='__main__': main()
