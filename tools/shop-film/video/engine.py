import cv2,numpy as np,json,gzip,os,math,subprocess,functools
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
W,H=1080,1920; FPS=30; DUR=5.0
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in(4,2,0))      # BGR
NAVY,NAVY2,GOLD,CREAM,PINK,DGOLD,INK=map(hexc,('13233f','1a2b49','d6b668','f5f0e4','eec3cb','a98431','1f3a63'))
F=lambda w='700',it=False:f'fonts/gelasio-{w}-{"italic" if it else "normal"}.ttf'
CAR='/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf'
# ---- easing
def cl(x,a=0.,b=1.): return max(a,min(b,x))
def ph(t,a,b): return cl((t-a)/(b-a)) if b>a else float(t>=a)
def out3(x): return 1-(1-x)**3
def out5(x): return 1-(1-x)**5
def io(x): return x*x*(3-2*x)
def io5(x): return 16*x**5 if x<.5 else 1-(-2*x+2)**5/2
def in3(x): return x**3
def back(x,s=1.4): return 1+(s+1)*(x-1)**3+s*(x-1)**2
def lerp(a,b,x): return a+(b-a)*x
# ---- images: premultiplied BGRA uint8 with half-size steps for clean shrinking
class Im:
    def __init__(s,a):
        if a.ndim==3 and a.shape[2]==3: a=np.dstack([a,np.full(a.shape[:2],255,np.uint8)])
        s.m=[a]; s.h,s.w=a.shape[:2]
        while min(s.m[-1].shape[:2])>64 and len(s.m)<5: p=s.m[-1]; s.m.append(cv2.resize(p,(max(1,p.shape[1]//2),max(1,p.shape[0]//2)),interpolation=cv2.INTER_AREA))
    def lev(s,sc):
        i=0
        while sc<.62 and i<len(s.m)-1: i+=1; sc*=2
        return s.m[i],s.m[i].shape[1]/s.w
def premul(a):
    r=a.copy(); al=a[...,3:4].astype(np.uint16); r[...,:3]=(a[...,:3]*al+127)//255; return r
def over(roi,src,alpha=1.):
    """src premultiplied BGRA on roi BGR, in place"""
    if alpha<.999: src=cv2.convertScaleAbs(src,alpha=max(alpha,0))
    ia=cv2.bitwise_not(src[...,3]); 
    bg=cv2.multiply(roi,cv2.merge([ia,ia,ia]),scale=1/255.); cv2.add(bg,src[...,:3],dst=roi)
def warp(cv,im,M3,alpha=1.,sc=1.,persp=False):
    """M3 maps image pixels (full size) to the canvas"""
    if alpha<=.003: return
    a,k=im.lev(sc); S=np.diag([1/k,1/k,1.]); M=M3@S
    c=np.array([[0,0,1],[a.shape[1],0,1],[a.shape[1],a.shape[0],1],[0,a.shape[0],1]],float).T; q=M@c
    if (q[2]<=1e-3).any(): return
    q=q[:2]/q[2]; x0,y0=np.floor(q.min(1)).astype(int)-1; x1,y1=np.ceil(q.max(1)).astype(int)+1
    x0,y0,x1,y1=max(0,x0),max(0,y0),min(cv.shape[1],x1),min(cv.shape[0],y1)
    if x1<=x0 or y1<=y0: return
    M=np.array([[1,0,-x0],[0,1,-y0],[0,0,1.]])@M; sz=(int(x1-x0),int(y1-y0))
    if persp: b=cv2.warpPerspective(a,M,sz,flags=cv2.INTER_LINEAR,borderValue=(0,0,0,0))
    else: b=cv2.warpAffine(a,M[:2],sz,flags=cv2.INTER_LINEAR if abs(sc/k-1)<.02 or sc/k<1 else cv2.INTER_CUBIC,borderValue=(0,0,0,0))
    over(cv[y0:y1,x0:x1],b,alpha)
def mat(im,cx,cy,sc,rot=0,sx=1.,ax=.5,ay=.5):
    r=math.radians(rot); c,s=math.cos(r)*sc,math.sin(r)*sc
    A=np.array([[c*sx,-s,0],[s*sx,c,0],[0,0,1.]]); return np.array([[1,0,cx],[0,1,cy],[0,0,1.]])@A@np.array([[1,0,-im.w*ax],[0,1,-im.h*ay],[0,0,1.]])
def draw(cv,im,cx,cy,sc=1.,rot=0,alpha=1.,sx=1.,ax=.5,ay=.5): warp(cv,im,mat(im,cx,cy,sc,rot,sx,ax,ay),alpha,sc)
def draw3(cv,im,cx,cy,sc,ry=0,rx=0,rz=0,alpha=1.,f=2600.):
    """a flat picture turned in space (degrees)"""
    a,b,c=map(math.radians,(ry,rx,rz)); Ry=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]); Rx=np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]]); Rz=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]])
    R=Ry@Rx@Rz*sc; h=np.array([[R[0,0],R[0,1],0],[R[1,0],R[1,1],0],[R[2,0]/f,R[2,1]/f,1]]); C=np.array([[1,0,-im.w/2],[0,1,-im.h/2],[0,0,1.]])
    warp(cv,im,np.array([[1,0,cx],[0,1,cy],[0,0,1.]])@h@C,alpha,sc,True)
