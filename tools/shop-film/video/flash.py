import sys,cv2,numpy as np
def sw(x,th=.1):
    ev=[];lo=hi=x[0];s=0
    for i,v in enumerate(x):
        if v-lo>=th and s<=0: ev.append(i);s=1;hi=v;lo=v
        elif hi-v>=th and s>=0: ev.append(i);s=-1;lo=v;hi=v
        lo=min(lo,v);hi=max(hi,v)
        if s==1: lo=v if v>hi else lo
    return ev
for f in sys.argv[1:]:
    c=cv2.VideoCapture(f);L=[]
    while 1:
        ok,im=c.read()
        if not ok:break
        L.append(cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(36,64),interpolation=cv2.INTER_AREA)/255.)
    L=np.array(L)**2.2; m=0;b=None
    for y in (0,16,32):
        for x in (0,9,18):
            e=sw(L[:,y:y+32,x:x+18].mean((1,2)))
            k=max([sum(1 for q in e if a<=q<a+30) for a in range(len(L))] or [0])
            if k>m:m=k;b=(y,x,e)
    # accumulated like IRIS
    acc=0;tr=[];
    for i in range(1,len(L)):
        d=L[i]-L[i-1];up=(d>.004);dn=(d<-.004);A=up.mean();B=dn.mean()
        v=0
        if A>=.25 or B>=.25: v=d[up].mean() if A>=B else d[dn].mean()
        if v==0: continue
        if acc*v>=0: acc+=v
        else: acc=v; 
        if abs(acc)>=.1 and (not tr or np.sign(acc)!=tr[-1][1]): tr.append((i,np.sign(acc)))
    k2=max([sum(1 for q,_ in tr if a<=q<a+30) for a in range(len(L))])
    print(f,'swings in a second, any quarter of the screen:',m,b,'| like IRIS',k2,[t[0] for t in tr],'(limit 6)')
