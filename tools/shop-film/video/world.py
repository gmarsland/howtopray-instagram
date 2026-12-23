"""Somebody Told Me: every scene lives inside one square of the code.
A scene is exactly 5 seconds (8 beats at 96 a minute). It opens on a person, turns to the back on the fifth beat,
then falls into one square of the code, where the next scene is already waiting."""
import json,os,sys,math,functools
import numpy as np,cv2
sys.path.insert(0,os.path.dirname(__file__))
from engine import *
BT=.625; CODE=np.array(json.load(open('code.json')),int); N=37; LG=hexc('f7dc93')
SQ=(17,18)                                            # the square that opens (row, column)
for r,c in ((18,18),(17,18),(18,19),(19,18),(17,17),(18,17),(16,18),(19,19)):
    if CODE[r,c]: SQ=(r,c); break
# ---------- the people who fill the squares
@functools.lru_cache(1)
def crowd():
    f='crowd.npy'
    if os.path.exists(f): return np.load(f)
    s=json.load(open('shots.json')); ids=[]
    for k,l in s.items():
        for d in l: ids+=[v[0] for v in d.values()]
    ids=list(dict.fromkeys(ids)); out=[]
    for a in ids:
        p=photo(f'people/{a}.webp'); im=p.full.m[0][...,:3]; 
        y0=max(0,p.top-20) if p.fg is not None else 100; hw=int(min(p.w,max(330,(p.x1-p.x0)*.62))) if p.fg is not None else 700
        cx=p.hx if p.fg is not None else p.w//2; x0=min(max(cx-hw//2,0),p.w-hw); y1=min(y0+hw,p.h); c=im[y1-hw:y1,x0:x0+hw]
        c=cv2.resize(c,(192,192),interpolation=cv2.INTER_AREA); out.append(c)
    out=np.array(out); np.save(f,out); return out
@functools.lru_cache(1)
def navy_crowd():
    """the same people in navy ink, dark enough for the code to be read"""
    g=np.array([cv2.cvtColor(c,cv2.COLOR_BGR2GRAY) for c in crowd()]).astype(np.float32)/255
    g=(g-g.mean((1,2),keepdims=True)*.5).clip(0,1)[...,None]; lo=np.array(hexc('0c1730'),np.float32); hi=np.array(hexc('8f97a6'),np.float32)
    return (lo+(hi-lo)*np.clip(g*1.05,0,1)).astype(np.uint8)
