# the sound of the opening, made from noise and tones: the lamp's switch, the cover, the leaves, crickets far away. 48 kHz stereo, 8 s
import numpy as np, wave
from scipy.signal import butter,sosfilt
R=48000; N=8*R; rng=np.random.default_rng(4); t=np.arange(N)/R; out=np.zeros((N,2))
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=R,output='sos'),x)
def put(x,at,g,pan=0.):
    i=int(at*R); x=x[:N-i]; out[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.4; out[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.4
nz=lambda d:rng.normal(0,1,int(d*R))
room=bp(rng.normal(0,1,N),90,500)*.0045; out+=room[:,None]
for f,ph,g in ((4150,0,.0016),(3820,.4,.0011)):                                # crickets, far
    e=(np.sin(2*np.pi*(1.55*t+ph))>.35)*np.clip(np.sin(2*np.pi*31*t),0,1)**2; put(np.sin(2*np.pi*f*t)*np.convolve(e,np.ones(300)/300,'same'),0,g,.4 if ph else -.3)
def click(at,g):                                                              # the switch: two short knocks of brass
    for d,q in ((0,1),(.035,.55)): m=int(.05*R); k=np.exp(-np.arange(m)/R*180); put((bp(nz(.05),900,5200)*.5+np.sin(2*np.pi*1450*np.arange(m)/R)*.35)*k,at+d,g*q,-.5)
click(.29,.16)
def swish(at,d,lo,hi,g,p0,p1,rough=26):                                        # paper: noise in many small grains, brighter in the middle of the turn
    m=int(d*R); u=np.arange(m)/m; env=np.sin(np.pi*u**.8)**1.6; gr=np.interp(np.arange(m),np.linspace(0,m,int(d*rough)+2),rng.uniform(.35,1,int(d*rough)+2)); x=bp(nz(d)[:m],lo,hi)*env*gr+bp(nz(d)[:m],hi,min(hi*2.2,15000))*env**3*.35
    i=int(at*R); pan=p0+(p1-p0)*u; e=min(m,N-i); out[i:i+e,0]+=(x*g*np.sqrt((1-pan)/2)*1.4)[:e]; out[i:i+e,1]+=(x*g*np.sqrt((1+pan)/2)*1.4)[:e]
def thud(at,g,f=95):
    m=int(.22*R); k=np.arange(m)/R; put(np.sin(2*np.pi*f*k*(1-.6*k))*np.exp(-k*26)+bp(nz(.22),200,900)*np.exp(-k*45)*.25,at,g,-.2)
swish(1.12,1.0,300,2100,.05,.1,-.4,14); thud(2.30,.20)                          # the cover, and where it comes to rest
for (st,du),g in zip([(1.62,1.25),(1.92,1.25),(2.36,1.25),(2.86,1.2),(3.18,1.2)],(.035,.05,.075,.075,.085)): swish(st+.22,.72,1100,5200,g,.35,-.4); thud(st+1.02,g*.55,140)
out[-int(1.2*R):]*=np.linspace(1,0,int(1.2*R))[:,None]; out=out/np.abs(out).max()*.5; print('peak',np.abs(out).max(),'rms dB',20*np.log10(out.std()))
w=wave.open('/tmp/w/bf/out/book.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
