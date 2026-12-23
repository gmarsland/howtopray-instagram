"""checks on a finished film: size, frames, sound, the code read from the film itself, and flashes"""
import sys,cv2,numpy as np,subprocess,json,collections
def check(f):
    c=cv2.VideoCapture(f); n=int(c.get(7)); fps=c.get(5); D=cv2.QRCodeDetector(); A=cv2.QRCodeDetectorAruco(); got=collections.Counter(); L=[]; j=0
    while True:
        ok,im=c.read()
        if not ok: break
        s=j//150+1
        if j%150 in (92,98,104,108,110,112) or (j%150)>=88 and j%6==0:
            for d,q in ((D,im),(A,im),(A,cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))):
                try: t=d.detectAndDecode(q)[0]
                except cv2.error: t=''
                if t: got[(s,t)]+=1; break
        L.append(cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(36,64),interpolation=cv2.INTER_AREA).astype(float)/255); j+=1
    L=np.array(L)**2.2; F=0; worst=0           # a flash: a swing of a tenth in brightness and back over a quarter of the screen
    d=np.diff(L,axis=0); big=[]                 # count swings in any second
    ref=L[0].copy(); sign=np.zeros(L[0].shape); ev=np.zeros(L.shape,bool); lo=L[0].copy(); hi=L[0].copy()
    for i in range(1,len(L)):
        x=L[i]; up=(x-lo>.1)&(sign<=0); dn=(hi-x>.1)&(sign>=0); ev[i]=up|dn; sign[up]=1; sign[dn]=-1; hi=np.where(up,x,np.maximum(hi,x)); lo=np.where(dn,x,np.minimum(lo,x)); hi=np.where(dn,x,hi); lo=np.where(up,x,lo)
    w=max(((np.array([ev[i:i+int(fps)].sum(0)]).squeeze()>=7).mean()) for i in range(0,max(1,len(L)-int(fps)+1),3))
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    g=lambda k:[l.split()[1] for l in r.splitlines() if l.strip().startswith(k)][-1:] 
    print(f.split('/')[-1],f'{n} frames {n/fps:.2f}s',f'{int(c.get(3))}x{int(c.get(4))}','loud',g('I:'),'peak',g('Peak:'),'| part of picture with more than 3 flashes in a second: %.3f'%w,'|',{f'{k[0]}:{k[1][-30:]}':v for k,v in got.items()})
for f in sys.argv[1:]: check(f)
