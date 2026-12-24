# The room of the prayer page, seen from inside: a window with nothing in its glass (the page puts the street there), curtains, a table, a lamp, an open Bible.
# python3 draw.py room night|lit|morning OUT.png [PIXELS_PER_METRE] [SAMPLES]      python3 draw.py bird sit|look|fly OUT.png
import os, sys, math
helpers = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../house/draw.py')).read().split('\nstone = ')[0]
exec(helpers)                                                         # lin, mat, box, profile, ring: the same hands that drew the house
def smooth(verts, faces, m, thick=0):
    me = bpy.data.meshes.new('s'); me.from_pydata(verts, [], faces); me.update(); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new('s', me); col.objects.link(o)
    if thick: o.modifiers.new('t', 'SOLIDIFY').thickness = thick
    return o
def turned(prof, m, at, n=64):
    k = len(prof); return smooth([(at[0]+r*math.cos(6.28319*i/n), at[1]+r*math.sin(6.28319*i/n), at[2]+z) for i in range(n) for r, z in prof], [(i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1) for i in range(n) for j in range(k-1)], m)
def lamp(kind, at, e, c, size, look=None):
    l = bpy.data.lights.new('l', kind); l.energy = e; l.color = lin(c)[:3]
    if kind == 'SUN': l.angle = size
    elif kind == 'AREA': l.size = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); o.location = at; o.visible_camera = False
    if look: o.rotation_euler = Vector(look).to_track_quat('-Z', 'Y').to_euler()
    col.objects.link(o)
sky = bpy.data.worlds.new('w'); sc.world = sky; sky.use_nodes = True; bg = sky.node_tree.nodes['Background'].inputs
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); col.objects.link(co); sc.camera = co

