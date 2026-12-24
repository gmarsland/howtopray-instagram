# The window sill of the prayer pages: a stone sill, a clay lamp and one small thing beside it. python window.py night|first|morning OUT WIDTH HEIGHT SAMPLES THING [border:l,r,b,t]
import bpy, sys, math, random
from mathutils import Vector
SCENE, OUT, W, H, SPP, THING = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c) + (1,)
def mat(name, hexs, rough=.85, bump=.3, scale=22, two=None, dist=.012):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    g = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .65; l.new(g.outputs['Object'], t.inputs['Vector'])
    big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = scale/9; big.inputs['Detail'].default_value = 5; l.new(g.outputs['Object'], big.inputs['Vector'])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = lin(hexs); mix.inputs[7].default_value = lin(two or hexs); l.new(big.outputs['Fac'], mix.inputs[0]); l.new(mix.outputs[2], b.inputs['Base Color'])
    u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = dist; l.new(t.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], b.inputs['Normal']); return m
def mesh(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); me.materials.append(m); o = bpy.data.objects.new(name, me); col.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def turned(prof, m, at, n=72, wob=.004):
    """clay on a wheel: a profile of (radius, height) turned round, never perfectly even"""
    v = []; k = len(prof)
    for i in range(n):
        a = 2*math.pi*i/n
        for r, z in prof: q = r*(1+wob*math.sin(3*a+z*9)+wob*math.sin(5*a)); v.append((at[0]+q*math.cos(a), at[1]+q*math.sin(a), at[2]+z))
    o = mesh('t', v, [(i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1) for i in range(n) for j in range(k-1)], m); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; return o
def tube(pts, r, m, rr=None, res=10):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = res
    for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = rr[i] if rr else 1
    c.materials.append(m); o = bpy.data.objects.new('c', c); col.objects.link(o); return o
night, first, morning = (SCENE == s for s in ('night', 'first', 'morning'))
stone = mat('stone', '#c9bda6', .92, .55, 14, '#a99b84', .03); clay = mat('clay', '#b06a42', .75, .22, 40, '#8f4f31'); pale = mat('pale', '#d8c3a0', .7, .2, 40, '#c2a67f'); linen = mat('linen', '#efe6d2', .95, .3, 160); leaf = mat('leaf', '#71855a', .6, .1, 60, '#93a272'); wood = mat('wood', '#6f5636', .8, .2)
# ---- the sill: one long stone, worn at its front edge
nx, ny = 260, 26; v = []; import numpy as np; rng = np.random.default_rng(3); w = [(rng.uniform(.4, 3), rng.uniform(0, 6)) for _ in range(7)]
prof = [(-1.25+1.9*j/16, 0) for j in range(17)][::-1]+[(-1.3, -.02), (-1.335, -.06), (-1.35, -.13), (-1.35, -.3), (-1.35, -.6), (-1.35, -1.2)]
for i in range(nx):
    x = -9+18*i/(nx-1); e = sum(.012*math.sin(x*f+p) for f, p in w)
    for y, z in prof: v.append((x, y+(e if y < -1.2 else 0), z+(.35*e if z > -.1 else 0)))