_r=np.random.default_rng(7); WHO=_r.permutation(np.resize(np.arange(119),N*N)).reshape(N,N)
CLASHES=0
def drawcode(cv,Hm,dark,light,alpha=1.,ppl=1.,wave=None,hole=None):
    """the code, square by square. Hm: module units to canvas. hole(cv): draws what waits in the open square; ppl: people showing in the squares"""
    lay=cv if alpha>=.999 else cv.copy()
    def P(x,y): 
        q=Hm@np.array([x,y,np.ones_like(x)],float); return np.stack([q[0]/q[2],q[1]/q[2]],-1)
    ctr=P(np.array([N/2,N/2+1]),np.array([N/2]*2)); m=np.hypot(*(ctr[1]-ctr[0]))
    q=P(np.array([-2.6,N+2.6,N+2.6,-2.6]),np.array([-2.6,-2.6,N+2.6,N+2.6])); q=np.clip(q,-60000,60000)
    cv2.fillConvexPoly(lay,(q*16).round().astype(np.int32),light,cv2.LINE_AA,4)
    gy,gx=np.nonzero(CODE); cs=np.stack([P(gx+a,gy+b) for a,b in((0,0),(1,0),(1,1),(0,1))],1); mn,mx=cs.min(1),cs.max(1)
    vis=(mx[:,0]>0)&(mn[:,0]<W)&(mx[:,1]>0)&(mn[:,1]<H); e=.35/m if m>8 else 0
    cm=cl((m-70)/220); cr=crowd() if cm>0 else None
    for i in np.nonzero(vis)[0]:
        r,c=gy[i],gx[i]; pc=np.clip(cs[i],-30000,30000); o=pc.mean(0); pc=o+(pc-o)*(1+2*e)
        if (r,c)==SQ and hole is not None and m>5:
            cv2.fillConvexPoly(lay,(pc*16).round().astype(np.int32),dark,cv2.LINE_AA,4); continue
        cv2.fillConvexPoly(lay,(pc*16).round().astype(np.int32),dark,cv2.LINE_AA,4)
        if ppl>0 and m>9:
            w_=WHO[r,c]%len(navy_crowd()); th=navy_crowd()[w_]; n=192
            if cm>0: th=cv2.addWeighted(th,1-cm,cr[w_],cm,0)
            if wave: 
                g=math.exp(-((math.hypot(r-SQ[0],c-SQ[1])-wave[0])/wave[1])**2)*wave[2]
                if g>.02: th=cv2.addWeighted(th,1-g*.5,np.full_like(th,hexc('5479b8')),g*.5,0)
            while n>m*2.2 and n>24: th=cv2.resize(th,(n//2,n//2),interpolation=cv2.INTER_AREA); n//=2
            x0,y0=np.floor(cs[i].min(0)).astype(int); x1,y1=np.ceil(cs[i].max(0)).astype(int); x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,W),min(y1,H)
            if x1-x0<2 or y1-y0<2: continue
            M=cv2.getPerspectiveTransform(np.array([[0,0],[n,0],[n,n],[0,n]],np.float32),(cs[i]-[x0,y0]).astype(np.float32))
            t=cv2.warpPerspective(th,M,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); mk=np.zeros(t.shape[:2],np.uint8); cv2.fillConvexPoly(mk,((cs[i]-[x0,y0])*16).round().astype(np.int32),255,cv2.LINE_AA,4)
            a=(mk.astype(np.float32)/255*ppl*min(1,(m-9)/8))[...,None]; roi=lay[y0:y1,x0:x1]; roi[:]=(roi*(1-a)+t*a).astype(np.uint8)
    if hole is not None and m>5: hole(lay,Hm,m)
    if alpha<.999: cv[:]=cv2.addWeighted(cv,1-alpha,lay,alpha,0)
def zoomto(p0,scale0,z,Z):
    """camera: at z=1 nothing has moved; at z=Z the point p0 is in the middle"""
    F=(np.array([W/2,H/2])-Z*np.array(p0))/(1-Z); return np.array([[z,0,F[0]*(1-z)],[0,z,F[1]*(1-z)],[0,0,1.]])
def corners(f):
    """where the code is on a photograph of a back, matched finely"""
    J='quads.json'; D=json.load(open(J)) if os.path.exists(J) else {}
    if f in D: return np.array(D[f][0]),D[f][1],D[f][2]
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED); b=a[...,:3].astype(np.float32)
    if a.shape[2]==4: k=a[...,3:]/255.; b=b*k+200*(1-k)
    b=b.astype(np.uint8); q=None
    for sc in (1,1.5,2,.75):
        for Dt in (cv2.QRCodeDetector(),cv2.QRCodeDetectorAruco()):
            r=Dt.detectAndDecode(cv2.resize(b,None,fx=sc,fy=sc))
            if r[0].endswith('/wear') and q is None: q=r[1][0]/sc
    if q is None:                                      # same print place on every colour of a piece
        q=np.array(json.load(open('quads_hint.json'))[f],np.float32)
    k=12; T=np.kron(1-CODE,np.ones((k,k)))*255; T=np.pad(T,2*k,constant_values=255).astype(np.uint8); T=cv2.GaussianBlur(T,(0,0),2.5); g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY)
    s=np.array([[0,0],[N,0],[N,N],[0,N]],np.float32); A=np.array([[k,0,2*k],[0,k,2*k],[0,0,1.]])
    best=None
    for q0 in (q,np.array([q[0],[q[1][0],q[0][1]],[q[1][0],q[0][1]+(q[1][0]-q[0][0])],[q[0][0],q[0][1]+(q[1][0]-q[0][0])]],np.float32)):
        Hq=cv2.getPerspectiveTransform(s,q0.astype(np.float32)); wm=(Hq@np.linalg.inv(A)).astype(np.float32); wm/=wm[2,2]
        for lev in (9,4,1.5):
            try: cc,wm=cv2.findTransformECC(cv2.GaussianBlur(T,(0,0),lev),cv2.GaussianBlur(g,(0,0),max(.1,lev/2)),wm,cv2.MOTION_HOMOGRAPHY,(3,80,1e-6),None,3)
            except cv2.error: cc=0; break
        if best is None or cc>best[0]: best=(cc,wm.copy())
    cc,wm=best; Hq=wm.astype(float)@A; Hq/=Hq[2,2]; ck=cv2.warpPerspective(b,np.linalg.inv(np.array(Hq)@np.diag([1/8,1/8,1])),(N*8,N*8)); cm=np.kron(CODE,np.ones((8,8)))>0
    dk=[int(x) for x in np.median(ck[cm],0)]; lt=[int(x) for x in np.median(ck[~cm],0)]; print(f,'match %.3f'%cc,dk,lt); D[f]=(Hq.tolist(),dk,lt); json.dump(D,open(J,'w')); return Hq,dk,lt
