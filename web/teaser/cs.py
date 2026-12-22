import subprocess,io,sys
from PIL import Image
from cut import *
f,o,cols,w,mode=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
P=[(c,s) for c,s in zip(CUT,starts)]
fr=sorted({s+c[2]//2 for c,s in P}) if mode=='mid' else sorted({x for c,s in P if c[0] not in('black','card','line','end') for x in(s,s+c[2]-1)})
sel='+'.join('eq(n,%d)'%i for i in fr)
p=subprocess.run(['/vercel/work/node_modules/ffmpeg-static/ffmpeg','-v','error','-i',f,'-vf',"select='"+sel+"',scale=%d:-2"%w,'-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
h=len(p)//(len(fr)*w*3);r=-(-len(fr)//cols);S=Image.new('RGB',(cols*w,r*h))
for k in range(len(fr)): S.paste(Image.frombytes('RGB',(w,h),p[k*w*h*3:(k+1)*w*h*3]),(k%cols*w,k//cols*h))
S.save(o,quality=88);print(len(fr),S.size)
