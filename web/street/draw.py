# The door of the street, with a slot for letters, and the front of the little cinema. The same bricks, stone and light as the house.
# python3 draw.py door|cinema night|lit OUT.png [PIXELS_PER_METRE] [SAMPLES]
import os, sys, math
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../house/draw.py')).read().split('\nstone = ')[0]
exec(src)                                                             # lin, mat, box, profile, ring, bricks: the same hands that drew the house
stone = mat('#cfc4ae', '#b9ab92', .9, 5, .5, .005); navy = mat('#2d4f7f', '#254570', .32, 5, .08, .001); brass = mat('#e0bf6e', '#c39a4a', .24, 9, .06, .001, metal=1); dark = mat('#0b111c', None, .9, 5, .1, .001)
def plate(x0, x1, z0, z1, y, m, r=.02):                               # a flat brass plate with round corners
    o = box(x0, x1, y-.008, y, z0, z1, m, r, 6); return o
def lamp(kind, at, e, c, size, look=None, sy=None):
    l = bpy.data.lights.new('l', kind); l.energy = e; l.color = lin(c)[:3]
    if kind == 'SUN': l.angle = size
    elif kind == 'AREA':
        l.size = size
        if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); o.location = at; o.visible_camera = False
    if look: o.rotation_euler = Vector(look).to_track_quat('-Z', 'Y').to_euler()
    col.objects.link(o)
def glow(c, e):
    m = bpy.data.materials.new('g'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = lin(c); p.inputs['Emission Color'].default_value = lin(c); p.inputs['Emission Strength'].default_value = e; return m
if PIECE == 'door':                                                   # a door 1 m wide, 2.1 m high, under a half round window
    W, H, X, Z = 2.0, 3.0, -1.0, -.12; g, top, D = .5, 2.1, .2
    for s in (-1, 1):
        box(min(s*g, s*(g+.2)), max(s*g, s*(g+.2)), -.05, D, .16, top+.06, stone, .01); box(min(s*(g-.02), s*(g+.23)), max(s*(g-.02), s*(g+.23)), -.075, D, 0, .2, stone, .012); box(min(s*(g-.01), s*(g+.22)), max(s*(g-.01), s*(g+.22)), -.07, D, top, top+.075, stone, .01)
    for k in range(9): a = math.pi*k/9; ring(0, top+.075, .5, .5+(.24 if k == 4 else .19), -.075 if k == 4 else -.05, D, a+.005, a+math.pi/9-.005, stone, 10)
    box(-g, g, .05, D, top, top+.075, navy, .006)                      # the bar between the door and the window over it
    ring(0, top+.075, .455, .5, .06, .12, 0, math.pi, navy, 40, .004)
    for k in range(1, 4): a = math.pi*k/4; o = box(.12, .47, .075, .1, -.011, .011, navy, .003); o.rotation_euler = (0, -a, 0); o.location = (0, 0, top+.075)
    ring(0, top+.075, .1, .13, .07, .105, 0, math.pi, navy, 24, .003)
    pane = glow('#ffa64a', .8) if LIGHT == 'lit' else mat('#101d38', '#14244a', .08, 3, .0, .0)
    ring(0, top+.075, .001, .48, .11, .115, 0, math.pi, pane, 40, 0)
    y = .09                                                            # the door itself: four sunk panels
    box(-g+.004, g-.004, y+.02, y+.05, .02, top, navy, .002)
    cols, rows = ((-.496, -.385), (-.055, .055), (.385, .496)), ((.02, .24), (.83, 1.03), (1.96, top))
    for a, b in cols: box(a, b, y-.012, y+.03, .02, top, navy, .005)
    for a, b in rows: box(-g+.004, g-.004, y-.0125, y+.03, a, b, navy, .005)
    for s in (-1, 1):
        for z0, z1 in ((.24, .83), (1.03, 1.96)): box(min(s*.09, s*.35), max(s*.09, s*.35), y-.004, y+.03, z0+.035, z1-.035, navy, .014, 4)
    plate(-.19, .19, .875, .985, y-.012, brass, .012); box(-.135, .135, y-.024, y-.018, .908, .952, dark, .003)   # the slot for letters
    ring(0, 1.5, .062, .084, y-.055, y-.035, 0, 6.2832, brass, 40, .007); plate(-.03, .03, 1.56, 1.62, y-.012, brass, .02); box(-.012, .012, y-.05, y-.01, 1.565, 1.59, brass, .005)
    o = ring(.41, 1.13, .001, .032, y-.075, y-.045, 0, 6.2832, brass, 30, .01); box(.4, .42, y-.05, y-.01, 1.12, 1.14, brass, .003)
    box(-.8, .8, -.5, .3, -.02, .02, stone, .012); box(-1.4, 1.4, -.85, .3, -.14, -.02, stone, .014)
else:                                                                 # the cinema: a canopy with bulbs, a white board for the name of the film, a screen below it
    W, H, X, Z = 5.0, 1.5, -2.5, 2.55
    paper = glow('#f6dfae', .5) if LIGHT == 'lit' else mat('#cfc7b4', '#c5bda9', .8, 6, .05, .001)
    box(-2.3, 2.3, -1.0, .2, 2.7, 3.72, navy, .02); box(-2.16, 2.16, -1.03, -.99, 2.84, 3.58, paper, .004)
    for a, b in ((-2.36, 2.36),): box(a, b, -1.08, .2, 3.7, 3.82, brass, .015); box(a, b, -1.08, .2, 2.62, 2.72, brass, .015)
    for s in (-1, 1): box(min(s*2.2, s*2.36), max(s*2.2, s*2.36), -1.06, .2, 2.7, 3.74, navy, .012)
    bulb = glow('#ffd58a', 1.6) if LIGHT == 'lit' else mat('#8f8468', '#7d735a', .25, 6, .0, .0)
    spots = [(-2.28+i*4.56/26, z) for i in range(27) for z in (2.67, 3.76)]+[(s*2.28, 2.67+i*1.09/6) for s in (-1, 1) for i in range(1, 6)]
    for x, z in spots:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=.034, location=(x, -1.1, z)); o = bpy.context.object; o.data.materials.append(bulb); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons))
        ring(x, z, .03, .046, -1.09, -1.06, 0, 6.2832, brass, 16, .003)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'].inputs
bg[0].default_value = lin('#3f5f9c'); bg[1].default_value = .5; lamp('SUN', (0, 0, 0), .8, '#9db9f2', .05, (.55, .62, -.6))
if LIGHT == 'lit' and PIECE == 'door': lamp('AREA', (0, -1.1, 3.1), 26, '#ffbe6e', .5, (0, .75, -1)); lamp('AREA', (0, -.35, top+.5), 6, '#ffbe6e', .8, (0, .4, -1), .3)
if LIGHT == 'lit' and PIECE == 'cinema': lamp('AREA', (0, -2.2, 3.2), 24, '#ffce8a', 4, (0, 1, 0), 1)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); col.objects.link(co); sc.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = max(W, H); co.location = (X+W/2, -6, Z+H/2); co.rotation_euler = (math.radians(90), 0, 0)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 5; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
sc.render.resolution_x, sc.render.resolution_y = round(W*PPM), round(H*PPM); sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
