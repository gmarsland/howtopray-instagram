import sys,glob,os
import numpy as np, zxingcpp
from PIL import Image
L='/home/user/howtopray-instagram/media/merchandise/label/';O=L+'quiet/';os.makedirs(O,exist_ok=True)
Image.MAX_IMAGE_PIXELS=None
def grid(im,bgc): # the modules of the real code, read from the print file
    b=im.convert('RGBA');bg=Image.new('RGBA',b.size,bgc);bg.alpha_composite(b);g=np.asarray(bg.convert('L'))[2420:4420,1250:3250]
    d=g<120;ys=np.where(d.any(1))[0];xs=np.where(d.any(0))[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
    best=None
    for n in range(21,58,4):
        m=(x1-x0)/n;c=[[d[int(y0+(r+.5)*(y1-y0)/n),int(x0+(k+.5)*m)] for k in range(n)] for r in range(n)];c=np.array(c)
        p=np.repeat(np.repeat(np.pad(~c,4,constant_values=True),8,0),8,1).astype('uint8')*255
        r=zxingcpp.read_barcodes(p)
        if r: best=(c,r[0].text)
        if best: return best
    raise SystemExit('no code')
SW=.56;PX=16
names=sorted(os.path.basename(f)[:-len('-back-15x18-dark.png')] for f in glob.glob(L+'*-back-15x18-dark.png'))
HOOD='--hood' in sys.argv # the hood of a worn hoodie covers the first two inches, so its line starts lower
Y,TAG=(840,'-quiet-hood-15x18-') if HOOD else (240,'-quiet-15x18-')
args=[a for a in sys.argv[1:] if a!='--hood']
names=[x for x in names if not args or x in args]
for n in names:
    for tone,src in(('dark','dark'),('light','light-v3')):
        im=Image.open(f'{L}{n}-back-15x18-{src}.png').convert('RGBA');m,txt=grid(im,(19,35,63,255) if tone=='dark' else (245,240,228,255))
        top=im.crop((0,0,4500,2270));bb=top.getchannel('A').getbbox();t=top.crop(bb);t=t.resize((round(t.width*SW),round(t.height*SW)),Image.LANCZOS)
        out=Image.new('RGBA',(4500,5400),(0,0,0,0));out.alpha_composite(t,((4500-t.width)//2,Y))
        k=len(m);q=k*PX;pad=4*PX
        if tone=='dark':
            box=np.zeros((q+2*pad,q+2*pad,4),'uint8');box[...]=(245,240,228,255);ink=np.repeat(np.repeat(m,PX,0),PX,1);v=box[pad:pad+q,pad:pad+q];v[ink]=(0,0,0,0)
        else:
            box=np.zeros((q+2*pad,q+2*pad,4),'uint8');ink=np.repeat(np.repeat(m,PX,0),PX,1);box[pad:pad+q,pad:pad+q][ink]=(19,35,63,255)
        c=Image.fromarray(box);out.alpha_composite(c,((4500-c.width)//2,5400-c.height-120))
        f=f'{O}{n}{TAG}{tone}.png';out.save(f)
        res=[]
        for col in (['#1f2a44'] if tone=='dark' else ['#f1ebdd','#ffffff','#efc4cf']):
            g=Image.new('RGBA',out.size,col);g.alpha_composite(out);s=g.convert('RGB').resize((1500,1800),Image.BILINEAR);r=zxingcpp.read_barcodes(np.asarray(s));res.append(r[0].text if r else 'FAIL')
        print(n,tone,k,round(k*PX/300,2),'in',set(res)=={txt},txt,'text w',round(t.width/300,1),flush=True)
