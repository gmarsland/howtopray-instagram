import sys,glob
from PIL import Image
f=sorted(glob.glob(f'out/{sys.argv[1]}-*.jpg'));r=(len(f)+2)//3;S=Image.new('RGB',(1920,360*r))
for i,p in enumerate(f): S.paste(Image.open(p).resize((640,360),Image.LANCZOS),((i%3)*640,(i//3)*360))
S.save('out/s.jpg',quality=88)
