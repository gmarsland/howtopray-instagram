# from the drawn pictures to the film: one light grade for stills and film, the still parts put back, small files.   python3 finish.py wide|tall
import sys, subprocess, numpy as np, cv2, os
SHAPE=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__)); SRC={'wide':'W2','tall':'T2'}[SHAPE]; W,H=(1600,900) if SHAPE=='wide' else (900,1600); OUT=os.path.join(HERE,'out'); os.makedirs(OUT,exist_ok=True)
v=np.arange(256)/255.; curve=lambda x:np.clip(x+.055*np.sin(2*np.pi*x)*-.5+.02*x,0,1)
lut=np.stack([curve(v*(1+.0*v)),curve(v*(1+.045*v)),curve(v*(1+.012*v))],1); LUT=np.clip(lut*255+.5,0,255).astype(np.uint8)[None]        # B, G, R
grade=lambda im:cv2.LUT(im,LUT)
if __name__=='__main__':
    rd=lambda i:cv2.imread(f'{HERE}/{SRC}/{i:03d}.png'); base={0:rd(0),149:rd(149)}
    def frame(i):
        f=rd(i)
        if 0<i<9 or 138<=i<149: b=base[0 if i<9 else 149]; m=(f.max(2)>0); m=cv2.erode(m.astype(np.uint8),np.ones((5,5)))>0; b=b.copy(); b[m]=f[m]; f=b
        return cv2.cvtColor(grade(f),cv2.COLOR_BGR2RGB)
    col=['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-an']
    m=f'{OUT}/{SHAPE}.mkv'; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264rgb','-qp','0','-preset','ultrafast',m],stdin=subprocess.PIPE)
    for i in range(150): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); p.wait()
    subprocess.run(['ffmpeg','-v','error','-y','-i',m,'-c:v','libx264','-preset','veryslow','-crf','22','-maxrate','2200k','-bufsize','3000k','-aq-mode','3','-profile:v','high',*col,f'{OUT}/book-{SHAPE}-v1.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',m,'-c:v','libx264','-preset','slow','-crf','30','-g','1','-aq-mode','3',*col,f'{OUT}/book-{SHAPE}-v1-finger.mp4'],check=True)
    for f in (f'book-{SHAPE}-v1.mp4',f'book-{SHAPE}-v1-finger.mp4'): print(f,os.path.getsize(f'{OUT}/{f}')//1000,'KB')
