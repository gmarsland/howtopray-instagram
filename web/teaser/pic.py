import subprocess,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from cut import *
shape=sys.argv[1];out=sys.argv[2];FF='/vercel/work/node_modules/ffmpeg-static/ffmpeg'
wide=shape=='wide';OW,OH=(1920,1080) if wide else (1080,1920)
PW,PH=(1920,1080) if wide else (1080,1440);PY=0 if wide else 200
BG=(9,16,29);CREAM=(245,240,228);GOLD=(214,182,104)
FD='../f4d/fonts/'
def font(n,s,wg=None):
    f=ImageFont.truetype(FD+n,s)
    if wg:
        try: f.set_variation_by_axes([wg])
        except Exception as e: print(e)
    return f
GEL=lambda s,w=500:font('Gelasio.ttf',s,w);ITA=lambda s:font('Lora-Italic%5Bwght%5D.ttf',s,500);CAR=lambda s:font('Carlito-Bold.ttf',s)
def spaced(d,cx,y,s,f,fill,sp):
    w=sum(d.textlength(c,font=f)+sp for c in s)-sp;x=cx-w/2
    for c in s: d.text((x,y),c,font=f,fill=fill,anchor='lm');x+=d.textlength(c,font=f)+sp
def layer(): 
    im=Image.new('RGBA',(OW,OH),(0,0,0,0));return im,ImageDraw.Draw(im)
def emblem(d,cx,cy,r,col,w):
    k=r/29.0;L=lambda a,b,c,e:d.line([(cx+a*k,cy+b*k),(cx+c*k,cy+e*k)],fill=col,width=w)
    d.ellipse([cx-13*k,cy-13*k,cx+13*k,cy+13*k],outline=col,width=w);L(0,-8,0,8);L(-5,-3,5,-3)
    for a in range(8):
        import math;c,s=math.cos(a*math.pi/4),math.sin(a*math.pi/4);L(c*19,s*19,c*26,s*26)
def card(words):
    im,d=layer();ls=words.split('|');fs=74 if wide else 70;f=GEL(fs,500);lh=fs*1.28;y=OH/2-lh*(len(ls)-1)/2
    if not wide and len(ls)==1 and d.textlength(words,font=f)>OW-120: f=GEL(int(fs*(OW-120)/d.textlength(words,font=f)),500)
    for l in ls: d.text((OW/2,y),l,font=f,fill=CREAM,anchor='mm');y+=lh
    return im
def line(words):
    q,ref=words.split('|');im,d=layer();fs=78 if wide else 82;f=ITA(fs)
    ls=[q] if wide else ['“What do you want','Me to do for you?”'];y=OH/2-fs*.65*(len(ls)-1)-10
    for l in ls: d.text((OW/2,y),l,font=f,fill=CREAM,anchor='mm');y+=fs*1.3
    spaced(d,OW/2,y+(-10 if wide else 0),ref.upper(),CAR(26 if wide else 30),GOLD,5);return im
def end():
    im,d=layer();c=OW/2
    if wide: Y=[250,425,545,680,800,1000];fs=(86,42,46,34)
    else: Y=[560,790,930,1120,1270,1570];fs=(92,46,43,38)
    big=Image.new('RGBA',(OW*2,OH*2),(0,0,0,0));emblem(ImageDraw.Draw(big),c*2,Y[0]*2,(95 if wide else 120)*2,GOLD,7);im.alpha_composite(big.resize((OW,OH),Image.LANCZOS))
    d.text((c,Y[1]),'Jesus is the healer.',font=GEL(fs[0],600),fill=CREAM,anchor='mm')
    d.text((c,Y[2]),'Four short films from the Bible. Free to watch.',font=CAR(fs[1]),fill=CREAM,anchor='mm')
    d.text((c,Y[3]),'HowToPrayForTheSickAndExpectAMiracle.com',font=CAR(fs[2]),fill=GOLD,anchor='mm')
    d.text((c,Y[4]),'Keep seeing your doctor.',font=GEL(fs[3],500),fill=CREAM,anchor='mm')
    spaced(d,c,Y[5],'PICTURES, MUSIC AND VOICES MADE WITH AI',CAR(20 if wide else 23),(150,155,165),3)
    return im
