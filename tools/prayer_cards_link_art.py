import json
src=open('/tmp/xm/art.py').read().split('def scene')[0]; exec(src)
EM='<svg viewBox="0 0 64 64" style="width:%spx" fill="none" stroke="#d6b668" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.3"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>'
def card(h,v,r,st): return f'<div class="k" style="{st}"><div class="i">{EM%46}<i>{h}</i><p>{v}</p><b>{r}</b></div></div>'
html=f'''<style>{FONTS}*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;overflow:hidden;background:radial-gradient(900px 620px at 72% 40%,#2c4b74,#1b3256 50%,#13233f);color:#f5f0e4;font-family:Gelasio;position:relative}}
.t{{position:absolute;left:70px;top:112px;width:520px}}.t h1{{font-size:78px;line-height:1.04;font-weight:700;margin:22px 0 24px}}.t p{{font-size:34px;line-height:1.35;color:#e9dfc6}}
.k{{position:absolute;width:290px;height:406px;border-radius:14px;background:#13233f;padding:12px;box-shadow:0 24px 50px -12px #060d1a;border:1px solid #d6b66866}}
.i{{height:100%;border:1.5px solid #d6b668;outline:1px solid #d6b66877;outline-offset:-7px;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:18px}}
.i i{{color:#d6b668;font-size:22px;line-height:1.2}}.i p{{font-size:24px;line-height:1.36;font-weight:500;text-wrap:balance}}.i b{{color:#d6b668;font:700 17px Carlito;letter-spacing:1px}}</style>
<div class="t">{EM%84}<h1>52 prayers for the sick</h1><p>One for each hard moment, with God’s Word to stand on. Free.</p></div>
{card('','','', 'left:640px;top:128px;transform:rotate(-11deg)')}{card('','','', 'left:838px;top:128px;transform:rotate(9deg)')}
{card('When you are afraid','When I am afraid, I put my trust in You.','PSALM 56:3','left:738px;top:100px')}'''
json.dump({'og-cards':[1200,630,html]},open('pages.json','w'))
