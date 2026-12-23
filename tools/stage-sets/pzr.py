import sys;sys.path.insert(0,'/tmp/b')
from gift import *
import gift as G
from PIL import Image
import numpy as np
def T(h,ex,out,gobo,az,bump=.2):
    s=base(h,None,'',8,bump);s.render.resolution_x,s.render.resolution_y=900,1200;ex();finish(s,out,None,gobo=gobo,az=az,el=.65)
def daisy(cx,cz,col,s=1,mid='#d6b668',n=6):
    m=mat(col);c=mat(mid)
    for k in range(n): a=k*2*math.pi/n;cyl(cx+.17*s*math.cos(a),-.05-.006*k,cz+.17*s*math.sin(a),.09*s,.05,m,'y')
    ball(cx,-.1,cz,.085*s,c)
def tiles(q,cols,ox=0,oz=0,f=lambda i,j:(i+j),gap=.96):
    M=[mat(c,.4) for c in cols];n=int(3.4/q)+2
    for i in range(n):
        for j in range(int(4.4/q)+2): box(-1.7+i*q+ox,-.02,-.2+j*q+oz,q*gap,.04,q*gap,M[f(i,j)%len(M)],.01)
def field():
    r=random.Random(8)
    for k in range(38):
        x,z=r.uniform(-1.5,1.5),r.choice((r.uniform(0,1.0),r.uniform(3.45,4)))
        if .3<x<1.05 and .3<z<1.05: continue
        daisy(x,z,r.choice(['#f5f0e4','#f5f0e4','#f3d06b']),r.uniform(.3,.5),n=5)
    for k in range(120): 
        x,z=r.uniform(-1.5,1.5),r.uniform(0,4);b=box(x,-.03,z,.02,.03,.13,mat('#4f8450'),.003);b.rotation_euler[1]=r.uniform(-.5,.5)
def herring():
    M=[mat(c,.8,.2,20) for c in('#c9704a','#b85f3c','#d98a5f','#c26a45')];r=random.Random(3)
    for j in range(18):
        for i in range(-1,7): box(-1.6+i*.6+(j%2)*.3,-.02,-.1+j*.26,.58,.04,.24,r.choice(M),.014)
def hosp():
    m=mat('#f5f0e4',.5);box(0,-.02,2,2.86,.04,3.86,mat('#b9d9e6',.35),.09)
    for c in((-1.05,.55,'#f3b33d'),(-.72,.3,'#e4572e'),(-1.12,.2,'#f2a7b5'),(1.15,3.72,'#f5f0e4'),(.85,3.85,'#f3b33d')): daisy(c[0],c[1],c[2],1)
def sun_():
    for k in range(18):
        a=k*math.pi/9;poly([(0,2.4),(4*math.cos(a-.08),2.4+4*math.sin(a-.08)),(4*math.cos(a+.08),2.4+4*math.sin(a+.08))][::-1],-.02,.03,mat('#f7cf6a'))
def shore():
    for i,(c,z) in enumerate((('#f5f0e4',1.18),('#5fb6b0',1.05),('#f5f0e4',.82),('#2f8f95',.70),('#1f6b78',.36))):
        pts=[(-2.4,-1)]+[(-2.4+4.8*t/70,z+.07*math.sin(t/70*math.pi*5+i*.7)) for t in range(71)]+[(2.4,-1)];poly(pts[::-1],-.02-.03*i,.03,mat(c,.7))
J={1:('#6fa069',field,'leaf',.5),2:('#f5f0e4',lambda:tiles(.375,['#f3b33d','#f5f0e4'],.1),'frame',-.5),3:('#dcebf0',hosp,'frame',.6),4:('#8a4a30',herring,'palm',-.55),5:('#f3b33d',sun_,'leaf',-.6),6:('#ecd2a4',shore,'palm',.5)}
W=Image.new('RGB',(1980,440))
for i,(h,ex,gb,az) in J.items():
    f=f'/tmp/b/pz/t{i}.webp'
    if not os.path.exists(f): T(h,ex,f,gb,az)
    im=np.asarray(Image.open(f'/tmp/b/pz{i}.png').convert('RGB')).astype(np.float32);m=np.asarray(Image.open(f'/tmp/b/pzm{i}.png')).astype(np.float32)[...,None]/255
    t=np.asarray(Image.open(f).convert('RGB').resize((1500,2000),Image.LANCZOS)).astype(np.float32)
    yy,xx=np.mgrid[0:2000,0:1500];k=((xx*1500+yy*2000)/(1500**2+2000**2))[...,None];bg=np.array([248,244,234.])*(1-k)+np.array([230,220,196.])*k
    import cv2
    sh=np.clip(im.sum(2)/bg.sum(2),0,1);sh=np.where(m[...,0]>.02,np.nan,sh);w=(~np.isnan(sh)).astype(np.float32);s0=np.nan_to_num(sh).astype(np.float32);sh=cv2.GaussianBlur(s0,(0,0),4)/np.maximum(cv2.GaussianBlur(w,(0,0),4),1e-3);sh=np.where(cv2.GaussianBlur(w,(0,0),4)<.02,.6,sh);sh=np.clip(sh/.97,.35,1)[...,None]
    o=im*m+t*sh*(1-m);o=Image.fromarray(np.clip(o,0,255).astype('uint8'));o.save(f'/tmp/b/pz/p{i}.png');W.paste(o.resize((330,440)),((i-1)*330,0))
W.save('/tmp/b/c.jpg')
