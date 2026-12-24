# The house of the front page, drawn piece by piece: bricks that repeat, windows with a real hole, cornice, stone band, awning, window box.
# python3 draw.py PIECE LIGHT OUT.png [PIXELS_PER_METRE] [SAMPLES]     LIGHT: night | lit | morning
import bpy, sys, math, random
from mathutils import Vector
PIECE, LIGHT, OUT = sys.argv[1:4]; PPM = int(sys.argv[4]) if len(sys.argv) > 4 else 480; SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 48
random.seed(11); T = 1.8                                             # the bricks repeat every 1.8 m: 8 long, 24 high
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(a, b=None, rough=.85, scale=9, bump=.4, dist=.006, attr=False, metal=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if attr: g = n.new('ShaderNodeAttribute'); g.attribute_name = 'loc'; src = g.outputs['Vector']
    else: src = n.new('ShaderNodeTexCoord').outputs['Object']
    f = n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = scale*6; f.inputs['Detail'].default_value = 8; f.inputs['Roughness'].default_value = .7; l.new(src, f.inputs['Vector'])
    q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = scale; q.inputs['Detail'].default_value = 5; l.new(src, q.inputs['Vector'])
    r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .65; l.new(q.outputs['Fac'], r.inputs[0])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = lin(a); x.inputs[7].default_value = lin(b or a); l.new(r.outputs[0], x.inputs[0]); out = x.outputs[2]
    if attr:
        k = n.new('ShaderNodeAttribute'); k.attribute_name = 'tone'; y = n.new('ShaderNodeMix'); y.data_type = 'RGBA'; y.blend_type = 'MULTIPLY'; y.inputs[0].default_value = 1; l.new(out, y.inputs[6]); l.new(k.outputs['Color'], y.inputs[7]); out = y.outputs[2]
    l.new(out, p.inputs['Base Color'])
    u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = dist; l.new(f.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], p.inputs['Normal']); return m
def box(x0, x1, y0, y1, z0, z1, m, bev=.006, seg=2):
    me = bpy.data.meshes.new('b'); me.from_pydata([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.update(); me.materials.append(m)
    o = bpy.data.objects.new('b', me); col.objects.link(o)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg
    return o
def profile(pts, x0, x1, m):                                          # a moulding: an outline (depth, height) drawn out sideways
    n = len(pts); me = bpy.data.meshes.new('p'); me.from_pydata([(x, y, z) for x in (x0, x1) for y, z in pts], [], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))]); me.update(); me.materials.append(m)
    o = bpy.data.objects.new('p', me); col.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .004; b.segments = 2; return o
def ring(x, z, r0, r1, y0, y1, a0, a1, m, n=28, bev=.005):              # one stone of an arch
    v = []; 
    for i in range(n+1):
        a = a0+(a1-a0)*i/n
        for r, y in ((r0, y0), (r1, y0), (r1, y1), (r0, y1)): v.append((x+r*math.cos(a), y, z+r*math.sin(a)))
    f = [(i*4+j, i*4+(j+1) % 4, i*4+4+(j+1) % 4, i*4+4+j) for i in range(n) for j in range(4)]+[(3, 2, 1, 0), (n*4, n*4+1, n*4+2, n*4+3)]
    me = bpy.data.meshes.new('r'); me.from_pydata(v, [], f); me.update(); me.materials.append(m); o = bpy.data.objects.new('r', me); col.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'; return o