k = len(prof); mesh('sill', v, [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(nx-1) for j in range(k-1)], stone)
# ---- the lamp, small enough for one hand, its mouth turned to the middle
L = (-1.4, -.42, 0); D = Vector((.93, -.36, 0)).normalized()
turned([(0, .02), (.2, .0), (.24, .02), (.4, .1), (.455, .19), (.42, .275), (.3, .325), (.2, .335), (.175, .345), (.15, .325), (.135, .29), (.0, .25)], clay, L)
a, b, c = (Vector(L)+D*q+Vector((0, 0, z)) for q, z in ((.3, .15), (.58, .19), (.8, .245))); tube([a-D*.12, a, b, c], .13, clay, [1.6, 1.42, .95, .74])
h = -D; tube([Vector(L)+h*.4+Vector((0, 0, .15)), Vector(L)+h*.68+Vector((0, 0, .2)), Vector(L)+h*.66+Vector((0, 0, .42)), Vector(L)+h*.3+Vector((0, 0, .31))], .045, clay)
wick = Vector(L)+D*.79+Vector((0, 0, .33)); tube([wick-Vector((0, 0, .08)), wick, wick+Vector((.01, 0, .06))], .022, mat('wick', '#2a1c14'))
if not morning:
    fl = bpy.data.materials.new('fl'); fl.use_nodes = True; q = fl.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = lin('#ffd98a'); q.inputs['Emission Strength'].default_value = 9; q.inputs['Base Color'].default_value = lin('#ffd98a')
    f = turned([(0, -.02), (.035, .0), (.05, .05), (.043, .11), (.024, .18), (.007, .25), (0, .27)], fl, wick+Vector((.01, 0, .05)), 24, 0); f.visible_shadow = False
# ---- one small thing beside it
T = (1.2, -.5, 0)
def leafat(p, d, s, tilt):
    d = Vector(d).normalized(); u = d.cross(Vector((0, 0, 1))).normalized(); up = (u.cross(d)*math.cos(tilt)+u*math.sin(tilt)); u = d.cross(up).normalized(); v = []; n = 9
    for i in range(n):
        t = i/(n-1); w = .16*s*math.sin(math.pi*t**.8)
        for q in (-1, 0, 1): v.append(tuple(Vector(p)+d*s*t+u*w*q+up*(.05*s*abs(q)-.12*s*t*t)))
    mesh('leaf', v, [(i*3+j, i*3+j+1, i*3+j+4, i*3+j+3) for i in range(n-1) for j in (0, 1)], leaf).modifiers.new('s', 'SOLIDIFY').thickness = .006
def sprig(base, tip, n=9, s=.3):
    b, t = Vector(base), Vector(tip); m = (b+t)/2+Vector((0, 0, .06)); tube([b, m, t], .012, wood, [1.3, 1, .5])
    for i in range(n):
        q = .18+.8*i/(n-1); p = b*(1-q)**2+m*2*q*(1-q)+t*q*q; side = 1 if i % 2 else -1; d = (t-b).normalized()+Vector((-(t-b).y, (t-b).x, 0)).normalized()*.9*side+Vector((0, .1, .25)); leafat(p, d, s*(1-.35*q), random.uniform(-.5, .5))
if THING in ('cup', 'all'): turned([(0, .02), (.15, 0), (.17, .02), (.18, .08), (.25, .24), (.285, .42), (.275, .5), (.262, .505), (.25, .49), (.255, .42), (.22, .26), (.12, .1), (0, .08)], pale, T); mesh('water', [(T[0]+.235*math.cos(i*.2618), T[1]+.235*math.sin(i*.2618), .37) for i in range(24)], [tuple(range(24))], mat('water', '#24384f', .05, 0), False)
if THING == 'letter':
    n = 25; v = []; r = .2; hh = [0, .012, .16, .03, .012, .1, .2]
    for i in range(n):
        q = i/(n-1)*6; a = int(min(q, 5.999)); z = hh[a]+(hh[a+1]-hh[a])*(q-a); x = (i/(n-1)-.5)*1.0
        for s in (-.33, 0, .33): v.append((T[0]+x*math.cos(r)-s*math.sin(r), T[1]+x*math.sin(r)+s*math.cos(r), z+.012))
    o = mesh('letter', v, [(i*3+j, i*3+j+1, i*3+j+4, i*3+j+3) for i in range(n-1) for j in (0, 1)], linen); o.modifiers.new('u', 'SUBSURF').render_levels = 2; o.modifiers.new('s', 'SOLIDIFY').thickness = .008