def cap(s):
    sh,d=layer();fs=52 if wide else 54;f=ITA(fs);y=OH-120 if wide else 1470
    im,d2=layer();ls=s.split('|');y-=fs*1.25*(len(ls)-1)
    for l in ls:
        d.text((OW/2,y+3),l,font=f,fill=(0,0,0,235),anchor='mm',stroke_width=5,stroke_fill=(0,0,0,150));d2.text((OW/2,y),l,font=f,fill=(255,255,255,255),anchor='mm');y+=fs*1.25
    sh=sh.filter(ImageFilter.GaussianBlur(7));sh.alpha_composite(im);return sh
tag,d=layer();spaced(d,OW/2,OH-46 if wide else 1590,'FROM THE BIBLE  ·  PICTURES, MUSIC AND VOICES MADE WITH AI',CAR(18 if wide else 22),(235,232,225,190),2.5 if wide else 2)
import json;CAPS=[(cap(s if wide else s.replace('Jesus Christ','|Jesus Christ').replace('have mercy','|have mercy').replace('I touch','I touch|').replace('| ','|').replace(' |','|')),a,b) for s,a,b in json.load(open('caps.json'))]
def over(a,l,k=1.0):
    r,rgb=l;al=(r*k)[...,None];return a*(1-al)+rgb*al
def pre(im): x=np.asarray(im,np.float32);return x[...,3]/255,x[...,:3]
CAPS=[(pre(c),a,b) for c,a,b in CAPS];tag=pre(tag)
yy,xx=np.mgrid[0:PH,0:PW].astype(np.float32);vg=1-.42*np.clip((((xx/PW-.5)/.62)**2+((yy/PH-.5)/.68)**2),0,1)**1.3
vg*=1-.45*np.clip((yy/PH-.74)/.26,0,1);vg=vg[...,None]
enc=subprocess.Popen([FF,'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OW}x{OH}','-r','24','-i','-','-i','mix.wav','-c:v','libx264','-preset','medium','-crf',sys.argv[3] if len(sys.argv)>3 else '17','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
base=np.zeros((OH,OW,3),np.float32)+np.array(BG,np.float32)
n=0
for c in CUT:
    k=c[2]
    if c[0] in('black','card','line','end'):
        l=None if c[0]=='black' else pre({'card':card,'line':line}[c[0]](c[1]) if c[0]!='end' else end())
        for i in range(k):
            fr=base
            if l is not None:
                a={'card':1.0,'line':min(1,(i+1)/6)*min(1,(k-i)/10),'end':min(1,(i+1)/18)*min(1,(k-i)/14)}[c[0]];fr=over(base,l,a)
            enc.stdin.write(np.clip(fr,0,255).astype(np.uint8).tobytes());n+=1
        continue
    f,t,_,y0,s,cx=c;ch=int(1080*s)//2*2;cw=min(1920,int(ch*PW/PH))//2*2;x0=int(min(max(cx*1920-cw/2,0),1920-cw))//2*2
    vf=f'crop={cw}:{ch}:{x0}:{int(1080*y0)//2*2},scale={PW}:{PH}:flags=lanczos,unsharp=5:5:0.45:5:5:0,eq=contrast=1.10:brightness=-0.035:saturation=0.86'
    raw=subprocess.run([FF,'-v','error','-ss',f'{t:.4f}','-i',f'src/{f}.mp4','-frames:v',str(k),'-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    A=np.frombuffer(raw,np.uint8).reshape(-1,PH,PW,3);assert len(A)==k,(c,len(A))
    for i in range(k):
        fr=base.copy();fr[PY:PY+PH]=A[i].astype(np.float32)*vg;fr=over(fr,tag,.85)
        for l,a,b in CAPS:
            if a<=n<b: fr=over(fr,l,min(1,(n-a+1)/3,(b-n)/3))
        enc.stdin.write(np.clip(fr,0,255).astype(np.uint8).tobytes());n+=1
enc.stdin.close();enc.wait();print(out,n)
