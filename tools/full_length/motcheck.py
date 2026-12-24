import sys,os
os.environ['MKCACHE']='/home/user/work/mk/cache2'
sys.argv=['render.py']+sys.argv[1:]
import render,numpy as np,pathlib
ks=sorted(p.stem[2:] for p in pathlib.Path('cache').glob('m-*.npy'));me=int(sys.argv[1])
with render.Shots() as s:
    for k in ks[me::3]:
        render.motif(s,k);a=np.load(f'cache/m-{k}.npy',mmap_mode='r');b=np.load(f'cache2/m-{k}.npy',mmap_mode='r')
        d=max(np.abs(a[i].astype(int)-b[i]).mean() for i in range(0,45,4));print('BAD' if d>.3 else 'ok',k,round(d,3),flush=True)
