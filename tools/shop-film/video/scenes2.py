"""the twelve scenes that finish the 90 second story (story.md), with the lead clothing pieces in 6 and 15"""
from scenes import *
def jump(s,c): g=IDX[s]['col'][c]; o=8 if c=='white' else 5; return dict(back=g[o+1],turn=[g[o],g[o+2],g[o+3],g[o+1]])
def flat_(s,c): g=IDX[s]['col'][c]; return dict(back=g[4],turn=[g[3],g[4]])        # the flat photograph of a women's T-shirt: its code reads more easily than the rounded one
def on(p,t): return .5+.5*math.sin(2*math.pi*(t+p))
class Lit(Live):
    """the lights that are already in the photograph breathe with the band"""
    amt=.55; rest=.10; hue=0; sat=60; val=150
    def setup(s):
        k=4; a=cv2.resize(s.p.bg.m[0][...,:3],None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); m=((h[...,1]>s.sat)&(h[...,2]>s.val)|(h[...,2]>232)).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.5)
        l=(a*m[...,None]); s.lamp=(l*.55+cv2.GaussianBlur(l,(0,0),7)*.8+cv2.GaussianBlur(l,(0,0),26)*1.1).clip(0,255).astype(np.uint8); super().setup()
    def lit(s,cv,t,k):
        sc,x0,y0=s.bgmap(t); q=4; M=np.float32([[sc,0,x0/q],[0,sc,y0/q]]); l=cv2.warpAffine(s.lamp,M,(W//q,H//q),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if s.hue: h=cv2.cvtColor(l,cv2.COLOR_BGR2HSV); h[...,0]=((h[...,0].astype(np.float32)+s.hue*math.sin(math.pi*t/B))%180).astype(np.uint8); l=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
        cv2.add(cv,cv2.convertScaleAbs(cv2.resize(l,(W,H),interpolation=cv2.INTER_LINEAR),None,k,0),dst=cv)
    def power(s,t): return s.rest+s.amt*hits(t,[b*B for b in range(8)],5)*(t>.05)
    def behind(s,cv,t): s.lit(cv,t,s.power(t))
class Bounce(Lit):
    """the person leaves the ground on every beat"""
    up=95; foot=None; lean=3; rest=.0; amt=.25; squash=.03; size=1.
    def place(s,cv,t,first=False):
        p=s.p; sc,x0,y0=s.bgmap(t); draw(cv,p.bg,x0+p.w*sc/2,y0+p.h*sc/2,sc); s.behind(cv,t); sc,x0,y0=s.fgmap(t); u=(t/B)%1; h=4*u*(1-u); y=-s.up*h if t>0 else 0
        if s.foot:
            fx,fy,fw=s.foot; k=8; m=np.zeros((H//k,W//k),np.float32); cv2.ellipse(m,(int((fx*sc+x0)/k),int((fy*sc+y0)/k)),(int(fw*lerp(1,.7,h)*sc/k),int(fw*.17*sc/k)),0,0,360,1.,-1); m=cv2.GaussianBlur(m,(0,0),3)*lerp(.5,.24,h); cv[:]=(cv*(1-cv2.resize(m,(W,H))[...,None])).astype(np.uint8)
        sq=1-s.squash*math.exp(-u*10)*(t>.1); draw(cv,p.fg,x0+p.w*sc/2+10*math.sin(math.pi*t/B),y0+p.h*sc/2+y,sc*s.size,s.lean*math.sin(math.pi*t/B),1); s.front(cv,t)
class Bumper(Lit):
    """the car takes a knock on the beat, and the lights stream past"""
    amt=.5; rest=.12; sat=70
    def place(s,cv,t,first=False):
        p=s.p; sc,x0,y0=s.bgmap(t); k=sum(math.exp(-(t-b*B)*6)*math.sin((t-b*B)*26)*(1 if i%2 else -1) for i,b in enumerate((1,2,3)) if t>=b*B)
        draw(cv,p.bg,x0+p.w*sc/2-k*30,y0+p.h*sc/2,sc*1.04); s.behind(cv,t); sc,x0,y0=s.fgmap(t); draw(cv,p.fg,x0+p.w*sc/2+k*46+8*math.sin(t*3),y0+p.h*sc/2+abs(k)*8+14,sc*1.03,k*2.4+.6*math.sin(t*3),1)
@functools.lru_cache(8)
def leaf(c,n=90):
    im=Image.new('RGBA',(n*2,n*2),(0,0,0,0)); d=ImageDraw.Draw(im); d.polygon([(n+n*.85*math.cos(a),n+n*.40*math.sin(a)*(1-.35*math.cos(a))) for a in np.linspace(0,6.283,60)],fill=tuple(int(c[i:i+2],16) for i in(0,2,4))+(255,)); d.line([(n*.2,n),(n*1.85,n)],fill=(60,35,20,110),width=4); a=np.array(im.resize((n,n),Image.LANCZOS))[...,[2,1,0,3]]; return Im(premul(a))
def drift(seed,n,cols,size,fall,wind):
    r=np.random.default_rng(seed); return [(r.uniform(-200,W+200),r.uniform(-300,H),cols[r.integers(len(cols))],r.uniform(*size),r.uniform(*fall),r.uniform(*wind),r.uniform(0,6.28),r.uniform(1.5,3.5)) for _ in range(n)]
def fly(cv,t,D):
    for x,y,c,z,f,w,p,v in D:
        X=(x+w*t+40*math.sin(v*t+p)+200)%(W+400)-200; Y=(y+f*t+300)%(H+400)-200; draw(cv,leaf(c),X,Y,z,math.degrees(p)+t*v*50,.95,max(.18,abs(math.cos(v*t*1.3+p))))
class Bench(Live):
    """autumn leaves cross in front of him and the sea glitters"""
    fy=.40; fx=880; zin=.06
    A=drift(3,10,('c8762a','b5522a','d9a03c'),(.35,.6),(90,190),(-330,-190)); C=drift(4,5,('c8762a','a8452a','e0b050'),(.9,1.4),(180,300),(-560,-380))
    SEA=[(RG.uniform(0,1792),RG.uniform(520,900),RG.uniform(0,6.28),RG.uniform(5,11)) for _ in range(150)]
    def behind(s,cv,t):
        sc,x0,y0=s.bgmap(t)
        for x,y,p,v in s.SEA:
            X,Y=x*sc+x0,y*sc+y0
            if 0<X<W and 0<Y<H-1:
                c=cv[int(Y),int(X)].astype(int)
                if c[0]>c[2]+25: k=max(0,math.sin(v*t+p))**3; draw(cv,dot((255,252,240)),X,Y,.10+.42*k,0,k*.9,2.0)
        fly(cv,t,s.A)
    def front(s,cv,t): fly(cv,t,s.C)
class Falls(Live):
    """the water really falls"""
    fy=.42; zin=.07
    def setup(s):
        im=s.p.bg.m[0][...,:3]; s.box=(120,180,470,1130); x0,y0,x1,y1=s.box; c=im[y0:y1,x0:x1].copy(); g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32); m=np.clip((cv2.GaussianBlur(g,(0,0),7)-105)/55,0,1); h,w=m.shape; e=np.minimum(1,np.minimum(np.arange(w)/50,(w-1-np.arange(w))/50))[None]*np.minimum(1,np.minimum(np.arange(h)/60,(h-1-np.arange(h))/90))[:,None]; s.wm=cv2.GaussianBlur((m*e).astype(np.float32),(0,0),4)[...,None]; s.wc=c; s.wy,s.wx=np.mgrid[0:h,0:w].astype(np.float32); super().setup()
    def behind(s,cv,t):
        x0,y0,x1,y1=s.box; P=.55; o=0
        for q in (0,.5):
            u=(t/P+q)%1; o=o+cv2.remap(s.wc,s.wx+3*np.sin(s.wy/34+t*9),s.wy-u*210+60,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32)*(1-abs(2*u-1))
        o=(s.wc*(1-s.wm)+o*s.wm); w4=np.dstack([o.clip(0,255).astype(np.uint8),(np.minimum(1,s.wm*3)[...,0]*255).astype(np.uint8)]); sc,X,Y=s.bgmap(t); im=Im(premul(w4)); draw(cv,im,X+(x0+x1)/2*sc,Y+(y0+y1)/2*sc,sc); motes(cv,t*1.6,.35,(235,240,235))
class Rain(Lit):
    """rain on every beat of the street, and the signs breathe"""
    amt=.45; rest=.08; fy=.40; zin=.06
    D=[(RG.uniform(-100,W+100),RG.uniform(0,H),RG.uniform(.4,1.),RG.uniform(1700,2900)) for _ in range(150)]
    def drops(s,cv,t,a,b,op):
        g=np.zeros((H//2,W//2),np.uint8)
        for x,y,z,v in s.D[a:b]: Y=(y+v*t)%(H+200)-100; X=x-(Y*.05); l=60*z; cv2.line(g,(int(X/2),int(Y/2)),(int((X-3)/2),int((Y+l)/2)),int(255*op*z),1,cv2.LINE_AA)
        cv2.add(cv,cv2.cvtColor(cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR),cv2.COLOR_GRAY2BGR),dst=cv)
    def behind(s,cv,t): super().behind(cv,t); s.drops(cv,t,0,110,.5)
    def front(s,cv,t): s.drops(cv,t,110,150,.34)
class Roses(Live):
    """petals come down round her"""
    fy=.40; zin=.06
    A=drift(8,16,('d6336c','e0567f','c02a5c'),(.3,.55),(150,260),(-60,60)); C=drift(9,7,('e0567f','ea7f9f','d6336c'),(.7,1.15),(260,420),(-20,20)); C=[((p[0]%230)-60 if i%2 else 910+p[0]%230,)+p[1:] for i,p in enumerate(C)]
    def behind(s,cv,t): fly(cv,t,s.A)
    def front(s,cv,t): fly(cv,t,s.C)
class Airport(Lit):
    """the last light, and an aeroplane going up"""
    fy=.42; zin=.05; amt=.0; rest=.0
    def behind(s,cv,t):
        sc,x0,y0=s.bgmap(t); glow(cv,900*sc+x0,560*sc+y0,520,(90,170,255),.16+.10*on(0,t/5)); u=t/(5*B); x=(700+430*u)*sc+x0; y=(600-300*u*u)*sc+y0; g=np.zeros((90,220,4),np.uint8)
        d=[(12,52),(150,44),(196,34),(206,38),(170,56),(60,64)]; cv2.fillPoly(g,[np.int32(d)],(70,52,46,255),cv2.LINE_AA); cv2.fillPoly(g,[np.int32([(80,52),(120,50),(70,82),(54,82)])],(60,44,40,255),cv2.LINE_AA); cv2.fillPoly(g,[np.int32([(12,52),(34,50),(18,24),(4,24)])],(70,52,46,255),cv2.LINE_AA); draw(cv,Im(premul(g)),x,y,.62*sc,-13-6*u)
class Box(Live):
    """dust in the light of the gym; the camera takes the punches"""
    fy=.36; zin=.05
    def cam(s,t): return super().cam(t)+sum(.035*math.exp(-(t-b*B)*9)*math.sin((t-b*B)*40) for b in (1,2) if t>=b*B)
    def behind(s,cv,t): motes(cv,t,.5,(210,225,240))
class Candle(Live):
    """a flame that moves, and the light it throws on the room"""
    fy=.52; fx=900; zin=.10; FL=(880,1180,95,150)      # middle and half size of the flame
    def fl(s,t): return .5+.5*(.5*math.sin(t*7.1)+.3*math.sin(t*12.7+1)+.2*math.sin(t*23+2))
    def place(s,cv,t,first=False):
        p=s.p; sc,x0,y0=s.fgmap(t); im=p.full.m[0][...,:3]; x,y,w,h=s.FL; X0,Y0,X1,Y1=x-w,y-h,x+w,y+h; c=im[Y0:Y1,X0:X1]; yy,xx=np.mgrid[0:2*h,0:2*w].astype(np.float32); up=np.clip((1.55*h-yy)/(1.3*h),0,1); e=np.clip(1-np.abs(xx-w)/w,0,1)**.7*np.clip(1-np.abs(yy-h)/h,0,1)**.5
        dx=(13*math.sin(t*6.3)+7*math.sin(t*11+1))*up**1.4*np.minimum(1,e*2); st=1+.10*(s.fl(t)-.5)*2; f=cv2.remap(c,xx-dx,h*1.5+(yy-h*1.5)/(1+(st-1)*np.minimum(1,e*2)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        k=im.copy() if 0 else im; draw(cv,p.full,x0+p.w*sc/2,y0+p.h*sc/2,sc); al=(np.minimum(1,e*5)*255).astype(np.uint8); draw(cv,Im(premul(np.dstack([f,al]))),x0+x*sc,y0+y*sc,sc)
        v=.86+.14*s.fl(t); cv[:]=cv2.convertScaleAbs(cv,None,v,0); glow(cv,x0+x*sc,y0+y*sc,520,(60,140,235),.16+.12*s.fl(t))
def rr_(im,r=46): m=Image.new('L',im.size); ImageDraw.Draw(m).rounded_rectangle([0,0,im.size[0]-1,im.size[1]-1],r,fill=255); im.putalpha(m); return im
def card(name,front,title,sub,foot,fresh=False):
    """a piece that has no code of its own: its picture on one side, the same code and two lines on the other"""
    f=f'gift/{name}-back.png'; g=f'gift/{name}-front.png'; q=20; o=130; y0=262
    if fresh or not os.path.exists(f):
        front().save(g); b=Image.new('RGB',(1000,1190),(245,240,228)); d=ImageDraw.Draw(b)
        for r in range(37):
            for c in range(37):
                if CODE[r,c]: d.rectangle([o+c*q,y0+r*q,o+c*q+q-1,y0+r*q+q-1],fill=(19,35,63))
        def ct(t,y,fn,z,col,mw=900):
            ft=fn(z)
            while ft.getlength(t)>mw: z-=2; ft=fn(z)
            d.text((500-ft.getlength(t)/2,y),t,font=ft,fill=col)
        ct(title,46,lambda z:ImageFont.truetype(F('700'),z),76,(19,35,63)); ct(sub,136,lambda z:ImageFont.truetype(F('700',True),z),80,(169,132,49)); ct(foot,1078,lambda z:ImageFont.truetype(CAR,z),44,(31,58,99)); d.rounded_rectangle([10,10,989,1179],40,outline=(214,182,104),width=5); rr_(b).save(f)
        D=json.load(open('quads.json')); D[f]=([[q,0,o],[0,q,y0],[0,0,1]],[63,35,19],[228,240,245]); json.dump(D,open('quads.json','w'))
    return dict(back=f,turn=[g,f])
def navy(): a=Image.new('RGB',(1000,1190),(19,35,63)); d=ImageDraw.Draw(a); d.rounded_rectangle([26,26,973,1163],26,outline=(214,182,104),width=4); return a
def f_cover(path,h=1190):
    im=Image.open(path).convert('RGB'); w=int(im.size[0]*h/im.size[1]); return rr_(im.resize((w,h),Image.LANCZOS),18)
def f_podcast():
    a=Image.new('RGB',(1000,1190),(19,35,63)); a.paste(Image.open('site/p-episode-02.jpg').convert('RGB').resize((1000,1000),Image.LANCZOS),(0,0)); d=ImageDraw.Draw(a); d.rounded_rectangle([60,1090,940,1102],6,fill=(60,78,112)); d.rounded_rectangle([60,1090,190,1102],6,fill=(214,182,104)); d.ellipse([172,1078,208,1114],fill=(247,220,147)); return rr_(a)
def f_candle(): im=Image.open('src/0082.webp').convert('RGB'); w,h=im.size; cw=1330; ch=int(cw*1.19); x=int(w*.50-cw/2); y=int(h*.46-ch/2); return rr_(im.crop((x,y,x+cw,y+ch)).resize((1000,1190),Image.LANCZOS))
def f_prayer():
    a=navy(); d=ImageDraw.Draw(a); e=emblem(300); m=e.m[0]; em=Image.fromarray(np.dstack([m[...,2],m[...,1],m[...,0],m[...,3]]),'RGBA'); a.paste(em,(500-em.size[0]//2,210),em)
    for t,y,ft,c in (('A prayer',600,ImageFont.truetype(F('700'),128),(245,240,228)),('for the sick',740,ImageFont.truetype(F('700'),128),(245,240,228)),('Free.',900,ImageFont.truetype(F('700',True),110),(214,182,104))): d.text((500-ft.getlength(t)/2,y),t,font=ft,fill=c)
    return rr_(a)
def greet():
    f,g='gift/greet-back.png','gift/greet-front.png'
    if not os.path.exists(f):
        im=Image.open('src/0208.webp').convert('RGBA'); x0,y0,x1,y1=im.getchannel('A').getbbox(); m=(x0+x1)//2; z=1190/(y1-y0)
        for n,b in ((f,(x0,y0,m,y1)),(g,(m,y0,x1,y1))): c=im.crop(b); c.resize((int(c.size[0]*z),1190),Image.LANCZOS).save(n)
    return dict(back=f,turn=[g,f])
class Turned:
    """the piece shows its front for a beat, then turns to the code"""
    gs=.90
    def garment(s,cv,t):
        cy=1130; k=ph(t,s.TB-.10,s.TB+.3); f=ph(t,5*B-.1,5*B+.28); sc=s.gs*lerp(.8,1,back(k,1.6))*(1+.03*ph(t,5*B+.3,s.DV)); a=io(f)*180; im=s.spin[0] if a<90 else s.bim; return im,540,cy,sc,max(.03,abs(math.cos(math.radians(a))))
    @property
    def fast(s): return super().fast+[(5*B-.1,5*B+.28)]
class CandleC(Turned,Candle): pass
class StillC(Turned,Live): pass
class AirC(Turned,Airport): pass
class BoxC(Turned,Box): pass
class RainC(Turned,Rain): pass
def W_(l): return [(w,b*B if b else .05) for w,b in l]
def A_(l): return [(w,(4+b)*B) for w,b in l]
S_=dict(
 arcade=lambda:Lit(person=P('178703f4'),hue=26,**hood('jesus-christ-is-the-same-yesterday-and-today-and-forever-premium-hoodie-hebrews-13-8','navy'),q=W_([('Where',0),('did',.5),('you',.75),('\nread',1),('it?',1.5)]),a=A_([('Right',0),('on',1),('\nhis',1.5),('back!',2)]),**{**Q,'qs':118,'qy':1520}),
 bench=lambda:Bench(person='src/0025.webp',back='gift/cut-0030.png',turn=['gift/cut-0029.png','gift/cut-0030.png'],q=W_([('Who',0),('needs',.5),('\nto',1),('hear',1.25),('it?',1.75)]),a=A_([('Somebody',0),('\nI',1.5),('love.',2)]),**{**Q,'qs':126}),
 candle=lambda:CandleC(person='src/0081.webp',**card('candle',f_candle,'For the long nights.','A prayer is waiting.','SCAN TO PRAY. FREE.',fresh=True),q=W_([('Is',0),('she',.5),('\nstill',1),('sick?',1.5)]),a=A_([('Yes,',0),('she',1),('is.',2)]),**{**Q,'ay':300,'qy':330,'qtop':1}),
 greeting=lambda:StillC(person='src/0209.webp',**greet(),q=W_([('What',0),('do',.5),('I',.75),('\nbring',1),('her?',1.5)]),a=A_([('Bring',0),('her',.5),('\na',1),('prayer.',1.5)]),**{**Q,'qs':126,'qy':300,'qtop':1}),
 book=lambda:AirC(person=P('8599ef05'),**card('book',lambda:f_cover('site/hardcover.jpg'),'Find what God has said.','Ask Him to do it.','READ THE BOOK'),q=W_([('What',0),('do',.5),('\nI',1),('say?',1.5)]),a=A_([('It’s',0),('all',.5),('\nin',1),('the',1.25),('book.',1.5)]),**{**Q,'addr':BOOK}),
 podcast=lambda:BoxC(person=P('5fd9df5e'),**card('podcast',f_podcast,'Hear it. Watch it.','Free.','PODCAST AND YOUTUBE'),q=W_([('What',0),('if',.5),('I’m',.75),('\nfrightened?',1)]),a=A_([('Go',0),('anyway.',1)]),**{**Q,'addr':BOOK,'qs':126,'ay':300}),
 prayer=lambda:RainC(person=P('0758b519'),**card('prayer',f_prayer,'Pray it with her.','Free.','SCAN TO PRAY'),q=W_([('Can',0),('I',.5),('\npray',1),('for',1.25),('you?',1.5)]),a=A_([('Yes,',0),('\nplease',1),('do.',2)]),**{**Q,'addr':BOOK}),
 roses=lambda:Roses(person=P('04d70c0c'),**flat_('moved-with-compassion-womens-relaxed-t-shirt-mark-1-41','pink'),q=W_([('Who',0),('came',.5),('\nto',1),('see',1.25),('you?',1.5)]),a=A_([('Somebody',0),('\ncame!',2)]),zin=.02,**{**Q,'qs':126,'qy':1640}),
 bumper=lambda:Bumper(person=P('739e378d'),**jump('heal-the-sick-premium-crew-jumper-matthew-10-8','pink'),q=W_([('Who',0),('you',.5),('\ngonna',1),('tell?',1.5)]),a=A_([('Everybody!',0)]),**{**Q,'ay':300}),
 falls=lambda:Falls(person=P('80ebc050'),**jump('i-am-willing-premium-crew-jumper-mark-1-41','white'),q=W_([('Where',0),('will',.5),('you',.75),('\nwear',1),('it?',1.5)]),a=A_([('Everywhere',0),('\nI',1.5),('go!',2)]),zin=.03,**{**Q,'qs':124,'qy':1590}),
 stage=lambda:Lit(person=P('44aa8c8a'),amt=.7,hue=16,sat=40,fy=.40,**hood('let-us-fix-our-eyes-on-jesus-premium-hoodie-hebrews-12-2','pink'),q=W_([('Who’s',0),('coming',.5),('\nwith',1),('you?',1.5)]),a=A_([('Everybody!',0)]),**{**Q,'qs':122,'ay':300}),
 bounce=lambda:Bounce(person=P('b6890429'),fx=540,fy=.45,zin=.04,foot=(520,1530,240),**jump('greater-things-than-these-premium-crew-jumper-john-14-12','pink'),q=W_([('Say',0),('it',.5),('\nagain!',1)]),a=A_([('Tell',0),('\nsomebody!',1)]),**Q))
ALL.update(S_)
ORDER=['laundry','arcade','balls','disco','pottery','bench','candle','greeting','book','podcast','prayer','roses','listen','bumper','falls','stage','bounce','finale']
def finale90(): f=finale(); f.q=W_([('One',0),('more',.5),('time!',1)]); return f
ALL['finale90']=finale90
