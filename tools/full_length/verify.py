"""python3 verify.py N...  : draws the frames again and compares them with the finished video. Every chapter, verse, title and closing card."""
import sys,json,subprocess,glob,os,numpy as np
from PIL import Image
for n in map(int,sys.argv[1:]):
    P=json.load(open(f'ep/{n:02d}.json'));D=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'out/{n:02d}.mp4']))
    T=[3,9]+[q['t']+8 for q in P['chapters']]+[t+5 for q in P['chapters'] for t,k in q['pics']]+[v['t']+5 for v in P['verses']]+[P['close']+6,D-10]
    T=sorted({int(t) for t in T if t<D-1})
    for f in glob.glob(f'out/{n:02d}-*.jpg'): os.remove(f)
    subprocess.run([sys.executable,'render.py',str(n),'stills',','.join(map(str,T))],check=True)
    bad=[]
    for t in T:
        a=Image.open(f'out/{n:02d}-{t:04d}.jpg').convert('L').resize((480,270),Image.BOX)
        r=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',f'out/{n:02d}.mp4','-frames:v','1','-vf','scale=480:270:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
        b=Image.frombytes('RGB',(480,270),r).convert('L')
        d=np.abs(np.asarray(a).astype(int)-np.asarray(b));m=d[:264,:480].reshape(33,8,60,8).mean((1,3))
        if (m>22).sum()>3: bad.append((t,int((m>22).sum()),int(m.max())))
    print(n,len(T),'frames','ALL RIGHT' if not bad else 'WRONG',bad,flush=True)
