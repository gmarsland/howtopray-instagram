# what is seen through the glass: x -0.6..1.4 m, z 0.9..1.9 m, 1400 px per metre. Painted once for the night and once for the morning.
import numpy as np, cv2
P=1400; W,H=int(2.0*P),int(1.0*P); X=lambda x:(x+.6)*P; Z=lambda z:(1.9-z)*P
rng=np.random.default_rng(100); xs=np.arange(W)/P-.6
far=1.178+.022*np.sin(xs*4.1+.6)+.010*np.sin(xs*9.7)                       # the far hills
near=1.128+.030*np.cos((xs-.30)*5.2)+.004*np.sin(xs*17)                     # the hill of the shepherd
def grad(stops):
    z=1.9-np.arange(H)/P; o=np.zeros((H,W,3),np.float32); s=sorted(stops)
    for c in range(3): o[...,c]=np.interp(z,[a for a,_ in s],[int(h[1+2*c:3+2*c],16) for _,h in s])[:,None]
    return o
def fill(im,line,c,fade=None):
    zz=(1.9-np.arange(H)/P)[:,None]; a=np.clip((line[None]-zz)*P+.5,0,1)[...,None]; return im*(1-a)+np.array([int(c[i:i+2],16) for i in (1,3,5)],np.float32)*a
def dot(im,x,z,r,c,a=1):
    cx,cy=X(x),Z(z); R=int(r*5)+3; x0,y0=int(cx)-R,int(cy)-R; yy,xx=np.mgrid[y0:y0+2*R,x0:x0+2*R]; g=np.clip(r+.5-np.hypot(xx-cx,yy-cy),0,1)[...,None]*a
    if 0<=y0 and y0+2*R<H and 0<=x0 and x0+2*R<W: im[y0:y0+2*R,x0:x0+2*R]=im[y0:y0+2*R,x0:x0+2*R]*(1-g)+np.array(c,np.float32)*g
FOLD=(.225,.262)                                                          # the fold: a low wall on the hill, its gate open to the right
hz=lambda x:float(np.interp(x,xs,near))
flock=[]
while len(flock)<99:
    x=FOLD[0]-.118+.236*rng.random(); d=rng.random(); z=hz(x)-.010-.046*d
    if all(abs(x-a)>.0105 or abs(z-b)>.0065 for a,b in flock) or rng.random()<.02: flock.append((x,z))
flock.sort(key=lambda p:-p[1])
def sheep(im,x,z,body,legs,s=1):
    for q in (-.0022,.0022): dot(im,x+q*s,z-.0026*s,1.0*s,legs)
    for q in (-.0024,0,.0024): dot(im,x+q*s,z,3.0*s,body)
    dot(im,x+.0046*s,z+.0008*s,1.6*s,legs)
def scene(kind):
    n=kind=='night'
    im=grad([(1.9,'#050c20'),(1.5,'#0a1836'),(1.28,'#142a55'),(1.16,'#31406e')] if n else [(1.9,'#7ea3d6'),(1.5,'#a9c0e2'),(1.3,'#f0d5bf'),(1.18,'#ffd894')])
    if n:
        for i in range(150):
            x,z=-.6+2*rng.random(),1.2+.7*rng.random()**.8; b=rng.random()**2; dot(im,x,z,1.0+1.7*b,(225,232,255),.35+.65*b)
    else:
        yy,xx=np.mgrid[0:H,0:W]; d=np.hypot(xx-X(.47),yy-Z(1.215))/P; im+=np.exp(-(d/.16)**2)[...,None]*np.array([70,52,18]); im+=np.exp(-(d/.032)**6)[...,None]*np.array([90,90,90])
    im=fill(im,far,'#101f40' if n else '#93a3ad'); im=fill(im,near,'#0a1630' if n else '#6f8a5c')
    if not n:                                                              # light on the top of the hill
        zz=(1.9-np.arange(H)/P)[:,None]; e=np.exp(-np.clip(near[None]-zz,0,9)/.012)*(zz<near[None]); im+=e[...,None]*np.array([70,55,10])
    # the wall of the fold
    for x in np.arange(FOLD[0]-.128,FOLD[0]+.130,.0052):
        for q in range(2): dot(im,x+(q%2)*.0026,hz(x)-.064+q*.0036,2.6,(26,38,66) if n else (150,140,124)); 
    for x,z in flock: sheep(im,x,z,(66,80,116) if n else (247,240,226),(16,26,50) if n else (70,62,56))
    # the little house of the shepherd, right of the fold; its window is lit by the film when he is home
    hx=.505; hb=hz(hx)-.004; q=lambda pts,c:cv2.fillPoly(im,[np.array([[X(a)*8,Z(b)*8] for a,b in pts],np.int32)],c,cv2.LINE_AA,3)
    q([(hx-.030,hb-.01),(hx+.030,hb-.01),(hx+.030,hb+.028),(hx-.030,hb+.028)],(18,28,54) if n else (226,214,192)); q([(hx-.036,hb+.027),(hx+.036,hb+.027),(hx+.022,hb+.048),(hx-.022,hb+.048)],(11,18,38) if n else (152,104,78))
    if not n:
        q([(hx-.009,hb+.006),(hx+.009,hb+.006),(hx+.009,hb+.021),(hx-.009,hb+.021)],(96,86,84))
        # he stands at the gate, seen from behind, the hundredth on his shoulders
        px=.375; pb=hz(px)-.030; q([(px-.0065,pb),(px+.0065,pb),(px+.0042,pb+.024),(px-.0042,pb+.024)],(122,84,58)); dot(im,px,pb+.0275,3.6,(92,66,48))
        for d in np.linspace(-.0075,.0075,7): dot(im,px+d,pb+.0225+.0008*np.cos(d*300),3.1,(250,244,230))
        dot(im,px+.0105,pb+.0235,1.9,(70,62,56)); cv2.line(im,(int(X(px+.011)*8),int(Z(pb-.001)*8)),(int(X(px+.012)*8),int(Z(pb+.034)*8)),(92,66,48),2,cv2.LINE_AA,3)
    im=np.clip(im+rng.normal(0,.6,(H,W,1)),0,255).astype(np.uint8); cv2.imwrite(f'/tmp/w/bf/tex/sky-{kind}.png',im[...,::-1]); return im
a,b=scene('night'),scene('morning'); s=lambda i:i[int(Z(1.40)):int(Z(1.02)),int(X(.0)):int(X(.75))][...,::-1]
cv2.imwrite('/tmp/w/look.jpg',np.vstack([s(a),s(b)]))
