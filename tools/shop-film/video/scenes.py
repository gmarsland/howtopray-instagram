from world import *
SHOP='jesusisthehealer.shop'; BOOK='howtoprayforthesickandexpectamiracle.com'
IDX=json.load(open('idx2.json')); B=BT; RG=np.random.default_rng(5)
def tee(s,c): g=IDX[s]['col'][c]; return dict(back=g[11],turn=[g[9],g[10],g[12],g[11]])
def hood(s,c): g=IDX[s]['col'][c]; bi,fi=(0,2) if c=='navy' else (2,1); return dict(back=g[bi],turn=[g[fi],g[bi]])
def wom(s,c): g=IDX[s]['col'][c]; return dict(back=g[9],turn=[g[7],g[8],g[10],g[9]])
def P(a): return f'people/{a}.webp'
def hits(t,at,dec=8.): return sum(math.exp(-(t-a)*dec) for a in at if t>=a)
class Live(Scene):
    """a scene whose photograph moves: helpers that place things in the picture (photograph pixels to canvas)"""
    def bgmap(s,t):
        p=s.p; c=p.cover(); zz=1+(s.cam(t)-1)*.55; sc=c*zz; fx=p.w/2 if s.fx is None else s.fx; ex=min(max(fx*sc-W/2,0),max(p.w*sc-W,0)); ey=min(max(s.fy*p.h*sc-H/2,0),max(p.h*sc-H,0)); return sc,-ex,-ey
    def fgmap(s,t):
        p=s.p; sc=p.cover()*s.cam(t); fx=p.w/2 if s.fx is None else s.fx; ex=min(max(fx*sc-W/2,0),max(p.w*sc-W,0)); ey=min(max(s.fy*p.h*sc-H/2,0),max(p.h*sc-H,0)); return sc,-ex,-ey
Q=dict(qy=1470,qs=138,ay=255,as_=138,addr=SHOP)
@functools.lru_cache(2)
def washing(seed,n=300):
    """clothes going round: soft folds of cloth, seen through glass"""
    r=np.random.default_rng(seed); a=np.full((n,n,3),(40,34,30),np.uint8); cols=[hexc(x) for x in('f5f0e4','d6b668','eec3cb','2c4a7c','c9563c','f5f0e4','6fa7a0','e8a33c')]
    for i in range(46):
        c=np.array(cols[i%8],float)*r.uniform(.65,1.05); x,y=n/2+r.normal(0,n*.22,2); w,h=r.uniform(26,64),r.uniform(12,30); cv2.ellipse(a,((x,y),(w*2,h*2),r.uniform(0,180)),tuple(np.clip(c,0,255)),-1,cv2.LINE_AA)
        cv2.ellipse(a,(int(x),int(y)),(int(w*.8),int(h*.5)),r.uniform(0,180),10,150,tuple(np.clip(c*.7,0,255)),2,cv2.LINE_AA)
    y,x=np.mgrid[0:n,0:n].astype(np.float32); f=cv2.GaussianBlur(r.normal(0,1,(n,n)).astype(np.float32),(0,0),9); f/=f.std(); a=cv2.remap(a,x+f*9,y+np.roll(f,40,1)*9,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); a=cv2.GaussianBlur(a,(0,0),4.2); sh=1+.20*np.sin(f*3.2)[...,None]; return (a*sh*.80).clip(0,255).astype(np.uint8)