# ---------- words that land with the voice
def say(cv,t,words,y,size=150,col=CREAM,maxw=960,out=None,lead=1.0,hot=None):
    """words: [(word, second)], drawn in lines; each lands when it is sung"""
    ft=ImageFont.truetype(F('700'),size); sp=ft.getlength(' ')*.9
    lines=[[]]; w=0
    for s,a in words:
        nl=s.startswith('\n'); s=s.lstrip('\n'); L=ft.getlength(s)
        if nl or (w+L>maxw and lines[-1]): lines.append([]); w=0
        lines[-1].append((s,a,L)); w+=L+sp
    o=1 if out is None else 1-out3(ph(t,out,out+.16)); 
    for i,l in enumerate(lines):
        tot=sum(x[2] for x in l)+sp*(len(l)-1); x=540-tot/2
        for s,a,L in l:
            k=ph(t,a-.05,a+.17)
            if k>0:
                e=back(k,2.2); c=hot if hot and hot[0] in s else col; im=text(s,size,F('700'),c if not isinstance(c,tuple) or len(c)==3 else col,sh=26)
                draw(cv,im,x+L/2,y+i*size*lead+(1-out3(k))*60-(1-o)*40,lerp(.55,1,e),(1-k)*-5,min(1,k*2.2)*o)
            x+=L+sp
def address(cv,s,t,a,b,y=1742):
    k=out3(ph(t,a,a+.25))*(1-out3(ph(t,b,b+.2)))
    if k>0:
        im=text(s,48 if len(s)<30 else 42,CAR,CREAM,track=2 if len(s)<30 else 0,sh=0); w=im.tw+90; p=pill_(int(w),92); draw(cv,p,540,y+(1-k)*50,1,0,k); draw(cv,im,540,y+(1-k)*50,1,0,k)
