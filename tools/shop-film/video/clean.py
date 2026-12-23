"""Take water marks off a light shirt: small brown or dark patches on the cloth are filled from the cloth round them; the print, the folds, the skin and the shadows stay.
python3 scripts/clean.py <scene>        reads mv/<scene>.mp4, writes mv/<scene>-p.mp4"""
import cv2,numpy as np,sys,subprocess
cv2.setNumThreads(2); n=sys.argv[1]; only=int(sys.argv[2]) if len(sys.argv)>2 else None; c=cv2.VideoCapture(f'mv/{n}.mp4'); fps=c.get(5); i=0
p=None if only is not None else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(fps),'-i','-','-threads','2','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p',f'mv/{n}-p.mp4'],stdin=subprocess.PIPE)
E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
def clean(f):
    s=cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA); hsv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV); lab=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype(np.float32)
    cl=((hsv[...,2]>135)&(hsv[...,1]<70)&(lab[...,2]>131)).astype(np.uint8); cl[:330]=0; k,L,st,_=cv2.connectedComponentsWithStats(cl); L=(L==1+np.argmax(st[1:,4])).astype(np.uint8); cl=cv2.morphologyEx(L,cv2.MORPH_CLOSE,E(41)); skin=((hsv[...,1]>=82)&(hsv[...,2]>90)).astype(np.uint8); skin=cv2.dilate(cv2.morphologyEx(skin,cv2.MORPH_OPEN,E(9)),E(7)); gold=cv2.dilate(((hsv[...,1]>78)&(np.abs(np.mgrid[0:960,0:540][1]-270)<60)&(np.mgrid[0:960,0:540][0]>470)).astype(np.uint8),E(5)); cl=cl*(1-skin)
    dark=np.maximum(gold,cv2.dilate((hsv[...,2]<120).astype(np.uint8),E(7))); ok=(cl*(1-dark)).astype(np.float32)
    # the cloth as it would be without marks: the light level that most of the cloth round each point has
    out=[]; hi=lab.copy(); hi[ok==0]=0
    top=cv2.dilate(hi[...,0],E(25)); w=((hi[...,0]>top-9)&(ok>0)).astype(np.float32); g=lambda q:cv2.GaussianBlur(q,(0,0),12); far=lab[w>0].mean(0) if (w>0).any() else 0; base=(g(lab*w[...,None])+.04*far)/(g(w)[...,None]+.04)
    d=np.clip((base[...,0]-lab[...,0]-2)/6,0,1)+np.clip((lab[...,2]-base[...,2]-1)/3,0,1)+np.clip((lab[...,1]-base[...,1]-1)/3,0,1); y,xx=np.mgrid[0:960,0:540]; m=cv2.GaussianBlur(np.clip(d,0,1)*cl*(1-dark),(0,0),1.6)
    m=np.clip(m*1.25,0,1)*np.clip(cv2.GaussianBlur(cl*1.,(0,0),3)*2-1,0,1)*(1-cv2.GaussianBlur(dark*1.,(0,0),1.5)); m=m*np.clip((Y1-y)/60.,0,1)*np.maximum(np.clip((540-y)/40.,0,1),np.clip((165-np.abs(xx-275))/30.,0,1))
    D=((base-lab)*m[...,None]); D[...,1]=np.clip(D[...,1],-7,2); D[...,2]=np.clip(D[...,2],-9,3); D=cv2.GaussianBlur(D,(0,0),1.); D=cv2.resize(D,(1080,1920)); x=cv2.cvtColor(f,cv2.COLOR_BGR2LAB).astype(np.float32)+D; return cv2.cvtColor(np.clip(x,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
Y1=int(sys.argv[3]) if len(sys.argv)>3 else 680
while True:
    ok,f=c.read()
    if not ok: break
    f=cv2.resize(f,(1080,1920),interpolation=cv2.INTER_CUBIC)
    if only is not None:
        if i==only: g=clean(f); cv2.imwrite('/tmp/v/cl.jpg',np.hstack([f[600:1700],g[600:1700]])); break
    else: p.stdin.write(clean(f).tobytes())
    i+=1
if p: p.stdin.close(); p.wait()
