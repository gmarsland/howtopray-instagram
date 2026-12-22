import subprocess,numpy as np,wave,sys
from cut import *
SR=48000;FF='/vercel/work/node_modules/ffmpeg-static/ffmpeg'
rng=np.random.default_rng(7);T=int(TOTAL/F*SR)
def dec(f,a=None,b=None):
    x=subprocess.run([FF,'-v','error']+(['-ss',str(a),'-t',str(b-a)] if a is not None else [])+['-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(x,np.float32).astype(np.float64)
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);g=np.ones_like(f)
    if lo: g*=1/np.sqrt(1+(lo/np.maximum(f,1))**8)
    if hi: g*=1/np.sqrt(1+(f/hi)**6)
    return np.fft.irfft(X*g,len(x))
def rms(x): return np.sqrt((x**2).mean()+1e-12)
def db(d): return 10**(d/20)
def ir(sec,hi): 
    n=int(sec*SR);t=np.arange(n)/SR
    return [filt(rng.standard_normal(n)*np.exp(-t*6.2/sec),120,hi)*.02 for _ in range(2)]
def conv(x,h):
    n=1<<int(np.ceil(np.log2(len(x)+len(h))));return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)]
dry=np.zeros((2,T));wet=np.zeros(T)
def put(x,fr,g=1,w=.3,pan=0):
    i=int(fr/F*SR);x=x[:max(0,T-i)]*g
    dry[0,i:i+len(x)]+=x*(1-max(0,pan));dry[1,i:i+len(x)]+=x*(1+min(0,pan));wet[i:i+len(x)]+=x*w
def boom(f0=95,f1=33,sec=2.2,n=.5):
    t=np.arange(int(sec*SR))/SR;ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*16))/SR
    b=np.sin(ph)*np.exp(-t*2.6);b=np.tanh(b*1.8)
    k=filt(rng.standard_normal(len(t)),200,2600)*np.exp(-t*30)*n
    return b+k
def hit(sec=.5,f=52,n=.35):
    t=np.arange(int(sec*SR))/SR
    return np.sin(2*np.pi*np.cumsum(f+70*np.exp(-t*40))/SR)*np.exp(-t*11)+filt(rng.standard_normal(len(t)),300,4500)*np.exp(-t*55)*n
def tick():
    t=np.arange(int(.05*SR))/SR;return (np.sin(2*np.pi*2350*t)+.5*np.sin(2*np.pi*3710*t))*np.exp(-t*150)
def saw(f,t,k=9): return sum(np.sin(2*np.pi*f*j*t+j*1.3)/j for j in range(1,k+1))
stop=int(STOP/F*SR)
# low drone in D, slowly opening
t=np.arange(stop)/SR
dr=sum(saw(f*(1+d),t,7) for f in(36.71,55.0,73.42) for d in(-.0016,.0014))
u=t/t[-1];dr=filt(dr,28,210)*(.35+.65*u)+filt(dr,60,900)*u**3*.8
dr*=np.minimum(1,t/1.2)
put(dr/np.abs(dr).max(),0,.20,.35)
# strings that rise a full octave from the first prayer to the stop
a=int(idx(9)/F*SR);tt=np.arange(stop-a)/SR;v=tt/tt[-1]
st=np.zeros_like(tt)
for base,g in((146.83,1),(220.0,.8),(293.66,.6),(174.61,.7)):
    for d in(-.004,-.0015,.002,.0045):
        ph=2*np.pi*np.cumsum(base*(1+d)*2**(v**2.2)+1.2*np.sin(2*np.pi*(5+2*v)*tt))/SR
        st+=g*sum(np.sin(j*ph)/j for j in range(1,8))
trem=1-(.55*v)*(0.5+0.5*np.sin(2*np.pi*np.cumsum(4+12*v**2)/SR))
st=filt(st,130,3000)*trem*(.05+.95*v**1.3)
put(st/np.abs(st).max(),idx(9),.62,.7)
# air rising, then sucked away
nz=filt(rng.standard_normal(len(tt)),500,7000)*v**3.2;put(nz/np.abs(nz).max(),idx(9),.30,.25)
# openings: a hit on every black card, a low breath under every picture
for c,s in zip(CUT,starts):
    if c[0]=='card': put(boom(),s,.44,.4)
    elif c[0]!='black' and s<idx(9): put(hit(.6,44,.15),s,.28,.5)
