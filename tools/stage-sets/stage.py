# one studio set per picture: a coloured wall, a floor, a few built shapes, and sun through something. Seeded, so each is its own.
import bpy,random,math,sys,colorsys,time
from mathutils import Vector
W,H=600,800
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=12;s.cycles.use_denoising=True;s.cycles.denoising_prefilter='FAST';s.cycles.denoising_quality='BALANCED';s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=4;s.cycles.diffuse_bounces=3
    s.render.resolution_x,s.render.resolution_y=W,H;s.render.image_settings.file_format='WEBP';s.render.image_settings.quality=84;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    s.render.threads_mode='FIXED';s.render.threads=int(THREADS);return s
def hexl(h):
    h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)/255<=.04045 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (0,2,4))+(1,)
def mat(h,rough=.85,bump=.0,scale=30,rng=random,metal=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=hexl(h);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=6;bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02
        m.node_tree.links.new(t.outputs['Fac'],bp.inputs['Height']);m.node_tree.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def put(o,m):
    o.data.materials.clear();o.data.materials.append(m);return o
def box(x,y,z,sx,sy,sz,m,bev=.012,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,rot,0));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return put(o,m)
def cyl(x,y,z,r,h,m,axis='z',v=96):
    rot={'z':(0,0,0),'y':(math.pi/2,0,0),'x':(0,math.pi/2,0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=v);o=bpy.context.object;b=o.modifiers.new('b','BEVEL');b.width=.01;b.segments=3;b.limit_method='ANGLE';bpy.ops.object.shade_auto_smooth();return put(o,m)
def ball(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=64,ring_count=32);bpy.ops.object.shade_smooth();return put(bpy.context.object,m)
def ring(x,y,z,r,t,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(x,y,z),rotation=(math.pi/2,0,0),major_segments=96,minor_segments=24);bpy.ops.object.shade_smooth();return put(bpy.context.object,m)
def poly(pts,y,th,m):
    me=bpy.data.meshes.new('p');n=len(pts);v=[(x,y,z) for x,z in pts]+[(x,y-th,z) for x,z in pts];f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]
    me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(o);put(o,m);return o
def arch(x,w,h,y,th,m,z0=0):
    r=w/2;return poly([(x-r,z0),(x+r,z0)]+[(x+r*math.cos(a*math.pi/40),z0+h-r+r*math.sin(a*math.pi/40)) for a in range(41)],y,th,m)
def leaf(l,w,m):
    n=12;pts=[]
    for i in range(n+1): t=i/n;pts.append((w*math.sin(math.pi*t)**.8*(1-.3*t),l*t))
    me=bpy.data.meshes.new('l');v=[(a,0,b) for a,b in pts]+[(-a,0,b) for a,b in pts[::-1]];me.from_pydata(v,[],[list(range(len(v)))]);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);return put(o,m)
def branch(c,d,m,r,kind):
    # a palm or a leafy branch between the sun and the wall: only its shadow is seen
    c=Vector(c);ang=r.uniform(-.8,.8);n=r.randint(12,17)
    for i in range(n):
        for s in (-1,1):
            l=leaf((.5 if kind=='palm' else .26)*r.uniform(.8,1.15),(.022 if kind=='palm' else .075),m);t=i/n
            l.location=c+Vector((math.sin(ang)*t*d,0,math.cos(ang)*t*d));l.rotation_euler=(r.uniform(-.2,.2),ang+s*(1.0 if kind=='palm' else 1.1)*(1-.45*t),0);l.visible_camera=False
PAL=[ # wall, second, accent, floor: bold and warm, from the brand outwards
 ('#1f3a63','#d6b668','#f5f0e4','#13233f'),('#d6b668','#13233f','#f5f0e4','#c99f45'),('#e4572e','#f7c59f','#13233f','#c8431f'),('#2a7f86','#f2d08a','#f5f0e4','#1d6067'),('#f2a7b5','#e4572e','#f5f0e4','#e58c9d'),
 ('#6d8f5e','#f5e6b8','#d6b668','#55744a'),('#f3b33d','#e4572e','#f5f0e4','#dd9a25'),('#8fb9d9','#f5f0e4','#d6b668','#6f9dc0'),('#7b3f61','#f2a7b5','#d6b668','#5f2d49'),('#c9704a','#f5e0c4','#1f3a63','#a95833'),
 ('#3f6fb0','#f3b33d','#f5f0e4','#2f568c'),('#e9d3b0','#c9704a','#2a7f86','#d8bd92'),('#b7c9a8','#e88f6a','#f5f0e4','#9db18c'),('#c8b4dc','#f3b33d','#f5f0e4','#ab94c4'),('#a8342f','#f2d08a','#f5e0c4','#842621'),('#4fa59a','#f2a7b5','#f5f0e4','#3b877d')]
