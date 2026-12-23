# python3 apply.py <folder of the label's site>: puts the feature place in. Copies the files and makes five small changes; it stops if a place is not found once.
import sys,shutil,os
here=os.path.dirname(os.path.abspath(__file__));to=sys.argv[1]
def put(f,pairs):
    p=os.path.join(to,f);s=open(p,encoding='utf-8').read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
put('public/shop-ui.js',[
 ("BAG.map(function (l) { return l.v + ':' + l.q; }).join(',');","BAG.map(function (l) { return l.v + ':' + l.q; }).join(',') + (window.lpCoupon ? lpCoupon(BAG, S) : '');"),
 ("'</b></p><p class=\"sh-small\">Shipping and taxes are worked out at checkout.</p>' +","'</b></p>' + (window.lpBag ? lpBag(BAG, S) : '') + '<p class=\"sh-small\">Shipping and taxes are worked out at checkout.</p>' +"),
 ("    if (!S.sample) facts();\n    var back = null;","    if (!S.sample) facts();\n    if (window.lpPlace) lpPlace(S);\n    var back = null;")])
put('lib/shell.mjs',[
 ('<link rel="stylesheet" href="/shop.css">\n','<link rel="stylesheet" href="/shop.css">\n<link rel="stylesheet" href="/lp-feature.css">\n'),
 ('<script src="/shop-ui.js" defer></script>\n','<script src="/lp-feature.js" defer></script>\n<script src="/shop-ui.js" defer></script>\n')])
for d,fs in (('api',['offer.mjs']),('lib',['lp-menu.mjs']),('public',['lp-feature.js','lp-feature.css'])):
    for f in fs: shutil.copy(os.path.join(here,d,f),os.path.join(to,d,f))
shutil.copytree(os.path.join(here,'public/lp'),os.path.join(to,'public/lp'),dirs_exist_ok=True)
print('feature place put in')
