"""The sounds of the house that sings. Run with the venv that holds librosa, soundfile, pyloudnorm and fluidsynth on the path.
   sounds.py <folder with vocals/drums/bass/other.wav of the 16 front loops, joined, 48 kHz> <out folder>
   Every loop of the song is 96 beats a minute, in F, two bars, 5 seconds. So any voice fits on any band."""
import sys,subprocess,os,tempfile,numpy as np,soundfile as sf,pyloudnorm as pl
SR=48000; BAR2=5*SR; PAD=int(.1*SR); src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
IDS='podcast stage candle prayer listen greeting arcade book bumper pottery bench roses bounce balls falls finale'.split()
S={n:sf.read(f'{src}/{n}.wav')[0].mean(1) for n in ('vocals','drums','bass','other')}
cut=lambda n,i:S[n][IDS.index(i)*BAR2:(IDS.index(i)+1)*BAR2].copy()
M=pl.Meter(SR); loud=lambda x,t:x*10**((t-M.integrated_loudness(x))/20)
def write(name,x,k):
    x=np.clip(x,-.98,.98); w=tempfile.mktemp('.wav'); sf.write(w,x,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-ac','1','-ar','44100','-b:a',k,f'{out}/{name}.mp3'],check=True); os.remove(w); print(name,round(len(x)/SR,2),os.path.getsize(f'{out}/{name}.mp3'),'peak',round(float(abs(x).max()),2))
# 1. one voice behind each window of the front, one after the other: .1 s of nothing, 5 s, .15 s of nothing
WHO='candle greeting prayer podcast stage listen arcade finale'.split(); V=[]
for i in WHO:
    v=loud(cut('vocals',i),-18); e=int(.004*SR); v[:e]*=np.linspace(0,1,e); f=int(.03*SR); v[-f:]*=np.linspace(1,0,f); pk=abs(v).max(); v=v*min(1,.95/pk); V+=[np.zeros(PAD),v,np.zeros(int(.15*SR))]
write('voices',np.concatenate(V),'64k')
# 2. the band, ten seconds, in three parts that come in one after another. The end stands once more before the start, so the turn is not heard
A,B='stage','bounce'
g=10**((-19.5-M.integrated_loudness(sum(np.concatenate([cut(n,A),cut(n,B)]) for n in ('drums','bass','other'))))/20)
for n in ('other','bass','drums'):
    x=np.concatenate([cut(n,A),cut(n,B)])*g
    f=int(.006*SR)
    for a in (0,BAR2): x[a:a+f]*=np.linspace(0,1,f)
    for a in (BAR2,2*BAR2): x[a-f:a]*=np.linspace(1,0,f)
    write('band-'+n,np.concatenate([x[-PAD:],x,x[:PAD]]),'64k')
# 3. one bell and one choir, six notes each; the page plays the notes between by a little more or less speed
FS='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'; NOTES=[53,57,62,65,69,74]
def play(prog,note,dur,tail,gain=.7,rev=(.8,.3,.9,.5)):
    import mido
    m=mido.MidiFile(ticks_per_beat=480); t=mido.MidiTrack(); m.tracks.append(t); t.append(mido.MetaMessage('set_tempo',tempo=500000)); 
    for ch,p in enumerate(prog): t.append(mido.Message('program_change',channel=ch,program=p[0]))
    for ch,p in enumerate(prog): t.append(mido.Message('note_on',channel=ch,note=note+p[1],velocity=p[2]))
    for ch,p in enumerate(prog): t.append(mido.Message('note_off',channel=ch,note=note+p[1],velocity=0,time=int(dur*960) if ch==0 else 0))
    t.append(mido.MetaMessage('end_of_track',time=int(tail*960))); f=tempfile.mktemp('.mid'); w=f+'.wav'; m.save(f)
    subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r',str(SR),'-R','1','-C','0','-o','synth.reverb.room-size=%s'%rev[0],'-o','synth.reverb.damp=%s'%rev[1],'-o','synth.reverb.width=%s'%rev[2],'-o','synth.reverb.level=%s'%rev[3],'-F',w,FS,f],check=True)
    x=sf.read(w)[0].mean(1); os.remove(f); os.remove(w); return x
def slot(x,sec,target):
    n=int(sec*SR); on=np.argmax(abs(x)>.02*abs(x).max()); x=x[max(0,on-int(.002*SR)):][:n]; x=np.pad(x,(0,n-len(x))); f=int(.25*SR); x[-f:]*=np.linspace(1,0,f)**2; return np.concatenate([np.zeros(PAD),x*(target/abs(x).max())])
N=[slot(play([(10,12,96),(8,0,60),(11,0,46)],n,1.2,1.4),2.4,.6) for n in NOTES]+[slot(play([(52,0,104),(53,0,90),(52,-12,56)],n,1.5,1.2),2.4,.62) for n in NOTES]
write('notes',np.concatenate(N),'64k')
# 4. one long breath under the prayer: F, C and D, held by the choir and strings, that never comes to an end
def chord(ns,sec): return sum(play([(53,0,58),(49,0,40),(89,0,50)],n,sec,1.5,.35) [:int((sec+1)*SR)] for n in ns)
L=12*SR; c=np.zeros(L+3*SR); 
for k,ns in enumerate([(41,53,60,69),(41,53,62,69),(43,55,60,67),(41,53,60,67)]):
    x=chord(ns,4.2); x=x[:int(4.6*SR)]; f=int(1.2*SR); x[:f]*=np.sin(np.linspace(0,np.pi/2,f))**2; x[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2; a=k*3*SR; c[a:a+len(x)]+=x
c[:3*SR]+=c[L:L+3*SR]; c=loud(c[:L],-24); write('breath',np.concatenate([c[-PAD:],c,c[:PAD]]),'56k')
