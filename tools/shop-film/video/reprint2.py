"""Lay the real print from the shop photograph back over the moving shirt.
python3 scripts/reprint2.py <scene> [clip] [out]     where the big word sits in each starting picture is in WORD (x0 y0 x1 y1, tilt in degrees)
The big word stays as filmed and is used to follow the shirt; the emblem and the small line are laid back (the thin rule under them stays as filmed). Works on light and on navy cloth."""
import cv2,numpy as np,subprocess,sys
cv2.setNumThreads(2)
WORD=dict(laundry=(349,913,730,991,0),arcade=(318,1034,759,1122,0),balls=(376,1074,706,1142,0),pottery=(498,1081,895,1160,0),bench=(413,983,707,1044,0),book=(395,885,689,946,0),podcast=(340,949,739,1031,0),prayer=(359,979,718,1055,1.2),roses=(306,1198,774,1292,0),listen=(376,986,727,1058,0),bumper=(382,1022,703,1115,4),falls=(364,1127,716,1200,0),stage=(386,819,693,884,.8),bounce=(476,603,759,670,-1.8),finale=(466,689,665,739,2.4))
WIDE={'finale','bumper','bounce','arcade','balls'}
DARK={'arcade','balls','bench','finale'}
name=sys.argv[1]; src=f'al/start/{name}.jpg'; clip=sys.argv[2] if len(sys.argv)>2 else f'mv/{name}.mp4'; out=sys.argv[3] if len(sys.argv)>3 else f'mv/{name}-p.mp4'
a0,b0,a1,b1,tilt=WORD[name]; WB=[a0,b0,a1,b1]; ww=a1-a0; tc=np.array([(a0+a1)/2,(b0+b1)/2]); hh=.205*ww; cs,sn=np.cos(np.deg2rad(tilt)),np.sin(np.deg2rad(tilt))
def quad(x0,y0,x1,y1): return np.array([tc+[cs*x-sn*y,sn*x+cs*y] for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))])*1.
u=lambda x0,y0,x1,y1:quad((x0-.5)*ww,y0*ww-hh/2,(x1-.5)*ww,y1*ww-hh/2)          # in widths of the word, from its top left corner
PARTS=[u(.375,-.35,.635,-.075),u(.13,.235,.87,.40)]
al_=np.concatenate(PARTS+[u(-.03,-.36,1.03,.52)]); PB=[int(al_[:,0].min()),int(al_[:,1].min()),int(al_[:,0].max()),int(al_[:,1].max())]
flip=(lambda q:255-q) if name in DARK else (lambda q:q)
S=cv2.resize(cv2.imread(src),(1080,1920),interpolation=cv2.INTER_AREA); c=cv2.VideoCapture(clip); fps=c.get(5); fr=[]
while True:
    ok,f=c.read()
    if not ok: break
    fr.append(cv2.resize(f,(1080,1920),interpolation=cv2.INTER_CUBIC))
