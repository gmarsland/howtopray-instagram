# 100 beats a minute, eleven bars: drums, bass, a soft organ and a plucked tune. Everything is made here, by sums.
import numpy as np,subprocess,wave
SR=48000;TOT=26.4;T=int(TOT*SR);B=.6;rng=np.random.default_rng(5);dry=np.zeros((2,T));wet=np.zeros(T)
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);h=np.ones_like(f)
    if lo:h*=1/np.sqrt(1+(lo/np.maximum(f,1))**6)
    if hi:h*=1/np.sqrt(1+(f/hi)**4)
    return np.fft.irfft(X*h,len(x))
def conv(x,h):
    n=1<<int(np.ceil(np.log2(len(x)+len(h))));return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)]
def put(x,t,g,w=.2,pan=0):
    i=int(t*SR)
    if i>=T:return
    x=x[:T-i]*g;dry[0,i:i+len(x)]+=x*(1-max(0,pan));dry[1,i:i+len(x)]+=x*(1+min(0,pan));wet[i:i+len(x)]+=x*w
N=lambda m:440*2**((m-69)/12);ts=lambda d:np.arange(int(d*SR))/SR
def fade(x,a=.004,r=.03):
    n=int(a*SR);k=int(r*SR);x[:n]*=np.linspace(0,1,n);x[-k:]*=np.linspace(1,0,k);return x
t=ts(.42);kick=fade(np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*32))))*np.exp(-t*8),.001)
t=ts(.3);n=filt(rng.standard_normal(len(t)),900,6500);clap=fade(n*(np.exp(-t*22)+.6*np.exp(-np.abs(t-.012)*400)+.5*np.exp(-np.abs(t-.024)*400)),.001)*.5
t=ts(.09);hat=fade(filt(rng.standard_normal(len(t)),7000)*np.exp(-t*60),.001)
t=ts(.07);shk=fade(filt(rng.standard_normal(len(t)),4500,9500)*np.sin(np.pi*t/.07)**2,.002)
def bass(m,d):
    t=ts(d);x=np.tanh(1.6*np.sin(2*np.pi*N(m)*t)+.35*np.sin(4*np.pi*N(m)*t));return fade(x*np.exp(-t*1.4),.006,.05)
def pluck(m,d=1.6):
    f=N(m);t=ts(d);return fade(sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(2.0+1.3*k))/k**1.4 for k in range(1,8)),.003)
def organ(ms,d):
    t=ts(d);x=sum(np.sin(2*np.pi*N(m)*k*t+m*k+.25*np.sin(2*np.pi*5.4*t))*a for m in ms for k,a in((1,1),(2,.5),(3,.28),(4,.12)));return fade(filt(x,120,2600)/len(ms),.03,.12)
CH={'D':([62,66,69,74],38),'Bm':([59,62,66,71],35),'G':([59,62,67,71],43),'A':([57,61,64,69],33)}
bars=['Bm','Bm','G',None,'D','A','Bm','G','D','G','D']
tune=[(0,78),(.75,76),(1.5,74),(2,71),(2.75,74),(3.5,76)]
for b,ch in enumerate(bars):
    o=b*4*B
    if ch is None: # bar 4 starts when the code opens (7.2 s): the drums stop for a breath, then the chord of D
        put(organ(CH['D'][0]+[78],4*B),o,.34,.6);put(bass(38,4*B),o,.34);[put(pluck(m,2.2),o+i*.11,.30,.6,(-1)**i*.3) for i,m in enumerate((62,66,69,74,78,81))];continue
    c,r=CH[ch];last=b==10
    if not last:
        for q in(0,2):put(kick,o+q*B,.95,.03)
        if b:put(kick,o+2.75*B,.6,.03)
        if b>=1:[put(clap,o+q*B,.62,.25) for q in(1,3)]
        if b>=1:[put(hat,o+(q+.5)*B,.22,.05,.25) for q in range(4)]
        [put(shk,o+q*B/4,.10+.05*(q%4==2),.05,-.3) for q in range(16)]
        for q,d in((0,.9),(1.5,.45),(2.75,.45),(3.5,.45)):put(bass(r if q!=3.5 else r+(7 if r<40 else -5),d*B+.1),o+q*B,.46,.02)
        for q in(.5,1.5,2.5,3.25):put(organ(c,.24),o+q*B,.30,.35,.1)
        for q,m in tune:
            m=min((x+12*k for x in c for k in(0,1)),key=lambda z:abs(z-m));put(pluck(m),o+q*B,.26 if b else .2,.45,.3 if q%1 else -.3)
    else:
        put(kick,o,.9,.05);put(clap,o,.4,.6);put(organ([50,57,62,66,69,74],2.35),o,.42,.6);put(bass(38,2.3),o,.5);[put(pluck(m,2.2),o+i*.09,.28,.6,(-1)**i*.3) for i,m in enumerate((62,66,69,74,78,86))]
t=ts(.5);put(fade(filt(rng.standard_normal(len(t)),300,5000)*(t/.5)**2,.01,.01),6.7,.22,.3) # the breath before the scan
for i,m in enumerate((86,93)):put(pluck(m,1),7.02+i*.09,.34,.5)                            # the phone finds the code
put(pluck(81,1),10.25,.3,.5);put(pluck(88,1),10.33,.24,.5)                                    # the tap
IR=[filt(rng.standard_normal(int(1.6*SR))*np.exp(-ts(1.6)*4),200,5200)*.03 for _ in'lr']
o=np.stack([dry[k]+conv(wet,IR[k])*1.3 for k in(0,1)]);f=int(.5*SR);o[:,-f:]*=np.linspace(1,0,f);o=np.tanh(o*.75)
w=wave.open('mix_raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o/np.abs(o).max()*.9*32767).T.astype('<i2').tobytes());w.close()
def lv(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r=r[r.rfind('Integrated'):];return float(r[r.find('I:')+2:].split()[0]),float(r[r.find('Peak:')+5:].split()[0])
G=-14.5-lv('mix_raw.wav')[0];subprocess.run(['ffmpeg','-v','error','-y','-i','mix_raw.wav','-af',f'volume={G:.2f}dB,alimiter=limit=0.79:attack=3:release=80:level=false','-ar','48000','mix.wav']);print(round(G,1),lv('mix.wav'))