def bricks(x0, x1, z0, z1):
    L, C, g = .225, .075, .009; v, f, loc, tone = [], [], [], []
    for j in range(math.floor(z0/C)-1, math.ceil(z1/C)+1):
        for i in range(math.floor(x0/L)-1, math.ceil(x1/L)+1):
            r = random.Random((i % 8)*97+(j % 24)*13+5); cx = i*L+(L/2 if j % 2 else 0); d = r.uniform(-.004, .005); t = r.choice((1, 1, .86, .92, 1.1, .74, .97)); hue = r.uniform(-.05, .06); s = Vector((r.uniform(0, 90), r.uniform(0, 90), r.uniform(0, 90))); k = len(v); tilt = r.uniform(-.0015, .0015)
            for x in (cx+g/2, cx+L-g/2):
                for y in (-.012+d, .05):
                    for z in (j*C+g/2, (j+1)*C-g/2): v.append((x, y, z+tilt*(1 if x > cx+.1 else -1))); loc.append(s+Vector((x-cx, y, z-j*C))); tone.append((t*(1+hue), t, t*(1-hue), 1))
            f += [tuple(k+q for q in p) for p in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (0, 2, 6, 4), (1, 5, 7, 3))]
    me = bpy.data.meshes.new('w'); me.from_pydata(v, [], f); me.update()
    a = me.attributes.new('loc', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', [q for p in loc for q in p]); c = me.attributes.new('tone', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', [q for p in tone for q in p])
    me.materials.append(mat('#8d4a38', '#6f382c', .9, 22, .7, .004, True)); o = bpy.data.objects.new('w', me); col.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .0045; b.segments = 2
    box(x0-1, x1+1, .0, .1, z0-1, z1+(0 if PIECE == 'cornice' else 1), mat('#8f8577', '#7b7266', 1, 0, .0, .0), 0)
stone = mat('#cfc4ae', '#b9ab92', .9, 5, .5, .005); wood = mat('#f1e9d8', '#e4dac4', .45, 7, .12, .002); slate = mat('#4b5566', '#3b4453', .6, 12, .4, .003)
gold = mat('#d6b668', '#b8934a', .3, 9, .1, .001, metal=1)
hole = PIECE.startswith('win')
if PIECE == 'brick': W, H, X, Z = T, T, 0, 0; bricks(-.5, T+.5, -.5, T+.5)
elif hole:                                                           # a sash window, 1 m by 1.6 m of glass, standing in the wall
    arch = PIECE == 'winb'; W, H, X, Z = 1.5, 2.25, -.75, -.3; g = .5; top = 1.6; D = .17
    for s in (-1, 1):
        box(min(s*g, s*(g+.13)), max(s*g, s*(g+.13)), -.03, D, 0, top-(.5 if arch else 0), stone, .008)
        if not arch: [box(min(s*g, s*(g+w)), max(s*g, s*(g+w)), -.036, 0, z, z+.225, stone, .008) for z, w in ((0, .17), (.45, .17), (.9, .17), (1.35, .17))]
    if arch:
        for k in range(7): a = math.pi*k/7; ring(0, top-.5, .5, .5+(.2 if k == 3 else .15), -.045 if k == 3 else -.032, D, a+.006, a+math.pi/7-.006, stone, 10)
    else:
        for k in range(5): box(-.71+k*.284, -.71+(k+1)*.284-.006, -.05 if k == 2 else -.034, D, top, top+(.27 if k == 2 else .23), stone, .008)
        profile([(.02, top+.23), (-.05, top+.23), (-.075, top+.255), (-.09, top+.255), (-.09, top+.285), (.02, top+.295)], -.72, .72, stone)
    profile([(D, -.13), (-.075, -.13), (-.085, -.12), (-.085, -.035), (-.07, -.022), (D, .0)], -.68, .68, stone); [box(s*.56-.05, s*.56+.05, -.055, .0, -.26, -.13, stone, .012) for s in (-1, 1)]
    y0, y1 = .085, .135; b = .045                                      # the wooden frame
    if arch: ring(0, top-.5, .5-b, .5, y0, y1, 0, math.pi, wood, 40, .004)
    for s in (-1, 1): box(min(s*g, s*(g-b)), max(s*g, s*(g-b)), y0, y1, 0, top-(.5 if arch else 0), wood, .005)
    if not arch: box(-g, g, y0-.004, y1, top-b, top, wood, .005)
    box(-g, g, y0-.004, y1, 0, .07, wood, .005)
    # one pane, no bars: nothing crosses a face
