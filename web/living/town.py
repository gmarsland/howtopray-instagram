# The paper town: contour-cut paper hills, small houses, one path of light. python town.py SCENE OUT WIDTH HEIGHT SAMPLES [group ...]
import bpy, sys, math, random, numpy as np
from mathutils import Vector
from contourpy import contour_generator, FillType
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union
from shapely.affinity import rotate, translate
SCENE, OUT, W, H, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
GROUPS = sys.argv[6:]
night = SCENE == 'night'
random.seed(7); rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
def lin(h): 
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c) + (1,)
def paper(name, hexs, rough=.9, bump=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = lin(hexs); b.inputs['Roughness'].default_value = rough
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 60; t.inputs['Detail'].default_value = 8
    g = n.new('ShaderNodeTexCoord'); l.new(g.outputs['Object'], t.inputs['Vector'])
    u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .02
    l.new(t.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], b.inputs['Normal']); return m
def glow(name, hexs, power):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(hexs); b.inputs['Emission Color'].default_value = lin(hexs); b.inputs['Emission Strength'].default_value = power; return m
P = dict(low='#1c3358', mid='#264573', high='#33588c', wall='#2c4a78', wall2='#38588a', roof='#1a2f52', tree='#1f4a5a', tree2='#2b5a62', far='#1d3a66', far2='#2a4d80', near='#122340') if night else \
    dict(low='#c9b48a', mid='#dccba4', high='#eee2c6', wall='#f6eedd', wall2='#eadcc0', roof='#c08f45', tree='#6f8a72', tree2='#8fa584', far='#b9c4cf', far2='#d6d5cc', near='#5b7390')
groups = {'far': [], 'mid': [], 'near': []}
def add(name, verts, faces, mat, group, bevel=0):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); me.materials.append(mat); col.objects.link(o); groups[group].append(o)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    return o
def slab(poly, z0, z1, mat, group):
    """a flat sheet of paper cut to this shape"""
    for g in (poly.geoms if hasattr(poly, 'geoms') else [poly]):
        if g.is_empty or g.geom_type != 'Polygon' or g.area < .004: continue
        cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        for ring in [g.exterior, *g.interiors]:
            pts = list(ring.coords)[:-1]
            if len(pts) < 3: continue
            s = cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = True
            for p, q in zip(s.points, pts): p.co = (q[0], q[1], 0, 1)
        cu.extrude = (z1-z0)/2; cu.bevel_depth = .006; cu.bevel_resolution = 1
        o = bpy.data.objects.new('s', cu); o.location.z = (z0+z1)/2; cu.materials.append(mat); col.objects.link(o); groups[group].append(o)
# ---- the ground
N = 420; X = np.linspace(-15, 15, N); Y = np.linspace(-7, 21, N); gx, gy = np.meshgrid(X, Y)
def bump(cx, cy, r, h, sx=1.0): return h*np.exp(-(((gx-cx)/(r*sx))**2+((gy-cy)/r)**2))
wob = sum(a*np.sin(gx*fx+p)*np.cos(gy*fy+q) for a, fx, fy, p, q in [(.16, 1.1, .9, 1, 2), (.1, 2.3, 1.9, 3, 1), (.05, 4.7, 4.1, 2, 5)])
h = .35+wob*.8+bump(-7.5, 4, 4.2, 2.0)+bump(8.5, 3.2, 4.0, 1.7)+bump(1.5, 11.5, 4.6, 2.3, 1.5)+bump(-10, 13, 5, 2.4)+bump(12, 13, 5, 2.6)+bump(-3, -6, 3, .5)
path = LineString([(p.x, p.y) for p in [Vector(v) for v in [(-1.2, -7), (-.2, -4.5), (1.8, -2.2), (1.9, .2), (-.6, 1.8), (-2.6, 3.4), (-2.0, 5.4), (.8, 6.4), (2.2, 8.0), (1.6, 9.8), (1.7, 11.2)]]])
def smooth(ls, n=260):
    p = np.array(ls.coords); t = np.linspace(0, len(p)-1, n); out = []
    for u in t:
        i = min(int(u), len(p)-2); f = u-i; a, b, c, d = p[max(i-1, 0)], p[i], p[i+1], p[min(i+2, len(p)-1)]
        out.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return LineString(out)