if THING == 'glasses':
    m = bpy.data.materials.new('frame'); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value = lin('#c79a4a'); q.inputs['Metallic'].default_value = 1; q.inputs['Roughness'].default_value = .25
    for sx in (-1, 1):
        ring = [(T[0]+sx*.27+.2*math.cos(a), T[1]-.12+.03*math.sin(a), .2+.17*math.sin(a)) for a in np.linspace(0, 2*math.pi, 33)]; tube(ring, .016, m, res=4)
        tube([(T[0]+sx*.47, T[1]-.12, .23), (T[0]+sx*.5, T[1]-.05, .23), (T[0]+sx*.42, T[1]+.55, .1), (T[0]+sx*.38, T[1]+.75, .03)], .013, m)
    tube([(T[0]-.08, T[1]-.12, .23), (T[0], T[1]-.13, .28), (T[0]+.08, T[1]-.12, .23)], .014, m)
if THING == 'sprig':
    turned([(0, .02), (.13, 0), (.15, .02), (.22, .12), (.25, .24), (.2, .38), (.115, .47), (.1, .55), (.13, .62), (.115, .625), (.085, .55), (.09, .46), (0, .4)], pale, T)
    tube([(T[0]+.1, T[1], .53), (T[0]+.3, T[1], .56), (T[0]+.33, T[1], .36), (T[0]+.2, T[1], .24)], .025, pale)
    sprig((T[0], T[1], .5), (T[0]-.42, T[1]-.02, 1.02), 9, .27); sprig((T[0], T[1], .5), (T[0]+.3, T[1]+.05, 1.12), 9, .26)
if THING == 'cloth':
    for q in range(4):
        n, k = 26, 10; v = []
        for i in range(n):
            for j in range(k):
                x, y = (i/(n-1)-.5)*(1.0-.03*q), (j/(k-1)-.5)*.62; e = max(abs(x)/.5, abs(y)/.31); v.append((T[0]+x+.01*q, T[1]+y, .035+.075*q-.03*max(0, e-.8)*5+.008*math.sin(x*9+q)*math.cos(y*7)))
        o = mesh('cl', v, [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(n-1) for j in range(k-1)], linen); o.modifiers.new('s', 'SOLIDIFY').thickness = .06; b = o.modifiers.new('b', 'BEVEL'); b.width = .028; b.segments = 4
# ---- light: the sky comes in from outside, the lamp from within
def area(loc, target, size, power, colr):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = lin(colr)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'].inputs
bg[0].default_value = lin({'night': '#5f82bd', 'first': '#8d95bf', 'morning': '#fff0d2'}[SCENE]); bg[1].default_value = {'night': .24, 'first': .3, 'morning': .75}[SCENE]
if night: area((3, 9, 6), (0, -.4, 0), 4, 620, '#a9c4f5')
if first: area((6, 11, 2.6), (0, -.4, 0), 5, 900, '#ffb27a'); area((-3, 7, 7), (0, 0, 0), 5, 260, '#a9b6ec')
if morning: area((6, 9, 4.6), (0, -.4, 0), 2.4, 1500, '#ffdc9e'); area((-6, -6, 7), (0, 0, 0), 6, 160, '#dfe8f5')
if not morning:
    l = bpy.data.lights.new('p', 'POINT'); l.energy = (44 if night else 20)*(1.7 if 'bright' in sys.argv else 1); l.color = lin('#ffae4e')[:3]; l.shadow_soft_size = .05; o = bpy.data.objects.new('p', l); o.location = wick+Vector((.06, -.12, .3)); col.objects.link(o)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); col.objects.link(co); sc.camera = co
co.location = (0, -9.4, 2.5); co.rotation_euler = (Vector((0, 0, .62))-Vector(co.location)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 45; cam.dof.use_dof = True; cam.dof.focus_distance = 9.2; cam.dof.aperture_fstop = 1.6
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 5; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
for g in sys.argv[7:]:
    if g.startswith('border:'):
        q = [float(x)/100 for x in g[7:].split(',')]; sc.render.use_border = sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = q
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update(); p = wv(sc, co, wick+Vector((.01, 0, .17))); print('FLAME', round(p.x*100, 2), round(100-p.y*100, 2))
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
