import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
import math
W=Image.new('RGB',(6*330,440+300))
for i in range(1,7):
    im=Image.open(f'pz{i}.png').convert('RGB');a=np.asarray(im).astype(np.int16);d=(a[...,2]-a[...,0]>8)&(a.sum(2)<330)
    # top edge of the board, from navy near both ends
    pts=[]
    for x in list(range(130,260,3))+list(range(1240,1370,3)):
        ys=np.flatnonzero(d[250:700,x]);pts.append((x,250+ys[0]) if len(ys) else None)
    P=np.array([p for p in pts if p]);k,c=np.polyfit(P[:,0],P[:,1],1)
    for _ in range(4):
        r=np.abs(P[:,1]-k*P[:,0]-c);P2=P[r<=max(2,np.median(r)*2)];k,c=np.polyfit(P2[:,0],P2[:,1],1)
    t=math.atan(k);dist=(k*750+c-840)*math.cos(t);h=-dist
    R=lambda x,y:(750+x*math.cos(t)-y*math.sin(t),840+x*math.sin(t)+y*math.cos(t))
    q=[R(-665,-h),R(665,-h),R(665,h),R(-665,h)]
    print(i,round(t,4),round(h,1),len(P2),len(P))
    m=Image.new('L',(3000,4000));ImageDraw.Draw(m).polygon([(2*x+1,2*y+1) for x,y in q],fill=255);m=np.asarray(m.resize((1500,2000),Image.LANCZOS)).copy()
    # loose piece: whatever is not cream in shadow. Cream times a shadow keeps its proportions; the piece does not.
    s=a[1400:1960,800:1400].astype(float);bg=np.array([233,226,208.]);lum=s.sum(2)/bg.sum();ch=np.abs(s-lum[...,None]*bg).max(2)
    n=(ch>14);n=N.binary_closing(n,iterations=7);n=N.binary_fill_holes(n);n=N.binary_opening(n,iterations=3);l,c0=N.label(n);sz=N.sum(n,l,range(1,c0+1));n=l==1+int(np.argmax(sz))
    n=N.gaussian_filter(n.astype(float),1.1);m[1400:1960,800:1400]=np.maximum(m[1400:1960,800:1400],(np.clip((n-.35)/.4,0,1)*255).astype('uint8'))
    Image.fromarray(m).save(f'pzm{i}.png')
    o=Image.composite(im,Image.new('RGB',im.size,'#e4572e'),Image.fromarray(m));W.paste(o.resize((330,440)),((i-1)*330,0));W.paste(o.crop((850,1450,1350,1900)).resize((330,300)),((i-1)*330,440))
W.save('c.jpg')