path = smooth(path)
pd = np.full_like(h, 99.0); pp = np.array(path.coords)
for x, y in pp[::2]: pd = np.minimum(pd, np.hypot(gx-x, gy-y))
h -= .35*np.exp(-(pd/1.1)**2)
def height(x, y):
    i = int(np.clip((y+7)/28*(N-1), 0, N-1)); j = int(np.clip((x+15)/30*(N-1), 0, N-1)); return h[i, j]
step = .16; mats = [paper('g%d' % i, c) for i, c in enumerate([P['low'], P['mid'], P['high']])]
gen = contour_generator(X, Y, h, fill_type=FillType.OuterOffset)
top = float(h.max()); levels = np.arange(-.6, top, step)
strips = path.buffer(.25, cap_style=2)
gold = glow('path', '#ffbe55' if night else '#fff0c4', 1.5 if night else .55)
for k, z in enumerate(levels):
    polys = []
    pts, offs = gen.filled(z, 1e9)
    for p, o in zip(pts, offs):
        r = [p[a:b] for a, b in zip(o[:-1], o[1:])]
        q = Polygon(r[0], [x for x in r[1:] if len(x) > 3]).simplify(.012).buffer(0)
        if q.area > .02: polys.append(q)
    if not polys: continue
    sheet = unary_union(polys); f = (z-levels[0])/(top-levels[0])
    slab(sheet.difference(strips), z-step, z, mats[0] if f < .34 else mats[1] if f < .64 else mats[2], 'mid')
