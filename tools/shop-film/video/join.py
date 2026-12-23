"""join finished 5 second scenes to the song.  join.py <song> <first second> <out.mp4> <scene.mp4> [...]   (each scene takes the next 5 seconds of the song)"""
import sys,subprocess,os
quiet=os.environ.get('QUIET')      # 'from,to,dB': the seconds of the film where the song drops
song,a,out,*sc=sys.argv[1:]; a=float(a); d=5*len(sc); L='/tmp/join-%d.txt'%os.getpid(); open(L,'w').write(''.join(f"file '{os.path.abspath(s)}'\n" for s in sc))
f=f'atrim={a}:{a+d},asetpts=PTS-STARTPTS,highpass=f=28,'; m=subprocess.run(['ffmpeg','-hide_banner','-i',song,'-af',f+'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; import json; j=json.loads(m[m.rindex('{'):m.rindex('}')+1]); g=-14-float(j['input_i'])
if quiet: q0,q1,qd=map(float,quiet.split(',')); r=10**(qd/20); Q=f"volume='1-{1-r:.3f}*clip((t-{q0})/1.2,0,1)*clip(({q1}-t)/.25,0,1)':eval=frame,"
else: Q=''
f+=f'volume={g}dB,alimiter=limit=0.70:attack=3:release=60:level=disabled,{Q}afade=t=in:d=0.02,afade=t=out:st={d-.035}:d=0.035,aresample=48000'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',L,'-i',song,'-map','0:v','-map','1:a','-c:v','copy','-af',f,'-c:a','aac','-b:a','192k','-t',str(d),'-movflags','+faststart',out],check=True); os.remove(L); print(out,d,'s, gain %.1f'%g)
