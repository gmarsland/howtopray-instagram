"""The podcast advertisement: the questions people ask, faster and faster, then stillness, then one line in Graham's own voice.
   python3 ad.py audio | python3 ad.py up|wide [stills t,t]"""
import sys,json,subprocess,pathlib,io
sys.path.insert(0,'/home/user/work/mk')
import numpy as np,words
SR=44100;AUD='/home/user/podcast-src/media/audio/episode-%02d.mp3'
Q=[(2,'How do I pray for my child when I am frightened?','flame'),(5,'Is it my fault I am still sick?','sunrise'),(13,'How long do I keep asking?','cloud'),(1,'Does God want me well?','marah'),(22,'Is Jesus still the same today?','bible'),(8,'What is Jesus like?','road'),
 (21,'What do I do with my doubts?',''),(12,'What if I pray and look foolish?',''),(4,'Is it really my place to pray for the sick?',''),(15,'Why did Jesus heal?',''),(19,'What do we do after we pray?',''),(10,'Does God love my child more than I do?',''),(14,'What did Jesus carry for us?',''),(6,'Does God still heal today?',''),(17,'Can I reach out to Jesus myself?','')]
def find(n,phrase,nth=0):
    _,w=words.join(n);k=[words.n1(x[2]).replace("'",'') for x in w];p=[words.n1(x).replace("'",'') for x in phrase.split()]
    i=[i for i in range(len(k)) if k[i:i+len(p)]==p][nth];return w[i][0],w[i+len(p)-1][1],[round(w[j][0]-w[i][0],3) for j in range(i,i+len(p))]
def load(n,a,b):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',AUD%n,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
def plan():
    t=.3;T=[]
    for i,(n,q,m) in enumerate(Q):
        a,b,w=find(n,q);d=b-a
        if i<6: T.append(dict(ep=n,q=q,m=m,a=a,b=b,t=round(t,3),d=round(d,3),w=w));t+=d+[.32,.2,.1,.04,0,0][i]
        else: T.append(dict(ep=n,q=q,m=m,a=a,b=b,t=round(t,3),d=round(d,3),w=w));t+=[.62,.5,.42,.35,.29,.24,.2,.17,0][i-6]
    stop=T[-1]['t']+T[-1]['d']+.12
    a,b,w=find(5,'Wherever you are listening Jesus is near');g=dict(a=a,b=b,t=round(stop+.85,3),d=round(b-a,3),w=w)
    end=g['t']+g['d']+.7
    return dict(T=T,stop=round(stop,3),g=g,end=round(end,3),dur=round(end+4.6,2))
