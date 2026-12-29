from mk import *
import json,subprocess,base64,io,math
O2='/tmp/w/qr/out2/'
G='/tmp/gel/fontsource-gelasio-5.3.1/package/files/gelasio-latin-'
FF=''.join(f"@font-face{{font-family:Gelasio;font-weight:{w};font-style:{s};src:url(file://{G}{w}-{s}.woff2)}}" for w in(400,600,700) for s in('normal','italic'))
rays=''.join(f'<line x1="{50+36*math.cos(a)}" y1="{50+36*math.sin(a)}" x2="{50+47*math.cos(a)}" y2="{50+47*math.sin(a)}"/>' for a in[i*math.pi/8 for i in range(16)])
def emb(px,c):return f'<svg width="{px}" height="{px}" viewBox="0 0 100 100" fill="none" stroke="{c}" stroke-width="3" stroke-linecap="round"><circle cx="50" cy="50" r="26"/>{rays}<path stroke-width="4" d="M50 36v28M41 45h18"/></svg>'
def uri(im):
  b=io.BytesIO();im.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
N='#13233f';C='#f5f0e4';Y='#d6b668';D='#a98431'
code=lambda w,u=SW:f'<img src="{uri(panel(w,u))}">'
J=[]
def page(name,w,h,bg,body):J.append(dict(name=name,w=w,h=h,t=bg=='transparent',html=f'<style>{FF}*{{margin:0;box-sizing:border-box}}body{{width:{w}px;height:{h}px;background:{bg};font-family:Gelasio;text-align:center}}.c{{position:absolute;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}}.r{{font-family:Carlito;font-weight:700;letter-spacing:.16em}}img,svg{{display:block}}</style>{body}'))
def coaster(n,bg,ink,gold,l):
  page(n,2244,2244,bg,f'<div class=c>{emb(210,gold)}<div style="height:36px"></div>{l}<div class=r style="font-size:52px;color:{gold if bg==N else ink};margin:34px 0 50px">{REF[n]}</div>{code(880)}</div>')
REF={'coaster-psalm-107-20-3.74':'PSALM 107:20','coaster-1-peter-2-24-3.74':'1 PETER 2:24','coaster-exodus-15-26-3.74':'EXODUS 15:26'}
b=lambda t,c,s=150:f'<div style="font-weight:700;font-size:{s}px;line-height:1.12;color:{c}">{t}</div>'
i=lambda t,c,s=88:f'<div style="font-style:italic;font-size:{s}px;line-height:1.3;color:{c}">{t}</div>'
coaster('coaster-psalm-107-20-3.74',N,C,Y,b('He sent forth His word<br>and healed them;',Y,140)+i('He rescued them from the Pit.',C))
coaster('coaster-1-peter-2-24-3.74',C,N,D,b('“By His stripes<br>you are healed.”',N,170))
coaster('coaster-exodus-15-26-3.74',N,C,Y,i('For I am',C)+b('the LORD<br>who heals you.',Y,170))
page('candle-label-3.97x2.4',2382,1440,N,f'<div class=c>{i("Your word is a lamp to my feet<br>and a light to my path.",C,112)}<div class=r style="font-size:46px;color:{Y};margin:22px 0 34px">PSALM 119:105</div>{code(760)}</div>')
page('enamel-mug-8x2.4',4800,1440,'transparent',f'<div class=c style="width:1700px;left:60px">{i("I lift up my eyes to the hills.<br>From where does my help come?",N,98)}{b("<span style=white-space:nowrap>My help comes from the LORD,</span>",N,104)}{i("the Maker of heaven and earth.",N,98)}<div class=r style="font-size:50px;color:{D};margin-top:30px">PSALM 121:1–2</div></div><div class=c style="width:1100px;left:1850px">{code(1000)}</div><div class=c style="width:1700px;left:3040px">{emb(300,D)}<div style="font-weight:700;font-size:310px;letter-spacing:.04em;line-height:1.1;color:{N}">JESUS</div>{i("is the healer.",D,150)}</div>')
json.dump(J,open('ten.json','w'))
panel(1500,W).save(O2+'block-wear-print.png',dpi=(600,600))
panel(1500,SW).save(O2+'block-wear-short.png',dpi=(600,600))
panel(1500,SF).save(O2+'block-finished-short.png',dpi=(600,600))
# jumper back, flat colours, cream block
m=panel(1500,SW,q=2);kb=Image.new('RGB',(2000,2400),NAVY);kb.paste(m,(250,420));a=np.asarray(kb).astype(int)
near=(abs(a-np.array(CREAM)).sum(2)<abs(a-np.array(NAVY)).sum(2));kb=Image.fromarray(np.where(near[...,None],np.uint8(CREAM),np.uint8(NAVY)).astype('uint8'));kb.save(O2+'knit-back-2000x2400.png')
