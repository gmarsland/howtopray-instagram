"""The three ideas for the next films, each as a 24 second preview: the title, the picture idea drawn by code, the words as they are sung, and the song.
python3 scripts/ideas.py corner|awake|behind <song> <out.mp4>        or   ... still <second> <second> ...   for a look first"""
import sys; sys.path.insert(0,'scripts')
from scenes2 import *
import json
name=sys.argv[1]; CD=np.array(json.load(open('code.json'))); n=CD.shape[0]; DURN=24.; OFF=2.5
GOLDB,CRE,NV,NV2=hexc('d6b668'),hexc('f5f0e4'),hexc('13233f'),hexc('1a2b49')
L=dict(corner=("The Fourth Corner","NEW ORLEANS BRASS BAND",[("Who's got a corner?","I've got a corner!"),("Who's got a corner?","I've got a corner!"),("What if the door's blocked?","Go through the roof!"),("Who's got the last one?","That one is yours!")]),
 awake=("Still Awake","MIDNIGHT SOUL",[("Who's still awake?","Somebody is."),("Who's sitting up with her?","Somebody is."),("Does He ever sleep?","No, He never does."),("What do I do now?","Leave a light on.")]),
 behind=("Behind You","LAGOS AFRO GOSPEL",[("Who's right behind you?","Somebody new!"),("What can they see now?","Right on my back!"),("What if they ask you?","Tell them His name!"),("Who's right behind you?","Turn round and say it!")]))[name]
BG=field(NV,cy=.45); bg0=BG if isinstance(BG,np.ndarray) else BG.copy(); bg0=bg0[...,:3].astype(np.uint8).copy()
def sp(cv,s,y,size,font,col,k=1.,track=0): im=text(s,size,font,col,track=track,sh=0); draw(cv,im,540,y,1,0,k)
sp(bg0,'THE NEXT FILM',150,38,CAR,GOLDB,1,10) if 0 else None
def words(s,a): 
    w=s.replace("'",'\u2019').split(); return [((x),a+i*(.32 if len(w)>3 else .4)) for i,x in enumerate(w)]
def lyric(cv,t):
    for i,(q,a) in enumerate(L[2]):
        b=OFF+5*i
        if b-.1<=t<b+2.45: say(cv,t,words(q,b),1500,104,CREAM,960,out=b+2.28)
        if b+2.4<=t<b+4.95+(2 if i==3 else 0): say(cv,t,words(a,b+2.5),1500,112,hexc('f0d98a'),960,out=b+4.75 if i<3 else None)
def head(cv,t):
    k=out3(ph(t,.1,.6)); sp(cv,L[0],lerp(300,250,k),104 if len(L[0])<16 else 96,F('700'),CREAM,k); sp(cv,L[1],365,40,CAR,GOLD,out3(ph(t,.5,1.)),8)
def rect(cv,x0,y0,x1,y1,c): cv2.rectangle(cv,(int(x0),int(y0)),(int(x1)-1,int(y1)-1),c,-1)
M=20; X0=540-n*M//2; Y0=880-n*M//2; NAV=tuple(int(v) for v in hexc('24406f'))
FIND=[(0,0),(0,n-7),(n-7,0)]; inF=np.zeros((n,n),bool)
for r,c in FIND: inF[max(0,r-1):r+8,max(0,c-1):c+8]=True
last=np.zeros((n,n),bool); last[n-9:,n-9:]=True
def finder(cv,r,c,k,col,bgc):
    if k<=0: return
    s=lerp(1.9,1,out5(k)) if k<1 else 1; cx,cy=X0+(c+3.5)*M,Y0+(r+3.5)*M; o=min(1,k*3); lay=cv.copy()
    for h,cl_ in ((3.5,col),(2.5,bgc),(1.5,col)): rect(lay,cx-h*M*s,cy-h*M*s,cx+h*M*s,cy+h*M*s,cl_)
    cv[:]=cv2.addWeighted(cv,1-o,lay,o,0)
