"""a guide in which the words are really sung: each word is spoken by an open voice (Kokoro, Apache 2.0), then given the length and the note of the tune (WORLD).
sing.py <out.wav> <order json> [sung level]"""
import sys,json,re,numpy as np,soundfile as sf,pyworld as pw,os,pickle,librosa
sys.path.insert(0,'/home/user/ace/sing'); src=open('/home/user/ace/guide/guide4.py').read(); order=json.loads(sys.argv[2]); lev=float(sys.argv[3]) if len(sys.argv)>3 else 1.
# the band alone, from the written tune (its hummed voices are turned down)
code=src.replace("6:(0,54,127,64)","6:(0,54,%d,64)"%30).replace("7:(0,66,40,64)","7:(0,66,0,64)").replace("8:(0,52,122,64)","8:(0,52,30,64)").replace("10:(0,53,90,64)","10:(0,53,20,64)")
argv=sys.argv; sys.argv=['guide3.py',argv[1]+'.band.wav',argv[2]]; g={'__name__':'__main__'}; exec(compile(code,'guide3','exec'),g); sys.argv=argv
PAIRS=g['PAIRS']; INTRO=g['INTRO']; B=60/96; SR=24000
JOIN=[('cor','ner'),('a','wake'),('sit','ting'),('ev','er'),('nev','er'),('be','hind'),('some','bo','dy'),('je','sus'),('heal','er'),('gon','na'),('a','gain'),('fright','ened'),('a','ny','way'),('ev','ry','bo','dy'),('ev','ry','where'),('com','ing'),('loud','er')]
SAY={'gonna':'gunna','anyway':'anyway','evrybody':'everybody','evrywhere':'everywhere'}
def words(l):
    out=[];i=0
    while i<len(l):
        for j in sorted(JOIN,key=len,reverse=True):
            if tuple(re.sub(r"[^a-z']",'',x[0].lower()) for x in l[i:i+len(j)])==j: out.append((''.join(re.sub(r"[^a-zA-Z']",'',x[0]) for x in l[i:i+len(j)]),l[i:i+len(j)])); i+=len(j); break
        else: out.append((re.sub(r"[^a-zA-Z']",'',l[i][0]),[l[i]])); i+=1
    return out
C='/home/user/ace/sing/words.pkl'; W=pickle.load(open(C,'rb')) if os.path.exists(C) else {}; K=None
def spoken(w,v):
    global K
    if (w,v) not in W:
        if K is None: from kokoro_onnx import Kokoro; K=Kokoro('/home/user/ace/sing/kokoro-v1.0.onnx','/home/user/ace/sing/voices-v1.0.bin')
        t=SAY.get(w.lower(),w.lower()); t='I' if t=='i' else "I'm" if t=="i'm" else t; x,sr=K.create(t+'!',voice=v,speed=.8,lang='en-us'); x,_=librosa.effects.trim(x,top_db=32,frame_length=512,hop_length=64); x=x.astype(np.float64)
        f0,tt=pw.harvest(x,sr,frame_period=5.); W[(w,v)]=(f0,pw.cheaptrick(x,f0,tt,sr),pw.d4c(x,f0,tt,sr))
    return W[(w,v)]