FORB={'navy':(0,),'pink':(4,),'cream':(11,),'white':()}
def dark(h): r,g,b=hexl(h)[:3];return .2126*r+.7152*g+.0722*b
def build(name,seed,garment,colour,gw,out,pal,k0):
    r=random.Random(seed);s=reset();C=bpy.context
    P=[p for i,p in enumerate(PAL) if i not in FORB.get(colour,()) and not (colour in('navy',) and dark(p[0])<.09) and not (colour in('white','cream') and dark(p[0])>.62) and not (colour=='pink' and p[0] in('#c8b4dc','#e4572e'))]
    wall,sec,acc,flr=PAL[pal]
    if r.random()<.35: sec,acc=acc,sec
    # frame: 3 wide, 4 high, wall at y=0, looking along +y
    mw=mat(wall,.9,r.choice([.05,.12,.3]),r.choice([8,25,60]));ms=mat(sec,.8,.08);ma=mat(acc,.7,.06);mf=mat(flr,r.choice([.35,.6,.9]),.05)
    zf=r.uniform(.28,.5)
    bpy.ops.mesh.primitive_plane_add(size=14,location=(0,0,2),rotation=(math.pi/2,0,0));put(C.object,mw)
    box(0,-3,zf-.5,14,6,1,mf,0)
    k=KINDS[k0];sd=r.choice((-1,1))
    if k=='arch':
        w=r.uniform(2.3,2.75);arch(0,w,r.uniform(3.45,3.8),-.001,.06,ms);
        if r.random()<.6: arch(0,w-.32,3.2,-.07,.05,ma if r.random()<.5 else mw)
        cyl(sd*1.25,-.6,zf+.16,.2,.32,ma);ball(sd*1.25,-.6,zf+.45,.13,ms)
    elif k=='sun':
        R=r.uniform(1.15,1.4);cyl(r.uniform(-.25,.25),-.04,r.uniform(2.3,2.75),R,.08,ms,'y');[box(sd*(1.05-i*.28),-.5-.12*i,zf+.09*(3-i)/1.0,.3,.5,.18*(3-i),ma) for i in range(3)]
    elif k=='steps':
        for i in range(r.randint(4,6)): box(sd*(1.65-i*.0),-.25-i*.22,zf+.55-.13*i,1.1+.18*i,.24,1.1-.26*i if 1.1-.26*i>.1 else .1,ms)
        ball(-sd*1.2,-.7,zf+.19,.19,ma)
    elif k=='stripes':
        n=r.randint(5,9);w=3.4/n;a=r.choice([0,0,.5,-.5])
        for i in range(-n,n+1):
            if i%2==0: box(i*w,-.012,2.2,w,.03,9,ms,.004,a)
        cyl(sd*1.2,-.7,zf+.1,.32,.2,ma)
    elif k=='rings':
        for i in range(r.randint(3,5)): ring(0,-.03-.015*i,2.25,.75+.32*i,.05,[ms,ma][i%2])
        ball(sd*1.25,-.6,zf+.17,.17,ma)
    elif k=='rays':
        n=r.choice([12,14,16,18]);z0=r.uniform(1.6,2.4)
        for i in range(0,n):
            a,b=2*math.pi*i/n,2*math.pi*(i+.5)/n;poly([(0,z0),(5*math.cos(a),z0+5*math.sin(a)),(5*math.cos(b),z0+5*math.sin(b))],-.002,.03,ms)
        cyl(sd*1.25,-.6,zf+.12,.24,.24,ma)
    elif k=='tiles':
        n=r.choice([5,6,7,8]);w=3.3/n
        for i in range(-2,n+2):
            for j in range(int(5/w)+1): 
                box(-1.65+(i+.5)*w,-.02,zf+(j+.5)*w,w*.94,.04,w*.94,[mw,ms][(i+j)%2] if r.random()<.93 else ma,.012)
    elif k=='waves':
        fq=r.choice([2,3,4]);am=r.uniform(.09,.17)
        for i in range(5):
            z=zf+.35*(5-i)*.62;pts=[(-2.2,-1)]+[(-2.2+4.4*t/60,z+am*math.sin(t/60*math.pi*fq+i*1.3)) for t in range(61)]+[(2.2,-1)];poly(pts[::-1],-.05-.1*i,.05,[ms,ma,mw][i%3])
        cyl(sd*.95,-.02,3.35,.36,.05,ma,'y')
    elif k=='curtain':
        n=26
        for i in range(n): 
            x=-1.75+3.5*i/(n-1)
            if abs(x)>r.uniform(.75,1.05): cyl(x,-.14,2.2,.085,4.6,ms,'z',24)
        ball(sd*1.0,-.9,zf+.15,.15,ma)
    elif k=='clouds':
        for q in range(4):
            cx,cz=r.choice((-1,1))*r.uniform(.7,1.4),r.uniform(2.9,3.8) if q<3 else r.uniform(.8,1.3)
            for i in range(5): cyl(cx+(i-2)*.2,-.05-.03*q-.004*i,cz+(.08 if i in(1,2,3) else 0),[.13,.2,.25,.2,.13][i],.05,ms,'y')
        box(-sd*1.2,-.6,zf+.13,.5,.4,.26,ma)
    elif k=='blocks':
        x=-1.7
        while x<1.7:
            w=r.uniform(.28,.6);h=r.uniform(.4,1.5)*(1.5 if abs(x)>.8 else .6);box(x+w/2,-r.uniform(.12,.4),zf+h/2,w-.02,.35,h,r.choice([ms,ma,mw]),.02);x+=w
    elif k=='window':
        w,z=2.5,2.35
        for a in((0,z+1.45,w+.2,.16),(0,z-1.45,w+.2,.16)): box(a[0],-.06,a[1],a[2],.16,a[3],ms)
        for x in(-w/2,0,w/2): box(x,-.06,z,.12,.14,2.9,ms)
        box(0,-.05,z+.2,w,.1,.08,ms);box(sd*1.15,-.6,zf+.2,.45,.4,.4,ma)
    # the garment's own shadow falls on the wall
    if garment:
        bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-.16,2),rotation=(math.pi/2,0,0));o=C.object;o.scale=(3*gw,4*gw,1);o.visible_camera=False;o.visible_diffuse=False
        m=bpy.data.materials.new('g');m.use_nodes=True;n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(garment);m.node_tree.links.new(t.outputs['Alpha'],n['Principled BSDF'].inputs['Alpha']);put(o,m)
    # sun, sky, and what the sun comes through
    sun=bpy.data.lights.new('s','SUN');so=bpy.data.objects.new('s',sun);C.collection.objects.link(so);az=r.choice((-1,1))*r.uniform(.45,.85);el=r.uniform(.45,.8);sun.angle=r.choice([.008,.02,.04]);sun.energy=r.uniform(3.6,4.6);sun.color=(1,r.uniform(.86,.94),r.uniform(.68,.84))
    d=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)));so.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    g=r.choice(['palm','leaf','leaf','frame','blind','none','none']);mg=mat('#222222')
    if g in('palm','leaf'):
        for q in range(2): 
            t=Vector((r.choice((-1,1))*r.uniform(.7,1.5),0,r.uniform(2.4,3.8)));branch(t-d*r.uniform(2,3.2)-Vector((0,0,.6)),1.7,mg,r,g)
    elif g in('frame','blind'):
        c=Vector((r.uniform(-.4,.4),0,2.1))-d*3
        if g=='blind':
            for i in range(16):
                b=box(c.x,c.y,c.z-2.2+i*.28,7,.02,.12,mg,0);b.visible_camera=False
        else:
            for i in range(-3,4):
                for bb in (box(c.x+i*.95,c.y,c.z,.09,.03,7,mg,0),box(c.x,c.y,c.z+i*1.1,7,.03,.09,mg,0)): bb.visible_camera=False
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=r.uniform(.5,.75)
    ar=bpy.data.lights.new('a','AREA');ao=bpy.data.objects.new('a',ar);C.collection.objects.link(ao);ar.size=5;ar.energy=70;ao.location=(-3*math.copysign(1,d.x)*-1,-5,4);ao.rotation_euler=(Vector((0,0,2))-ao.location).to_track_quat('-Z','Y').to_euler()
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.collection.objects.link(co);s.camera=co;co.location=(0,-11,2);co.rotation_euler=(math.pi/2,0,0);cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=24*11/4
    s.render.filepath=out;bpy.ops.render.render(write_still=True)
KINDS=['arch','sun','steps','stripes','rings','rays','tiles','waves','curtain','clouds','blocks','window']
THREADS=2;ORDER=1
if __name__=='__main__':
    import json
    jobs=json.load(open(sys.argv[1]));THREADS=sys.argv[2] if len(sys.argv)>2 else 2
    import os
    for j in jobs:
        if os.path.exists(j['out']): continue
        t=time.time();build(j['name'],j['seed'],j.get('sil'),j['colour'],j['gw'],j['out'],j['pal'],j['kind']);sys.stderr.write(j['name']+' %.1f\n'%(time.time()-t))
