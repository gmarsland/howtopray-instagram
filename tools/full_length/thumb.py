"""1280 x 720 pictures for the YouTube list. Film picture on the right where the episode tells a film's story, else the gold line picture."""
import subprocess,html,sys,importlib.util
from playwright.sync_api import sync_playwright
sp=importlib.util.spec_from_file_location('mc','/home/user/podcast-src/plan/make_covers.py');mc=importlib.util.module_from_spec(sp);sp.loader.exec_module(mc)
import motifs2;M=mc.M;M.update(motifs2.M2)
F='/home/user/prayer-app/assets/fonts/';W='/home/user/work/'
T={22:('Is Jesus still the same today?',('film/f1.mp4',1.0+16,0)),17:('Can I reach out to Jesus myself?',('film/f2.mp4',17.2,0)),8:('What is Jesus like?',('film/f4.mp4',31.4,0)),
2:('My child is sick and I am frightened','bed'),5:('Is it my fault I am still sick?','rock'),12:('What if I pray and look foolish?','fire'),11:('How do I love them well while they are sick?','heart'),7:('How do I lead my church to pray for the sick?','people'),16:('Why do we pray “in Jesus’ name”?','crown'),
1:('Does God want me well?','marah'),14:('What did Jesus carry for us?','cross'),9:('What do I hold on to when the symptoms shout?','shield'),13:('How long do I keep asking?','cloud'),10:('Does God love my child more than I do?','bread'),18:('Can I keep asking for my child?','door'),21:('What do I do with my doubts?','flame'),15:('Why did Jesus heal?','hand'),23:('Who gets the glory?','gate'),3:('What do I say when I pray for someone I love?','hand'),19:('What do we do after we pray?','eye'),4:('Is it really my place to pray for the sick?','people'),20:('What do I actually say when I pray?','voice'),24:('Where do I begin?','seed'),6:('Does God still heal today?','crowd')}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');g=b.new_page(viewport={'width':1280,'height':720})
    for n in map(int,sys.argv[1:]):
        t,pic=T[n];sz=112 if len(t)<24 else 96 if len(t)<34 else 84
        if isinstance(pic,tuple):
            subprocess.run(['ffmpeg','-y','-v','error','-ss',str(pic[1]),'-i',W+pic[0],'-frames:v','1','-vf','crop=1080:1344:0:0',W+f'mk/cache/t{n}.jpg'],check=True)
            r=f'<img src="t{n}.jpg" style="position:absolute;right:0;top:0;height:720px;width:580px;object-fit:cover;object-position:50% 30%"><div style="position:absolute;right:480px;top:0;width:101px;height:720px;background:linear-gradient(90deg,#13233f,rgba(19,35,63,0))"></div>'
        else: r=f'<svg width=520 height=520 viewBox="-22 -22 244 244" fill=none stroke="#d6b668" stroke-width=4 stroke-linecap=round stroke-linejoin=round style="position:absolute;right:52px;top:96px"><circle cx=100 cy=100 r=114 stroke-width=2.4 />{M[pic]}</svg>'
        open(W+'mk/cache/t.html','w').write(f'<meta charset=utf-8><style>@font-face{{font-family:Gelasio;src:url(file://{F}Gelasio-Bold.ttf)}}body{{margin:0;width:1280px;height:720px;background:#13233f;position:relative;overflow:hidden}}.f{{fill:#d6b668;stroke:none}}</style>{r}<div style="position:absolute;left:56px;top:0;bottom:0;width:{640 if n in(22,17,8) else 640}px;display:flex;flex-direction:column;justify-content:center"><div style="font:{sz}px/1.08 Gelasio;color:#f5f0e4;text-wrap:balance">{html.escape(t)}</div><div style="width:130px;height:6px;background:#d6b668;margin:34px 0 24px"></div><div style="font:700 34px Carlito;letter-spacing:.16em;color:#d6b668">FULL LENGTH</div></div>')
        g.goto('file://'+W+'mk/cache/t.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(150);g.screenshot(path=W+f'mk/out/thumb-{n:02d}.jpg',type='jpeg',quality=92)
