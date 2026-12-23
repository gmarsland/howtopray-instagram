from pzr import *
import cv2
from scipy import ndimage as N
im=Image.open('/tmp/b/coaster.png');a=np.asarray(im).astype(np.int16);d=(a[...,0]-a[...,2]>9)|(a.sum(2)<420)
d=N.binary_opening(d,iterations=2);l,c=N.label(N.binary_closing(d,iterations=6));sz=N.sum(d,l,range(1,c+1));d=l==1+int(np.argmax(sz));ys,xs=np.nonzero(d);h=cv2.convexHull(np.stack([xs,ys],1).astype(np.int32));m=np.zeros(d.shape,np.uint8);cv2.fillPoly(m,[h],255,cv2.LINE_AA);print(h.min(0),h.max(0),a[20,20],a[-20,-20])
f='/tmp/b/pz/tc.webp'
def ex():
    planks(mat('#b87a48',.55,.12,12),mat('#a86a3a',.55,.12,14),mat('#c48a57',.55,.12,10))
def ex2():
    tiles(.5,['#e4572e','#f2a7b5','#f5f0e4','#4fa59a'],.05,0,lambda i,j:(i*2+j*3)%4 if (i+j)%2 else (i+j*2)%4)
if not os.path.exists(f): T('#4fa59a',ex2,f,'palm',.55)
im=np.asarray(im).astype(np.float32);t=np.asarray(Image.open(f).convert('RGB').resize((1536,2048),Image.LANCZOS)).astype(np.float32);m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),1).astype(np.float32)[...,None]/255
bg=cv2.GaussianBlur(im,(0,0),2).sum(2);sh=np.clip(bg/ (bg[:200].mean()),.0,1);sh=sh**1.6
# a soft shadow of its own, down and to the right
s2=cv2.GaussianBlur(np.roll(np.roll(m[...,0],26,0),18,1),(0,0),20);sh=np.where(m[...,0]>.02,1,sh)*(1-.5*s2)
o=Image.fromarray(np.clip(im*m+t*sh[...,None]*(1-m),0,255).astype('uint8'));P='/home/user/howtopray-instagram/web/label-site/public/sets/puzzle-coaster'
o.resize((1200,1600),Image.LANCZOS).save(P+'.webp',quality=84,method=6);o.resize((600,800),Image.LANCZOS).save(P+'-s.webp',quality=80,method=6)