@functools.lru_cache(16)
def pill_(w,h):
    k=2; im=Image.new('RGBA',(w*k,h*k)); d=ImageDraw.Draw(im); d.rounded_rectangle([3,3,w*k-4,h*k-4],h*k//2,fill=(19,35,63,235),outline=(214,182,104,255),width=5); a=np.array(im.resize((w,h),Image.LANCZOS))[...,[2,1,0,3]]; return Im(premul(a))
def dusk(cv,dv):
    """the light goes down during the fall, so that the squares rushing past never flicker"""
    k=.40*math.sin(math.pi*min(1,max(0,dv)))**.6
    if k>.005: cv2.convertScaleAbs(cv,cv,1-k,0)
# ---------- a scene
class Scene:
    dur=8*BT
    def __init__(s,**k): s.__dict__.update(k); s.p=photo(s.person); s.setup()
    def setup(s): 
        s.Hq,s.dk,s.lt=corners(s.back); s.bim=obj_(s.back); s.spin=[obj_(f) for f in s.turn]
        k=6; bl=cv2.GaussianBlur(cv2.resize(s.first(raw=True),(W//k,H//k),interpolation=cv2.INTER_AREA),(0,0),5); s.soft=cv2.resize(bl,(W,H),interpolation=cv2.INTER_CUBIC)
    qtop=0; fy=.45; z0=1.0; zin=.10; fx=None; face=(1.35,.3)
    def first(s,raw=False):
        """the first picture of the scene, as it waits in the square"""
        cv=np.zeros((H,W,3),np.uint8); s.place(cv,0.,first=True); return cv
    def cam(s,t):
        """lands from the fall, then steps in on each clap"""
        land=out5(ph(t,0,1.1*BT)); z=s.z0+s.zin*land
        for b,a in ((1,.03),(2,.05),(3,.03)): z+=a*out5(ph(t,b*BT,b*BT+.22))
        return z
    def place(s,cv,t,first=False): shot(cv,s.p,s.cam(t),fx=s.fx,fy=s.fy,depth=.55,mid=(lambda q:s.behind(q,t)),fgz=0); s.front(cv,t)
    def behind(s,cv,t): pass
    def front(s,cv,t): pass
    TB=4*BT; DV=6.2*BT
    def garment(s,cv,t):
        g=s.bim; sc0=min(1010/g.w,1190/g.h); cy=1100; k=ph(t,s.TB-.10,s.TB+.34); tt=t-s.TB
        sc=sc0*lerp(.80,1,back(k,1.6))*(1+.035*ph(t,s.TB+.3,s.DV)); 
        for b in (5,): sc*=1+.018*math.exp(-max(0,t-b*BT)*9)*(t>=b*BT)
        if len(s.spin)>2:
            n=len(s.spin); i=min(n-1,int(out3(k)*n)); f=out3(k)*n-i; im=s.spin[i]; sx=1 if i==n-1 else 1-.35*f
            if i==n-1: im=g; sx=lerp(.82,1,out3(min(1,f if k<1 else 1)))
        else: a=out3(k)*180; im=s.spin[0] if a<90 else g; sx=max(.04,abs(math.cos(math.radians(a))))
        return im,540,cy,sc,sx
    def fn(s,t,nxt=None,addr=True,end=True):
        cv=np.zeros((H,W,3),np.uint8); tb=s.TB
        if t<tb-.10: 
            s.place(cv,t); q=s.q
            scrim(cv,*((0,760) if s.qtop else (1130,1920)),.72*out3(ph(t,.1,.5)),up=bool(s.qtop)); say(cv,t,q,s.qy,s.qs,CREAM,out=tb-.24); return cv
        z=1.; dv=ph(t,s.DV,s.dur)
        im,cx,cy,sc,sx=s.garment(cv,t); M=mat(im,cx,cy,sc,0,sx)
        Hm=M@TRIM(s.back)@s.Hq
        if dv<=0:
            k=ph(t,tb-.10,tb+.25); zz=1.12+.25*out3(k); cv[:]=s.soft if k>.5 else 0
            if k<=.5: s.place(cv,tb-.1); cv[:]=cv2.addWeighted(cv,1-k*2,s.soft,k*2,0)
            cv[:]=(cv*np.float32(1-.42*k)).astype(np.uint8); s.back_life(cv,t)
            shad(cv,im,cx,cy,sc,0,sx=sx); warp(cv,im,M,1,sc)
            scrim(cv,0,620,.62*k,up=True); say(cv,t,s.a,s.ay,s.as_,LG,out=s.DV+.06); 
            if addr: address(cv,s.addr,t,tb+.45,s.DV+.02)
            return cv
        # the fall
        r,c=SQ; q=Hm@np.array([c+.5,r+.5,1]); q=q[:2]/q[2]; a=Hm@np.array([c+1.5,r+.5,1]); m0=np.hypot(*(a[:2]/a[2]-q)); Z=H/m0
        e=dv*dv*(2.05-1.05*dv); z=math.exp(math.log(Z)*e); C=zoomto(q,1,z,Z); M2=C@M; H2=C@Hm
        if z<14:
            cv[:]=(s.soft*np.float32(.58)).astype(np.uint8); shad(cv,im,cx,cy,sc,0) if z<1.6 else None; warp(cv,im,M2,1,sc*z) 
        al=min(1,max(0,(z-1.15)/1.6))
        if al>0: drawcode(cv,H2,s.dk,tuple(lerp(s.lt[i],CREAM[i],cl((z-1.5)/6)) for i in range(3)),al,ppl=min(1,max(0,(z-2)/3)),hole=lambda L,HH,m:s.window(L,HH,nxt))
        dusk(cv,dv)
        if t<s.DV+.24: scrim(cv,0,620,.62*(1-ph(t,s.DV,s.DV+.24)),up=True); say(cv,t,s.a,s.ay,s.as_,LG,out=s.DV+.06)
        if addr: address(cv,s.addr,t,tb+.45,s.DV+.02)
        return cv
    def back_life(s,cv,t): pass
    def window(s,cv,Hm,nxt):
        """the next scene, standing upright in the middle of the open square"""
        n=nxt if nxt is not None else s.loopframe(); r,c=SQ; w=W/H; x0,x1=c+.5-w/2,c+.5+w/2
        P=np.array([[x0,r],[x1,r],[x1,r+1],[x0,r+1]],float).T; q=Hm@np.vstack([P,np.ones(4)]); q=(q[:2]/q[2]).T
        h=np.hypot(*(q[3]-q[0])); im=nxtpyr(id(n),h,n); hh,ww=im.shape[:2]
        A=cv2.getPerspectiveTransform(np.array([[0,0],[ww,0],[ww,hh],[0,hh]],np.float32),q.astype(np.float32)); x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0); x1,y1=np.ceil(q.max(0)).astype(int); x1=min(x1,W); y1=min(y1,H)
        if x1-x0<2 or y1-y0<2: return
        T=np.array([[1,0,-x0],[0,1,-y0],[0,0,1.]])@A; t=cv2.warpPerspective(im,T,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); mk=np.zeros(t.shape[:2],np.uint8); cv2.fillConvexPoly(mk,((q-[x0,y0])*16).round().astype(np.int32),255,cv2.LINE_AA,4); a=(mk/255.).astype(np.float32)[...,None]; roi=cv[y0:y1,x0:x1]; roi[:]=(roi*(1-a)+t*a).astype(np.uint8)
    def loopframe(s):
        if not hasattr(s,'_lf'): s._lf=s.fn(0.)
        return s._lf
    @property
    def fast(s): return [(s.TB-.1,s.TB+.24),(s.DV,s.dur)]+[(b*BT,b*BT+.12) for b in (0,2)]
_NP={}
def nxtpyr(k,h,n):
    if k not in _NP:
        L=[n]; 
        while min(L[-1].shape[:2])>40: L.append(cv2.resize(L[-1],(L[-1].shape[1]//2,L[-1].shape[0]//2),interpolation=cv2.INTER_AREA))
        _NP[k]=L
    L=_NP[k]; i=0
    while i<len(L)-1 and L[i].shape[0]>h*1.6: i+=1
    return L[i]
_TR={}
@functools.lru_cache(32)
def obj_(f):
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED); m=a[...,3]>24; ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; _TR[f]=(xs[0]-3,ys[0]-3); return obj(f)
def TRIM(f): obj_(f); x,y=_TR[f]; return np.array([[1,0,-x],[0,1,-y],[0,0,1.]])
def film(scenes,wav,out,start=0,addr=True,crf=17,loop=True,part=None):
    """join scenes; each falls into the next, the last falls into the first (or ends itself)"""
    n=len(scenes); fr0=[None]*n; dur=n*8*BT; k=int(round(8*BT*FPS))
    au=['-i',wav] if wav else []; am=['-c:a','aac','-b:a','192k','-ar','48000'] if wav else []
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',*au,'-t',str(dur if part is None else 8*BT),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',str(crf),'-profile:v','high','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',*am,'-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i,s in enumerate(scenes):
        if part is not None and i!=part: continue
        x=scenes[(i+1)%n]; nxt=x.fn(0.) if (i<n-1 or loop) else None
        ad=addr if isinstance(addr,bool) else addr[i]
        for j in range(k):
            t=j/FPS
            if any(a<=t+.5/FPS and t<b for a,b in s.fast): f=(sum(s.fn(min(max(t+(q-2.5)*.1/FPS,0),s.dur-1e-6),nxt,ad).astype(np.uint16) for q in range(6))//6).astype(np.uint8)
            else: f=s.fn(t,nxt,ad)
            p.stdin.write(f.tobytes())
    p.stdin.close()
    if p.wait(): raise RuntimeError('ffmpeg')
