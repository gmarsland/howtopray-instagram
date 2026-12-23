"""Make a filmed clip ready for its scene: chosen start and speed, 30 pictures a second (in-between pictures drawn from the movement), the person cut out, and the way the room drifts.
python3 scripts/conform.py <scene> <start second in the clip> <speed>      reads mv/<scene>-p.mp4 (or mv/<scene>.mp4), writes mv/<scene>-c.mp4 and mv/<scene>-c.npz"""
import cv2,numpy as np,sys,os,subprocess,onnxruntime as o
cv2.setNumThreads(2); n,IN,SP=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); W,H=1080,1920; NF=151; NM=82
src=f'mv/{n}-p.mp4' if os.path.exists(f'mv/{n}-p.mp4') else f'mv/{n}.mp4'; c=cv2.VideoCapture(src); fps=c.get(5); fr=[]
while True:
    ok,f=c.read()
    if not ok: break
    fr.append(f if f.shape[1]==W else cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC))
L=len(fr)-1; EXACT=abs(SP*fps-30)<.05                          # at one and a quarter speed every filmed picture is used once: nothing is drawn in between
if EXACT: IN=round(IN*fps)/fps
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); sm=[cv2.cvtColor(cv2.resize(f,(W//3,H//3),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for f in fr]; FL={}
gy,gx=np.mgrid[0:H,0:W].astype(np.float32)
def flow(a,b):
    if (a,b) not in FL: FL.clear() if len(FL)>4 else None; FL[a,b]=cv2.resize(dis.calc(sm[a],sm[b],None),(W,H),interpolation=cv2.INTER_LINEAR)*3
    return FL[a,b]
def at(u):
    x=u*fps; x=abs(round(x) if EXACT else x); x=x if x<=L else max(0,2*L-x); i=int(x); k=x-i
    if plain or k<.06 or i>=L: return fr[min(i,L)]
    if k>.94: return fr[i+1]
    f,b=flow(i,i+1),flow(i+1,i); A=cv2.remap(fr[i],gx-f[...,0]*k,gy-f[...,1]*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); B=cv2.remap(fr[i+1],gx-b[...,0]*(1-k),gy-b[...,1]*(1-k),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); m=cv2.addWeighted(A,1-k,B,k,0)
    d=cv2.dilate((cv2.absdiff(A,B).max(2)>34).astype(np.uint8)*255,np.ones((13,13),np.uint8)); d=cv2.GaussianBlur(cv2.resize(d,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),3); d=cv2.resize(d,(W,H))[...,None]/255.   # where the two guesses disagree (a fast hand), show the filmed picture itself
    return (m*(1-d)+fr[i if k<.5 else i+1]*d).astype(np.uint8)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-threads','2','-c:v','libx264','-preset','veryfast','-crf','11','-g','10','-pix_fmt','yuv420p',f'mv/{n}-c.mp4'],stdin=subprocess.PIPE)
so=o.SessionOptions(); so.intra_op_num_threads=2; s=o.InferenceSession('mt/modnet.onnx',so,providers=['CPUExecutionProvider']); M=[]; B=[]; g0=None; prev=None
for j in range(NF):
    plain=j>=NM; f=at(IN+j/30*SP)                                              # after this the clip is only seen soft, behind the garment
    if not plain: f=cv2.addWeighted(f,1.45,cv2.GaussianBlur(f,(0,0),1.8),-.45,0); p.stdin.write(f.tobytes())
    if j<NM:
        x=((cv2.resize(f,(512,896),interpolation=cv2.INTER_AREA)[...,::-1]/255.-.5)/.5).transpose(2,0,1)[None].astype(np.float32); a=np.clip(s.run(None,{'input':x})[0].squeeze(),0,1); a=a if prev is None else .7*a+.3*prev; prev=a; M.append((a*255).astype(np.uint8))
        g=cv2.cvtColor(cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); T=np.float32([[1,0,0],[0,1,0]])
        if g0 is None: g0=g; mk=cv2.dilate(cv2.resize(a,(540,960)),np.ones((25,25)))<.05; q0=cv2.goodFeaturesToTrack(g,400,.01,9,mask=mk.astype(np.uint8)*255)
        elif q0 is not None and len(q0)>12:
            q,st,_=cv2.calcOpticalFlowPyrLK(g0,g,q0,None,winSize=(31,31),maxLevel=4); q2,st2,_=cv2.calcOpticalFlowPyrLK(g,g0,q,None,winSize=(31,31),maxLevel=4); ok=(st[:,0]>0)&(np.abs(q2-q0).max((1,2))<1)
            if ok.sum()>10:
                R,inl=cv2.estimateAffinePartial2D(q0[ok],q[ok],ransacReprojThreshold=2)
                if R is not None and inl.sum()>8: T=R.astype(np.float32); T[:,2]*=2
        B.append(T)
p.stdin.close(); p.wait(); B=np.array(B); k=np.array([1,2,3,2,1])/9; Bp=np.concatenate([B[:1]]*2+[B]+[B[-1:]]*2); B=sum(k[i]*Bp[i:i+len(B)] for i in range(5)); np.savez_compressed(f'mv/{n}-c.npz',m=np.array(M),b=B); print(n,'ready; the room drifts at most %.0f px'%np.abs(B[:,:,2]).max())
