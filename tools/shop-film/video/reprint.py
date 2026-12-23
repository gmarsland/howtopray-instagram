"""Lay the real print from the shop photograph back over the moving shirt.
python3 scripts/reprint.py <start photo 1080x1920> <clip> <out.mp4> x0 y0 x1 y1  xs0 ys0 xs1 ys1 then one box for each part to lay back (small line, emblem)
first box: the whole print in the photograph; next: the big word that the video maker keeps right (used to follow the shirt)."""
import cv2,numpy as np,subprocess,sys
src,clip,out=sys.argv[1:4]; v=list(map(int,sys.argv[4:12])); PB,WB=v[:4],v[4:8]
S=cv2.resize(cv2.imread(src),(1080,1920),interpolation=cv2.INTER_AREA); c=cv2.VideoCapture(clip); fps=c.get(5); fr=[]
while True:
    ok,f=c.read()
    if not ok: break
    fr.append(cv2.resize(f,(1080,1920),interpolation=cv2.INTER_CUBIC))
g=lambda im:cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(0,0),1.6)
x0,y0,x1,y1=PB; m=14; sx,sy=x0-m,y0-m; sw,sh=x1-x0+2*m,y1-y0+2*m
T=S[sy:sy+sh,sx:sx+sw]; Tg=g(T); W=np.zeros((sh,sw),np.uint8); W[WB[1]-sy-8:WB[3]-sy+8,WB[0]-sx-8:WB[2]-sx+8]=255
# how dark or gold the ink is against the cloth round it, as a ratio, so the light of the moving shirt stays
def cloth(im,k=31): return cv2.GaussianBlur(cv2.morphologyEx(im,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)),(0,0),5)
base=cloth(T); ratio=np.clip(T.astype(np.float32)/np.maximum(base,1),0,1.0)
ink=1-ratio.min(2); ink=np.clip((ink-.07)/.10,0,1); ratio=1-(1-ratio)*ink[...,None]
area=np.zeros((sh,sw),np.float32); area[m//2:-m//2,m//2:-m//2]=1; area=cv2.GaussianBlur(area,(0,0),3)
M=np.array([[1,0,sx],[0,1,sy]],np.float32); Ms=[]; cc=[]
ZONE=np.zeros((sh,sw),np.uint8)                                                        # only the small line and the emblem are laid back; the big word stays as filmed
for z in zip(*[iter(map(int,sys.argv[12:]))]*4): ZONE[z[1]-sy:z[3]-sy,z[0]-sx:z[2]-sx]=1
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
    if best and best[0]>.55: M=best[1].astype(np.float32); cc.append(best[0])
    else: M=I; cc.append(-1)
    Ms.append(M.copy())
print('fit: worst %.2f, middle %.2f, lost %d of %d'%(min(cc),np.median(cc),sum(k<0 for k in cc),len(cc)))
k=np.array([1,2,1])/4; Q=np.array(Ms); Q=np.concatenate([Q[:1],Q,Q[-1:]]); Q=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(fps),'-i','-','-c:v','libx264','-crf','14','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
for f,M in zip(fr,Q):
    R=cv2.warpAffine(f,M,(sw,sh),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)          # the shirt, flat, in the photograph's place
    hsv=cv2.cvtColor(R,cv2.COLOR_BGR2HSV); lum=R.max(2); cl=cloth(R).max(2).astype(int)
    dk=((cl-lum>32)&(BIG==0)).astype(np.uint8); hair=np.zeros_like(dk)                         # hair is dark and longer than any letter of the small line
    for deg in range(-50,51,10):
        L=np.zeros((37,37),np.uint8); d=np.deg2rad(deg); cv2.line(L,(int(round(18-18*np.sin(d))),int(round(18-18*np.cos(d)))),(int(round(18+18*np.sin(d))),int(round(18+18*np.cos(d)))),1,1); hair|=cv2.morphologyEx(dk,cv2.MORPH_OPEN,L)
    skin=((hsv[...,1]>95)&((hsv[...,0]<22)|(hsv[...,0]>172))&(lum<190)|(cloth(R,9).max(2)<110)).astype(np.uint8); hair|=cv2.morphologyEx(skin,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    hair=cv2.GaussianBlur(cv2.dilate(hair,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.8)
    big=ZONE; old=cv2.dilate(((cl-lum>9)&(big>0)).astype(np.uint8),np.ones((3,3),np.uint8)); old[hair>.5]=0
    w=((cl-lum<=12)&(old==0)&(hair<.3)).astype(np.float32); Rw=R.astype(np.float32)*w[...,None]; bl=lambda q,k:cv2.GaussianBlur(q,(0,0),k)
    far=bl(Rw,22)/(bl(w,22)[...,None]+1e-4); fill=(bl(Rw,5)+.03*far)/(bl(w,5)[...,None]+.03)       # the cloth under the words, from the clean cloth beside them
    o=cv2.GaussianBlur(old.astype(np.float32),(0,0),.8)[...,None]; clean=R*(1-o)+fill*o; new=clean*ratio
    a=(cv2.GaussianBlur(big.astype(np.float32),(0,0),1.5)*(1-np.clip(hair*1.3,0,1)))
    al=cv2.warpAffine(a,M,(1080,1920),flags=cv2.INTER_LINEAR)[...,None]; nw=cv2.warpAffine(new,M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    p.stdin.write(np.clip(f*(1-al)+nw*al,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
