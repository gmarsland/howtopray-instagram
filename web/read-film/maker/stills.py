import cv2,os,sys; from finish import grade
for s,k in (('wide','w'),('tall','t')):
    for n,f in (('night',f'big/{k}n/000'),('lit',f'big/{k}n/030'),('open',f'big/{k}n/149'),('morning',f'big/{k}m/149')):
        p=f'/tmp/w/bf/{f}.png'
        if os.path.exists(p): cv2.imwrite(f'/tmp/w/bf/out/{s}-{n}.webp',grade(cv2.imread(p)),[cv2.IMWRITE_WEBP_QUALITY,78]); print(s,n,os.path.getsize(f'/tmp/w/bf/out/{s}-{n}.webp')//1000,'KB')