if PIECE == 'room':
    W, H, X0, Z0 = 4.0, 2.25, -1.24, .52                              # what the picture holds, in metres; the middle of the window is x = 0
    wall = mat('#2c4a7c', '#284575', .92, 3, .22, .002); wood = mat('#f1e9d8', '#e6dcc6', .42, 6, .1, .0015); oak = mat('#7a5232', '#5e3c22', .38, 3, .15, .002); brass = mat('#d6b668', '#b8934a', .28, 9, .05, .001, metal=1)
    g, b0, t0 = .62, 1.0, 2.4                                         # the opening: half its width, its sill, its top
    for a in ((-4, -g, -1, 5), (g, 5, -1, 5), (-g, g, -1, b0), (-g, g, t0, 5)): box(a[0], a[1], 0, .22, a[2], a[3], wall, 0)
    for s in (-1, 1): box(min(s*g, s*(g-.055)), max(s*g, s*(g-.055)), .06, .13, b0, t0, wood, .006); box(min(s*g, s*(g+.09)), max(s*g, s*(g+.09)), -.022, .02, b0-.02, t0+.09, wood, .007)
    box(-g, g, .056, .134, t0-.055, t0, wood, .006); box(-g, g, .056, .134, b0, b0+.06, wood, .006); box(-g-.09, g+.09, -.024, .02, t0, t0+.09, wood, .007); profile([(.02, t0+.09), (-.03, t0+.09), (-.055, t0+.115), (-.055, t0+.13), (.02, t0+.135)], -g-.12, g+.12, wood)
    profile([(.06, b0-.035), (-.13, b0-.035), (-.145, b0-.025), (-.145, b0-.005), (-.135, b0+.004), (.06, b0+.004)], -g-.13, g+.13, wood)
    cloth = bpy.data.materials.new('cloth'); cloth.use_nodes = True; n, l = cloth.node_tree.nodes, cloth.node_tree.links; p = n['Principled BSDF']; p.inputs['Base Color'].default_value = lin('#eadfc6'); p.inputs['Roughness'].default_value = .95
    tr = n.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = lin('#f3d9a8'); mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .42; l.new(p.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0])
    for s in (-1, 1):                                                 # each curtain hangs from the rail and is held back by a cord
        nn, k = 200, 60; v = []; hold = b0+.32
        for i in range(nn):
            u = i/(nn-1)
            for j in range(k):
                z = t0+.17-(t0+.17-.62)*j/(k-1); near = math.exp(-((z-hold)/(.34 if z > hold else .5))**2); x = .84-(.42*u)*(1-.52*near)-.02*near
                fold = (.030*math.sin(u*46+.7*math.sin(z*2.3))+.010*math.sin(u*97+z*4))*(1-.45*near); v.append((s*x, -.105+fold, z))
        smooth(v, [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(nn-1) for j in range(k-1)], cloth, .003)
        cord = ring(0, 0, .096, .114, -.05, .05, 0, 6.28318, brass, 40, .004); cord.scale = (1, 1, .16); cord.location = (s*.712, -.105, hold); cord.rotation_euler = (0, s*.22, 0)
        turned([(0, 0), (.028, .006), (.034, .03), (.02, .055), (0, .06)], brass, (0, 0, 0), 24).matrix_world = __import__('mathutils').Matrix.Translation((s*.95, -.105, t0+.2)) @ __import__('mathutils').Matrix.Rotation(s*math.pi/2, 4, 'Y')
    rail = turned([(.012, -.95), (.012, .95)], brass, (0, 0, 0), 20); rail.rotation_euler = (0, math.pi/2, 0); rail.location = (0, -.105, t0+.2)
    top = .80; box(-1.06, 1.06, -.86, -.2, top-.045, top, oak, .008); box(-1.0, 1.0, -.82, -.24, top-.16, top-.045, oak, .004); [box(x-.035, x+.035, y-.035, y+.035, -.6, top-.05, oak, .006) for x in (-.97, .97) for y in (-.79, -.27)]
    L = (-.73, -.52, top); turned([(0, 0), (.085, 0), (.088, .014), (.034, .04), (.062, .11), (.078, .18), (.05, .26), (.02, .3), (.014, .38)], mat('#2f5a92', '#24497a', .22, 9, .05, .001), L)
    shade = bpy.data.materials.new('shade'); shade.use_nodes = True; p = shade.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = lin('#f1e4c6'); p.inputs['Roughness'].default_value = .9
    if LIGHT == 'lit': p.inputs['Emission Color'].default_value = lin('#ffbd6e'); p.inputs['Emission Strength'].default_value = .62
    turned([(.175, .335), (.1, .565)], shade, L)
    # the open Bible: two leaves that rise from the middle, with lines too small to read
    page = bpy.data.materials.new('page'); page.use_nodes = True; n, l = page.node_tree.nodes, page.node_tree.links; p = n['Principled BSDF']; p.inputs['Roughness'].default_value = .9
    co_ = n.new('ShaderNodeTexCoord'); wv = n.new('ShaderNodeTexWave'); wv.bands_direction = 'Y'; wv.inputs['Scale'].default_value = 22; wv.inputs['Distortion'].default_value = 0; ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 120
    l.new(co_.outputs['Object'], wv.inputs['Vector']); l.new(co_.outputs['Object'], ns.inputs['Vector']); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(wv.outputs['Fac'], mu.inputs[0]); l.new(ns.outputs['Fac'], mu.inputs[1])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[0].color = lin('#f6efdd'); r.color_ramp.elements[1].position = .62; r.color_ramp.elements[1].color = lin('#8d8674'); l.new(mu.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
    B = bpy.data.objects.new('B', None); col.objects.link(B); B.location = (.22, -.56, top); B.rotation_euler = (0, 0, -.12); leather = mat('#3a2418', '#2c1a11', .5, 20, .3, .001); parts = [box(-.215, .215, -.15, .15, .0, .008, leather, .003)]
    edge = mat('#efe6d0', '#d9ceb4', .9, 60, .4, .001)
    for s in (-1, 1):
        k = 24; hgt = lambda u: .012+.034*math.sin(min(1, u*1.25)*math.pi*.62+.25)*(1-.35*u); v = [(s*.2*i/k, y, hgt(i/k)) for i in range(k+1) for y in (-.138, .138)]; parts.append(smooth(v, [(i*2, i*2+1, i*2+3, i*2+2) for i in range(k)], page))
        v = [(s*.2*i/k, y, z) for i in range(k+1) for y in (-.137, .137) for z in (.008, hgt(i/k)-.0006)]; parts.append(smooth(v, [f for i in range(k) for f in ((i*4, i*4+1, i*4+5, i*4+4), (i*4+2, i*4+3, i*4+7, i*4+6))]+[(k*4, k*4+1, k*4+3, k*4+2)], edge))
    parts.append(box(-.004, .004, -.24, .14, .037, .039, mat('#d6b668', '#b8934a', .6, 30, .1, .001), .0005))
    for o in parts: o.parent = B
    cup = mat('#f3ead6', '#eadfc8', .3, 12, .05, .001); turned([(0, .004), (.034, 0), (.042, .02), (.046, .085), (.043, .085), (.038, .02), (0, .014)], cup, (.72, -.5, top)); hd = ring(0, 0, .02, .029, -.005, .005, 0, 6.28318, cup, 30, .002); hd.location = (.772, -.5, top+.045)
    if LIGHT == 'night': bg[0].default_value = lin('#5a719f'); bg[1].default_value = .42; lamp('SUN', (0, 0, 5), 1.5, '#a9c2f5', .03, (-.34, -.62, -.62))
    if LIGHT == 'lit':
        bg[0].default_value = lin('#4a608c'); bg[1].default_value = .3
        for z, e in ((.62, 12), (.31, 9)): lamp('POINT', (L[0], L[1], L[2]+z), e, '#ffb05c', .07)
        lamp('POINT', (L[0]+.02, L[1]-.5, L[2]+.7), 9, '#ffb766', .3); lamp('POINT', (.8, -2.6, 1.9), 26, '#ffbe7a', .8)
    if LIGHT == 'morning':
        bg[0].default_value = lin('#b9c9ea'); bg[1].default_value = .55; lamp('SUN', (0, 0, 5), 7, '#ffd09a', .012, (.42, -.66, -.52)); lamp('AREA', (0, .9, 1.9), 60, '#ffe0b4', 1.3, (0, -1, -.1)); lamp('POINT', (1.4, -2.6, 1.7), 40, '#ffe2bd', 1)
    cam.sensor_fit = 'VERTICAL'; D = 5.2; cam.angle = 2*math.atan(H/2/D); co.location = (X0+W/2-.35, -D, 1.62); co.rotation_euler = (math.radians(90), 0, 0); cam.shift_x = .35/H; cam.shift_y = (Z0+H/2-1.62)/H
else:                                                                 # the small bird that comes at the end
    W, H = .30, .26; brown = mat('#8a5f3d', '#5b3b24', .9, 60, .5, .001); pale = mat('#e6d7bf', '#cdb999', .95, 50, .4, .001); dark = mat('#2a2018', None, .5, 9, .1, .001)
    def egg(c, r, m, rot=0): bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=c); o = bpy.context.object; o.scale = r; o.rotation_euler = (0, rot, 0); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    fly, look = LIGHT == 'fly', LIGHT == 'look'
    egg((0, 0, .1), (.062, .045, .045), brown, .42); egg((-.018, -.006, .088), (.052, .043, .043), pale, .6); hx = -.055 if not look else -.046; egg((hx, 0, .152), (.033, .030, .030), brown); egg((hx-(.012 if not look else .002), -.008, .142), (.022, .024, .02), pale)
    egg((hx-(.012 if not look else -.004), -.0275, .157), (.0042, .003, .0042), dark); bk = egg((hx-(.040 if not look else .012), -.0 if not look else -.036, .150), (.016 if not look else .006, .006 if not look else .016, .006), dark, 0)
    egg((.088, 0, .056), (.05, .014, .008), brown, .5)
    if fly:
        for s in (-1, 1):
            for i in range(9): a = .5+i*.13; egg((.012+.05*math.cos(a)*1.1, s*.03, .115+.062*math.sin(a)), (.062, .006, .010), brown if i % 2 else dark, -a)
    else: egg((.022, -.036, .100), (.058, .012, .030), dark, .5); egg((.012, -.040, .106), (.048, .012, .024), brown, .5)
    if not fly: [box(x, x+.004, -.012+q, -.008+q, 0, .06, dark, 0) for x, q in ((-.004, 0), (.012, .016))]
    bg[0].default_value = lin('#cfd9ee'); bg[1].default_value = .55; lamp('SUN', (0, 0, 5), 4, '#ffcf94', .02, (.5, -.5, -.6)); lamp('SUN', (0, 0, 5), 1.2, '#fff0dc', .3, (.2, 1, -.3))
    cam.type = 'ORTHO'; cam.ortho_scale = max(W, H); co.location = (.0, -3, H/2-.004); co.rotation_euler = (math.radians(90), 0, 0)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 6; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
sc.render.resolution_x, sc.render.resolution_y = round(W*PPM), round(H*PPM); sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