elif PIECE == 'cornice':                                              # the edge of the roof: it repeats sideways
    W, H, X, Z = T, 1.05, 0, 0; bricks(-.4, T+.4, -.4, .22)
    profile([(.1, .2), (-.03, .2), (-.03, .3), (-.06, .32), (-.06, .42), (.1, .42)], -1, T+1, stone); [box(i*.15+.03, i*.15+.12, -.15, .1, .42, .52, stone, .006) for i in range(-5, 18)]
    profile([(.1, .52), (-.17, .52), (-.17, .545), (-.24, .61), (-.26, .61), (-.26, .67), (-.27, .69), (.1, .72)], -1, T+1, stone)
    for r in range(5):
        for i in range(-4, 13): x = i*.2+(.1 if r % 2 else 0); q = random.Random((i % 9)*7+r); o = box(x+.004, x+.196, 0, .012, 0, .16, slate, .003); o.location = (0, -.2+r*.05+q.uniform(-.003, .003), .71+r*.075); o.rotation_euler = (-.5, 0, 0)
elif PIECE == 'band': W, H, X, Z = T, .3, 0, 0; profile([(.1, .03), (-.03, .03), (-.03, .1), (-.08, .16), (-.1, .16), (-.1, .22), (.1, .26)], -1, T+1, stone)
elif PIECE == 'awning':                                               # cloth, striped, with a scalloped edge: repeats sideways every 1.8 m
    W, H, X, Z = T, .8, 0, 0; A = [mat('#f3ead6', '#e8dcc2', .95, 40, .25, .001), mat('#1f3a63', '#1a3156', .95, 40, .25, .001)]; w = T/12
    for i in range(-3, 16):
        n = 14; v = []; k = 16
        for a in range(n+1):
            for b_ in range(k+1):
                u, t = a/n, b_/k; x = (i+u)*w; sag = .012*math.sin(u*math.pi); z = .74-.52*t-.03*math.sin(t*math.pi); y = -.02-.75*t; v.append((x, y-sag, z-sag))
            u = a/n; v.append(((i+u)*w, -.775, .19-.085-.05*math.sin(u*math.pi)))
        f = [(a*(k+2)+q, a*(k+2)+q+1, (a+1)*(k+2)+q+1, (a+1)*(k+2)+q) for a in range(n) for q in range(k+1)]
        me = bpy.data.meshes.new('a'); me.from_pydata(v, [], f); me.update(); me.materials.append(A[i % 2]); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new('a', me); col.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .006
elif PIECE == 'flowers':                                              # a box of flowers for a sill
    W, H, X, Z = 1.2, .62, -.6, -.2; box(-.46, .46, -.27, -.08, -.17, .03, mat('#1f3a63', '#1a3156', .6, 8, .15, .002), .012); box(-.47, .47, -.28, -.07, .015, .045, mat('#1f3a63', '#27466f', .6, 8, .15, .002), .008)
    leaf = [mat(a, b_, .55, 30, .2, .002) for a, b_ in (('#4f7a3c', '#36602f'), ('#6b9148', '#4f7a3c'))]; pet = [mat(a, b_, .7, 30, .1, .001) for a, b_ in (('#e8506a', '#c93452'), ('#f6e9dc', '#f0d6c8'), ('#f08aa0', '#e06a86'))]
    def blade(p, d, s, m, wide=.5):
        d = d.normalized(); u = d.cross(Vector((.3, -1, .2))).normalized(); up = u.cross(d); v = []
        for i in range(6):
            t = i/5; ww = wide*s*.5*math.sin(math.pi*min(1, t*.92+.06)); [v.append(tuple(Vector(p)+d*s*t+u*ww*q+up*(.12*s*abs(q)-.3*s*t*t))) for q in (-1, 0, 1)]
        me = bpy.data.meshes.new('l'); me.from_pydata(v, [], [(i*3+j, i*3+j+1, i*3+j+4, i*3+j+3) for i in range(5) for j in (0, 1)]); me.update(); me.polygons.foreach_set('use_smooth', [True]*10); me.materials.append(m); o = bpy.data.objects.new('l', me); col.objects.link(o)
    for i in range(420): x = random.uniform(-.44, .44); h = random.random(); p = (x*(1+.1*h), -.18+random.uniform(-.07, .06)-.05*h, .03+.17*h*(1-.5*abs(x)/.5)); blade(p, Vector((random.uniform(-1, 1), random.uniform(-1.3, .2), random.uniform(-.3, 1))), random.uniform(.045, .085), random.choice(leaf), .85)
    for i in range(30):
        x = -.42+.84*(i+random.random())/30; c = Vector((x, -.24-random.random()*.05, .1+random.random()*.17)); m = random.choice(pet)
        for k in range(16): a = random.uniform(0, 6.28); e = random.uniform(-.5, 1.3); d = Vector((math.cos(a)*math.cos(e), -abs(math.sin(a)*math.cos(e))-.25, math.sin(e))); blade(c+d*.012, d, .032, m, 1.1)
    for i in range(26): x = random.uniform(-.42, .42); blade((x, -.285, .02), Vector((random.uniform(-.3, .3), -.35, -1)), random.uniform(.06, .11), random.choice(leaf), .7)