class Laundry(Live):
    """every machine turns on the beat"""
    DOORS=[(1110,408,108,186,-4,0),(1078,1222,104,196,-6,1),(782,384,68,118,-3,2),(424,430,38,66,-2,1),(312,466,28,58,0,0),(232,478,20,52,0,2),(166,506,16,50,0,1)]
    def behind(s,cv,t):
        sc,x0,y0=s.bgmap(t); full=s.p.bg.m[0]
        for x,y,rx,ry,tilt,k in s.DOORS:
            n=300; ang=t*(300+40*k)+90*k+22*math.sin(2*math.pi*t/B); R=cv2.getRotationMatrix2D((n/2,n/2),ang,1.12); w=cv2.warpAffine(washing(k+3),R,(n,n),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
            yy,xx=np.mgrid[0:n,0:n].astype(np.float32); d=np.hypot(xx-n/2,yy-n/2)/(n/2); al=np.clip((1-d)*9,0,1); sh=np.clip(1.05-.62*d**2.2,0,1)*(.80+.30*hits(t,[b*B for b in range(8)],7)); w=(w*sh[...,None]).clip(0,255).astype(np.uint8)
            g=cv2.ellipse(np.zeros((n,n),np.uint8),(int(n*.42),int(n*.30)),(int(n*.26),int(n*.09)),-24,0,360,70,-1); w=cv2.add(w,cv2.GaussianBlur(cv2.merge([g,g,g]),(0,0),9))
            im=Im(premul(np.dstack([w,(al*235).astype(np.uint8)]))); c_,s_=math.cos(math.radians(tilt)),math.sin(math.radians(tilt)); A=np.array([[c_*rx,-s_*ry,x],[s_*rx,c_*ry,y],[0,0,1.]])@np.array([[2/n,0,-1],[0,2/n,-1],[0,0,1.]])
            warp(cv,im,np.array([[sc,0,x0],[0,sc,y0],[0,0,1.]])@A,1,max(.05,sc*2*ry/n))
class Pottery(Live):
    """the pots on the shelf dance"""
    fx=470; zin=.05
    POTS=[(12,124,94,258),(118,200,226,258),(236,136,320,258),(52,396,128,470),(132,380,204,470),(100,684,216,834)]
    def setup(s):
        im=s.p.full.m[0][...,:3]; bg=s.p.bg.m[0][...,:3].copy(); s.pots=[]
        hole=np.zeros(bg.shape[:2],np.uint8)
        for x0,y0,x1,y1 in s.POTS:
            a=14; X0,Y0,X1,Y1=max(0,x0-a),y0-a,x1+a,y1; c=im[Y0:Y1,X0:X1].copy(); m=np.full(c.shape[:2],cv2.GC_PR_FGD,np.uint8); m[:a-4]=cv2.GC_BGD; m[:,-(a-5):]=cv2.GC_BGD
            if x0>a: m[:,:a-5]=cv2.GC_BGD
            h,w=m.shape; cv2.ellipse(m,(w//2,int(h*.62)),(w//5,h//4),0,0,360,int(cv2.GC_FGD),-1)
            cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); k=((m==1)|(m==3)).astype(np.uint8)*255
            nn,lab,st,_=cv2.connectedComponentsWithStats(k); 
            if nn>1: k=(lab==1+st[1:,4].argmax()).astype(np.uint8)*255
            k=cv2.GaussianBlur(cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),(0,0),1.2); s.pots.append((X0,Y0,Im(premul(np.dstack([c,k]))))); hole[Y0:Y1,X0:X1]=np.maximum(hole[Y0:Y1,X0:X1],cv2.dilate(k,np.ones((9,9),np.uint8)))
        k=4; sm=cv2.resize(bg,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); hs=(cv2.resize(hole,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_AREA)>6).astype(np.uint8); f=cv2.inpaint(sm,hs,5,cv2.INPAINT_TELEA); f=cv2.resize(f,(bg.shape[1],bg.shape[0]),interpolation=cv2.INTER_CUBIC); a=cv2.GaussianBlur((hole>20).astype(np.float32),(0,0),2)[...,None]
        s.p.bg=Im((bg*(1-a)+f*a).astype(np.uint8)); super().setup()
    def behind(s,cv,t):
        sc,x0,y0=s.bgmap(t)
        for i,(x,y,im) in enumerate(s.pots):
            j=(t/B+(.5 if i%2 else 0)); u=j%1; h=abs(math.sin(math.pi*u))*(34+10*(i%3)) if t>.12 else 0; r=math.sin(math.pi*j)*5 if t>.12 else 0; sq=1+.10*math.exp(-u*9) if t>.12 else 1
            cx=x+im.w/2; cy=y+im.h-h; M=np.array([[sc,0,x0],[0,sc,y0],[0,0,1.]])@mat(im,cx,cy,1,r,1,.5,1.)@np.array([[1,0,0],[0,1/sq,im.h*(1-1/sq)],[0,0,1.]]); warp(cv,im,M,1,sc)
@functools.lru_cache(8)
def ball(col,n=220):
    y,x=np.mgrid[0:n,0:n].astype(np.float32); x=(x-n/2+.5)/(n/2-2); y=(y-n/2+.5)/(n/2-2); r2=x*x+y*y; z=np.sqrt(np.clip(1-r2,0,1)); d=np.clip(-.35*x-.62*y+.70*z,0,1); c=np.array(col,np.float32)
    k=(.52+.56*d)[...,None]; sp=np.clip(1-np.hypot(x+.30,y+.42)*4.4,0,1)[...,None]**1.2; rim=(np.clip(r2,0,1)**5*.10)[...,None]; a=(c*k+255*sp*.75+255*rim).clip(0,255); al=np.clip((1-np.sqrt(r2))*n/2,0,1)*255
    return Im(premul(np.dstack([a.astype(np.uint8),al.astype(np.uint8)])))
class Balls(Live):
    """the balls leap on the beat"""
    fy=.52
    COL=[hexc(x) for x in('f3b3bd','cdb2e6','a9c9ee','f4e19a','a8dcc3','f6bfa2')]
    BS=[(RG.uniform(-60,1140),RG.integers(0,6),RG.uniform(.52,.95),RG.uniform(-170,170),RG.uniform(1750,2500),b,RG.uniform(-.05,.09)) for b in (0,1,2,3) for _ in range(9 if b in(1,3) else 6)]
    def front(s,cv,t):
        for x,c,r,vx,vy,b,d in s.BS:
            u=t-b*B-d
            if u<0: continue
            y=2010-vy*u+2300*u*u
            if y>2080 and u>.3: continue
            X=x+vx*u; k=r*220/220; sp=abs(-vy+4600*u); draw(cv,ball(s.COL[c]),X,y,k,0,1)
class Disco(Live):
    """the glitter ball turns and the lights go round the room"""
    fx=640; z0=1.0; zin=.12; fy=.46
    SP=[(RG.uniform(0,6.283),RG.uniform(.42,1.4),RG.uniform(24,52),RG.uniform(.5,1.)) for _ in range(74)]
    def lights(s,cv,t,k=1.):
        sc,x0,y0=s.bgmap(t); lx,ly=812*sc+x0,196*sc+y0; g=np.zeros((H//4,W//4,3),np.uint8); br=.62+.5*hits(t,[b*B for b in range(8)],6)
        cs=[(235,250,255),(255,190,250),(255,230,170),(190,200,255)]
        for i,(a,r,z,o) in enumerate(s.SP):
            q=a+t*1.15; x=lx+math.cos(q)*r*1150; y=ly+(.55+.45*math.sin(q))*r*1250-120
            if -80<x<W+80 and -80<y<H+80: c=cs[i%4]; v=o*br*.62*k; cv2.ellipse(g,(int(x/4),int(y/4)),(int(z*.42),int(z*.24)),math.degrees(q)*.3,0,360,tuple(min(255,u*v) for u in c),-1,cv2.LINE_AA)
        g=cv2.GaussianBlur(g,(0,0),2.2); g=cv2.add(g,cv2.GaussianBlur(g,(0,0),9)); cv2.add(cv,cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR),dst=cv)
    def spark(s,cv,t):
        sc,x0,y0=s.bgmap(t); lx,ly=812*sc+x0,196*sc+y0; br=.62+.5*hits(t,[b*B for b in range(8)],6)
        if 1:
            r=np.random.default_rng(int(t*15)); 
            for i in range(9):
                a,b=r.uniform(-.8,.8,2)
                if a*a+b*b<.72: glow_(cv,lx+a*102*sc,ly+b*102*sc,26*sc,(1,1,1),.9)
            glow(cv,lx,ly,250,(255,235,250),.20*br)
    def behind(s,cv,t): s.lights(cv,t,.9)
    def front(s,cv,t):
        k=cv.copy(); s.lights(k,t,.16); cv[:]=k
        s.spark(cv,t)
    def back_life(s,cv,t): s.lights(cv,t,.55)
def glow_(cv,x,y,r,c,op):
    x0,y0,x1,y1=int(max(0,x-r*2)),int(max(0,y-r*2)),int(min(W,x+r*2)),int(min(H,y+r*2))
    if x1<=x0 or y1<=y0: return
    yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32); d=np.abs(xx-x)/r; e=np.abs(yy-y)/r; g=np.exp(-(d*d+e*e)*3)+.7*np.exp(-d*d*1.5-e*e*90)+.7*np.exp(-e*e*1.5-d*d*90); cv2.add(cv[y0:y1,x0:x1],np.repeat((g*op*230).clip(0,255).astype(np.uint8)[...,None],3,2),dst=cv[y0:y1,x0:x1])
SONG={}
def level(t,k):
    """how loud the song is just now, in band k of 24 (0 to 1); before the song is chosen, a quiet pulse"""
    if 'mel' in SONG:
        m=SONG['mel']; i=int(min(max((SONG.get('at',0)+t)*100,0),m.shape[1]-1)); return float(m[k%m.shape[0],i])
    return .25+.5*hits(t,[b*B for b in range(8)],5)*(.5+.5*math.sin(k*2.1+t*9)**2)
def listen_card():
    """the free audiobook: cover on one side, the code on the other"""
    f='gift/listen-back.png'; g='gift/listen-front.png'
    if not os.path.exists(f):
        cov=Image.open('site/audiobook-cover.webp').convert('RGB').resize((1000,1000),Image.LANCZOS)
        def rr(im,r=46):
            m=Image.new('L',im.size); ImageDraw.Draw(m).rounded_rectangle([0,0,im.size[0]-1,im.size[1]-1],r,fill=255); im.putalpha(m); return im
        a=Image.new('RGB',(1000,1190),(19,35,63)); a.paste(cov,(0,0)); d=ImageDraw.Draw(a); d.rounded_rectangle([60,1090,940,1102],6,fill=(60,78,112)); d.rounded_rectangle([60,1090,330,1102],6,fill=(214,182,104)); d.ellipse([312,1078,348,1114],fill=(247,220,147))
        rr(a).save(g)
        b=Image.new('RGB',(1000,1190),(245,240,228)); d=ImageDraw.Draw(b); q=20; o=(1000-37*q)//2; y0=262
        for r in range(37):
            for c in range(37):
                if CODE[r,c]: d.rectangle([o+c*q,y0+r*q,o+c*q+q-1,y0+r*q+q-1],fill=(19,35,63))
        def ct(t,y,ft,col): d.text((500-ft.getlength(t)/2,y),t,font=ft,fill=col)
        ct('Hear the whole book.',46,ImageFont.truetype(F('700'),76),(19,35,63)); ct('Free.',132,ImageFont.truetype(F('700',True),84),(169,132,49)); ct('READ BY THE AUTHOR',1078,ImageFont.truetype(CAR,44),(31,58,99))
        d.rounded_rectangle([10,10,989,1179],40,outline=(214,182,104),width=5); rr(b).save(f)
        D=json.load(open('quads.json')); D[f]=([[q,0,o],[0,q,y0],[0,0,1]],[63,35,19],[228,240,245]); json.dump(D,open('quads.json','w'))
    return dict(back=f,turn=[g,f])
class Listen(Live):
    """the song comes out of the headphones"""
    fy=.40; fx=590
    def behind(s,cv,t):
        sc,x0,y0=s.bgmap(t); n=24; w=W/n; 
        for i in range(n):
            k=abs(i-11.5); h=70+(420*(1-k/18))*level(t,int(k*1.7)); h*=out3(ph(t,.05,.5)); x=int(i*w+w*.2); y=int(690)
            if h>3: cv2.rectangle(cv,(x,int(y-h)),(int(x+w*.6),int(y+h)),GOLD if i%2 else LG,-1,cv2.LINE_AA)
        glow(cv,540,690,560,GOLD,.16*level(t,2))
    def garment(s,cv,t):
        """the cover for one beat, then it turns over to the code"""
        g=s.bim; sc0=.90; cy=1130; k=ph(t,s.TB-.10,s.TB+.3); f=ph(t,5*B-.1,5*B+.28); sc=sc0*lerp(.8,1,back(k,1.6))*(1+.03*ph(t,5*B+.3,s.DV)); a=io(f)*180; im=s.spin[0] if a<90 else g; return im,540,cy,sc,max(.03,abs(math.cos(math.radians(a))))
    @property
    def fast(s): return super().fast+[(5*B-.1,5*B+.28)]
class Finale(Live):
    """one man jumps; then you see that he is one square, and that every square is somebody"""
    fy=.42; fx=600; zin=.05; UP=2.7*B; SET=5.0*B; IN=7.05*B
    def setup(s): s.fast_=[(s.UP,s.SET-.25),(s.IN,8*B)]; s.shad_=None
    @property
    def fast(s): return s.fast_
    def place(s,cv,t,first=False):
        p=s.p; sc,x0,y0=s.bgmap(t); draw(cv,p.bg,x0+p.w*sc/2,y0+p.h*sc/2,sc)
        sc,x0,y0=s.fgmap(t); u=(t/B)%1; h=4*u*(1-u); y=lerp(0,-190,h) if t>0 else 0; x=16*math.sin(math.pi*t/B)
        k=8; m=np.zeros((H//k,W//k),np.float32); cv2.ellipse(m,(int((600*sc+x0)/k),int((1330*sc+y0)/k)),(int(lerp(300,190,h)*sc/k),int(lerp(46,26,h)*sc/k)),0,0,360,1.,-1); m=cv2.GaussianBlur(m,(0,0),4)*lerp(.5,.22,h); cv[:]=(cv*(1-cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)[...,None])).astype(np.uint8)
        sq=1-.05*math.exp(-u*10)*(t>.1); draw(cv,p.fg,x0+p.w*sc/2+x,y0+p.h*sc/2+y+70,sc*.86,3*math.sin(math.pi*t/B),1)
    CODEW=900; CY=1075
    def base(s): q=s.CODEW/N; return np.array([[q,0,540-s.CODEW/2],[0,q,s.CY-s.CODEW/2],[0,0,1.]])
    def fn(s,t,nxt=None,addr=True,end=True):
        cv=np.zeros((H,W,3),np.uint8)
        if t<s.UP:
            s.place(cv,t); scrim(cv,1250,1920,.45*out3(ph(t,.1,.5))); say(cv,t,s.q,s.qy,s.qs,CREAM,out=s.UP-.2); return cv
        Hb=s.base(); r,c=SQ; m0=s.CODEW/N; p0=(Hb@np.array([c+.5,r+.5,1]))[:2]; Z=H/m0
        if t<s.IN: e=1-io5(ph(t,s.UP-.02,s.SET))**.8; own=True
        else: d=ph(t,s.IN,8*B); e=d*d*(2.05-1.05*d); own=False
        z=math.exp(math.log(Z)*e); C=zoomto(p0,1,z,Z); cv[:]=field(NAVY)
        if own and not hasattr(s,'_at'): a=np.zeros((H,W,3),np.uint8); s.place(a,s.UP); s._at=a
        w=None
        for b in (5,6,7):
            u=(t-b*B)/B
            if 0<=u<1.3: w=(u*24,3.2,1-u/1.4)
        drawcode(cv,C@Hb,NAVY,CREAM,1,1,w,hole=lambda L,HH,m:s.window(L,HH,s._at if own else nxt))
        dusk(cv,ph(t,s.UP,s.SET-.25) if own else ph(t,s.IN,8*B))
        k=1-ph(z,1.05,1.9); 
        if k>0:
            tt=t if t<s.IN else s.IN-.01; say(cv,min(tt,t),s.a,s.ay,s.as_,LG,out=s.IN-.05 if t>=s.IN-.05 else None)
            if addr: address(cv,s.addr,t,s.SET-.1,s.IN-.02,1680)
            j=out3(ph(t,s.SET+.05,s.SET+.4))*(1-ph(t,s.IN-.05,s.IN+.1))
            if j>0: draw(cv,text('Every square is somebody. Who is yours?',47,F('600',True) if os.path.exists(F('600',True)) else F('700',True),CREAM),540,1795,1,0,j)
        return cv
def laundry(): return Laundry(person=P('ce8686b2'),**tee('it-is-finished-heavyweight-t-shirt-john-19-30','white'),q=[('Who',0.05),('told',B),('you?',1.5*B)],a=[('Somebody',4*B),('\ntold',5.5*B),('me!',6*B)],**Q)
def pottery(): return Pottery(person=P('3e9623ae'),**hood('at-the-name-of-jesus-every-knee-should-bow-premium-hoodie-philippians-2-10','pink'),q=[('Say',.05),('it',B*.5),('\nlouder!',B)],a=[('JESUS',4*B),('\nis',5*B),('the',5.25*B),('healer!',5.5*B)],**{**Q,'qs':118,'qy':1510})
def balls(): return Balls(person=P('dbeead3b'),**tee('taking-jesus-at-his-word-heavyweight-t-shirt-from-the-book','navy'),q=[('Who',0.05),('told',B),('him?',1.5*B)],a=[('Somebody',4*B),('\ntold',5.5*B),('him!',6*B)],**Q)
def disco(): return Disco(person=P('2b6d6fb1'),**dict(back='src/0018.webp',turn=['src/1672.webp','src/1673.webp','src/0018.webp']),q=[('What',0.05),('did',B*.5),('\nit',B),('say?',1.5*B)],a=[('JESUS',4*B),('\nis',5*B),('the',5.25*B),('healer!',5.5*B)],**Q)
def listen(): return Listen(person=P('12c6c106'),**listen_card(),q=[('What',0.05),('you',B*.5),('gonna',B*.75),('do?',1.5*B)],a=[('Tell',4*B),('somebody!',5*B)],**{**Q,'addr':BOOK,'qs':126})
def finale(): return Finale(person=P('10302802'),q=[('Say',0.05),('it',B*.5),('again!',1.0*B)],a=[('Tell',4*B),('somebody!',5*B)],**{**Q,'addr':BOOK,'qy':1560,'ay':235})
ALL=dict(listen=listen,finale=finale,laundry=laundry,pottery=pottery,balls=balls,disco=disco)
