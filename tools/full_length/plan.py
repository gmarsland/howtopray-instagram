"""Episode plans: chapters, pictures and verses. Every verse on screen is cut from the Bible file, never typed freely."""
import json,re,sys,words,motifs2,importlib.util
B='/home/user/work/bsb/get-bible-verses-1.0.12/package/data/'
V=json.load(open(B+'berean/berean_verses.json'))['verses'];O=json.load(open(B+'clarkson/index_conversions.json'))['osisRef']
BK=dict(zip('Exodus Numbers Deuteronomy Joshua 1_Samuel 1_Kings 2_Kings 2_Chronicles Job Psalm Proverbs Ecclesiastes Isaiah Jeremiah Lamentations Daniel Malachi Matthew Mark Luke John Acts Romans 1_Corinthians 2_Corinthians Galatians Ephesians Philippians Colossians 1_Thessalonians 1_Timothy 2_Timothy Hebrews James 1_Peter 1_John 3_John Revelation Genesis Leviticus'.replace('_','~').split(),'Exod Num Deut Josh 1Sam 1Kgs 2Kgs 2Chr Job Ps Prov Eccl Isa Jer Lam Dan Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 1Tim 2Tim Heb Jas 1Pet 1John 3John Rev Gen Lev'.split()))
# where today's BSB (read on biblehub.com, 22 December 2026) is worded differently from the file
NOW={'Matthew 8:17':('He took on our','He took up our'),'Luke 18:7':('Will He continue to defer their help?','Will He delay in helping them?'),'Isaiah 53:4':('Surely He took on our infirmities and carried our sorrows; yet we considered Him stricken by God, struck down and afflicted.','Surely He took up our infirmities and carried our sorrows; yet we considered Him stricken, struck down by God, and afflicted.'),'Acts 19:15':('Eventually, one of the evil spirits answered them,','But one day the evil spirit responded,'),'Matthew 14:30':('he was afraid, and beginning to sink,','he was afraid and, beginning to sink,'),'Galatians 5:6':('All that matters is faith, expressed through love.','What matters is faith expressing itself through love.')}
def bible(ref):
    b,c,v=re.match(r'(.+) (\d+):([\d–-]+)$',ref).groups();a,_,z=v.replace('-','–').partition('–');z=z or a
    out=[]
    for i in range(int(a),int(z)+1):
        t=V[O[f"{BK[b.replace(' ','~')]}.{c}.{i}"]];k=NOW.get(f'{b} {c}:{i}')
        if k: assert k[0] in t,ref;t=t.replace(*k)
        out.append(t)
    return ' '.join(out)
def quote(ref,frm=None,to=None):
    t=bible(ref);full=t;i=t.index(frm) if frm else 0
    if to: j=t.index(to,i)+len(to);t=t[i:j]
    else: t=t[i:]
    t=t.strip()
    part=len(t)<len(full)-3
    t=t.rstrip(',;:—').strip()
    if t.count('“')<t.count('”'): t='“'+t if part and not t.startswith('“') else t
    if t.count('“')>t.count('”'): t=t+'”'
    if t.count('”')>t.count('“') and t.endswith('”'): t=t[:-1]
    if t.startswith('“') and t.endswith('”') and t.count('“')==1: t=t[1:-1]
    return t[0].upper()+t[1:],('From ' if part else '')+ref
def ep(n,pic,ch,vs,film=None,sp=.5):
    dur,w=words.join(n);k=[words.n1(x[2]).replace("'",'') for x in w]
    st=[w[i][0] for i in range(len(w)) if i==0 or w[i-1][2][-1] in '.?!']
    snap=lambda t:min(st,key=lambda s:abs(s-t))
    def ph(p,last=False):
        p=[words.n1(x) for x in p.split()];h=[w[i][0] for i in range(len(k)) if k[i:i+len(p)]==p];return (h[-1] if last else h[0]) if h else None
    t0=ph('we are two voices') or ph('were two voices') or 22.6;t1=ph('thank you for listening',True) or dur-32
    C=[]
    for i,(t,title,pics) in enumerate(ch):
        t=t0 if i==0 else snap(t);C.append({'t':t,'title':title,'pics':[]})
        for q in pics:
            if isinstance(q,str): C[-1]['pics'].append([t,q])
            else: C[-1]['pics'].append([snap(q[0]),q[1]])
    VV=[]
    for v in vs:
        tx,rf=quote(*v[1:]);VV.append({'t':v[0],'d':max(9,min(18,4+len(tx)/13)),'text':tx,'ref':rf})
    p={'pic':pic,'close':t1,'chapters':C,'verses':VV}
    if film: p['film']={'file':film[0],'clips':film[1],'speed':sp}
    json.dump(p,open(f'ep/{n:02d}.json','w'),ensure_ascii=False,indent=1)
    print(n,'open',t0,'close',t1,'dur',round(dur));[print('  ',v['t'],v['ref'],'|',v['text']) for v in VV]