def audio(P):
    N=int(P['dur']*SR);out=np.zeros(N,np.float32)
    def add(x,t,g=1.):
        i=int(t*SR);x=x[:N-i];out[i:i+len(x)]+=x*g
    def fade(x,i=.02,o=.05):
        a,b=int(i*SR),int(o*SR);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);return x
    rms=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean())
    for i,q in enumerate(P['T']):
        x=fade(load(q['ep'],q['a']-.04,q['b']+.07));x*=.13/rms(x);add(x,q['t']-.04,1 if i<6 or i==14 else .5)
    g=P['g'];x=fade(load(5,g['a']-.05,g['b']+.35),o=.3);add(x*(.13/rms(x)),g['t']-.05)
    def tone(f,d,a,dec):
        t=np.arange(int(d*SR))/SR;y=np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t);return (a*y*np.exp(-t/dec)*np.minimum(1,t/.012)).astype(np.float32)
    # one low note under each question, climbing; it stops dead with the voices
    bed=np.zeros(N,np.float32)
    for i,q in enumerate(P['T']):
        f=73.42*2**([0,3,5,7,10,12,12,14,15,17,19,20,22,24,24][i]/12);x=tone(f,2.6,.075 if i<6 else .035,.8);j=int((q['t']-.1)*SR);j=max(0,j);bed[j:j+len(x)]+=x[:N-j]
    s=int(P['stop']*SR);bed[s:]=0;bed[s-400:s]*=np.linspace(1,0,400);out[s:int((g['t']-.06)*SR)]=0
    e=int((P['end']-.1)*SR)
    for f in (146.83,220,293.66,369.99): x=tone(f,4.6,.03,2.0);x=x[:N-e];x[:2000]*=np.linspace(0,1,2000);bed[e:e+len(x)]+=x
    out=out+bed;out=np.tanh(out*1.05)*.95
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000','-ac','2','ad.wav'],input=out.astype(np.float32).tobytes())
if __name__=='__main__':
    P=plan();json.dump(P,open('plan.json','w'))
    if sys.argv[1]=='audio':
        audio(P);print(P['stop'],P['g'],P['end'],P['dur']);[print(q['t'],q['d'],q['q']) for q in P['T']];sys.exit()
    import render as R
    from playwright.sync_api import sync_playwright
    up=sys.argv[1]=='up';W,H=(1080,1920) if up else (1920,1080);FPS=24
    pos=[0,14,1,13,2,12,3,11,4,10,5,9,6,8,7]   # each question's place in the column: from the outside in
    rowh=106 if up else 58;top=(H-150-rowh*15)/2+20 if up else 74
    items=''.join(f'<div class="s" id="s{i}" style="top:{top+pos[i]*rowh:.0f}px">{R.esc(q["q"])}</div>' for i,q in enumerate(P['T']))
    big=''.join(f'<div class="b" id="b{i}"><svg viewBox="0 0 200 200">{R.M[q["m"]]}</svg><div class="q">'+' '.join(f'<span>{R.esc(w)}</span>' for w in q['q'].split())+'</div></div>' for i,q in enumerate(P['T'][:6]))
    gl=['Wherever','you','are','listening,','Jesus','is','near.']
    emb=lambda s:R.EMB.replace('<svg ',f'<svg width={s} height={s} ')
    css=R.FONT+f"""body{{width:{W}px;height:{H}px}}.s{{position:absolute;left:0;right:0;text-align:center;font:{42 if up else 34}px/{rowh}px Gelasio;color:{R.CREAM};opacity:0}}
.b{{position:absolute;left:{90 if up else 200}px;right:{90 if up else 200}px;top:{(top+3*rowh):.0f}px;height:{9*rowh}px;display:flex;flex-direction:{'column' if up else 'row'};align-items:center;justify-content:center;gap:{40 if up else 70}px;opacity:0;text-align:{'center' if up else 'left'}}}
.b svg{{flex:none;width:{430 if up else 380}px;height:{430 if up else 380}px;stroke-width:2.6}}.q{{font:{92 if up else 84}px/1.16 Gelasio;text-wrap:balance;{'' if up else 'width:max-content;'}max-width:{900 if up else 1000}px}}.q span,.g span{{opacity:.28}}
.b svg *{{stroke-dasharray:1;stroke-dashoffset:1}}.g,.e{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0}}.g div{{font:{88 if up else 86}px/1.3 Gelasio}}.g .j{{font:italic {136 if up else 130}px/1.25 Gelasio;color:{R.GOLD}}}
.e .h{{font:italic {100 if up else 88}px/1.2 Gelasio;color:{R.GOLD};margin-top:34px}}.e .p{{font-size:{58 if up else 46}px;line-height:1.4;margin-top:30px}}.e .w{{font-weight:700;font-size:{58 if up else 52}px;line-height:1.35;margin-top:{54 if up else 34}px}}.e .a{{font-size:{37 if up else 30}px;line-height:1.45;opacity:.86;margin-top:{66 if up else 34}px;max-width:{880 if up else 1300}px;text-wrap:balance}}
.ai{{position:absolute;left:0;right:0;bottom:{68 if up else 56}px;text-align:center;font-size:{29 if up else 25}px;opacity:.72;line-height:1.35}}"""
    body=f"""<div class=fr></div><div class=fr2></div><div id=col>{items}{big}<div class=ai>The voices are made with artificial intelligence.</div></div>
<div class=g><div>{'<br>'.join(' '.join(f'<span>{w}</span>' for w in x) for x in ([gl[:2],gl[2:4]] if up else [gl[:4]]))}</div><div class=j>{' '.join(f'<span>{w}</span>' for w in gl[4:])}</div></div>
<div class=e><div style="color:{R.GOLD}">{emb(170 if up else 120)}</div><div class=h>Jesus is the healer.</div><div class=p>Twenty-four questions, one at a time.{'<br>' if up else ' '}Free to hear. Free to read.</div><div class=w>HowToPrayForTheSick{'<br>' if up else ''}AndExpectAMiracle.com/podcast</div><div class=a>The questions are asked by voices made with artificial intelligence. The last voice is mine, Graham Marsland.<br>Keep seeing your doctor.</div></div>"""
    js="""P=>{document.querySelectorAll('.b svg *').forEach(e=>e.setAttribute('pathLength',1));const $=s=>document.querySelector(s),c=(x)=>Math.max(0,Math.min(1,x)),ez=x=>1-Math.pow(1-c(x),3);
window.at=t=>{const live=t<P.stop;$('#col').style.opacity=live?1:0;
if(live)P.T.forEach((q,i)=>{const s=$('#s'+i),e=t-q.t,nx=P.T[i+1];if(i<6){const b=$('#b'+i),out=(nx?nx.t:q.t+q.d)-.1,k=c((t-out)/.16);b.style.opacity=(e<-.12&&i)?0:Math.min(i?c((e+.12)/.14):1,1-k);b.style.transform='scale('+(1-.12*k)+')';b.querySelectorAll('svg *').forEach(p=>p.style.strokeDashoffset=1-ez((e+(i?.1:.75))/Math.min(1.5,q.d*.7)));b.querySelectorAll('.q span').forEach((w,j)=>w.style.opacity=.28+.72*c((e-q.w[j]+.03)/.12));s.style.opacity=.34*k}
else{const on=c(e/.08),hold=i==14?1:1-c((e-q.d)/.3);s.style.opacity=on*(.34+.66*hold);s.style.color=hold>.4&&on?'#d6b668':'#f5f0e4';s.style.transform='scale('+(1+(i==14?.42:.1)*ez(e/.25)*hold)+')'}});
if(live&&t>P.T[14].t){const k=c((t-P.T[14].t-.3)/.8);for(let i=0;i<14;i++){const s=$('#s'+i);s.style.opacity=Math.min(+s.style.opacity,1-.72*k)}}
const g=$('.g');g.style.opacity=t>=P.g.t-.05?1-c((t-P.end+.35)/.35):0;g.querySelectorAll('span').forEach((w,j)=>{w.style.opacity=c((t-P.g.t-P.g.w[j]+.03)/.18)});
const e=$('.e');e.style.opacity=c((t-P.end)/.5)}}"""
    want=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');g=b.new_page(viewport={'width':W,'height':H});pathlib.Path(f'x{sys.argv[1]}.html').write_text('x');g.goto(f'file:///home/user/work/ad/x{sys.argv[1]}.html')
        g.set_content(f'<style>{css}</style><body>{body}</body>');g.evaluate('document.fonts.ready');g.evaluate(js,P)
        wide=g.evaluate("[...document.querySelectorAll('.s')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width})");print('widest',max(wide))
        if want:
            for t in want: g.evaluate(f'at({t})');g.screenshot(path=f's-{sys.argv[1]}-{t}.jpg',type='jpeg',quality=85)
        else:
            f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',str(FPS),'-i','-','-i','ad.wav','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-crf','19','-c:a','aac','-b:a','160k','-t',str(P['dur']),'-movflags','+faststart',f'podcast-advertisement-{"upright" if up else "wide"}.mp4'],stdin=subprocess.PIPE)
            last=None;prev=None
            for k in range(int(P['dur']*FPS)):
                t=k/FPS
                if t<P['end']+.6 or prev is None: g.evaluate(f'at({t})');prev=g.screenshot(type='jpeg',quality=96)
                f.stdin.write(prev)
            f.stdin.close();f.wait()
        b.close()
