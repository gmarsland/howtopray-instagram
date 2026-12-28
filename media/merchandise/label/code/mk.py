import segno,zxingcpp,sys
from PIL import Image,ImageDraw,ImageFont
import numpy as np
Image.MAX_IMAGE_PIXELS=None
S='/tmp/w/qr/src/';O='/tmp/w/qr/out/'
W='https://howtoprayforthesickandexpectamiracle.com/wear';F='https://howtoprayforthesickandexpectamiracle.com/finished'
SW='HTTPS://JESUSISTHEHEALER.SHOP/W';SF='HTTPS://JESUSISTHEHEALER.SHOP/F'
NAVY=(19,35,63);CREAM=(245,240,228)
import subprocess
FONT=subprocess.run("fc-list | grep -i 'carlito' | grep -i 'bold' | grep -vi italic | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip()
def mat(u,err): return np.array([[bool(c) for c in r] for r in segno.make(u,error=err,boost_error=True,micro=False).matrix])
def panel(w,u,err='m',words=True,q=3,fg=NAVY,bg=CREAM):
  m=mat(u,err);n=len(m);k=w//(n+2*q);c=k*n;pad=(w-c)//2
  h=pad+c+(int(w*.155) if words else pad)
  im=Image.new('RGB',(w,h),bg)
  im.paste(Image.fromarray(np.where(np.kron(m,np.ones((k,k),bool))[...,None],np.uint8(fg),np.uint8(bg)).astype('uint8')),(pad,pad))
  if words:
    f=ImageFont.truetype(FONT,int(w*.075));d=ImageDraw.Draw(im);t='SCAN ME';sp=w*.018;L=sum(d.textlength(c,font=f)+sp for c in t)-sp;x=(w-L)/2;y=pad+c+(h-pad-c)*.42
    for ch in t:d.text((x,y),ch,font=f,fill=fg,anchor='lm');x+=d.textlength(ch,font=f)+sp
  return im
def rd(im):
  t=im.convert('RGB').copy();t.thumbnail((1800,1800))
  try:return [x.text for x in zxingcpp.read_barcodes(t,formats=zxingcpp.BarcodeFormat.QRCode)]
  except Exception:return []
def save(im,n,**k):
  im.save(O+n,**k);r=rd(im);print(n,im.size,r or 'NOT READ AT 1800');return im
def add(src,n,w,cx,y,u,**k):
  im=Image.open(S+src);p=panel(w,u,**k)
  if im.mode=='RGBA': p=p.convert('RGBA')
  im.paste(p,(cx-w//2,y));kw={'quality':94,'subsampling':0} if n.endswith('jpg') else {}
  if im.info.get('icc_profile'):kw['icc_profile']=im.info['icc_profile']
  if im.info.get('dpi'):kw['dpi']=im.info['dpi']
  return save(im,n,**kw)
if __name__=='__main__':
  for a in ('1-john-4-19','exodus-15-26','mark-1-40-41','psalm-103-2-3'): add(f'poster-{a}-18x24.png',f'poster-{a}-18x24-code.png',780,2700,6000,W)
  im=Image.open(S+'phone-case-navy-2000x3600.png').convert('RGB');b=im.crop((0,1100,2000,2950));im.paste(im.crop((0,0,2000,30)).resize((2000,1850)),(0,1100));im.paste(b,(0,880));im.paste(panel(600,W),(700,2760));save(im,'phone-case-navy-2000x3600-code.png')
  im=Image.open(S+'journal-cover-4.33x7.26.png').convert('RGBA');t=im.crop((0,0,1299,1330));n=Image.new('RGBA',im.size,(0,0,0,0));n.paste(t,(0,-170));n.paste(im.crop((0,1540,1299,2178)),(0,1580));p=panel(400,SW).convert('RGBA');n.paste(p,(1299//2-200,1125));save(n,'journal-cover-4.33x7.26-code.png')
  add('blanket-knit-40x56.png','blanket-knit-40x56-code.png',840,2000,4600,SW,words=False,q=2)
  add('hem.png','hem-code.png',1080,2000,420,SW,words=False,q=2)
  add('cushion-storm.jpg','cushion-storm-code.jpg',900,2850,3820,W)
  add('bowl.jpg','bowl-code.jpg',560,3690,370,SW)
  add('mat.jpg','mat-code.jpg',960,3600,3250,W)
  add('sign.jpg','sign-code.jpg',960,6300,3960,W)
  add('puzzle-sheep.jpg','puzzle-sheep-code.jpg',900,820,330,F)
  add('puzzle-sight.jpg','puzzle-sight-code.jpg',900,820,4700,F)
  add('puzzle-map.jpg','puzzle-map-code.jpg',640,1180,290,SF)
  add('puzzle-mark.jpg','puzzle-mark-code.jpg',352,7480,5640,SF,words=False,q=2)
