import sys,json,math,random;sys.argv=['x'];sys.path.insert(0,'/tmp/b')
import stage as S;from stage import *;import bpy
from mathutils import Vector
S.THREADS=1
def base(wall,zf,floor,seed,bump=.1):
    s=reset();s.cycles.samples=24
    bpy.ops.mesh.primitive_plane_add(size=14,location=(0,0,2),rotation=(math.pi/2,0,0));put(bpy.context.object,mat(wall,.9,bump,25))
    if zf is not None: box(0,-5.45,zf-.5,14,10.9,1,mat(floor,.7,.05),0)
    return s
def finish(s,out,sil=None,gw=.86,az=.6,el=.6,gobo=None,r=random.Random(3),y=-.16,shadow=True):
    if sil:
        bpy.ops.mesh.primitive_plane_add(size=1,location=(0,y,2),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(3*gw,4*gw,1);o.visible_camera=False;o.visible_diffuse=False
        m=bpy.data.materials.new('g');m.use_nodes=True;n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(sil);m.node_tree.links.new(t.outputs['Alpha'],n['Principled BSDF'].inputs['Alpha']);put(o,m)
    C=bpy.context;sun=bpy.data.lights.new('s','SUN');so=bpy.data.objects.new('s',sun);C.collection.objects.link(so);sun.angle=.02;sun.energy=4.1;sun.color=(1,.9,.76)
    d=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)));so.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    mg=mat('#222222')
    if gobo in('palm','leaf'):
        for sx in(-1,1): branch(Vector((sx*1.1,0,r.uniform(2.6,3.7)))-d*2.6-Vector((0,0,.6)),1.7,mg,r,gobo)
    if gobo=='frame':
        c=Vector((0,0,2.1))-d*3
        for i in range(-3,4):
            for bb in (box(c.x+i*.95,c.y,c.z,.09,.03,7,mg,0),box(c.x,c.y,c.z+i*1.1,7,.03,.09,mg,0)): bb.visible_camera=False
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.65
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.collection.objects.link(co);s.camera=co;co.location=(0,-11,2);co.rotation_euler=(math.pi/2,0,0);cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=24*11/4
    s.render.filepath=out;bpy.ops.render.render(write_still=True)
Z=lambda py,gw=.86:2+(2-4*py/2048)*gw   # where a line of the picture stands in the room
def planks(m1,m2,m3,vert=False):
    r=random.Random(9);n=9;w=3.6/n
    for i in range(n):
        for j in range(3):
            o=(-1.8+(i+.5)*w,-.01,.2+j*2.2+(i%3)*.7-.5);box(o[0],o[1],o[2],w*.985,.03,2.18,[m1,m2,m3][r.randint(0,2)],.008)
def hills(cols,z0,amp=.18):
    for i,(c,z) in enumerate(cols):
        pts=[(-2.4,-1)]+[(-2.4+4.8*t/60,z+amp*math.sin(t/60*math.pi*2+i*2.1)) for t in range(61)]+[(2.4,-1)];poly(pts[::-1],-.05-.12*i,.05,mat(c,.9,.1,40))
sl='/tmp/b/sil/'
def hem(o,sil):
    s=base('#c9704a',.3,'#8d4527',1,.3);g=mat('#d6b668',.3,metal=1);cyl(0,-.12,Z(98)-.02,.05,2.9,g,'x');ball(-1.45,-.12,Z(98)-.02,.09,g);ball(1.45,-.12,Z(98)-.02,.09,g);cyl(1.25,-.6,.5,.2,.4,mat('#f5f0e4'));finish(s,o,sil,gobo='leaf',az=.55)
def cushA(o,sil):
    zb=Z(1686);s=base('#2a7f86',.3,'#1d6067',2);hills([('#3b97a0',2.9),('#f5f0e4',2.45),('#4fa59a',2.0),('#1f5b66',1.55)],0);box(0,-.75,zb-.12,3.4,1.1,.2,mat('#d6b668',.6),.03);box(-1.2,-.6,zb/2-.05,.16,.6,zb,mat('#c99f45'));box(1.2,-.6,zb/2-.05,.16,.6,zb,mat('#c99f45'));finish(s,o,sil,az=-.6,y=-.3)
def cushB(o,sil):
    zb=Z(1686);s=base('#f2a7b5',.3,'#e58c9d',3);cyl(0,-.03,2.35,1.32,.05,mat('#f3b33d'),'y');box(0,-.75,zb-.12,3.4,1.1,.2,mat('#f5f0e4',.6),.03);box(-1.2,-.6,zb/2-.05,.16,.6,zb,mat('#e9d3b0'));box(1.2,-.6,zb/2-.05,.16,.6,zb,mat('#e9d3b0'));finish(s,o,sil,gobo='palm',az=.6,y=-.3)
def bowl(o,sil,w,a,b,fl,az):
    zb=Z(1400);zf=zb+.18;s=base(w,zf,fl,4);n=7;q=3.4/n
    for i in range(n):
        for j in range(4): box(-1.7+(i+.5)*q,-.02,zf+(j+.5)*q,q*.94,.04,q*.94,mat([a,b][(i+j)%2],.35),.012)
    c=cyl(0,-1.35,zf+.3,.52,.6,mat('#777777'));c.visible_camera=False
    r=random.Random(5)
    for i in range(9): x=r.choice((-1,1))*r.uniform(1.0,1.45);ball(x,-1.2-r.uniform(0,1.6),zf+.05,.055,mat('#c9864a',.9))
    finish(s,o,None,az=az,el=.75)