@functools.lru_cache(64)
def pic(path,maxw=1600):
    a=cv2.imread(path,cv2.IMREAD_UNCHANGED)
    if a.shape[1]>maxw: a=cv2.resize(a,(maxw,int(a.shape[0]*maxw/a.shape[1])),interpolation=cv2.INTER_AREA)
    return Im(premul(a) if a.shape[2]==4 else a)
@functools.lru_cache(24)
def obj(path):
    """a product cut out of its empty surround, trimmed to its edges"""
    a=cv2.imread(path,cv2.IMREAD_UNCHANGED); m=a[...,3]>24; ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]
    a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; a=np.pad(a,((3,3),(3,3),(0,0))); return Im(premul(a))
def shadow(im,blur=22,op=.45):
    k=8; a=cv2.resize(im.m[0][...,3],(max(1,im.w//k),max(1,im.h//k)),interpolation=cv2.INTER_AREA); p=int(blur*3/k)+2; a=np.pad(a,p); a=cv2.GaussianBlur(a,(0,0),blur/k)
    z=np.zeros(a.shape+(4,),np.uint8); z[...,3]=(a*op).astype(np.uint8); z=cv2.resize(z,(z.shape[1]*4,z.shape[0]*4),interpolation=cv2.INTER_LINEAR); r=Im(z); r.k=k/4; return r
_sh={}
def shad(cv,im,cx,cy,sc,rot=0,dx=14,dy=34,alpha=1.,blur=30,op=.42,sx=1.):
    key=(id(im),blur,op)
    if key not in _sh: _sh[key]=(im,shadow(im,blur,op))
    s=_sh[key][1]; draw(cv,s,cx+dx*sc*1.5,cy+dy*sc*1.5,sc*s.k,rot,alpha,sx)
# ---- photograph in two layers: the person, and the place behind
class Photo:
    def __init__(s,path,dec=True):
        a=cv2.imread(path,cv2.IMREAD_COLOR); s.name=os.path.basename(path)[:-5]; s.full=Im(a); s.w,s.h=s.full.w,s.full.h; q=f'cut/{s.name}.a8.gz'; s.fg=None
        if os.path.exists(q):
            m=np.frombuffer(gzip.open(q).read(),np.uint8).reshape(a.shape[:2]).copy(); n,lab,st,_=cv2.connectedComponentsWithStats((m>90).astype(np.uint8))
            keep=np.zeros_like(m); 
            for i in range(1,n):
                if st[i,4]>.02*m.size*.3: keep[lab==i]=255
            m=cv2.min(m,cv2.dilate(keep,np.ones((9,9),np.uint8))); s.mask=m
            ys=np.where((m>128).any(1))[0]; xs=np.where((m>128).any(0))[0]; s.top=int(ys[0]) if len(ys) else 0; s.bot=int(ys[-1]) if len(ys) else s.h; s.x0,s.x1=(int(xs[0]),int(xs[-1])) if len(xs) else (0,s.w)
            hd=m[s.top:s.top+max(20,(s.bot-s.top)//8)]>128; hx=np.where(hd.any(0))[0]; s.hx=int(hx.mean()) if len(hx) else s.w//2
            k=6; sm=cv2.resize(a,(s.w//k,s.h//k),interpolation=cv2.INTER_AREA); hole=cv2.dilate((cv2.resize(m,(s.w//k,s.h//k),interpolation=cv2.INTER_AREA)>8).astype(np.uint8),np.ones((9,9),np.uint8))
            fill=cv2.inpaint(sm,hole,7,cv2.INPAINT_TELEA); fill=cv2.resize(cv2.GaussianBlur(fill,(0,0),1.2),(s.w,s.h),interpolation=cv2.INTER_CUBIC)
            w=cv2.GaussianBlur(cv2.dilate(m,np.ones((13,13),np.uint8)),(0,0),4).astype(np.float32)[...,None]/255; s.bg=Im((a*(1-w)+fill*w).astype(np.uint8))
            s.fg=Im(premul(np.dstack([a,m])))
        info=META.get(s.name,{}); s.word=info.get('word')      # where JESUS is on the chest: x, y, width
    def cover(s): return max(W/s.w,H/s.h)
META=json.load(open('photo-meta.json')) if os.path.exists('photo-meta.json') else {}
@functools.lru_cache(8)
def photo(path): return Photo(path)
def shot(cv,p,z=1.,dx=0,dy=0,fx=None,fy=.5,depth=.5,rot=0,mid=None,fgz=0.,box=None,alpha=1.):
    """photograph filling the box; z: zoom of the camera; the place moves less than the person. mid(cv): drawn between them."""
    bw,bh=(W,H) if box is None else box[2:]; ox,oy=(0,0) if box is None else box[:2]; c=max(bw/p.w,bh/p.h); fx=p.w/2 if fx is None else fx; T=cv if box is None else cv[max(0,oy):oy+bh,max(0,ox):ox+bw]
    if T.size==0: return
    def pl(im,zz,k):
        sc=c*zz; ex=fx*sc-bw/2; ex=min(max(ex,0),max(p.w*sc-bw,0)); ey=fy*p.h*sc-bh/2; ey=min(max(ey,0),max(p.h*sc-bh,0)); x=p.w*sc/2-ex+dx*k; y=p.h*sc/2-ey+dy*k
        x=min(max(x,bw-p.w*sc/2),p.w*sc/2); y=min(max(y,bh-p.h*sc/2),p.h*sc/2); return x+min(0,ox),y+min(0,oy),sc
    if p.fg is None or (mid is None and depth==1): x,y,sc=pl(p.full,z,1); draw(T,p.full,x,y,sc,rot,alpha); 
    else:
        x,y,sc=pl(p.bg,1+(z-1)*depth,depth); draw(T,p.bg,x,y,sc,rot,alpha)
        if mid: mid(cv)
        x2,y2,s2=pl(p.fg,z,1); s2*=1+fgz; draw(T,p.fg,x2,y2,s2,rot,alpha)
    if p.fg is None and mid: mid(cv)
def crop_y(p,ytarget,yimg,z=1.):
    """fy that puts image row yimg at canvas row ytarget"""
    sc=p.cover()*z; return (yimg*sc-ytarget+H/2)/(p.h*sc)
# ---- words
@functools.lru_cache(256)
def text(s,size,font=None,col=CREAM,track=0,lead=1.08,align='c',sh=0,maxw=None,shcol=(20,12,6)):
    ft=ImageFont.truetype(font or F(),size); lines=[]
    for ln in s.split('\n'):
        if maxw:
            cur=''
            for w in ln.split(' '):
                t=(cur+' '+w).strip()
                if tw(t,ft,track)>maxw and cur: lines.append(cur); cur=w
                else: cur=t
            lines.append(cur)
        else: lines.append(ln)
    asc,desc=ft.getmetrics(); lh=int(size*lead); pad=int(size*.35)+int(sh*2.2); ww=int(max(tw(l,ft,track) for l in lines))+2*pad; hh=lh*(len(lines)-1)+asc+desc+2*pad
    m=Image.new('L',(ww,hh)); d=ImageDraw.Draw(m)
    for i,l in enumerate(lines):
        w=tw(l,ft,track); x={'c':(ww-w)/2,'l':pad,'r':ww-pad-w}[align]; y=pad+i*lh
        if track:
            for ch in l: d.text((x,y),ch,font=ft,fill=255); x+=ft.getlength(ch)+track
        else: d.text((x,y),l,font=ft,fill=255)
    m=np.array(m); a=np.zeros((hh,ww,4),np.uint8); a[...,:3]=col; a[...,3]=m; a=premul(a)
    if sh:
        b=cv2.GaussianBlur(m,(0,0),sh); b2=cv2.GaussianBlur(m,(0,0),sh*.25); al=np.clip(b.astype(np.float32)*.85+b2*.45,0,255).astype(np.uint8); base=np.zeros((hh,ww,4),np.uint8); base[...,:3]=shcol; base[...,3]=al; base=premul(base)
        ia=255-a[...,3:4].astype(np.uint16); a=(a+(base*ia+127)//255).astype(np.uint8)
    r=Im(a); r.lines=len(lines); r.pad=pad; r.th=hh-2*pad; r.tw=ww-2*pad; return r
def tw(l,ft,track): return ft.getlength(l)+(track*(len(l)-1) if track else 0)
def fit(s,maxw,size,font=None,track=0,**k):
    while size>30 and max(tw(l,ImageFont.truetype(font or F(),size),track) for l in s.split('\n'))>maxw: size-=2
    return text(s,size,font,track=track,**k)
# ---- fields of colour
_g=np.random.default_rng(4)
NOISE=cv2.GaussianBlur(_g.normal(0,1,(H//2,W//2)).astype(np.float32),(0,0),.8); NOISE=cv2.resize(NOISE/NOISE.std(),(W,H))
@functools.lru_cache(32)
def field(col,cx=.5,cy=.42,lift=.16,fall=.22,grain=1.6):
    y,x=np.mgrid[0:H:4,0:W:4].astype(np.float32); r=np.hypot((x/W-cx)*1.0,(y/H-cy)*1.25); r=cv2.resize(np.clip(r/.85,0,1),(W,H),interpolation=cv2.INTER_CUBIC); c=np.array(col,np.float32)
    k=(1+lift*(1-r)**2-fall*r**2)[...,None]; return np.clip(c*k+(NOISE*grain)[...,None],0,255).astype(np.uint8)
def emblem(size,col=GOLD,wd=1.):
    k=4; n=size*k; im=Image.new('L',(n,n)); d=ImageDraw.Draw(im); u=n/64; L=lambda a,b,c,e,w:(d.line([(a*u,b*u),(c*u,e*u)],fill=255,width=max(1,int(w*u))),[d.ellipse([p*u-w*u/2,q*u-w*u/2,p*u+w*u/2,q*u+w*u/2],fill=255) for p,q in((a,b),(c,e))])
    w=1.8*wd; d.ellipse([(32-13-w/2)*u,(32-13-w/2)*u,(32+13+w/2)*u,(32+13+w/2)*u],outline=255,width=int(w*u)); L(32,24,32,40,w); L(27,29,37,29,w); w=1.3*wd
    for a,b,c,e in((32,6,32,13),(32,51,32,58),(6,32,13,32),(51,32,58,32),(13.6,13.6,18.6,18.6),(45.4,45.4,50.4,50.4),(13.6,50.4,18.6,45.4),(45.4,18.6,50.4,13.6)): L(a,b,c,e,w)
    m=np.array(im.resize((size,size),Image.LANCZOS)); a=np.zeros((size,size,4),np.uint8); a[...,:3]=col; a[...,3]=m; return Im(premul(a))
emblem=functools.lru_cache(16)(emblem)
@functools.lru_cache(8)
def rays(col=GOLD,n=28,op=70,size=2600):
    s=size//2; im=Image.new('L',(s,s)); d=ImageDraw.Draw(im); c=s/2
    for i in range(n):
        a=2*math.pi*i/n; w=math.pi/n*.5; d.polygon([(c,c),(c+s*math.cos(a-w),c+s*math.sin(a-w)),(c+s*math.cos(a+w),c+s*math.sin(a+w))],fill=op)
    m=np.array(im).astype(np.float32); y,x=np.mgrid[0:s,0:s]; r=np.hypot(x-c,y-c)/(s/2); m*=np.clip(1-r,0,1)**1.1; m=cv2.GaussianBlur(m,(0,0),1); a=np.zeros((s,s,4),np.uint8); a[...,:3]=col; a[...,3]=m.astype(np.uint8); return Im(premul(a))
def scrim(cv,y0,y1,op=.6,col=(28,16,8),up=False):
    """a soft shade so that words can be read"""
    y0,y1=int(max(0,y0)),int(min(H,y1)); g=np.linspace(0,1,y1-y0); g=(g if not up else 1-g); g=(g*g*(3-2*g)*op)[:,None,None]; r=cv[y0:y1].astype(np.float32); cv[y0:y1]=(r*(1-g)+np.array(col)*g).astype(np.uint8)
@functools.lru_cache(4)
def vig():
    y,x=np.mgrid[0:H:8,0:W:8].astype(np.float32); r=np.hypot((x/W-.5)*1.1,(y/H-.5)*1.0); v=np.clip(1-(np.clip(r-.42,0,1)*1.05)**1.5*1.3,0,1); return np.repeat((cv2.resize(v,(W,H))*255).astype(np.uint8)[...,None],3,2)
def vignette(cv): cv2.multiply(cv,vig(),dst=cv,scale=1/255.)
def glow(cv,x,y,r,col,op):
    """soft light added to the picture"""
    if op<=.01: return
    k=8; yy,xx=np.mgrid[0:H//k,0:W//k].astype(np.float32); g=np.exp(-(((xx*k-x)/r)**2+((yy*k-y)/r)**2)); g=(g[...,None]*np.array(col,np.float32)*op).clip(0,255).astype(np.uint8); cv2.add(cv,cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR),dst=cv)
def flash(cv,op,col=(235,245,255)):
    if op>.01: cv[:]=cv2.addWeighted(cv,1-op,np.full_like(cv,col),op,0)
_mr=np.random.default_rng(9); MOTES=[(_mr.uniform(0,W),_mr.uniform(0,H),_mr.uniform(4,13),_mr.uniform(20,70),_mr.uniform(0,6.3),_mr.uniform(.25,.8)) for _ in range(46)]
@functools.lru_cache(4)
def dot(col):
    n=64; y,x=np.mgrid[0:n,0:n]; g=np.exp(-(((x-31.5)**2+(y-31.5)**2)/(2*9.5**2))); a=np.zeros((n,n,4),np.uint8); a[...,:3]=col; a[...,3]=(g*255).astype(np.uint8); return Im(premul(a))
def motes(cv,t,op=.8,col=GOLD):
    for x,y,r,v,p,o in MOTES: draw(cv,dot(col),(x+18*math.sin(t*1.1+p))%W,(y-v*t)%H,r/20,0,o*op*(.6+.4*math.sin(t*2.3+p)))
def sheen(cv,im,cx,cy,sc,x,rot=0,op=.5,width=90):
    """a band of light that runs over a cut-out; x from 0 to 1"""
    if x<=0 or x>=1: return
    a,k=im.lev(sc); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h:4,0:w:4].astype(np.float32); p=(xx+yy*.35)/k; c=lerp(-300,im.w+im.h*.35+300,x); g=np.exp(-((p-c)/(width/sc))**2)*op; g=cv2.resize(g,(w,h))[...,None]
    b=np.zeros_like(a); al=a[...,3:4].astype(np.float32); b[...,:3]=(g*al*np.array([.86,.95,1.])).astype(np.uint8); z=Im.__new__(Im); z.m=[b]; z.w,z.h=w,h; t=np.zeros((H,W,3),np.uint8)
    M=mat(im,cx,cy,sc,rot)@np.diag([1/k,1/k,1.]); cv2.add(cv,cv2.warpAffine(b[...,:3],M[:2],(W,H)),dst=cv)
# ---- making the file
def render(fn,wav,out,times_fast=(),fps=FPS,crf=17,still=None):
    """fn(t) gives a frame; times_fast: spans with quick movement, drawn four times and blended like a camera shutter"""
    if still is not None: return [fn(t) for t in still]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-i',wav,'-t',str(DUR),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',str(crf),'-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',out],stdin=subprocess.PIPE)
    n=int(DUR*fps)
    for i in range(n):
        t=i/fps
        if any(a<=t+.5/fps and t<b for a,b in times_fast): fr=(sum(fn(min(max(t+(j-3.5)*.075/fps,0),DUR)).astype(np.uint16) for j in range(8))//8).astype(np.uint8)
        else: fr=fn(t)
        p.stdin.write(fr.tobytes())
    p.stdin.close(); 
    if p.wait(): raise RuntimeError('ffmpeg')