g=lambda im:cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(0,0),1.6)
x0,y0,x1,y1=PB; m=14; sx,sy=x0-m,y0-m; sw,sh=x1-x0+2*m,y1-y0+2*m
T=S[sy:sy+sh,sx:sx+sw]; Tg=g(T); T=flip(T); W=np.zeros((sh,sw),np.uint8); W[WB[1]-sy-8:WB[3]-sy+8,WB[0]-sx-8:WB[2]-sx+8]=255
# how dark or gold the ink is against the cloth round it, as a ratio, so the light of the moving shirt stays
def cloth(im,k=31): return cv2.GaussianBlur(cv2.morphologyEx(im,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)),(0,0),5)
base=cloth(T); ratio=np.clip(T.astype(np.float32)/np.maximum(base,1),0,1.0)
ink=1-ratio.min(2); ink=np.clip((ink-.07)/.10,0,1); ratio=1-(1-ratio)*ink[...,None]
area=np.zeros((sh,sw),np.float32); area[m//2:-m//2,m//2:-m//2]=1; area=cv2.GaussianBlur(area,(0,0),3)
M=np.array([[1,0,sx],[0,1,sy]],np.float32); Ms=[]; cc=[]
ZONE=np.zeros((sh,sw),np.uint8)                                                        # only the small line and the emblem are laid back; the big word stays as filmed
for z in PARTS: cv2.fillConvexPoly(ZONE,np.round(z-[sx,sy]).astype(np.int32),1)
CZ=np.zeros((sh,sw),np.uint8)                                                              # where the filmed small line may have slipped to, when the shirt bends
for z in (u(.07,.215,.93,.46),PARTS[0]): cv2.fillConvexPoly(CZ,np.round(z-[sx,sy]).astype(np.int32),1)
CZ|=ZONE; TOPW=np.zeros((sh,sw),np.uint8); cv2.fillConvexPoly(TOPW,np.round(u(-.05,-.03,1.05,.20)-[sx,sy]).astype(np.int32),1)
TH=15 if name in DARK else 9
BIG=cv2.dilate(((ink>.3)&(ZONE==0)).astype(np.uint8),np.ones((7,7),np.uint8)); BIG[:,:WB[0]-sx-4]=0
ratio=1-(1-ratio)*ZONE[...,None]
wx,wy=WB[0]-sx-6,WB[1]-sy-6; word=Tg[wy:WB[3]-sy+6,wx:WB[2]-sx+6]
for i,f in enumerate(fr):
    G=g(f); best=None                                                                  # when hair covers part of the word, its other part still leads
    for u0,u1 in ((0,1),(.38,1),(0,.62),(.55,1)):
        tw=word.shape[1]; ox=int(tw*u0); wd=word[:,ox:int(tw*u1)]; o=np.array([wx+ox,wy],np.float32); px,py=M@np.array([o[0],o[1],1],np.float32)
        a,b=int(max(px-45,0)),int(max(py-45,0)); r=cv2.matchTemplate(G[b:b+wd.shape[0]+90,a:a+wd.shape[1]+90],wd,cv2.TM_CCOEFF_NORMED); _,mv,_,ml=cv2.minMaxLoc(r)
        I=M.copy(); I[0,2]+=a+ml[0]-px; I[1,2]+=b+ml[1]-py
        for init in (I,M):
            try:
                N=init.copy(); N[:,2]=init@np.array([o[0],o[1],1],np.float32); q,N=cv2.findTransformECC(wd,G,N,cv2.MOTION_AFFINE if u0==0 and u1==1 else cv2.MOTION_EUCLIDEAN,(3,80,1e-5),None,5); N=N.copy(); N[:,2]-=N[:,:2]@o
                if abs(np.linalg.det(N[:,:2])-1)<.25 and (best is None or q>best[0]): best=(q,N)
            except cv2.error: pass
        if best and best[0]>.85: break
    if (best is None or best[0]<.80) and name in WIDE:                                 # a big move: look again in a wider place, at other sizes
        z0=np.sqrt(abs(np.linalg.det(M[:,:2]))); o=np.array([wx,wy],np.float32); pc=M@np.array([wx+word.shape[1]/2,wy+word.shape[0]/2,1],np.float32); Gs=cv2.resize(G,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); top=[]
        for z in z0*np.array([.86,.93,1,1.07,1.15,1.25]):
            for rot in (-10,-5,0,5,10):
                q=cv2.getRotationMatrix2D((word.shape[1]/2,word.shape[0]/2),rot,z); wt=cv2.warpAffine(word,q,(word.shape[1],word.shape[0]),borderMode=cv2.BORDER_REPLICATE) if z<=1 else cv2.warpAffine(word,q+np.float32([[0,0,(z-1)*word.shape[1]/2],[0,0,(z-1)*word.shape[0]/2]]),(int(word.shape[1]*z),int(word.shape[0]*z)),borderMode=cv2.BORDER_REPLICATE)
                off=np.float32([(wt.shape[1]-word.shape[1])/2,(wt.shape[0]-word.shape[0])/2]); w2=cv2.resize(wt,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); hh_,ww_=w2.shape; a=int(max(0,pc[0]/2-ww_/2-110)); b=int(max(0,pc[1]/2-hh_/2-110)); R=Gs[b:b+hh_+220,a:a+ww_+220]
                if R.shape[0]<=hh_ or R.shape[1]<=ww_: continue
                _,mv,_,ml=cv2.minMaxLoc(cv2.matchTemplate(R,w2,cv2.TM_CCOEFF_NORMED)); N=q.astype(np.float32); N[:,2]+=off+np.float32([(a+ml[0])*2,(b+ml[1])*2]); top.append((mv,N))
        for mv,N in sorted(top,key=lambda k:-k[0])[:3]:
            try:
                q,N=cv2.findTransformECC(word,G,N.copy(),cv2.MOTION_AFFINE,(3,100,1e-5),None,5); N=N.copy(); N[:,2]-=N[:,:2]@o
                if .4<np.linalg.det(N[:,:2])<5 and (best is None or q>best[0]): best=(q,N)
            except cv2.error: pass
    if best and best[0]>.62: M=best[1].astype(np.float32); cc.append(best[0])
    else: M=I; cc.append(-1)
    Ms.append(M.copy())
if len(sys.argv)>4: fr,Ms=fr[:int(sys.argv[4])],Ms[:int(sys.argv[4])]
print(name,'lost at',[i for i,k in enumerate(cc) if k<0]); print(name,'fit: worst %.2f, middle %.2f, lost %d of %d'%(min(cc),np.median(cc),sum(k<0 for k in cc),len(cc)))
k=np.array([1,2,1])/4; Q=np.array(Ms); Q=np.concatenate([Q[:1],Q,Q[-1:]]); Q=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
if name in DARK:
    T0=flip(T); red=T0[...,2].astype(np.float32); und=cv2.GaussianBlur(cv2.morphologyEx(T0,cv2.MORPH_OPEN,np.ones((25,25),np.uint8)),(0,0),6); INK=np.clip((red-und[...,2]-22)/75,0,1)*ZONE; INKC=T0.astype(np.float32)
    k_=INK[...,None]; INKC=np.clip((INKC-und*(1-k_))/np.maximum(k_,.35),0,255); gold=np.array([104,182,214.]); INKC=INKC*0+gold.astype(np.float32); lum0=und.max(2)[ZONE>0].mean()
    CZ=np.zeros((sh,sw),np.uint8)
    for z in (u(-.02,.0,1.02,.43),u(.22,-.38,.78,-.04)): cv2.fillConvexPoly(CZ,np.round(z-[sx,sy]).astype(np.int32),1)
def dark(f,M):
    """gold on navy: take the filmed gold away wherever it slipped to, keep the cream word, then lay the real gold line in"""
    R=cv2.warpAffine(f,M,(sw,sh),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); r=R[...,2].astype(int); un=cv2.GaussianBlur(cv2.morphologyEx(R,cv2.MORPH_OPEN,np.ones((21,21),np.uint8)),(0,0),4); hi=r-un[...,2]; skin=cv2.dilate((un[...,2]>95).astype(np.uint8),np.ones((9,9),np.uint8))
    dB=R[...,0].astype(int)-un[...,0]; cream=cv2.dilate(((hi>14)&(dB>.52*hi)).astype(np.uint8),np.ones((3,3),np.uint8)); cream=cv2.morphologyEx(cream,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); old=cv2.dilate(((hi>9)&(cream==0)&(CZ>0)&(skin==0)).astype(np.uint8),np.ones((5,5),np.uint8))*(1-cream)*(1-skin)
    w=((hi<=9)&(old==0)&(cream==0)&(skin==0)).astype(np.float32); bl=lambda q,k:cv2.GaussianBlur(q,(0,0),k); Rw=R*w[...,None]; far=bl(Rw,20)/(bl(w,20)[...,None]+1e-4); fill=(bl(Rw,4)+.03*far)/(bl(w,4)[...,None]+.03); o=bl(old.astype(np.float32),.8)[...,None]; clean=R*(1-o)+fill*o
    li=np.clip((bl(fill.max(2),8)/lum0)**.6,.6,1.25)[...,None]; k=(INK*(1-bl(np.maximum(cream*0,skin).astype(np.float32),1)))[...,None]; new=clean*(1-k)+np.clip(INKC*li,0,250)*k
    a=bl(cv2.erode(np.maximum(CZ,ZONE),np.ones((5,5),np.uint8)).astype(np.float32),1.5); al=cv2.warpAffine(a,M,(1080,1920),flags=cv2.INTER_LINEAR)[...,None]; nw=cv2.warpAffine(np.clip(new,0,255),M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); return np.clip(f*(1-al)+nw*al,0,255).astype(np.uint8)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(fps),'-i','-','-threads','2','-c:v','libx264','-crf','14','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
for f,M in zip(fr,Q):
    if name in DARK: p.stdin.write(dark(f,M).tobytes()); continue
    R=cv2.warpAffine(f,M,(sw,sh),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)          # the shirt, flat, in the photograph's place
    hsv=cv2.cvtColor(R,cv2.COLOR_BGR2HSV); lum=R.max(2); cl=cloth(R).max(2).astype(int)
    dk=((cl-lum>32)&(BIG==0)).astype(np.uint8); hair=np.zeros_like(dk)                         # hair is dark and longer than any letter of the small line
    for deg in range(-50,51,10):
        L=np.zeros((37,37),np.uint8); d=np.deg2rad(deg); cv2.line(L,(int(round(18-18*np.sin(d))),int(round(18-18*np.cos(d)))),(int(round(18+18*np.sin(d))),int(round(18+18*np.cos(d)))),1,1); hair|=cv2.morphologyEx(dk,cv2.MORPH_OPEN,L)
    skin=((hsv[...,1]>95)&((hsv[...,0]<22)|(hsv[...,0]>172))&(lum<190)|(cloth(R,9).max(2)<110)).astype(np.uint8); hair|=cv2.morphologyEx(skin,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    if name in DARK: hair[:]=0
    hair=cv2.GaussianBlur(cv2.dilate(hair,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.8)
    big=ZONE; old=cv2.dilate(((cl-lum>9)&(big>0)).astype(np.uint8),np.ones((3,3),np.uint8)); old[hair>.5]=0
    w=((cl-lum<=12)&(old==0)&(hair<.3)).astype(np.float32); Rw=R.astype(np.float32)*w[...,None]; bl=lambda q,k:cv2.GaussianBlur(q,(0,0),k)
    far=bl(Rw,22)/(bl(w,22)[...,None]+1e-4); fill=(bl(Rw,5)+.03*far)/(bl(w,5)[...,None]+.03)       # the cloth under the words, from the clean cloth beside them
    o=cv2.GaussianBlur(old.astype(np.float32),(0,0),.8)[...,None]; clean=R*(1-o)+fill*o; new=clean*ratio
    a=(cv2.GaussianBlur(big.astype(np.float32),(0,0),1.5)*(1-np.clip(hair*1.3,0,1)))
    al=cv2.warpAffine(a,M,(1080,1920),flags=cv2.INTER_LINEAR)[...,None]; nw=cv2.warpAffine(flip(np.clip(new,0,255)),M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    p.stdin.write(np.clip(f*(1-al)+nw*al,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
