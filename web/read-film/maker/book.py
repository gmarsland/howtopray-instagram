# The book opens, by lamplight: the real hardcover, its own first pages, the room of /read.
# python3 book.py SHAPE(wide|tall) LIGHT(night|morning) OUTDIR SCALE SAMPLES FRAME[,FRAME|A-B...]      30 frames a second, 150 frames
import bpy, sys, math, os, numpy as np
from mathutils import Vector, Matrix
SHAPE, LIGHT, OUTDIR, SCALE, SPP, FR = sys.argv[1:7]; SCALE=float(SCALE); SPP=int(SPP)
frames=[]
for p in FR.split(','): a,*b=p.split('-'); frames+=range(int(a),int(b[0])+1) if b else [int(a)]
HERE=os.path.dirname(os.path.abspath(__file__)); TEX=os.path.join(HERE,'tex')
MY=9 if SPP==14 else SPP; PIECE='room'; src=open(os.path.join(HERE,'../house/draw.py')).read().split('\nstone = ')[0]
sys.argv=['draw','room',LIGHT,'x.png','600','48']; exec(src.replace("f.inputs['Detail'].default_value = 8","f.inputs['Detail'].default_value = 2").replace("q.inputs['Detail'].default_value = 5","q.inputs['Detail'].default_value = 2").replace("l.new(u.outputs['Normal'], p.inputs['Normal'])","(l.new(u.outputs['Normal'], p.inputs['Normal']) if bump else None)"))                      # lin, mat, box, profile, ring
rsrc=open(os.path.join(HERE,'../read/draw.py')).read(); exec(rsrc[rsrc.index('def smooth'):rsrc.index('sky = bpy.data.worlds')])   # smooth, turned, lamp
clamp=lambda x:np.clip(x,0,1); E=lambda x:(lambda u:u*u*u*(u*(u*6-15)+10))(clamp(x)); S=lambda x:(lambda u:u*u*(3-2*u))(clamp(x))
FPS=30; LAST=149
# ---------- time ----------
def lampon(t): return float(1-(1-clamp((t-.30)/.55))**2.2) if LIGHT=='night' else 0
def cover_o(t): return float(E((t-1.0)/1.55))
SHEETS=[(1.62,1.25),(1.92,1.25),(2.36,1.25),(2.86,1.2),(3.18,1.2)]                # each leaf: when it lifts, how long it takes
def pan(t): return float(E((t-1.0)/2.1))
def timber(a,b,c,rough,along=(1.6,34,34)):                          # wood with its grain running from left to right
    m=bpy.data.materials.new('timber'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=rough
    co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=along; l.new(co.outputs['Object'],mp.inputs[0]); q=n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=2.2; q.inputs['Detail'].default_value=4; q.inputs['Distortion'].default_value=.6; l.new(mp.outputs[0],q.inputs['Vector'])
    r_=n.new('ShaderNodeValToRGB'); e=r_.color_ramp.elements; e[0].position=.32; e[0].color=lin(a); e[1].position=.68; e[1].color=lin(c); x=e.new(.5); x.color=lin(b); l.new(q.outputs['Fac'],r_.inputs[0]); l.new(r_.outputs[0],p.inputs['Base Color'])
    u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.12; u.inputs['Distance'].default_value=.0006; l.new(q.outputs['Fac'],u.inputs['Height']); l.new(u.outputs[0],p.inputs['Normal']); return m
# ---------- room ----------
wall=mat('#2c4a7c','#284575',.92,3,0,.002); wood=mat('#f1e9d8','#e6dcc6',.42,6,0,.0015); oak=timber('#5a3920','#714a2c','#845a37',.38,(1.1,17,17)); brass=mat('#d6b668','#b8934a',.28,9,.05,.001,metal=1)
g,b0,t0=.62,1.0,2.4; top=.80
for a in ((-4,-g,-1,5),(g,5,-1,5),(-g,g,-1,b0),(-g,g,t0,5)): box(a[0],a[1],0,.22,a[2],a[3],wall,0)
for s in (-1,1): box(min(s*g,s*(g-.055)),max(s*g,s*(g-.055)),.06,.13,b0,t0,wood,.006); box(min(s*g,s*(g+.09)),max(s*g,s*(g+.09)),-.022,.02,b0-.02,t0+.09,wood,.007)
box(-g,g,.056,.134,b0,b0+.06,wood,.006)
profile([(.06,b0-.035),(-.13,b0-.035),(-.145,b0-.025),(-.145,b0-.005),(-.135,b0+.004),(.06,b0+.004)],-g-.13,g+.13,wood)
cloth=bpy.data.materials.new('cloth'); cloth.use_nodes=True; n,l=cloth.node_tree.nodes,cloth.node_tree.links; p=n['Principled BSDF']; p.inputs['Base Color'].default_value=lin('#eadfc6'); p.inputs['Roughness'].default_value=.95
tr=n.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=lin('#f3d9a8'); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.42; l.new(p.outputs[0],mx.inputs[1]); l.new(tr.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
nn,k,hold,s=200,90,b0+.12,1; v=[]
for i in range(nn):
    u=i/(nn-1)
    for j in range(k):
        z=t0+.17-(t0+.17-.62)*j/(k-1); near=math.exp(-((z-hold)/(.5 if z>hold else .4))**2); x=.90-(.34*u)*(1-.42*near)-.01*near
        v.append((s*x,-.105+(.028*math.sin(u*40+.7*math.sin(z*2.3))+.009*math.sin(u*85+z*4))*(1-.4*near),z))
smooth(v,[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(nn-1) for j in range(k-1)],cloth,.003)
box(-2.2,3.2,-1.3,-.2,top-.045,top,oak,.008)
# ---------- where the book stands, where the lamp is ----------
BX,BY=(.52,-.66); TILT=math.radians(19); LEDGE=.014
LS=.76 if SHAPE=='wide' else .72; L=(BX-(.32 if SHAPE=='wide' else .27),-.36 if SHAPE=='wide' else -.30,top)
turned([(r*LS,z*LS) for r,z in [(0,0),(.085,0),(.088,.014),(.034,.04),(.062,.11),(.078,.18),(.05,.26),(.02,.3),(.014,.38)]],mat('#2f5a92','#24497a',.22,9,.05,.001),L)
shade=bpy.data.materials.new('shade'); shade.use_nodes=True; sp=shade.node_tree.nodes['Principled BSDF']; sp.inputs['Base Color'].default_value=lin('#f1e4c6'); sp.inputs['Roughness'].default_value=.9; sp.inputs['Emission Color'].default_value=lin('#ffb05a')
turned([(.175*LS,.335*LS),(.1*LS,.565*LS)],shade,L)
# the wooden stand: a leaning board, a ledge, a low lip; the book leans on it
ST=bpy.data.objects.new('ST',None); col.objects.link(ST); ST.location=(BX,BY,top+.010); ST.rotation_euler=(math.pi/2-TILT,0,0)
stand=timber('#6a4426','#875c3a','#9b6f49',.36,(3,52,52)); PW=.158 if SHAPE=='wide' else .135
for o in (box(-PW,PW,-.004,.175,-.0165,-.0025,stand,.004,3),box(-PW-.006,PW+.006,-.012,-.0005,-.0165,.034,stand,.0035,3),box(-PW-.006,PW+.006,-.012,.0045,.034,.040,stand,.0025,3)): o.parent=ST
# ---------- the book ----------
inch=.0254; JW,BW,BHT,SPN=.010,.1504,9.235*inch,.0138; TH=.0026; T=.0100; PWD,PH=.1524,.2286; PX,PY=.0035,(BHT-PH)/2; SEG=[('back',BW),('j',JW),('sp',SPN),('j',JW),('front',BW)]
def img(f,cs='sRGB'):
    i=bpy.data.images.load(os.path.join(TEX,f)); i.colorspace_settings.name=cs; return i
def tex(n,f,cs='sRGB',uv=None,l=None):
    t=n.new('ShaderNodeTexImage'); t.image=img(f,cs); t.interpolation='Cubic'; t.extension='EXTEND'
    if uv: l.new(uv,t.inputs[0])
    return t
def covermat():
    m=bpy.data.materials.new('cover'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; uv=n.new('ShaderNodeUVMap').outputs[0]
    c=tex(n,'cover-1.png',uv=uv,l=l); f=tex(n,'foil.png','Non-Color',uv,l)
    geo=n.new('ShaderNodeNewGeometry')
    hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=1; tt=n.new('ShaderNodeMix'); tt.data_type='RGBA'; tt.blend_type='MULTIPLY'; tt.inputs[0].default_value=1; tt.clamp_result=False; tt.inputs[7].default_value=(.85,2.3,3.7,1); l.new(c.outputs[0],tt.inputs[6]); l.new(tt.outputs[2],hs.inputs['Color'])
    mc=n.new('ShaderNodeMix'); mc.data_type='RGBA'; l.new(f.outputs[0],mc.inputs[0]); l.new(hs.outputs[0],mc.inputs[6]); mc.inputs[7].default_value=lin('#e9c774'); l.new(mc.outputs[2],p.inputs['Base Color'])
    l.new(f.outputs[0],p.inputs['Metallic']); wt=tex(n,'white.png','Non-Color',uv,l); mw=n.new('ShaderNodeMix'); mw.data_type='RGBA'; l.new(wt.outputs[0],mw.inputs[0]); l.new(mc.outputs[2],mw.inputs[6]); mw.inputs[7].default_value=lin('#f5f0e4'); l.new(mw.outputs[2],p.inputs['Base Color'])
    sp_=n.new('ShaderNodeSeparateXYZ'); l.new(uv,sp_.inputs[0]); a1=n.new('ShaderNodeMath'); a1.operation='MULTIPLY_ADD'; l.new(sp_.outputs[1],a1.inputs[0]); a1.inputs[1].default_value=-.22; l.new(sp_.outputs[0],a1.inputs[2])
    a2=n.new('ShaderNodeMath'); a2.operation='SUBTRACT'; l.new(a1.outputs[0],a2.inputs[0]); global GL; GL=a2.inputs[1]; GL.default_value=9
    a3=n.new('ShaderNodeMath'); a3.operation='MULTIPLY'; l.new(a2.outputs[0],a3.inputs[0]); l.new(a2.outputs[0],a3.inputs[1]); a4=n.new('ShaderNodeMath'); a4.operation='MULTIPLY'; a4.inputs[1].default_value=-1/(.032**2); l.new(a3.outputs[0],a4.inputs[0]); a5=n.new('ShaderNodeMath'); a5.operation='EXPONENT'; l.new(a4.outputs[0],a5.inputs[0])
    a6=n.new('ShaderNodeMath'); a6.operation='MULTIPLY'; l.new(a5.outputs[0],a6.inputs[0]); l.new(f.outputs[0],a6.inputs[1]); a7=n.new('ShaderNodeMath'); a7.operation='MULTIPLY'; a7.inputs[1].default_value=.75; l.new(a6.outputs[0],a7.inputs[0]); p.inputs['Emission Color'].default_value=lin('#ffe9b0'); l.new(a7.outputs[0],p.inputs['Emission Strength'])
    r=n.new('ShaderNodeMapRange'); r.inputs[3].default_value=.62; r.inputs[4].default_value=.30; l.new(f.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Roughness'])
    # the weave of the cloth, and the gold pressed into it
    mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(14.144*inch/.00042,10.417*inch/.00042,1); l.new(uv,mp.inputs[0])
    sx=n.new('ShaderNodeSeparateXYZ'); l.new(mp.outputs[0],sx.inputs[0]); wv=[]
    for ax in (0,1): q=n.new('ShaderNodeMath'); q.operation='SINE'; mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=3.14159; l.new(sx.outputs[ax],mu.inputs[0]); l.new(mu.outputs[0],q.inputs[0]); a=n.new('ShaderNodeMath'); a.operation='ABSOLUTE'; l.new(q.outputs[0],a.inputs[0]); wv.append(a)
    ad=n.new('ShaderNodeMath'); ad.operation='ADD'; l.new(wv[0].outputs[0],ad.inputs[0]); l.new(wv[1].outputs[0],ad.inputs[1])
    iv=n.new('ShaderNodeMath'); iv.operation='MULTIPLY_ADD'; l.new(f.outputs[0],iv.inputs[0]); iv.inputs[1].default_value=-1.6; iv.inputs[2].default_value=1; 
    ht=n.new('ShaderNodeMath'); ht.operation='ADD'; l.new(ad.outputs[0],ht.inputs[0]); l.new(iv.outputs[0],ht.inputs[1])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.00012; l.new(ht.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],p.inputs['Normal'])
    p.inputs['Specular IOR Level'].default_value=.3; p.inputs['Sheen Weight'].default_value=.03; p.inputs['Sheen Roughness'].default_value=.4; return m
def papermat(front=None,back=None,thin=.30):
    m=bpy.data.materials.new('paper'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=.86; uv=n.new('ShaderNodeUVMap').outputs[0]
    base=lin('#f7efdc')
    def side(f,flip):
        if not f: r=n.new('ShaderNodeRGB'); r.outputs[0].default_value=base; return r.outputs[0]
        u=uv
        if flip: mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(-1,1,1); mp.inputs['Location'].default_value=(1,0,0); l.new(uv,mp.inputs[0]); u=mp.outputs[0]
        t=tex(n,f,uv=u,l=l); mu=n.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; l.new(t.outputs[0],mu.inputs[6]); mu.inputs[7].default_value=base; return mu.outputs[2]
    a,b=side(front,False),side(back,True)
    if front or back: ge=n.new('ShaderNodeNewGeometry'); x=n.new('ShaderNodeMix'); x.data_type='RGBA'; l.new(ge.outputs['Backfacing'],x.inputs[0]); l.new(a,x.inputs[6]); l.new(b,x.inputs[7]); a=x.outputs[2]
    l.new(a,p.inputs['Base Color'])
    if thin: tr=n.new('ShaderNodeBsdfTranslucent'); l.new(a,tr.inputs[0]); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=thin*.6; l.new(p.outputs[0],mx.inputs[1]); l.new(tr.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
    return m
def edgemat():
    m=bpy.data.materials.new('edge'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=.9; co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(30,30,9000); l.new(co.outputs['Object'],mp.inputs[0]); q=n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=1; q.inputs['Detail'].default_value=2; l.new(mp.outputs[0],q.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[0].color=lin('#b9ab8c'); r.color_ramp.elements[1].position=.6; r.color_ramp.elements[1].color=lin('#f4ead4'); l.new(q.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); return m
# the case: one outline drawn in x and z, bent at the two joints
ds=.0004; edges=np.cumsum([0]+[w for _,w in SEG]); NS=int(round(edges[-1]/ds)); sm=np.linspace(0,edges[-1],NS+1)
def smo(x,c,w): return .5+.5*np.tanh((x-c)/w)
def casepath(o):
    asp=math.pi/2+o*1.08; afr=o*(math.pi+.046)
    c1=edges[1]+JW*.86; c2=edges[3]+JW*.14
    a=math.pi+(asp-math.pi)*smo(sm,c1,.0011)+(afr-asp)*smo(sm,c2,.0011)
    x=np.concatenate([[0],np.cumsum(np.cos((a[1:]+a[:-1])/2))*ds]); z=np.concatenate([[0],np.cumsum(np.sin((a[1:]+a[:-1])/2))*ds])
    i=int(round(c1/ds)); return x-x[i]-.0022,z,a
half=np.where((sm<edges[1])|(sm>edges[4])|((sm>edges[2])&(sm<edges[3])),TH/2,TH/5); half=np.convolve(np.pad(half,6,'edge'),np.ones(13)/13,'valid')
dec=np.unique(np.concatenate([np.arange(0,int(edges[1]/ds)-4,24),np.arange(int(edges[1]/ds)-4,int(edges[4]/ds)+5,1),np.arange(int(edges[4]/ds)+5,NS,24),[NS]]))
def ulook(s):                                                       # which place of the printed wrap lies here (inches from the left)
    return np.interp(s,edges,[.591,.591+BW/inch,6.90,7.244,14.144-.591-BW/inch,14.144-.591])/14.144
def casegeo(o):
    x,z,a=casepath(o); nx,nz=-np.sin(a),np.cos(a); out=[]
    for sg in (1,-1):
        for y in (0,BHT): out.append(np.stack([x+sg*nx*half,np.full_like(x,y),z+sg*nz*half],1)[dec])
    return np.concatenate(out)
def casemesh():
    v=casegeo(0); K=len(dec); f=[]; mi=[]
    for i in range(K-1):
        f+=[(i,i+K,i+K+1,i+1),(2*K+i,2*K+i+1,3*K+i+1,3*K+i),(i,i+1,2*K+i+1,2*K+i),(K+i,3*K+i,3*K+i+1,K+i+1)]; mi+=[0,1,1,1]
    f+=[(0,2*K,3*K,K),(K-1,2*K-1,4*K-1,3*K-1)]; mi+=[1,1]
    me=bpy.data.meshes.new('case'); me.from_pydata(v.tolist(),[],f); me.update(); u=ulook(sm)[dec]; vv0,vv1=.591/10.417,1-.591/10.417
    uv=me.uv_layers.new(name='uv'); cu=np.concatenate([u]*4); cv=np.concatenate([np.full(K,vv0),np.full(K,vv1)]*2)
    li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li); uv.data.foreach_set('uv',np.stack([cu[li],cv[li]],1).ravel()); me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',[True]*len(f))
    me.materials.append(covermat()); me.materials.append(mat('#1a2c52','#16264a',.7,40,.3,.0004)); me.validate(); return me
def holder(me):
    o=bpy.data.objects.new('m',me); col.objects.link(o); o.parent=ST; o.shape_key_add(name='a'); k=o.shape_key_add(name='b'); return o
moving=[]
case=holder(casemesh()); bv=case.modifiers.new('b','BEVEL'); bv.width=.0007; bv.segments=2; bv.limit_method='ANGLE'; bv.angle_limit=math.radians(60); moving.append((case,lambda t:casegeo(cover_o(t))))
# the paper pasted inside the front board
NXI=18
def pastegeo(o):                                                    # from the first page, across the joint, onto the inside of the board
    x,z,a=casepath(o); idx=np.linspace(int((edges[4]+.0005)/ds),NS-int(.0045/ds),NXI-8).astype(int); nx,nz=-np.sin(a),np.cos(a); q=half+.00022
    bx,bz=(x-nx*q)[idx],(z-nz*q)[idx]; p0=np.array([PX+.0004,T-.0002-.0026*o+.0002]); p3=np.array([bx[0],bz[0]]); th=a[idx[0]]; L_=np.hypot(*(p3-p0)); p1=p0+np.array([math.cos(o*math.pi*.5)*.0,1])*0+np.array([0,.35*L_*math.sin(o*math.pi)]); p2=p3-np.array([math.cos(th),math.sin(th)])*.4*L_
    u=np.linspace(0,1,9)[:-1,None]; c=(1-u)**3*p0+3*(1-u)**2*u*p1+3*(1-u)*u*u*p2+u**3*p3
    X_=np.concatenate([np.minimum(c[:,0],PX+.0002*(1-u[:,0])),bx]); Z_=np.concatenate([c[:,1],bz]); return np.concatenate([np.stack([X_,np.full_like(X_,y),Z_],1) for y in (.0045,BHT-.0045)])
def strip(v,K,m):
    me=bpy.data.meshes.new('s'); me.from_pydata(v.tolist(),[],[(i,i+1,K+i+1,K+i) for i in range(K-1)]); me.update(); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*(K-1)); return me
paste=holder(strip(pastegeo(0),NXI,papermat(thin=0))); moving.append((paste,lambda t:pastegeo(cover_o(t))))
# the block of all the pages that stay, and its first page
KX=90; xs=np.linspace(0,1,KX)**1.5*PWD; ZB=TH/2+.0002
def topz(o): return T-.0002-.0026*o*np.exp(-xs/.012)+.0011*o*np.exp(-((xs-.040)/.028)**2)
def blockgeo(o):
    z=topz(o); x=PX+xs-.0006*o*(xs/PWD); lo=np.full(KX,ZB)
    return np.concatenate([np.stack([x,np.full(KX,y),q],1) for q in (z,lo) for y in (PY,PY+PH)])
def blockmesh():
    v=blockgeo(0); K=KX; f=[];mi=[]
    for i in range(K-1): f+=[(i,i+1,K+i+1,K+i),(i,2*K+i,2*K+i+1,i+1),(K+i,K+i+1,3*K+i+1,3*K+i)]; mi+=[0,1,1]
    f+=[(K-1,3*K-1,4*K-1,2*K-1),(0,K,3*K,2*K)]; mi+=[1,1]
    me=bpy.data.meshes.new('block'); me.from_pydata(v.tolist(),[],f); me.update(); uv=me.uv_layers.new(name='uv'); cu=np.tile(xs/PWD,4); cv=np.repeat([0,1,0,1],K); li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li); uv.data.foreach_set('uv',np.stack([cu[li],cv[li]],1).ravel()); me.polygons.foreach_set('material_index',mi); me.materials.append(papermat('p-009.png',thin=0)); me.materials.append(edgemat()); return me
block=holder(blockmesh()); moving.append((block,lambda t:blockgeo(cover_o(t))))
# the leaves that turn: free endpaper, half title, title page, dedication, contents
KS,KY=100,22; ss=np.linspace(0,PWD,KS); ys=np.linspace(0,1,KY); N=len(SHEETS); LEAD=.50; SKEW=.085
_X,_Z=pastegeo(1.0)[:NXI,0],pastegeo(1.0)[:NXI,2]; _o=np.argsort(_X); BOARD=np.interp(PX-ss,_X[_o],_Z[_o]); BOARD=np.convolve(np.pad(BOARD,6,'edge'),np.ones(13)/13,'valid')
def leafgeo(k,t):
    st,du=SHEETS[k]; tau=clamp((t-st)/du); o=cover_o(t); q=ss/PWD; Y=ys[:,None]
    loc=clamp(tau*(1+LEAD+SKEW)-LEAD*(1-q)[None]-SKEW*Y); u=.62*S(loc)+.38*E(loc); a=math.pi*u; d=PWD/(KS-1)
    am=(a[:,1:]+a[:,:-1])/2; x=np.concatenate([np.zeros((KY,1)),np.cumsum(np.cos(am),1)*d],1); z=np.concatenate([np.zeros((KY,1)),np.cumsum(np.sin(am),1)*d],1)
    m=float(E(tau)); right=np.interp(ss,xs,topz(o))-topz(o)[0]+.0005*(N-k)
    zh=topz(o)[0]; left=(BOARD-zh)*S(ss/.016)+.00035*(k+1)*(1-np.exp(-ss/.01))+.0011*(1+.2*k)*np.exp(-((ss-.045)/.035)**2)*S(ss/.02)
    w=u.mean(1,keepdims=True); z=z+zh+(1-u)*right[None]+u*left[None]
    return np.stack([PX+x-.0004*k*w,np.broadcast_to(PY+Y*PH,x.shape),z],2).reshape(-1,3)
def leafmesh(k,fr,ba):
    v=leafgeo(k,0); f=[(j*KS+i,j*KS+i+1,(j+1)*KS+i+1,(j+1)*KS+i) for j in range(KY-1) for i in range(KS-1)]; me=bpy.data.meshes.new('leaf'); me.from_pydata(v.tolist(),[],f); me.update(); uv=me.uv_layers.new(name='uv'); li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li); uv.data.foreach_set('uv',np.stack([(li%KS)/(KS-1),(li//KS)/(KY-1)],1).ravel()); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.materials.append(papermat(fr,ba)); return me
for k,(fr,ba) in enumerate([(None,None),('p-001.png',None),('p-003.png','p-004.png'),('p-005.png',None),('p-007.png',None)]): moving.append((holder(leafmesh(k,fr,ba)),lambda t,k=k:leafgeo(k,t)))
# ---------- the window: the hill, the flock, the shepherd's light ----------
glass=bpy.data.materials.new('sky'); glass.use_nodes=True; n,l=glass.node_tree.nodes,glass.node_tree.links; em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=1.0 if LIGHT=='night' else 1.1; uvn=n.new('ShaderNodeUVMap').outputs[0]; l.new(tex(n,f'sky-{LIGHT}.png',uv=uvn,l=l).outputs[0],em.inputs[0]); l.new(em.outputs[0],n['Material Output'].inputs[0])
SY=.36; me=bpy.data.meshes.new('sky'); me.from_pydata([(-.6,SY,.9),(1.4,SY,.9),(1.4,SY,1.9),(-.6,SY,1.9)],[],[(0,1,2,3)]); u=me.uv_layers.new(name='uv'); u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]); me.materials.append(glass); so=bpy.data.objects.new('sky',me); col.objects.link(so); so.visible_diffuse=so.visible_glossy=so.visible_shadow=False
near=lambda x:1.128+.030*math.cos((x-.30)*5.2)+.004*math.sin(x*17)
def glow(r,e,c):
    m=bpy.data.materials.new('g'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; em=n.new('ShaderNodeEmission'); em.inputs[0].default_value=lin(c); em.inputs[1].default_value=e; tr=n.new('ShaderNodeBsdfTransparent'); mx=n.new('ShaderNodeMixShader'); tc=n.new('ShaderNodeTexCoord'); vl=n.new('ShaderNodeVectorMath'); vl.operation='LENGTH'; l.new(tc.outputs['Object'],vl.inputs[0]); rm=n.new('ShaderNodeMapRange'); rm.interpolation_type='SMOOTHERSTEP'; rm.inputs[1].default_value=0; rm.inputs[2].default_value=r; rm.inputs[3].default_value=1; rm.inputs[4].default_value=0; l.new(vl.outputs['Value'],rm.inputs[0]); pw=n.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=2.2; l.new(rm.outputs[0],pw.inputs[0]); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=1; l.new(pw.outputs[0],mu.inputs[0]); l.new(mu.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(em.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
    me=bpy.data.meshes.new('g'); me.from_pydata([(-r,0,-r),(r,0,-r),(r,0,r),(-r,0,r)],[],[(0,1,2,3)]); me.materials.append(m); o=bpy.data.objects.new('g',me); col.objects.link(o); o.visible_diffuse=o.visible_glossy=o.visible_shadow=False; return o,mu.inputs[1]
GO=[]
if LIGHT=='night':
    lant=[glow(.020,1.1,'#ffb352'),glow(.0050,5,'#ffdf9a')]; home=[glow(.022,.9,'#ffb352'),glow(.0085,3.2,'#ffd68a')]
    for o,_ in home: o.location=(.505,SY-.004,near(.505)+.0095)
def life(t):                                                         # he comes over the hill from the left of the window frame, and his window is lit when he is home
    if LIGHT!='night': return
    u=float(.35*clamp((t+.4)/4.7)+.65*S((t+.4)/4.7)); x=.615-(.615-.375)*u; z=near(x)-.012-.006*u+.0010*math.sin(t*9.5); fl=.92+.08*math.sin(t*7.3)*math.sin(t*3.1)
    for o,a in lant: o.location=(x,SY-.003,z); a.default_value=fl*.9
    h=float(S((t-4.15)/.45))
    for _,a in home: a.default_value=h*.9
# ---------- light ----------
sky=bpy.data.worlds.new('w'); sc.world=sky; sky.use_nodes=True; bg=sky.node_tree.nodes['Background'].inputs
def lampobj(kind,at,e,c,size,look=None): lamp(kind,at,e,c,size,look); return bpy.data.lights[-1] if False else [o for o in col.objects if o.type=='LIGHT'][-1].data
warm=[]
if LIGHT=='night':
    bg[0].default_value=lin('#5a719f'); bg[1].default_value=.20
    lampobj('SUN',(0,0,5),.55,'#a9c2f5',.03,(-.34,-.62,-.62)); lampobj('AREA',(BX+.5,-2.6,2.0),9,'#86a6ea',1.2,(-.2,1.9,-1.0))
    for z,e in ((.47*LS,1.5),(.36*LS,1.9)): warm.append((lampobj('POINT',(L[0],L[1],L[2]+z),e,'#ffb05c',.045),e))
    warm.append((lampobj('AREA',(BX-.42,BY-.62,1.52),8.2,'#ffc78a',.26,(.42,.66,-.60)),8.2))        # the lamp's light, as it falls on what faces us
    warm.append((lampobj('POINT',(1.5,-2.4,1.9),5.5,'#ffbe7a',.8),5.5))
else:
    bg[0].default_value=lin('#b9c9ea'); bg[1].default_value=.55; lampobj('SUN',(0,0,5),2.6,'#ffd09a',.012,(.42,-.66,-.52)); lampobj('AREA',(.2,.9,1.9),14,'#ffe0b4',1.3,(0,-1,-.1)); lampobj('POINT',(1.4,-2.6,1.7),40,'#ffdfb4',1); lampobj('AREA',(BX-.3,BY-1.2,1.9),21,'#ffe9c8',.8,(.3,1.2,-.9))
# ---------- camera ----------
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36
D=1.15; CZ=1.19
if SHAPE=='wide': RW,RH,FW,CXF,BOT=1600,900,.84,.30,.905
else: RW,RH,FW,CXF,BOT=900,1600,.40,.50,.875
cam.lens=36*D/FW; cam.dof.use_dof=True; cam.dof.aperture_fstop=5.0 if SHAPE=='wide' else 10; cam.dof.aperture_blades=9
def camera(t):
    d=D*(1-.026*float(S((t-1.0)/3.35))); x=BX+(1-pan(t))*(BW/2+.004)+pan(t)*.000
    co.location=(x,BY-D+(D-d),CZ); cam.shift_x=.5-CXF; co.rotation_euler=(math.pi/2,0,0); FHm=FW*RH/RW; ztop=top+.010+BOT*FHm
    cam.shift_y=((ztop-FHm/2)-CZ)/FW; cam.dof.focus_distance=d+.024
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=MY; cy.use_denoising=True; cy.max_bounces=3; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transmission_bounces=2; cy.transparent_max_bounces=6; cy.caustics_reflective=cy.caustics_refractive=False; cy.sample_clamp_indirect=3; cy.use_adaptive_sampling=False; cy.seed=7
sc.render.resolution_x,sc.render.resolution_y=round(RW*SCALE),round(RH*SCALE); sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.compression=15; sc.render.use_persistent_data=False
sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=.5
for o,_ in moving:
    kb=o.data.shape_keys.key_blocks['b']; kb.value=0; kb.keyframe_insert('value',frame=9); kb.value=1; kb.keyframe_insert('value',frame=11)
    ad=o.data.shape_keys.animation_data.action
    for fc in ad.layers[0].strips[0].channelbags[0].fcurves:
        for q in fc.keyframe_points: q.interpolation='LINEAR'
sc.frame_set(10)
for m in bpy.data.materials: m.cycles.emission_sampling='NONE'
import time
for F in frames:
    path=os.path.join(OUTDIR,f'{F:03d}.png')
    if os.path.exists(path): continue
    c=time.time(); t=F/FPS; h=1/FPS if 0<F<LAST else 0
    for o,g_ in moving:
        ks=o.data.shape_keys.key_blocks; A,B=g_(t-h),g_(t+h); ks[0].data.foreach_set('co',A.ravel()); ks[1].data.foreach_set('co',B.ravel()); o.data.vertices.foreach_set('co',A.ravel()); o.data.update()
    on=lampon(t); sp.inputs['Emission Strength'].default_value=.62*on if LIGHT=='night' else 0
    for la,e in warm: la.energy=e*on
    GL.default_value=.28+.72*float(S((t-.38)/1.05)) if LIGHT=='night' else 9
    sc.render.use_border=(F<9 and F>0) or 138<=F<LAST; b_=(0,.45,.62,1) if SHAPE=='wide' else (0,.65,.50,1); sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=b_ if SHAPE=='wide' else (0,.65,.5,.8)
    life(t); camera(t); sc.render.filepath=path; bpy.ops.render.render(write_still=True); print('FRAME',F,round(time.time()-c,1),flush=True)
