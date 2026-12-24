"""Swaps in the films that carry the shop's button all the way through (Graham, 24 December 2026). Words, covers and dates stay.
Run it again when more files arrive; name the keys to swap, or none for all that are ready."""
import glob, json, os, shutil, subprocess, sys
S='/mnt/project-files/shop-reels/with-shop-button/'
D='media/clothing-youtube/somebody-told-me/'
src={'%02d'%i:glob.glob(S+'scenes-alone/%02d-*.mp4'%i)[0] for i in range(1,19)}
src.update({f'wear{i}':glob.glob(S+f'wear/scenes-alone/{i}-*.mp4')[0] for i in range(1,7)})
src.update({'wide':S+'somebody-told-me-90-seconds-wide.mp4','90':S+'somebody-told-me-90-seconds-tall.mp4','30':S+'somebody-told-me-30-seconds-tall.mp4','xmas':S+'whose-birthday-is-it-tall-35s.mp4',
 'wear':S+'wear/what-happens-when-you-wear-it-tall-33s.mp4','wearwide':S+'wear/what-happens-when-you-wear-it-wide-33s.mp4'})
m=json.load(open(D+'meta.json')); src={k:f for k,f in src.items() if k in m}
for k in sys.argv[1:] or [k for k in src]:
    f=src[k]
    for p in m[k]['parts']: os.remove(D+p)
    if os.path.getsize(f)>45_000_000:
        subprocess.run(['split','-b','40000000','-d','-a','1',f,D+k+'.part'],check=True)
        m[k]['parts']=sorted(os.path.basename(p) for p in glob.glob(D+k+'.part*'))
    else:
        shutil.copy(f,D+k+'.mp4'); m[k]['parts']=[k+'.mp4']
    m[k]['size']=os.path.getsize(f)
    assert b''.join(open(D+p,'rb').read() for p in m[k]['parts'])==open(f,'rb').read(), k
    print(k,m[k]['parts'],m[k]['size'])
json.dump(m,open(D+'meta.json','w'),indent=1,ensure_ascii=False)