# heartbeat and clock: gets quicker until every cut has its own hit
fr=idx(9);
while fr<idx(15): 
    p=(fr-idx(9))/(idx(15)-idx(9));gap=24-9*p
    put(hit(.4,50,.1),fr,.34+.12*p,.25);put(hit(.35,46,.05),fr+gap*.28,.2+.1*p,.25)
    for q in(0,.5): put(tick(),fr+gap*q,.07+.05*p,.25,.5 if q else -.5)
    fr+=gap
m=[(c,s) for c,s in zip(CUT,starts) if s>=idx(15) and s<STOP]
for i,(c,s) in enumerate(m):
    p=i/len(m);put(hit(.45,54+16*p,.45),s,  .50+.30*p,.35);put(tick(),s,.16,.3,.6*(-1)**i)
    if c[2]>9: put(hit(.3,60,.3),s+c[2]/2,.30,.2)
H=ir(2.6,3800)
mus=np.stack([dry[k]+conv(wet,H[k])*1.6 for k in range(2)])
# dead stop: nothing at all rings on after it
fade=int(.012*SR);mus[:,stop-fade:stop]*=np.linspace(1,0,fade);mus[:,stop:]=0
# closing: one warm chord, D major, under the last card
e=int(END/F*SR);tt=np.arange(T-e)/SR;pad=np.zeros_like(tt)
for f,g in((73.42,1),(110,.7),(146.83,.8),(185.0,.55),(220,.5),(293.66,.35)):
    for d in(-.003,.0,.0028): pad+=g*saw(f*(1+d),tt+d*50,6)
pad=filt(pad,60,1500)*np.minimum(1,tt/1.3)*np.minimum(1,(tt[-1]-tt)/2.0);pad/=np.abs(pad).max()
P=np.zeros(T);P[e:]=pad
for k in range(2): mus[k]+=(P*.55+conv(P,H[k])*1.3)*.30
b=boom(80,36.7,2.5,.1);b=np.pad(b,(0,max(0,T-e-len(b))))[:T-e];mus[:,e:]+=b*.35
# voices
vo=np.zeros((2,T));duck=np.ones(T)
fv=[]
for f,a,b,o,g in V:
    x=dec(f,a,b) if f.startswith('src') else dec(f)
    if o is None:   # the blind man's cry: find where it sits in the film, so it stays on his lips
        ref=filt(dec(S+C+'.wav',10,14.6),250,3400);y=filt(np.pad(x,(0,len(ref)-len(x))),250,3400)
        n=1<<19;cc=np.fft.irfft(np.fft.rfft(ref,n)*np.conj(np.fft.rfft(y,n)),n)[:len(ref)];k=int(cc.argmax())
        o=at(C,11.20)+((10+k/SR)-11.20)*F;print('cry begins in film at',10+k/SR,'peak ratio',cc.max()/np.sort(cc)[-20000])
    x=filt(x,95);k=int(.03*SR);x=x.copy();x[:k]*=np.linspace(0,1,k);x[-k*2:]*=np.linspace(1,0,k*2)
    w=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'));x*=db(-15.0+g)/np.sqrt((w[w>w.max()*.25]**2).mean())
    i=int(o/F*SR);x=x[:T-i];r=.10 if o<LINE else .30
    fv.append((f,o/F,o/F+len(x)/SR));d=np.zeros(T);d[i:i+len(x)]=x
    for q in range(2): vo[q]+=d+conv(d,H[q])*r*1.2
    m0=max(0,i-int(.08*SR));m1=min(T,i+len(x)+int(.1*SR));duck[m0:m1]=db(-9)
duck=np.convolve(duck,np.ones(4800)/4800,'same')
out=mus*duck*.62+vo
out[:,stop:int(LINE/F*SR)]=0
out=np.tanh(out*1.05)
for x in fv: print(x)
w=wave.open('mix_raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1).T*32767).astype('<i2').tobytes());w.close()
r=subprocess.run([FF,'-hide_banner','-i','mix_raw.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
G=-14.5-float(r[r.rfind('I:')+2:].split()[0]);print('gain',G)
subprocess.run([FF,'-v','error','-y','-i','mix_raw.wav','-af','volume='+str(round(G,2))+'dB,alimiter=limit=0.82:attack=3:release=80:level=false','mix.wav'])
r=subprocess.run([FF,'-hide_banner','-i','mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print(r[r.rfind('Integrated'):])
L=lambda x:20*np.log10(rms(x)+1e-6);z=dec('mix.wav');print(' '.join('%d'%L(z[int(i*SR/2):int((i+1)*SR/2)]) for i in range(int(len(z)/SR*2))))
