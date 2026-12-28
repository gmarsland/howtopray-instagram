from mk import *
import cv2
def poster(a,up,lo,hi):
  im=Image.open(S+f'poster-{a}-18x24.png').convert('RGB');bg=im.getpixel((2700,600));box=(400,lo-40,5000,hi+40);c=im.crop(box);im.paste(bg,box);im.paste(c,(400,lo-40-up))
  light=sum(bg)>500;w=1200;p=panel(w,W) if not light else panel(w,W,fg=CREAM,bg=NAVY)
  if light:p=panel(w,W,bg=bg)
  y=hi-up+230;im.paste(p,(2700-w//2,y));print(y+p.size[1]);save(im,f'poster-{a}-18x24-code.png',dpi=(300,300))
poster('1-john-4-19',800,1786,5439);poster('exodus-15-26',850,1363,5862);poster('mark-1-40-41',800,1655,5569);poster('psalm-103-2-3',850,1377,5848)
add('sign.jpg','sign-code.jpg',820,6300,4120,W)
im=Image.open(S+'journal-cover-4.33x7.26.png').convert('RGBA');n=Image.new('RGBA',im.size,(0,0,0,0));n.paste(im.crop((0,0,1299,1330)),(0,-170));n.paste(im.crop((0,1540,1299,2178)),(0,1640));n.paste(panel(400,SW).convert('RGBA'),(450,1160));save(n,'journal-cover-4.33x7.26-code.png')
# stitched: light squares only, cloth is the dark
def stitch(k,q=2,col=CREAM):
  m=mat(SW,'m');n=len(m);g=np.zeros((n+2*q,)*2,bool);g[q:-q,q:-q]=m;L=np.kron(~g,np.ones((k,k),bool));a=np.zeros(L.shape+(4,),'uint8');a[L]=col+(255,);return Image.fromarray(a),n+2*q
im,n=stitch(24);im.save(O+'code-stitch-navy.png',dpi=(300,300));print('stitch',n,im.size,mat(SW,'m').shape)
im2=Image.new('RGB',im.size,NAVY);im2.paste(im,mask=im);print(rd(im2))
# simulate thread: jitter, bleed, fabric; module mm = size/n
rng=np.random.default_rng(1)
for inch in (1.5,1.75,2.0,2.25):
  mm=inch*25.4/n;px=12.;s=int(inch*25.4*px);base=np.asarray(im2.resize((s,s),Image.NEAREST).convert('L')).astype('f4');ok=0
  for t in range(40):
    dx=cv2.GaussianBlur(rng.normal(size=(s,s)).astype('f4'),(0,0),4)*4*px*.18*2;dy=cv2.GaussianBlur(rng.normal(size=(s,s)).astype('f4'),(0,0),4)*4*px*.18*2
    yy,xx=np.mgrid[:s,:s].astype('f4');b=cv2.remap(base,xx+dx,yy+dy,cv2.INTER_LINEAR);b=cv2.dilate(b,np.ones((5,5)))  # .2mm pull
    b=cv2.GaussianBlur(b,(0,0),px*.3)+rng.normal(size=b.shape)*14
    c=np.linspace(-1,1,s,dtype='f4')*.35;b=cv2.remap(b,(np.sin(c)/np.sin(.35)*s/2+s/2)[None].repeat(s,0),yy,cv2.INTER_LINEAR)
    b=cv2.copyMakeBorder(cv2.resize(b,(260,260),interpolation=cv2.INTER_AREA),40,40,40,40,cv2.BORDER_CONSTANT,value=35)
    ok+=bool(zxingcpp.read_barcodes(np.clip(b,0,255).astype('uint8'),formats=zxingcpp.BarcodeFormat.QRCode))
  print(inch,'in module mm',round(mm,2),'read',ok,'/40')
# beanie patch 5x1.75 : words left, code right (1.7in)
b=Image.new('RGBA',(1500,525),(0,0,0,0));s=Image.open(S+'beanie-front-5x1.75.png').convert('RGBA');bb=s.getbbox();w=s.crop(bb);w=w.resize((930,int(w.size[1]*930/w.size[0])),Image.LANCZOS);b.paste(w,(10,(525-w.size[1])//2));c,_=stitch(18);b.paste(c,(1500-c.size[0]-2,1));save_=Image.new('RGB',b.size,NAVY);save_.paste(b,mask=b);print('beanie',rd(save_),c.size);b.save(O+'beanie-front-5x1.75-code.png',dpi=(300,300))
