"""The scenes with moving people. The filmed clip takes the place of the photograph; every effect of the scene stays, and passes behind the person.
python3 scripts/alive.py <scene> <next scene> <out.mp4>          (clips must be ready: reprint2.py, then conform.py)"""
import sys; sys.path.insert(0,'scripts')
import scenes2,world; from scenes2 import *
CUTIN=dict(laundry=(0.125,1.25),arcade=(0.125,1.25),balls=(0.333,1.25),disco=(0,1.25),pottery=(1.0,1.25),bench=(0.917,1.25),greeting=(0,1.25),book=(1.167,1.25),podcast=(0.792,1.25),prayer=(0,1.25),roses=(0.5,1.25),listen=(0.958,1.25),bumper=(0,1.25),falls=(.1,1.05),stage=(0.375,1.25),bounce=(1.5,1.25),finale=(0.083,1.25))
class Alive:
    _now=None; has=True
    def load(s,name):
        c=cv2.VideoCapture(f'mv/{name}-c.mp4'); s.F=[]
        while True:
            ok,f=c.read()
            if not ok: break
            s.F.append(f)
        z=np.load(f'mv/{name}-c.npz'); s.MK=z['m']; s.BM=z['b']; s._fg0=(super().fgmap(0.) if name!='finale' else None)
        s.soft=s.softat(0); s.__dict__.pop('_lf',None); return s
    zoom=.6
    def cam(s,t): return 1+(super().cam(t)-1)*s.zoom        # the people move now, so the camera steps in less
    def j(s,t): return min(len(s.F)-1,max(0,int(round(t*30))))
    def move(s,t):
        """where a clip pixel lands on the canvas: the camera of the scene"""
        if s._fg0 is None: r=max(1,s.cam(t)/s.cam(0)); return np.float32([[r,0,540*(1-r)],[0,r,800*(1-r)]])
        a,(b,x,y)=s._fg0,super().fgmap(t); r=b/a[0]
        if r<1: r=1.; x,y=a[1],a[2]
        return np.float32([[r,0,x-a[1]*r],[0,r,y-a[2]*r]])
    def bgmap(s,t):
        """photograph pixels to canvas, following the small drift of the room in the clip"""
        if s._now is not None: t=s._now
        if s._fg0 is None: return super().bgmap(t)
        sc,x,y=s._fg0; B=s.BM[min(s.j(t),len(s.BM)-1)]; k=math.hypot(B[0,0],B[1,0]); M=s.move(t); r=M[0,0]
        return sc*k*r,(B[0,0]*x+B[0,1]*y+B[0,2])*r+M[0,2],(B[1,0]*x+B[1,1]*y+B[1,2])*r+M[1,2]
    def place(s,cv,t,first=False):
        if s._now is not None: t=s._now
        i=s.j(t); M=s.move(t); f=s.F[i]; fl=cv2.INTER_LINEAR; w=f.copy() if abs(M[0,0]-1)<1e-4 else cv2.warpAffine(f,M,(W,H),flags=fl,borderMode=cv2.BORDER_REPLICATE); cv[:]=w
        if s.has and t>0:
            a=s.MK[min(i,len(s.MK)-1)]; k=np.float32([[W/a.shape[1],0,0],[0,H/a.shape[0],0],[0,0,1]]); s._al=al=cv2.warpAffine(a,(np.vstack([M,[0,0,1]])@k)[:2].astype(np.float32),(W,H),flags=fl,borderMode=cv2.BORDER_REPLICATE); s._w=w; s.behind(cv,t)
            y=np.where(al.max(1)>3)[0]
            if len(y): y0,y1=y[0],y[-1]+1; q=cv2.merge([al[y0:y1]]*3); cv[y0:y1]=cv2.add(cv2.multiply(cv[y0:y1],cv2.bitwise_not(q),scale=1/255.),cv2.multiply(w[y0:y1],q,scale=1/255.))
        s.front(cv,t)
    def lit(s,cv,t,k):
        """the lights in the filmed room breathe with the band"""
        q=4; a=cv2.resize(s._w,(W//q,H//q),interpolation=cv2.INTER_AREA); al=cv2.resize(s._al,(W//q,H//q),interpolation=cv2.INTER_AREA); h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); m=(((h[...,1]>s.sat)&(h[...,2]>s.val))|(h[...,2]>232)).astype(np.float32)*(1-al/255.); m=cv2.GaussianBlur(m,(0,0),1.5); l=a*m[...,None]
        l=(l*.55+cv2.GaussianBlur(l,(0,0),7)*.8+cv2.GaussianBlur(l,(0,0),26)*1.1).clip(0,255).astype(np.uint8)
        if s.hue: h=cv2.cvtColor(l,cv2.COLOR_BGR2HSV); h[...,0]=((h[...,0].astype(np.float32)+s.hue*math.sin(math.pi*t/B))%180).astype(np.uint8); l=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
        cv2.add(cv,cv2.convertScaleAbs(cv2.resize(l,(W,H),interpolation=cv2.INTER_LINEAR),None,k,0),dst=cv)
    def softat(s,t):
        k=6; return cv2.resize(cv2.GaussianBlur(cv2.resize(s.F[s.j(t)],(W//k,H//k),interpolation=cv2.INTER_AREA),(0,0),5),(W,H),interpolation=cv2.INTER_CUBIC)
    def fn(s,t,nxt=None,addr=True,end=True):
        if t>=s.TB-.1: s.soft=s.softat(t)
        s._now=t if not isinstance(s,Finale) else None
        try: return super().fn(t,nxt,addr,end)
        finally: s._now=None
class AFinale(Alive):
    """he keeps jumping inside his own square while the crowd of squares opens round him"""
    def fn(s,t,nxt=None,addr=True,end=True):
        if t>=s.UP: a=np.zeros((H,W,3),np.uint8); s.place(a,t); s._at=a; world._NP.pop(id(a),None)
        return Alive.fn(s,t,nxt,addr,end)
def none(s,cv,t): pass
def fbehind(s,cv,t): motes(cv,t*1.6,.35,(235,240,235))
def abehind(s,cv,t): sc,x0,y0=s.bgmap(t); glow(cv,900*sc+x0,560*sc+y0,520,(90,170,255),.16+.10*on(0,t/5))
def pbehind(s,cv,t):
    """the wall behind the shelf first, so that the filmed pots are gone, then our dancing ones"""
    if not hasattr(s,'_pt'):
        s._pt=[]
        for x0,y0,x1,y1 in s.POTS:
            a=22; X0,Y0,X1,Y1=max(0,x0-a),max(0,y0-a),x1+a,y1+8; c=s.p.bg.m[0][Y0:Y1,X0:X1,:3]; e=np.ones(c.shape[:2],np.float32); e[:12]=0; e[-6:]=0; e[:,-12:]=0
            if X0>0: e[:,:12]=0
            e=cv2.GaussianBlur(e,(0,0),5); s._pt.append((X0,Y0,Im(premul(np.dstack([c,(e*255).astype(np.uint8)])))))
    sc,x0,y0=s.bgmap(t)
    for X,Y,im in s._pt: draw(cv,im,x0+(X+im.w/2)*sc,y0+(Y+im.h/2)*sc,sc)
    Pottery.behind(s,cv,t)
def dbehind(s,cv,t): s.lights(cv,t,.9); s.spark(cv,t)                            # the mirror ball is behind her now, so its sparks are too
def dfront(s,cv,t):
    s.lights(cv,t,.16)
    if t<=0: s.spark(cv,t)
OWN=dict(disco=dict(behind=dbehind,front=dfront),laundry=dict(zoom=.4),roses=dict(zoom=.4),listen=dict(zoom=.45),falls=dict(behind=fbehind),book=dict(behind=abehind),pottery=dict(behind=pbehind))
def make(name):
    f=ALL[name]()
    if name not in CUTIN: return f
    c=type(f); f.__class__=type('A_'+c.__name__,((AFinale if name=='finale' else Alive),c),OWN.get(name,{})); f.has=c.behind is not Scene.behind or 'behind' in OWN.get(name,{}); f.load(name)
    return f
class Still:
    """the next scene only shows its first picture"""
    def __init__(s,n): s.x=make(n); s.f=s.x.fn(0.); s.x.F=getattr(s.x,"F",[0])[:1]
    def fn(s,*a): return s.f
if __name__=='__main__':
    name,nxt,out=sys.argv[1:4]; s=make(name); x=Still(nxt) if nxt!=name else s; film([s,x],None,out,part=0)
