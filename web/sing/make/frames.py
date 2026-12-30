"""45 still pictures of a film that lives on the website, so that it can move under a finger. frames.py <film.mp4> <out folder>"""
import subprocess,sys,os
f,o=sys.argv[1:3]; os.makedirs(o,exist_ok=True)
n=int(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames','-of','csv=p=0',f]).decode().strip().strip(','))
pick=[round(i*(n-1)/44) for i in range(45)]
subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-vf',"select='"+'+'.join(f'eq(n\\,{p})' for p in pick)+"',scale=540:960",'-fps_mode','passthrough','-start_number','0','-c:v','libwebp','-quality','54','-compression_level','6',f'{o}/%02d.webp'],check=True)
print(n,len(os.listdir(o)),sum(os.path.getsize(f'{o}/{x}') for x in os.listdir(o))//1024,'KB')
