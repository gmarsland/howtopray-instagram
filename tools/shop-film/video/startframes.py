"""the picture each person starts to move from: exactly what the scene shows as it opens, without our own additions"""
import sys; sys.path.insert(0,'scripts')
from scenes2 import *
for n in [x for x in ORDER if x!='candle']:
    s=ALL[n](); f=n; im=s.p.full.m[0][...,:3]
    if hasattr(s,'fgmap') and n!='finale': sc,x0,y0=s.fgmap(0.)
    else: sc=s.p.cover(); x0=-(s.p.w*sc-W)/2; y0=-(s.p.h*sc-H)/2
    o=cv2.warpAffine(im,np.float32([[sc,0,x0],[0,sc,y0]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); cv2.imwrite(f'al/start/{n}.jpg',o,[1,95]); print(n,round(sc,3),round(x0),round(y0))
