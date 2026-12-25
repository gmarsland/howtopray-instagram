import numpy as np,cv2
from PIL import Image
P={1:"338,170 540,218 548,205 535,170 520,135 530,108 560,100 600,105 650,130 685,160 695,185 680,205 635,230 625,250 850,348 795,572 815,580 850,560 885,550 908,570 913,610 905,660 885,705 855,732 830,738 805,720 790,690 765,660 665,870 440,812 437,830 455,870 462,905 445,925 410,932 360,920 310,890 285,860 295,835 335,815 360,790 355,778 152,690 215,455 195,450 160,468 130,478 100,460 92,410 100,360 125,315 165,295 195,305 215,345 235,365",
5:"338,165 570,235 575,215 555,175 543,145 555,115 590,103 640,115 690,145 725,170 730,190 710,212 665,235 650,262 852,348 788,592 810,598 850,575 885,565 912,580 924,620 918,670 890,730 855,765 830,770 805,750 785,705 755,682 665,870 448,815 443,835 460,875 470,905 455,935 415,943 360,930 310,900 275,862 285,835 330,815 360,795 355,780 152,692 250,465 270,505 290,528 320,535 355,520 385,485 402,440 405,395 395,360 370,342 340,345 305,365 285,372"}
W=Image.new('RGB',(1000,450))
for j,i in enumerate((1,5)):
    im=Image.open(f'pz{i}.png').convert('RGB');big=im.crop((970,1540,1220,1790)).resize((1000,1000),Image.LANCZOS)
    m=np.zeros((1000,1000),np.uint8);cv2.fillPoly(m,[np.array([tuple(map(int,q.split(','))) for q in P[i].split()],np.int32)],1)
    K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));g=np.full(m.shape,cv2.GC_BGD,np.uint8);g[cv2.dilate(m,K(13))>0]=cv2.GC_PR_BGD;g[m>0]=cv2.GC_PR_FGD;g[cv2.erode(m,K(13))>0]=cv2.GC_FGD
    cv2.grabCut(np.asarray(big)[...,::-1].copy(),g,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
    f=((g==1)|(g==3)).astype(np.uint8);f=cv2.morphologyEx(cv2.morphologyEx(f,cv2.MORPH_CLOSE,K(9)),cv2.MORPH_OPEN,K(9));f=cv2.GaussianBlur(f.astype(np.float32),(0,0),3);al=np.clip((f-.45)/.4,0,1)
    al=np.asarray(Image.fromarray((al*255).astype('uint8')).resize((250,250),Image.BOX))
    mk=np.asarray(Image.open(f'pzm{i}.png')).copy();mk[1400:1960,800:1400]=0;mk[1540:1790,970:1220]=al;Image.fromarray(mk).save(f'pzm{i}.png')
    W.paste(Image.composite(im,Image.new('RGB',im.size,'#e4572e'),Image.open(f'pzm{i}.png')).crop((850,1450,1350,1900)),(j*500,0))
W.save('c.jpg')