def bowlA(o,sil): bowl(o,sil,'#f5e0c4','#f3b33d','#f5f0e4','#4fa59a',.6)
def bowlB(o,sil): bowl(o,sil,'#8fb9d9','#e4572e','#f5f0e4','#c9704a',-.6)
def matA(o,sil):
    s=base('#a86b3c',None,'',5);planks(mat('#b87a48',.55,.12,12),mat('#a86a3a',.55,.12,14),mat('#c48a57',.55,.12,10));
    finish(s,o,sil,gobo='frame',az=.55,y=-.05)
def matB(o,sil):
    s=base('#d8d2c4',None,'',6);r=random.Random(2);q=.62
    for i in range(6):
        for j in range(8): box(-1.55+i*q,-.02,-.1+j*q,q*.96,.04,q*.96,mat(['#e9e2d2','#5f8f8a','#e9e2d2','#dccfb4'][(i*3+j*5)%4],.4),.01)
    finish(s,o,sil,gobo='leaf',az=-.55,y=-.05)
def sign(o,sil,sky,hs,az,fence):
    s=base(sky,.62,'#5f8f3e',7,.02);hills(hs,0,.14);w=mat(fence,.7)
    for i in range(9): x=-1.7+i*.425;poly([(x-.13,.4),(x+.13,.4),(x+.13,1.55),(x,1.75),(x-.13,1.55)],-.75,.05,w)
    box(0,-.72,1.35,4,.05,.1,w);box(0,-.72,.85,4,.05,.1,w);r=random.Random(int(az*10));cs=['#e4572e','#f3b33d','#f2a7b5','#f5f0e4']
    for i in range(60):
        x,y=r.uniform(-1.6,1.6),-r.uniform(1.2,3.4)
        if abs(x)<.0: continue
        h=r.uniform(.1,.3);cyl(x,y,.62+h/2,.009,h,mat('#3f6d2a'));ball(x,y,.62+h,.045,mat(cs[i%4]))
    c=bpy.context;finish(s,o,sil,az=az,y=-1.0,el=.7)
def signA(o,sil): sign(o,sil,'#8fc4e8',[('#b7c9a8',2.2),('#8fae74',1.9),('#6d8f5e',1.6)],.5,'#f8f5ec')
def signB(o,sil): sign(o,sil,'#f7c59f',[('#e88f6a',2.2),('#c9704a',1.9),('#7b9a5e',1.6)],-.5,'#f5f0e4')
def table(o,sil,h,gobo,az,ex):
    s=base(h,None,'',8,.25);ex();finish(s,o,sil,gobo=gobo,az=az,y=-.05)
def card(o,sil):
    def ex():
        r=random.Random(4)
        for i in range(26):
            x=r.choice((-1,1))*r.uniform(.98,1.55);z=.12+i*.147;cyl(x,-.03,z,.075,.03,mat(r.choice(['#d6b668','#f5f0e4','#e4572e','#f2a7b5'])),'y')
    table(o,sil,'#2a7f86','palm',.5,ex)
def greet(o,sil):
    def ex():
        w=mat('#f5e6b8',.6,.1)
        for k in range(6):
            a=k*math.pi/3
            for cx,cz,col in((-1.15,3.45,'#f3b33d'),(1.2,.6,'#e4572e'),(1.25,3.6,'#f5f0e4'),(-1.2,.45,'#f2a7b5')): cyl(cx+.2*math.cos(a),-.05-.012*k,cz+.2*math.sin(a),.105,.05,mat(col),'y')
        for cx,cz in((-1.15,3.45),(1.2,.6),(1.25,3.6),(-1.2,.45)): ball(cx,-.14,cz,.1,mat('#d6b668'))
    table(o,sil,'#c8b4dc','frame',-.5,ex)
import hashlib
from PIL import Image
D=json.load(open('/tmp/ls/src/list.json'))['products'];jobs=[('the-hem',0,hem),('the-cushion',0,cushA),('the-cushion',1,cushB),('the-crumbs',0,bowlA),('the-crumbs',1,bowlB),('the-mat',0,matA),('the-mat',1,matB),('is-someone',0,signA),('is-someone',1,signB),('hand-out',0,card),('greeting',0,greet)]
out=[]
import os
for a,i,fn in jobs:
    p=[p for p in D if p['slug'].startswith(a)][0];c=p['colours'][0];src='/tmp/w/pc/'+hashlib.md5(c['photos'][i]['src'].encode()).hexdigest();q=f'/tmp/b/sil/{a}{i}.png';Image.open(src).convert('RGBA').resize((768,1024)).save(q)
    f='/tmp/b/gift/'+hashlib.md5(f"{p['slug']}|{c['key']}|{i}".encode()).hexdigest()[:8]+'.webp';out.append([p['slug'],c['key'],i,f,q])
    if not os.path.exists(f) : fn(f,q)
json.dump(out,open('/tmp/b/gift.json','w'))
