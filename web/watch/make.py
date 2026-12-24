# Makes the web files of each film: python3 make.py <id> <film.mp4> <seconds of the poster> [ready-made .vtt]
# -v1.mp4 (720 wide, ready to play while it loads), -v1-first.mp4 (one scene, no sound), -v1.webp (poster), -v1.vtt (words). A newer cut gets the next number: change "v" in films.json.
import json,subprocess,sys,shutil
i,src,at=sys.argv[1],sys.argv[2],float(sys.argv[3]); f=next(x for x in json.load(open('films.json')) if x['id']==i); out=f'files/{i}-v{f["v"]}'
r=lambda *a: subprocess.run(['ffmpeg','-v','error','-y',*map(str,a)],check=True)
p=json.loads(subprocess.run(['ffprobe','-v','error','-of','json','-show_entries','stream=width,height:format=bit_rate','-select_streams','v:0',src],capture_output=True,text=True).stdout)
small=p['streams'][0]['width']<=900 and int(p['format']['bit_rate'])<4.2e6
if small: r('-i',src,'-c','copy','-map_metadata','-1','-movflags','+faststart',out+'.mp4')
else: r('-i',src,'-vf','scale=720:-2:flags=lanczos','-c:v','libx264','-preset','slow','-crf','22','-maxrate','3M','-bufsize','6M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-map_metadata','-1','-movflags','+faststart',out+'.mp4')
s=f.get('at',0)
r('-ss',s,'-t',4.9,'-i',src,'-an','-vf','scale=480:-2:flags=lanczos,fps=30','-c:v','libx264','-preset','slow','-crf','27','-pix_fmt','yuv420p','-map_metadata','-1','-movflags','+faststart',out+'-first.mp4')
r('-ss',s+at,'-i',src,'-frames:v',1,'-vf','scale=720:-2:flags=lanczos','-quality',82,out+'.webp')
r('-ss',s+at,'-i',src,'-frames:v',1,'-vf','scale=720:-2:flags=lanczos',f'/tmp/h/p-{i}.png')
if len(sys.argv)>4: shutil.copy(sys.argv[4],out+'.vtt')
else:
    t=lambda x: f'00:{int(x//60):02d}:{x%60:06.3f}'; k=0; L=['WEBVTT','']
    for n,(q,a) in enumerate(f['w']):
        b=f.get('times',[5*m for m in range(99)])[n]; L+=[f'{t(b+.05)} --> {t(b+2.4)}',q,'',f'{t(b+2.5)} --> {t(b+4.9)}',a,'']
    open(out+'.vtt','w').write('\n'.join(L))
print(i,'done')
