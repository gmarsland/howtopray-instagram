"""python3 srt.py N...  -> out/NN.srt, the corrected words as subtitles (two lines of about 42 letters)."""
import sys,textwrap
from words import join
def ts(t): m=int(round(t*1000));return f'{m//3600000:02d}:{m//60000%60:02d}:{m//1000%60:02d},{m%1000:03d}'
for n in map(int,sys.argv[1:]):
    dur,a=join(n);cues=[];c=[]
    for i,x in enumerate(a):
        c.append(x);L=len(' '.join(w[2] for w in c));nx=a[i+1] if i+1<len(a) else None
        if nx is None or L+len(nx[2])>80 or nx[0]-x[1]>1.2 or (x[2][-1] in '.?!' and L>38) or (x[2][-1] in ',;:' and L>62): cues.append(c);c=[]
    out=[]
    for i,c in enumerate(cues):
        t0=c[0][0];t1=c[-1][1]+.35
        if i+1<len(cues): t1=min(t1,cues[i+1][0][0]-.02)
        t1=max(t1,t0+.4);out.append(f"{i+1}\n{ts(t0)} --> {ts(t1)}\n"+'\n'.join(textwrap.wrap(' '.join(w[2] for w in c),44))+'\n')
    open(f'out/{n:02d}.srt','w').write('\n'.join(out));print(n,len(out))