def corner(cv,t):
    end=out3(ph(t,21.3,22.1)); base=np.array(NV2)*(1-end)+np.array(CRE)*end; bgc=tuple(map(int,base)); ink=tuple(map(int,np.array(GOLDB)*(1-end)+np.array(NV)*end)); q=2.6*M*end+M*1.2*(1-end)
    rect(cv,X0-q-4,Y0-q-4,X0+n*M+q+4,Y0+n*M+q+4,GOLDB); rect(cv,X0-q,Y0-q,X0+n*M+q,Y0+n*M+q,bgc)
    A=[OFF+2.5,OFF+7.5,OFF+12.5]
    r=np.random.default_rng(5); T0=r.uniform(0,2.6,(n,n))
    if t>A[2]:
        for y,x in zip(*np.nonzero(CD&~inF)):
            if last[y,x]: k=ph(t,21.3+T0[y,x]*.2,21.7+T0[y,x]*.2); yy=y
            else: k=ph(t,A[2]+T0[y,x],A[2]+T0[y,x]+.4); yy=y-(1-k*k)*(y+12)
            if k>0: rect(cv,X0+x*M,Y0+yy*M,X0+(x+1)*M,Y0+(yy+1)*M,ink)
    for (r0,c0),a in zip(FIND,A): finder(cv,r0,c0,ph(t,a,a+.35),ink,bgc)
    if t<21.6:                                        # the corner nobody has yet
        u=1-ph(t,21.3,21.6); b=.5+.5*math.sin(2*math.pi*t/1.25); on=ph(t,17.5,18.2); hot=ph(t,20,20.3); x,y=X0+(n-3.5)*M,Y0+(n-3.5)*M; lay=cv.copy(); w=3.5*M
        for j in range(4):
            p=[(x-w,y-w),(x+w,y-w),(x+w,y+w),(x-w,y+w)]; a,bb=p[j],p[(j+1)%4]
            for i in range(7):
                if i%2==0: cv2.line(lay,(int(a[0]+(bb[0]-a[0])*i/7),int(a[1]+(bb[1]-a[1])*i/7)),(int(a[0]+(bb[0]-a[0])*(i+1)/7),int(a[1]+(bb[1]-a[1])*(i+1)/7)),GOLDB,5,cv2.LINE_AA)
        o=(.35+.3*b*on+.35*on)*u; cv[:]=cv2.addWeighted(cv,1-o,lay,o,0)
        if on>0: glow(cv,x,y,170+30*b,GOLDB,(.22+.35*hot)*on*u)
        if hot>0: draw(cv,text('you',72,F('700'),CREAM,sh=10),x,y,lerp(.6,1,back(hot,2)),0,hot*u)