# the path: one ribbon of gold paper laid over the hills
q = np.array(path.coords); zz = np.array([height(x, y) for x, y in q]); zz = np.convolve(np.pad(zz, 12, 'edge'), np.ones(25)/25, 'valid')+step*.42
d = np.gradient(q, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; side = np.stack([-d[:, 1], d[:, 0]], 1)*.18
rv = [(*(a+b), c) for a, b, c in zip(q, side, zz)]+[(*(a-b), c) for a, b, c in zip(q, side, zz)]; k = len(q)
o = add('ribbon', rv, [(i, i+1, k+i+1, k+i) for i in range(k-1)], gold, 'mid'); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .05
# ---- houses
def ground(x, y): return math.floor((height(x, y)-levels[0])/step)*step+levels[0]
wallm = [paper('w1', P['wall']), paper('w2', P['wall2'])]; roofm = paper('r', P['roof'])
win = glow('win', '#ffb347', 5 if night else 1.2); lamps = []
def box(cx, cy, z, w, d, hh, rot, mat, group='mid', bev=.012):
    c, s = math.cos(rot), math.sin(rot); v = []
    for zz in (z, z+hh):
        for a, b in ((-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)): v.append((cx+a*c-b*s, cy+a*s+b*c, zz))
    return add('box', v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, group, bev)
def on(cx, cy, rot, a, b): return cx+a*math.cos(rot)-b*math.sin(rot), cy+a*math.sin(rot)+b*math.cos(rot)
def house(x, y, w=.95, d=.85, hh=.75, rot=0, lit=True, door=False, upper=False):
    z = ground(x, y)-.05; m = random.choice(wallm); box(x, y, z, w, d, hh, rot, m)
    box(x, y, z+hh, w+.07, d+.07, .05, rot, roofm)
    for e in ((0, -d/2, w+.07, .05), (0, d/2, w+.07, .05), (-w/2, 0, .05, d+.07), (w/2, 0, .05, d+.07)):
        a, b = on(x, y, rot, e[0], e[1]); box(a, b, z+hh+.05, e[2], e[3], .07, rot, m)
    if upper: 
        a, b = on(x, y, rot, -w*.18, d*.1); box(a, b, z+hh+.05, w*.5, d*.55, hh*.62, rot, m); box(a, b, z+hh+.05+hh*.62, w*.56, d*.62, .05, rot, roofm)
    spots = [(-.22, .42)] if door else [(.2, .42)]
    if lit:
        for fx, fz in spots + ([(.24, .45)] if door else []):
            a, b = on(x, y, rot, fx*w, -d/2-.004); box(a, b, z+hh*fz, .15, .02, .19, rot, win, bev=0)
        if door:
            a, b = on(x, y, rot, .02, -d/2-.006); box(a, b, z+.03, .2, .02, .4, rot, win, bev=0)
        a, b = on(x, y, rot, 0, -d/2-.45); lamps.append((a, b, z+.45, 1.6 if door else 1))
cluster = [(1.75, 11.9, 1.15, 1.0, .95, .08, True, True, True), (.2, 11.4, .9, .8, .7, -.15, True, False, False), (3.3, 11.6, .95, .8, .75, .2, True, False, True), (-1.1, 12.3, .9, .85, .8, -.1, False, False, True),
           (4.7, 12.4, .95, .9, .75, .15, True, False, False), (1.0, 13.1, .9, .8, .9, .05, True, False, True), (2.8, 13.2, .95, .8, .85, -.05, False, False, False), (-.1, 10.0, .8, .75, .62, -.25, True, False, False), (3.6, 9.9, .85, .75, .65, .3, True, False, False),
           (-6.2, 4.6, .95, .85, .8, .35, True, False, True), (-7.6, 5.3, .9, .8, .7, .2, False, False, False), (-5.0, 6.2, .85, .8, .7, .3, True, False, False), (-8.6, 3.6, .9, .8, .7, .4, True, False, False),
           (7.0, 3.9, .95, .85, .75, -.4, True, False, False), (8.3, 4.8, .95, .85, .85, -.3, True, False, True), (9.7, 3.7, .9, .8, .7, -.45, False, False, False), (6.2, 6.4, .85, .8, .7, -.3, True, False, False),
           (-10.4, 11.2, .95, .85, .8, .3, True, False, False), (-8.7, 11.8, .95, .85, .8, .2, True, False, True), (11.3, 11.0, .95, .85, .8, -.3, True, False, False), (9.6, 11.9, .95, .85, .8, -.2, False, False, True)]
for i, (x, y, w, d, hh, r, lit, door, up) in enumerate(cluster): house(x, y, w, d, hh, r, lit and f'off{i}' not in GROUPS, door, up)
# ---- trees: cut paper, two sheets crossed
tm = [paper('t1', P['tree']), paper('t2', P['tree2'])]
def cypress(x, y, s=1, group='mid', z=None):
    z = ground(x, y)-.03 if z is None else z; prof = [(0, .02), (.05, .02), (.05, .14), (.15, .25), (.17, .5), (.11, .85), (0, 1.25)]; m = random.choice(tm)
    for k in range(4):
        a = k*math.pi/4+random.random()*.3; v = [(x+px*s*math.cos(a), y+px*s*math.sin(a), z+pz*s) for px, pz in prof]+[(x-px*s*math.cos(a), y-px*s*math.sin(a), z+pz*s) for px, pz in prof[-2:0:-1]]
        o = add('c', v, [tuple(range(len(v)))], m, group); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .012
def olive(x, y, s=1, group='mid', z=None):
    z = ground(x, y)-.03 if z is None else z; box(x, y, z, .07*s, .07*s, .4*s, .3, roofm, group, 0)
    for k in range(9):
        a = k*2.4; r = .2*s*(.4+.6*random.random()); cx, cy, cz = x+r*math.cos(a), y+r*math.sin(a), z+(.45+.28*random.random())*s; rad = (.17+.08*random.random())*s; t = random.random()*3; tilt = (random.random()-.5)*1.2
        v = [(cx+rad*math.cos(q)*math.cos(t)+rad*math.sin(q)*math.sin(tilt)*math.sin(t), cy+rad*math.cos(q)*math.sin(t)-rad*math.sin(q)*math.sin(tilt)*math.cos(t), cz+rad*.72*math.sin(q)*math.cos(tilt)) for q in np.linspace(0, 2*math.pi, 11)[:-1]]
        o = add('o', v, [tuple(range(10))], random.choice(tm), group); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .012
houses = [Point(c[0], c[1]) for c in cluster]
n = 0
while n < 70:
    x, y = random.uniform(-12, 12), random.uniform(-3, 15); p = Point(x, y)
    if path.distance(p) < .55 or min(q.distance(p) for q in houses) < .95: continue
    (cypress if random.random() < .5 else olive)(x, y, random.uniform(.7, 1.15)); n += 1
# ---- far hills and sky, standing like a stage set
def ridge(y, base, amp, mat, seed, z0=-2):
    r = np.random.default_rng(seed); xs = np.linspace(-34, 34, 240); zs = base+sum(amp/(i+1)*np.sin(xs*(.1+.13*i)+r.uniform(0, 6)) for i in range(5))+r.normal(0, .025, 240)
    v = [(x, y, z) for x, z in zip(xs, zs)]+[(34, y, z0), (-34, y, z0)]
    o = add('ridge', v, [tuple(range(len(v)))], mat, 'far'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .12
fm = [paper('f1', P['far2']), paper('f2', P['far'])]
ridge(24, 2.4, .8, fm[1], 3); ridge(28, 3.6, 1.0, fm[0], 5); ridge(33, 4.6, 1.3, fm[1], 9)
sky = bpy.data.materials.new('sky'); sky.use_nodes = True; nt = sky.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); ramp = nt.nodes.new('ShaderNodeValToRGB'); tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], out.inputs[0])
stops = [(0, '#2b4a78'), (.2, '#24416f'), (.45, '#182c50'), (1, '#13233f')] if night else [(0, '#ffe3a6'), (.2, '#fbe6bd'), (.45, '#f6eedd'), (1, '#f5f0e4')]
e = ramp.color_ramp.elements
while len(e) < len(stops): e.new(.5)
for q, (p, c) in zip(e, stops): q.position = p; q.color = lin(c)
add('sky', [(-60, 45, -4), (60, 45, -4), (60, 45, 34), (-60, 45, 34)], [(0, 1, 2, 3)], sky, 'far')
# ---- near: a dark bank and an olive branch, at the two lower corners
nm = paper('n', P['near'])
# ---- light
def area(loc, target, size, power, colr):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = lin(colr)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#6d90c8' if night else '#fff2d8'); w.node_tree.nodes['Background'].inputs[1].default_value = .42 if night else .55
if night: area((-14, -2, 16), (0, 6, 0), 4, 4200, '#b4ccf5')
else: area((-16, 26, 9), (0, 5, 0), 5, 5200, '#ffd694'); area((8, -8, 14), (0, 6, 0), 8, 500, '#dfe8f5')
if 'lampsoff' not in GROUPS:
    for x, y, z, s in lamps:
        l = bpy.data.lights.new('p', 'POINT'); l.energy = (34 if night else 1.5)*s*(1.9 if 'bright' in GROUPS else 1); l.color = lin('#ffb14a')[:3]; l.shadow_soft_size = .12; o = bpy.data.objects.new('p', l); o.location = (x, y, z); col.objects.link(o)
