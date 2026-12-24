# New cuts of films that already have a page: python3 make.py <id> <new number> <film.mp4> <second of the picture>
import sys,subprocess,json
i,v,src,at=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]);out=f'files/{i}-v{v}'
r=lambda *a: subprocess.run(['ffmpeg','-v','error','-y',*map(str,a)],check=True)
p=json.loads(subprocess.run(['ffprobe','-v','error','-of','json','-show_entries','stream=width:format=bit_rate','-select_streams','v:0',src],capture_output=True,text=True).stdout)
if p['streams'][0]['width']<=900: r('-i',src,'-c','copy','-map_metadata','-1','-movflags','+faststart',out+'.mp4')
else: r('-i',src,'-vf','scale=720:-2:flags=lanczos','-c:v','libx264','-preset','medium','-crf','22','-maxrate','3M','-bufsize','6M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-map_metadata','-1','-movflags','+faststart',out+'.mp4')
r('-t',4.9,'-i',src,'-an','-vf','scale=480:-2:flags=lanczos,fps=30','-c:v','libx264','-preset','medium','-crf','27','-pix_fmt','yuv420p','-map_metadata','-1','-movflags','+faststart',out+'-first.mp4')
r('-ss',at,'-i',src,'-frames:v',1,'-vf','scale=720:-2:flags=lanczos','-quality',82,out+'.webp')
print(i,'done')