r=np.random.default_rng(11); ORD=np.full((n+5,n+5),9e9); full=np.zeros((n+5,n+5),np.uint8); full[2:2+n,2:2+n]=CD; li=[(y,x) for y,x in zip(*np.nonzero(full==0))]; mid=[(n//2+a,n//2+b) for a in range(-6,8) for b in range(-6,8) if full[n//2+a,n//2+b]==0 and full[n//2+a,n//2+b+1]==0]; r.shuffle(li); FIRST=mid[len(mid)//2]
ORD[FIRST]=0.; SEC=(FIRST[0],FIRST[1]+1); ORD[SEC]=OFF+7.5
for i,p in enumerate(li):
    if p in (FIRST,SEC): continue
    ORD[p]=OFF+12.5+i*.11 if i<40 else OFF+17.5+3.0*(i/len(li))**.6
STAR=[(r.uniform(0,W),r.uniform(420,1400),r.uniform(1,3.2),r.uniform(0,6)) for _ in range(90)]
FL=r.uniform(.82,1.,(n+5,n+5))
def awake(cv,t):
    m=20; S=(n+5)*m; x0,y0=540-S//2,880-S//2
    for x,y,z,p in STAR: glow(cv,x,y,z*4,CRE,.35+.3*math.sin(t*2+p))
    rect(cv,x0-22,y0-22,x0+S+22,1420,(38,24,14)); rect(cv,x0-34,y0-34,x0+S+34,y0-20,(52,34,20))
    f=ph(t,21.9,22.6); w=np.array(hexc('ffe3a3')); d=np.array(hexc('1c2d4d'))
    zoom=1
    for y in range(n+5):
        for x in range(n+5):
            k=ph(t,ORD[y,x],ORD[y,x]+.35)
            if full[y,x]: c=d*(1-f)+np.array(NV)*.75*f; g=2*(1-f)
            else: c=d*(1-k)+w*FL[y,x]*k; g=2*(1-f)
            cv2.rectangle(cv,(int(x0+x*m+g),int(y0+y*m+g)),(int(x0+(x+1)*m-1-g),int(y0+(y+1)*m-1-g)),tuple(map(int,c)),-1)
    for (y,x),a in ((FIRST,0),(SEC,OFF+7.5)):
        o=ph(t,a,a+.5)*(1-ph(t,17.5,19)); 
        if o>0: glow(cv,x0+(x+.5)*m,y0+(y+.5)*m,110,hexc('ffd98a'),.55*o)
    if f<1:
        h=1420; rect(cv,x0-22,y0+S+22,x0+S+22,h,(38,24,14))
BK=['laundry','arcade','roses','bench','disco','bumper','falls','pottery','stage']
if name=='behind': GB=[(lambda s:(s.back,s.turn[0]))(ALL[b]()) for b in BK]; OB=[obj_(b) for b,_ in GB]; FR=obj_(GB[-1][1])
def behind(cv,t):
    """walking down the line: the back in front of you comes close, and past it is the next one"""
    st=1.25; T=min(t,20.05); T=max(0,T-0.6); i=T/st; K=len(OB); z0=i%1; z0=in3(ph(z0,.45,1.)) if t<20.05 else 0; j=int(i); lastj=int((20.05-.6)/st)
    for d in range(3,-1,-1):
        g=j+d; 
        if g>lastj: continue
        im=OB[(K-1-(lastj-g))%K]; z=d-z0; s=1/(1+.55*z) if z>=0 else 1-z*1.5; sc=min(820/im.w,960/im.h)*s; o=1. if z>=0 else max(0,1+z*1.25); sh_=.0 if z<=0 else min(.6,z*.28); sx=1.
        if g==lastj and t>OFF+17.5:
            a=out3(ph(t,20.05,20.65))*180; 
            if a>=90: im=FR; sc=min(820/im.w,960/im.h)*s
            sx=max(.04,abs(math.cos(math.radians(a))))
        x=540+(1-s)*(150 if g%2 else -150)*(d>0); draw(cv,im,x,900+(1-s)*-60,sc,0,o*(1-.0*sh_)*(1 if d<3 else ph(1-z+2,0,1)),sx)
        if d>0 and z>0: cv2.addWeighted(cv,1-.17,np.full_like(cv,NV),.17,0,dst=cv)
ART=dict(corner=corner,awake=awake,behind=behind)[name]
def fn(t):
    cv=bg0.copy(); ART(cv,t); scrim(cv,1340,1920,.55) if name=='behind' else None; head(cv,t); lyric(cv,t); sp(cv,'A FILM FOR THE SHOP. THE PEOPLE COME NEXT.' if 0 else 'jesusisthehealer.shop',1800,42,CAR,CREAM,.9*out3(ph(t,.6,1.2)),2)
    k=1-ph(t,23.6,24.); return cv if k>=1 else cv2.convertScaleAbs(cv,cv,k,0)
if sys.argv[2]=='still':
    cv2.imwrite(f'/tmp/v/i-{name}.jpg',np.hstack([cv2.resize(fn(float(t)),(360,640),interpolation=cv2.INTER_AREA) for t in sys.argv[3:]]))
else:
    song,out=sys.argv[2:4]; p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-i',song,'-t',str(DURN),'-map','0:v','-map','1:a','-af',f'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={DURN-1}:d=1','-threads','2','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(int(DURN*30)): p.stdin.write(fn(i/30).tobytes())
    p.stdin.close(); p.wait(); print(out,'done')
