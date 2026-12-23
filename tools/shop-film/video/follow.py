"""Tie the room's effects to one thing in the clip (the mirror ball), found again in every picture.   python3 scripts/follow.py <scene> <x> <y> <half size>   (place in the first picture, 1080 by 1920)"""
import cv2,numpy as np,sys
n,X,Y,r=sys.argv[1],*map(int,sys.argv[2:5]); z=np.load(f'mv/{n}-c.npz'); c=cv2.VideoCapture(f'mv/{n}-c.mp4'); P=[]; T=None
for j in range(len(z['b'])):
    ok,f=c.read(); g=cv2.GaussianBlur(cv2.cvtColor(cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY),(0,0),2); h=r//2
    if T is None: T=g[max(0,Y//2-h):Y//2+h,X//2-h:X//2+h]; p=np.array([X//2-h,max(0,Y//2-h)],float); p0=p.copy(); P.append([0,0]); continue
    x,y=p.astype(int); m=40; x0,y0=max(0,x-m),max(0,y-m); R=cv2.matchTemplate(g[y0:y+T.shape[0]+m,x0:x+T.shape[1]+m],T,cv2.TM_CCOEFF_NORMED); _,v,_,q=cv2.minMaxLoc(R); p=np.array([x0+q[0],y0+q[1]],float); P.append((p-p0)*2)
    T=cv2.addWeighted(T,.6,g[int(p[1]):int(p[1])+T.shape[0],int(p[0]):int(p[0])+T.shape[1]],.4,0) if v>.6 else T
P=np.array(P); k=np.ones(5)/5; P=np.stack([np.convolve(np.pad(P[:,i],2,'edge'),k,'valid') for i in (0,1)],1); B=z['b'].copy()*0; B[:,0,0]=B[:,1,1]=1; B[:,:,2]=P
np.savez_compressed(f'mv/{n}-c.npz',m=z['m'],b=B.astype(np.float32)); print(n,P[::10].round().tolist())
