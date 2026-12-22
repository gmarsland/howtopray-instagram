import numpy as np,subprocess,wave,json
SR=48000;TOT=31.15;T=int(TOT*SR);rng=np.random.default_rng(3)
def dec(a,b):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i','w.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).astype(float)
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);h=np.ones_like(f)
    if lo:h*=1/np.sqrt(1+(lo/np.maximum(f,1))**6)
    if hi:h*=1/np.sqrt(1+(f/hi)**4)
    return np.fft.irfft(X*h,len(x))
def conv(x,h):
    n=1<<int(np.ceil(np.log2(len(x)+len(h))));return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)]
IR=[filt(rng.standard_normal(int(3*SR))*np.exp(-np.arange(int(3*SR))/SR*2.3),150,4200)*.02 for _ in 'lr']
dry=np.zeros((2,T));wet=np.zeros(T)
def put(x,t,g,w=.5,pan=0):
    i=int(t*SR);x=x[:max(0,T-i)]*g;dry[0,i:i+len(x)]+=x*(1-max(0,pan));dry[1,i:i+len(x)]+=x*(1+min(0,pan));wet[i:i+len(x)]+=x*w
N=lambda s:440*2**((s-69)/12)
def pluck(m,d=3.2):   # a soft felt piano
    f=N(m);t=np.arange(int(d*SR))/SR;x=sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.1+.75*k))/k**1.7 for k in range(1,8))
    x+=.05*filt(rng.standard_normal(len(t)),200,1800)*np.exp(-t*60);a=int(.006*SR);x[:a]*=np.linspace(0,1,a);x[-2000:]*=np.linspace(1,0,2000);return x
def pad(ms,a,b,g):
    t=np.arange(int((b-a)*SR))/SR;x=np.zeros_like(t)
    for m in ms:
        for d in(-.0025,0,.0027):x+=sum(np.sin(2*np.pi*N(m)*(1+d)*k*t+m*k+d*999)/k**1.6 for k in range(1,6))
    x=filt(x,70,1400);x/=np.abs(x).max();x*=np.minimum(1,t/1.4)*np.minimum(1,(t[-1]-t)/1.6);put(x,a,g,.8)
# D major, slow: one chord to a thought
pad([50,57,62,66],0,6.8,.10);pad([47,54,62,66],5.4,10.4,.11);pad([43,55,62,67],9.0,14.6,.12);pad([45,57,61,64],13.2,17.4,.12)
pad([38,50,57,62,66,69],16.2,22.2,.19);pad([43,55,59,62,67],20.8,24.8,.14);pad([45,57,61,64,69],23.4,26.6,.15);pad([38,50,57,62,66,74],25.2,TOT,.21)
sc=[(.12,62,.20),(1.5,66,.12),(3.0,69,.11),(4.4,66,.11)]
sc+=[(5.47,74,.17),(5.9,69,.10),(6.62,73,.16),(7.05,66,.10),(7.54,71,.17),(8.05,66,.10),(8.77,74,.18),(9.25,67,.10),(9.7,62,.10),(10.76,71,.17),(11.2,67,.10),(11.7,62,.10),(12.3,59,.09),(13.47,69,.18),(13.95,64,.10),(14.45,61,.10)]
sc+=[(15.27,76,.15),(15.7,73,.10),(16.75,78,.24),(16.8,74,.16),(16.86,69,.15),(16.9,62,.18),(17.5,81,.12),(18.2,78,.09)]
sc+=[(18.7,71,.15),(19.3,67,.10),(20.0,74,.10),(21.55,73,.16),(22.1,69,.10),(23.5,76,.16),(23.9,73,.11),(24.3,69,.11),(24.7,81,.11)]
sc+=[(25.55,74,.26),(25.6,69,.18),(25.65,66,.17),(25.55,50,.26),(26.6,78,.13),(27.4,81,.11),(28.4,86,.09)]
for i,(t,m,g) in enumerate(sc):put(pluck(m),t,g*1.5,.7,.25*(-1)**i)
mus=np.stack([dry[k]+conv(wet,IR[k])*1.5 for k in(0,1)]);f=int(2.2*SR);mus[:,-f:]*=np.linspace(1,0,f)**1.3
vo=np.zeros((2,T));duck=np.ones(T)
for a,b,o in((67.00,83.45,67.00+1.62-67.10),(97.86,104.25,97.86+18.95-98.0)):
    x=filt(dec(a,b),75);k=int(.05*SR);x[:k]*=np.linspace(0,1,k);x[-3*k:]*=np.linspace(1,0,3*k)
    w=np.sqrt(np.convolve(x**2,np.ones(4800)/4800,'same'));x*=10**(-17/20)/np.sqrt((w[w>w.max()*.2]**2).mean())
    i=int(o*SR);d=np.zeros(T);d[i:i+len(x)]=x
    for q in(0,1):vo[q]+=d+conv(d,IR[q])*.10
    duck[max(0,i-9000):i+len(x)+4000]=10**(-11.5/20)
duck=np.convolve(duck,np.ones(14400)/14400,'same')
o=np.tanh(mus*duck*.40+vo);w=wave.open('mix_raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o.T*32767).astype('<i2').tobytes());w.close()
lv=lambda f:(lambda r:r[r.rfind('Integrated'):])(subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr)
r=lv('mix_raw.wav');G=-14.5-float(r[r.find('I:')+2:].split()[0])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix_raw.wav','-af',f'volume={G:.2f}dB,alimiter=limit=0.8:attack=3:release=90:level=false','mix.wav']);print(G,lv('mix.wav'))
r8=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print('voice/music dB',[round(r8(vo[0][int(a*SR):int((a+1)*SR)])-r8((mus*duck*.40)[0][int(a*SR):int((a+1)*SR)]),1) for a in(2,6,8,11,14,17,19,22,23)])