def note(w,v,syl,dk,rng):
    """syl: [(piece, beat, length, key)] ; returns the sung word and its start in beats"""
    f0,sp,ap=spoken(w,v); n=len(f0); b0=syl[0][1]; ends=[s[1]-b0 for s in syl[1:]]+[syl[-1][1]+min(syl[-1][2],1.5)-b0]; m=int(ends[-1]*B/.005); t=np.arange(m)*.005/B
    a=np.interp(t,[0]+ends,np.linspace(0,1,len(syl)+1)); 
    if len(syl)==1:                                    # hold the vowel, keep the consonants quick
        d=m*.005; k=n*.005; c=min(.10,k*.28); r=min(.12,k*.25); s=np.arange(m)*.005; a=np.interp(s,[0,c,max(c+.01,d-r),d],[0,c/k,1-r/k,1])
    i=np.clip(a*(n-1),0,n-1); lo=i.astype(int); hi=np.minimum(lo+1,n-1); q=(i-lo)[:,None]; S=np.exp(np.log(sp[lo]+1e-16)*(1-q)+np.log(sp[hi]+1e-16)*q); A=ap[lo]*(1-q)+ap[hi]*q; vo=f0[lo]>0
    k=np.array([syl[max(0,sum(x>=e for e in ends[:-1]))][3] if len(syl)>1 else syl[0][3] for x in t],float)+dk; k=np.convolve(np.pad(k,8,'edge'),np.ones(17)/17,'valid'); vib=.28*np.sin(2*np.pi*5.6*t*B+rng.uniform(0,6))*np.clip((t*B-.25)/.2,0,1); F=440*2**((k+vib+rng.normal(0,.05)-69)/12)*vo
    y=pw.synthesize(F,S.copy(order='C'),A.copy(order='C'),24000,5.); e=np.minimum(1,np.minimum(np.arange(len(y))/120,(len(y)-np.arange(len(y)))/700)); y=y*e; r=np.sqrt((y**2).mean())+1e-6; return y/r*.12,b0
band,sr=sf.read(argv[1]+'.band.wav'); L=int(len(band)/sr*SR)+SR; lead=np.zeros(L); ch=np.zeros((L,2)); rng=np.random.default_rng(1)
def put(z,y,t,g):
    i=int(t*SR); 
    if i<0: y=y[-i:]; i=0
    y=y[:L-i]; 
    if z.ndim==1: z[i:i+len(y)]+=y*g
    else: z[i:i+len(y)]+=y[:,None]*np.array(g)
F5,D5,C5,G5,A5=77,74,72,79,81; H={F5:-5,D5:-4,C5:-3,G5:-3,A5:-4}
for n_,p in enumerate(order):
    o=(INTRO+8*n_); q,a=PAIRS[p]
    for w,s in words(q):
        y,b=note(w,'af_bella',s,-5,rng); put(lead,y,(o+b)*B-.03,1.); y,b=note(w,'af_heart',s,-5,rng); put(lead,y,(o+b)*B-.02,.35)
    for w,s in words(a):
        for v,dk,h,g in (('af_heart',-5,0,(.5,.3)),('af_bella',-5,0,(.3,.5)),('af_nicole' if 0 else 'bf_emma',-5,1,(.4,.2)),('am_michael',-12,0,(.35,.5)),('am_fenrir',-12,1,(.5,.3)),('am_puck',-17,0,(.3,.3))):
            ss=[(x,b_,l,k+(H.get(k,-4) if h else 0)) for x,b_,l,k in s]; y,b=note(w,v,ss,dk,rng); put(ch,y,(o+b)*B-.03+rng.uniform(-.012,.018),g)
pickle.dump(W,open(C,'wb'))
v=lead[:,None]*.95+ch*.62; ir=np.random.default_rng(2).normal(0,1,(int(.7*SR),2))*np.exp(-np.arange(int(.7*SR))/SR/.16)[:,None]; from scipy.signal import fftconvolve
wet=np.stack([fftconvolve(v[:,c],ir[:,c])[:L] for c in(0,1)],1); wet*=.16*np.sqrt((v**2).mean()/(wet**2).mean()); v=librosa.resample((v+wet).T,orig_sr=SR,target_sr=sr).T[:len(band)]; v=np.pad(v,((0,len(band)-len(v)),(0,0)))
vr=np.sqrt((v**2).mean()); br=np.sqrt((band**2).mean()); x=band*.55+v*(br/vr)*1.15*lev; x=np.tanh(x/np.abs(x).max()*1.7)*.82; sf.write(argv[1],x,sr); sf.write(argv[1]+'.voice.wav',v/np.abs(v).max()*.8,sr); print(len(x)/sr,'s')
