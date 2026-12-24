# Pictures, words and share cards of the films in films.json: python3 make.py <folder with the light copies> <folder with the big films, by id>
import json,subprocess,sys,io
from PIL import Image,ImageDraw,ImageFont,ImageFilter
L,B=sys.argv[1:3]
def frame(f,at,w): return Image.open(io.BytesIO(subprocess.run(['ffmpeg','-v','error','-ss',str(at),'-i',f,'-frames:v','1','-vf',f'scale={w}:-2:flags=lanczos','-f','image2pipe','-c:v','png','-'],capture_output=True,check=True).stdout)).convert('RGB')
G='/tmp/w/fonts/'
for f in json.load(open('films.json')):
    n=f"files/{f['id']}-v{f['v']}"; src=f"{B}/{f['id']}.mp4"
    p=frame(src,f['at'],720); p.save(n+'.webp',quality=82); x,y,w=f['crop']; frame(src,f['cover'],1080).crop((x,y,x+w,y+w*16//9)).resize((480,854),Image.LANCZOS).save(f"files/cover-{f['id']}.webp",quality=80)
    t=lambda x: f'00:{int(x//60):02d}:{x%60:06.3f}'; o=['WEBVTT','']
    for i,(q,a) in enumerate(f['w']): b=5*i; o+=[f'{t(b+.05)} --> {t(b+2.4)}',q,'',f'{t(b+2.5)} --> {t(b+4.9)}',a,'']
    open(n+'.vtt','w').write('\n'.join(o))
    c=p.resize((1200,2133)).crop((0,700,1200,1330)).filter(ImageFilter.GaussianBlur(40)); c=Image.blend(c,Image.new('RGB',c.size,'#13233f'),.82); d=ImageDraw.Draw(c)
    q=p.resize((422,750)); y=f.get('y',60); c.paste(q.crop((0,y,422,y+630)),(70,0)); d.line([(69,0),(69,630)],fill='#d6b668',width=2); d.line([(493,0),(493,630)],fill='#d6b668',width=2)
    k=Image.new('RGBA',c.size,(0,0,0,0)); e=ImageDraw.Draw(k); e.ellipse((227,256,341,370),fill=(19,35,63,215),outline='#d6b668',width=3); e.polygon([(272,297),(272,329),(300,313)],fill='#f5f0e4'); c.paste(k,(0,0),k)
    big=ImageFont.truetype(G+'gelasio.ttf',72); small=ImageFont.truetype(G+'carlito.ttf',34); W=f['q'].split(); R=['']
    for w in W: R[-1:]=[(R[-1]+' '+w).strip()] if d.textlength((R[-1]+' '+w).strip(),big)<580 else [R[-1],w]
    y=315-(len(R)*82+50)//2
    for r in R: d.text((560,y),r,font=big,fill='#f5f0e4'); y+=82
    d.text((560,y+22),f"A film, {f['s']} seconds",font=small,fill='#d6b668'); c.save(n+'-card.jpg',quality=88)
