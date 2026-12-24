# textures: foil mask of the cover, pages with paper colour left to the shader
import cv2, numpy as np
c=cv2.imread('/tmp/w/bf/tex/cover-1.png'); f=c.astype(np.int16); b,g,r=f[...,0],f[...,1],f[...,2]
m=np.clip((r-b-14)*5,0,255).astype(np.uint8)          # gold letters and lines, soft edges
m[(r<70)]=0
cv2.imwrite('/tmp/w/bf/tex/foil.png',m)
w=np.clip((np.minimum(np.minimum(r,g),b)-60)*2,0,255).astype(np.uint8); w[m>40]=0
cv2.imwrite('/tmp/w/bf/tex/white.png',w)
cv2.imwrite('/tmp/w/look.jpg',cv2.resize(np.hstack([c,cv2.cvtColor(m,cv2.COLOR_GRAY2BGR),cv2.cvtColor(w,cv2.COLOR_GRAY2BGR)]),None,fx=.16,fy=.16,interpolation=cv2.INTER_AREA))
