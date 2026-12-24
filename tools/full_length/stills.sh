#!/bin/bash
# stills.sh NN : 12 frames of the finished video, with the film parts, verse cards and closing card
cd /home/user/work/mk; n=$1; rm -f chk/$n-*
python3 - "$n" <<'P'
import json,sys,subprocess
from PIL import Image
n=sys.argv[1];d=json.load(open(f'ep/{n}.json'));D=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'out/{n}.mp4']))
A=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'/home/user/podcast-src/media/audio/episode-{n}.mp3']))
f=(d.get('film') or {}).get('clips') or []
T=[3]+[c[0]+4 for c in f][:3]+[v['t']+4 for v in d['verses']]+[c['pics'][-1][0]+5 for c in d['chapters']]
T=sorted(set(round(t,1) for t in T))[:27]+[D-15]
im=[]
for t in T:
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f'out/{n}.mp4','-frames:v','1','-vf','scale=480:-1',f'chk/{n}.png']);im.append(Image.open(f'chk/{n}.png').copy())
m=Image.new('RGB',(4*480,(len(im)+3)//4*270))
for i,x in enumerate(im): m.paste(x,(i%4*480,i//4*270))
m.save(f'chk/s{n}.jpg');print(n,round(D,2),'sound',round(A,2),len(im))
P