# ---- camera
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); col.objects.link(co); sc.camera = co
co.location = (0, -12.5, 7.4); co.rotation_euler = (Vector((0, 8.5, 2.7))-Vector(co.location)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 34; cam.shift_y = .06
cam.dof.use_dof = True; cam.dof.focus_distance = 23; cam.dof.aperture_fstop = .35
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 5; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
show = [g for g in GROUPS if g in groups] or list(groups)
for g, os_ in groups.items():
    for o in os_: o.visible_camera = g in show
if 'where' in GROUPS:
    from bpy_extras.object_utils import world_to_camera_view as wv
    sc.view_layers.update() if hasattr(sc, 'view_layers') else None; bpy.context.view_layer.update()
    print('PATH', [[round(v.x*100, 2), round(100-v.y*100, 2)] for v in (wv(sc, co, Vector((x, y, height(x, y)+.05))) for x, y in list(path.coords)[::6])])
    print('LAMPS', [[round(v.x*100, 2), round(100-v.y*100, 2)] for v in (wv(sc, co, Vector(l[:3])) for l in lamps)])
for g in GROUPS:  # border:left,right,bottom,top in hundredths renders only that piece
    if g.startswith('border:'):
        q = [float(v)/100 for v in g[7:].split(',')]; sc.render.use_border = sc.render.use_crop_to_border = True
        sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = q
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