elif PIECE == 'room':                                                 # their room, seen through the glass: a lamp, a chair with a blanket, a window's curtains
    W, H, X, Z = 1.06, 1.68, -.53, -.02
    def turned(prof, m, at, n=48):
        k = len(prof); me = bpy.data.meshes.new('t'); me.from_pydata([(at[0]+r*math.cos(6.2832*i/n), at[1]+r*math.sin(6.2832*i/n), at[2]+z) for i in range(n) for r, z in prof], [], [(i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1) for i in range(n) for j in range(k-1)]); me.update(); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new('t', me); col.objects.link(o); return o
    paper = mat('#c7b489', '#bda97c', .95, 6, .1, .001); box(-3, 3, 3.0, 3.1, -1, 4, paper, 0); [box(-3+i*.24, -2.985+i*.24, 2.995, 3.1, -1, 4, mat('#d9c89f', None, .9, 6, .05, .001), 0) for i in range(26)]; box(-3, 3, .3, 3.1, -1.1, -.9, mat('#6b4a30', '#54371f', .5, 4), 0)
    box(-3, 3, 2.96, 3.1, .02, .1, wood, .01)
    cur = bpy.data.materials.new('cur'); cur.use_nodes = True; p = cur.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = lin('#e9dcc0'); p.inputs['Roughness'].default_value = .95; p.inputs['Transmission Weight'].default_value = .0; p.inputs['Subsurface Weight'].default_value = .3
    for s in (-1, 1):
        n, k = 120, 30; v = []
        for i in range(n):
            for j in range(k):
                z = 1.75-1.9*j/(k-1); pull = 1-.42*math.exp(-((z-.62)/.42)**2); x = .56-(.30*i/(n-1))*pull if s > 0 else -.56+(.30*i/(n-1))*pull; v.append((x, .26+.03*math.sin(i*.42+.3*math.sin(z*3))*(.6+.4*pull)+.008*math.sin(i*.9+z*5), z))
        me = bpy.data.meshes.new('c'); me.from_pydata(v, [], [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(n-1) for j in range(k-1)]); me.update(); me.materials.append(cur); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new('c', me); col.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .004
        tie = ring(s*.5, .62, .09, .11, .2, .33, 0, 6.2832, gold, 30); tie.scale = (1, 1, .22); tie.location = (0, 0, .62*.78)
    dark = mat('#5a3a24', '#46301e', .4, 6, .1, .002); turned([(0, .3), (.3, .3), (.3, .27), (.05, .26), (.035, .1), (.03, -.6), (.16, -.9)], dark, (.16, 1.5, 0))
    L = (.16, 1.5, .3); turned([(0, 0), (.09, 0), (.09, .02), (.03, .05), (.055, .12), (.075, .2), (.05, .29), (.018, .33), (.014, .44)], mat('#24497a', '#1f3a63', .25, 9, .05, .001), L)
    sh = bpy.data.materials.new('sh'); sh.use_nodes = True; p = sh.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = lin('#f3e6c8'); p.inputs['Roughness'].default_value = .9
    if LIGHT == 'lit': p.inputs['Emission Color'].default_value = lin('#ffce85'); p.inputs['Emission Strength'].default_value = 1.05
    turned([(.2, .38), (.115, .64)], sh, L)
    if LIGHT == 'lit':
        for z, e in ((.72, 9), (.33, 5)): l = bpy.data.lights.new('b', 'POINT'); l.energy = e*2.9; l.color = lin('#ffb566')[:3]; l.shadow_soft_size = .08; o = bpy.data.objects.new('b', l); o.location = (L[0], L[1], L[2]+z); col.objects.link(o)
        l = bpy.data.lights.new('f', 'POINT'); l.energy = 6; l.color = lin('#ffc27a')[:3]; l.shadow_soft_size = .5; o = bpy.data.objects.new('f', l); o.location = (0, .9, 1.5); col.objects.link(o)
    chair = mat('#3f5f58', '#355049', .95, 30, .3, .002); box(-.62, -.02, 2.0, 2.2, -.5, .72, chair, .09, 6); box(-.62, -.46, 1.4, 2.1, -.5, .2, chair, .06, 6); box(-.18, -.02, 1.4, 2.1, -.5, .2, chair, .06, 6); box(-.5, -.14, 1.35, 2.05, -.5, .02, chair, .06, 6)
    knit = mat('#d9b7a8', '#c99f8f', 1, 60, .8, .004); box(-.5, -.1, 1.96, 2.24, .3, .75, knit, .06, 6)
    for x, z, a, b_ in ((-.3, 1.22, .13, .17),): box(x-a, x+a, 2.95, 3, z-b_, z+b_, dark, .012); box(x-a+.03, x+a-.03, 2.94, 3, z-b_+.03, z+b_-.03, mat('#e9dfc8', '#8fa39a', .8, 5, .1, .002), .004)
