"""Upright clip from an episode, for the Facebook Page: gold line picture, the words lighting as they are spoken.
   python3 clip.py NAME [stills t1,t2]    the list is CLIPS below. The two voices are AI, so never Instagram or YouTube Shorts."""
import sys,re,subprocess,io
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import render as R,words
W,H,FPS=1080,1920,24
CLIPS={ # name: episode, from, to, question, line under it, [(second in the clip, picture)]
 'fault':(5,240.80,287.40,'Is it my fault I am still sick?','',[(0,'people'),(9.5,'hand'),(27,'heart')]),
 'unbelief':(2,234.18,287.00,'How do I pray for my child when I am frightened?','Mark 9: a father brings his son to Jesus',[(0,'flame'),(22,'cloud'),(38,'kneel')]),
 'willing':(1,419.82,473.50,'Does God want me well?','Mark 1: a man with leprosy comes to Jesus',[(0,'road'),(11,'coin'),(25,'hand')]),
 'words':(3,122.13,156.63,'What do I say when I pray for someone I love?','',[(0,'voice'),(12.5,'table'),(24,'heart')]),
 'loud':(20,608.30,649.14,'Do I have to pray loudly?','',[(0,'fire'),(20,'voice'),(32,'crown')]),
 'nobody':(11,305.90,323.94,'What if nobody has asked Jesus yet?','Luke 7: a widow at the gate of Nain',[(0,'gate'),(11,'heart')]),
}
AI='The two voices are made with artificial intelligence,<br>from the book by Graham Marsland. Keep seeing your doctor.'
TX,TY,TW,TH=100,1040,880,410
def main(name):
    n,A,B,q,sub,pics=CLIPS[name];LEN=B-A+.35;END=3.6;DUR=LEN+END
    _,wd=words.join(n);wd=[[w[0]-A,w[1]-A,w[2]] for w in wd if A-.05<=w[0]<B-.05]
    if wd[0][2][0].islower(): wd[0][2]=wd[0][2].capitalize()
    fnt=ImageFont.truetype(R.F+'Gelasio-Regular.ttf',58);sp=fnt.getlength(' ')
    def lay(ws):
        L=[[]];x=0
        for w in ws:
            a=fnt.getlength(w[2])
            if x and x+a>TW: L.append([]);x=0
            L[-1].append((x,a,w));x+=a+sp
        return L
    pages=[];cur=[];S=[];c=[]
    for w in wd:
        c.append(w)
        if re.search(r'[.?!:]["”’]?$',w[2]): S.append(c);c=[]
    if c:S.append(c)
    for st in S:
        if cur and len(lay(cur+st))>4: pages.append(cur);cur=[]
        while len(lay(st))>4:
            k=max(i for i in range(1,len(st)) if len(lay(st[:i]))<=4);cm=[i+1 for i in range(k//2,k) if st[i][2][-1]==','];k=cm[-1] if cm else min(k,len(st)-5)
            pages.append(st[:k]);st=st[k:]
        cur=cur+st
    pages.append(cur)
    def draw(pg):
        L=lay(pg);lh=88;y0=(TH-lh*len(L))//2//2*2;ims=[]
        for col in ('#51607a',R.CREAM):
            im=Image.new('RGB',(TW+40,TH),R.NAVY);d=ImageDraw.Draw(im)
            for i,l in enumerate(L):
                for x,a,w in l:d.text((x,y0+i*lh),w[2],font=fnt,fill=col)
            ims.append(R.yuv(im))
        return ims,[(w[0],max(0,int(x)//2*2-2),min(TW+40,(int(x+a)+5)//2*2),y0+i*lh,min(TH,y0+i*lh+lh)) for i,l in enumerate(L) for x,a,w in l]
    emb=lambda s:f'<svg width={s} height={s} viewBox="0 0 64 64" style="color:{R.GOLD}">{R.EMB}</svg>'
    frame='<div class=fr></div><div class=fr2></div>'
    ai=f'<div style="position:absolute;left:80px;right:80px;top:1482px;text-align:center;font-size:31px;line-height:1.35;color:{R.CREAM};opacity:.85">{AI}</div>'
    with R.Shots() as s:
        s.pg.set_viewport_size({'width':W,'height':H})
        s.html(f'{frame}<div style="position:absolute;left:80px;right:80px;top:110px;height:270px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">{emb(64)}<div style="font:{60 if len(q)<34 else 54}px/1.16 Gelasio;color:{R.GOLD};text-wrap:balance;margin-top:18px">{q}</div>'+(f'<div style="font-size:33px;margin-top:14px;opacity:.85">{sub}</div>' if sub else '')+f'</div>{ai}',W,H);bg=R.yuv(s.png())
        s.html(f'{frame}<div style="position:absolute;left:90px;right:90px;top:420px;height:900px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">{emb(150)}<div style="font:76px/1.15 Gelasio;margin:44px 0 20px">Hear the rest, free</div><div style="font:italic 44px/1.3 Gelasio;color:{R.GOLD}">24 questions, one at a time</div><div style="width:110px;height:2px;background:{R.GOLD};margin:44px 0"></div><div style="font-size:47px;line-height:1.35;font-weight:700">HowToPrayForTheSick<br>AndExpectAMiracle.com/podcast</div></div>{ai}',W,H);end=R.yuv(s.png())
        MO=[(t,R.motif(s,k)) for t,k in pics]
    nav=R.yuv(Image.new('RGB',(W,H),R.NAVY));LS=R.LS;LX,LY=(W-LS)//2,390
    cut=lambda im,x,y,w,h:[im[0][y:y+h,x:x+w],im[1][y//2:(y+h)//2,x//2:(x+w)//2],im[2][y//2:(y+h)//2,x//2:(x+w)//2]]
    G=[p.copy() for p in bg]
    def put(im,x,y):
        h,w=im[0].shape;G[0][y:y+h,x:x+w]=im[0];G[1][y//2:(y+h)//2,x//2:(x+w)//2]=im[1];G[2][y//2:(y+h)//2,x//2:(x+w)//2]=im[2]
    want=[float(x) for x in sys.argv[3].split(',')] if 'stills' in sys.argv else None
    out=f'clips/{name}.mp4'
    if not want:
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r',str(FPS),'-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-i','-','-ss',str(A-.08),'-t',str(LEN+.08),'-i',f'{R.SRC}/media/audio/episode-{n:02d}.mp3','-af',f'afade=t=in:d=0.06,afade=t=out:st={LEN-.3}:d=0.3,apad=whole_dur={DUR}','-c:v','libx264','-preset','medium','-crf','22','-tune','animation','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-t',str(DUR),'-movflags','+faststart',out],stdin=subprocess.PIPE)
    pt=[max(0,p[0][0]-.12) for p in pages];pt[0]=0;pj=-1;snap=None;base=cut(nav,0,0,TW+40,TH);nl=cut(nav,0,0,LS,LS)
    for f in range(int(DUR*FPS)):
        t=f/FPS
        if t<LEN:
            i=max(i for i in range(len(MO)) if MO[i][0]<=t);fr=MO[i][1];e=t-MO[i][0]
            if i and e<.35: put(R.mix(MO[i-1][1][-1],nl,e/.35),LX,LY)
            else:
                e-=.35 if i else -1.6     # the first picture is already half drawn on the first frame, so the still is not empty
                put(fr[min(len(fr)-1,int(e/2.2*(len(fr)-1)))],LX,LY)
            j=max(i for i in range(len(pages)) if pt[i]<=t)
            if j!=pj:(dim,lit),box=draw(pages[j]);pj=j
            a=(t-pt[j])/.2;put(R.mix(base,dim,min(1,a)) if j and a<1 else dim,TX-20,TY)
            for w0,x0,x1,y0,y1 in box:
                if t>=w0-.02: put(R.mix(cut(dim,x0,y0,x1-x0,y1-y0),cut(lit,x0,y0,x1-x0,y1-y0),min(1,(t-w0+.02)/.16)),TX-20+x0,TY+y0)
        else:
            if snap is None: snap=[p.copy() for p in G]
            put(R.mix(snap,end,min(1,(t-LEN)/.5)),0,0)
        if want:
            for x in want:
                if int(x*FPS)==f:
                    b=b''.join(p.tobytes() for p in G);subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-colorspace','bt709','-color_range','tv','-i','-','-frames:v','1','-vf','scale=400:-1',f'chk/clip-{name}-{x}.png'],input=b)
        else: ff.stdin.write(b''.join(p.tobytes() for p in G))
    if not want: ff.stdin.close();ff.wait()
    print(name,round(DUR,1),[' '.join(w[2] for w in p) for p in pages])
if __name__=='__main__': main(sys.argv[1])