def sun(d, e, c, a): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = lin(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'].inputs
if LIGHT in ('night', 'lit') and not (PIECE == 'room' and LIGHT == 'lit'): bg[0].default_value = lin('#3f5f9c'); bg[1].default_value = .36; sun((.55, .62, -.6), .62, '#9db9f2', .05)
if PIECE == 'room' and LIGHT == 'lit': bg[0].default_value = lin('#c98f56'); bg[1].default_value = .16
if LIGHT == 'morning': bg[0].default_value = lin('#cfd9ee'); bg[1].default_value = .42; sun((.75, .5, -.42), 3.3, '#ffcf94', .02)
if LIGHT == 'lit':
    if hole:                                                          # the lamp of the room falls on the stone round the glass and out over the sill
        l = bpy.data.lights.new('r', 'AREA'); l.shape = 'RECTANGLE'; l.size = 1; l.size_y = 1.5; l.energy = 26; l.color = lin('#ffb65c')[:3]; o = bpy.data.objects.new('r', l); o.location = (0, .24, .85); o.rotation_euler = (math.radians(-90), 0, 0); o.visible_camera = False; col.objects.link(o)
        l = bpy.data.lights.new('q', 'AREA'); l.shape = 'RECTANGLE'; l.size = 1.1; l.size_y = 1.7; l.energy = 5; l.color = lin('#ffb65c')[:3]; o = bpy.data.objects.new('q', l); o.location = (0, -.7, .7); o.rotation_euler = (math.radians(90), 0, 0); o.visible_camera = False; col.objects.link(o)
    elif PIECE != 'room': sun((.12, .5, -.62), 2.1, '#ffad52', .3)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); col.objects.link(co); sc.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = max(W, H); co.location = (X+W/2, -6, Z+H/2); co.rotation_euler = (math.radians(90), 0, 0)
if PIECE == 'room': cam.type = 'PERSP'; cam.sensor_fit = 'VERTICAL'; co.location = (0, -3.2, .95); cam.shift_y = -.066; cam.angle = 2*math.atan(H/2/3.4)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 4; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
sc.render.resolution_x, sc.render.resolution_y = round(W*PPM), round(H*PPM); sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
