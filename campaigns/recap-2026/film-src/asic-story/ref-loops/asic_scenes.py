# EMCD Recap 2026 — ASIC hero renders/loops from the team's asic.glb (Farm-light.blend export).
# Brand render language: black anodised metal, hard top-left key, violet #8F42FF rim, glowing fan, black glossy floor.
# usage: python asic_scenes.py -- OUT SCENE [still|anim]
import bpy, math, sys, os, random
from mathutils import Vector

ROOT = os.path.dirname(os.path.abspath(__file__))
GLB = '/home/user/emcd-design-tokens/campaigns/recap-2026/src/assets/models/asic.glb'
COIN = os.path.join(ROOT, 'src', 'Coin.stl')
a = sys.argv[sys.argv.index('--') + 1:]
OUT, SCENE, MODE = a[0], a[1], (a[2] if len(a) > 2 else 'still')
SAMPLES = int(os.environ.get('SAMPLES', '64')); FR = int(os.environ.get('FRAMES', '96'))
RX, RY = [int(v) for v in os.environ.get('RES', '1080x1920').split('x')]
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 4; sc.cycles.transmission_bounces = 2; sc.cycles.diffuse_bounces = 2
sc.render.resolution_x, sc.render.resolution_y = RX, RY
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
sc.render.fps = 24; sc.frame_start, sc.frame_end = 1, FR
w = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
bg.inputs[0].default_value = (0.012, 0.010, 0.02, 1); bg.inputs[1].default_value = 0.2; sc.world = w

V = (0.30, 0.10, 1.0)  # #8F42FF-ish in linear for lights

def mat(name, color, metal, rough, emit=None, es=6.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
BODY = mat('anodised', (0.035, 0.035, 0.04), 0.9, 0.28, coat=0.5)
BLADE = mat('blade', (0.01, 0.01, 0.012), 0.3, 0.45)
GLOW = mat('fanglow', (0, 0, 0), 0, 1, emit=(0.32, 0.08, 1.0), es=9)
CHROME = mat('chrome', (0.8, 0.8, 0.82), 1.0, 0.12)
COINM = mat('coinblack', (0.03, 0.03, 0.034), 0.95, 0.32, coat=0.8)
# black glossy floor with a soft fade so the horizon disappears
FLOOR = mat('floor', (0.004, 0.004, 0.006), 0.3, 0.18)

def light(kind, loc, energy, color=(1, 1, 1), size=1.0, target=(0, 0, 0), spread=None):
    l = bpy.data.lights.new(kind, 'AREA'); l.energy = energy; l.color = color; l.size = size
    if spread: l.spread = math.radians(spread)
    o = bpy.data.objects.new(kind, l); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = kind not in ('key', 'top'); return o

def camera(loc, target, lens=50):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_width = 36
    o = bpy.data.objects.new('cam', c); o.location = loc; sc.collection.objects.link(o); sc.camera = o
    tg = bpy.data.objects.new('camtarget', None); tg.location = target; sc.collection.objects.link(tg)
    k = o.constraints.new('TRACK_TO'); k.target = tg; k.track_axis = 'TRACK_NEGATIVE_Z'; k.up_axis = 'UP_Y'
    return o, tg

# ---- ASIC: import once, normalise (longest side 2, base on z=0, front = -Y), build a glowing fan core
bpy.ops.import_scene.gltf(filepath=GLB)
imp = list(bpy.context.selected_objects)
root = next(o for o in imp if o.name.startswith('asic'))
body = next(o for o in imp if o.name.startswith('body')); fan = next(o for o in imp if o.name.startswith('fan'))
body.data.materials.clear(); body.data.materials.append(BODY)
fan.data.materials.clear(); fan.data.materials.append(BLADE)
root.scale = (2, 2, 2)
bpy.context.view_layer.update()
zs = [ (body.matrix_world @ Vector(c)).z for c in body.bound_box ]
root.location.z -= min(zs)
bpy.context.view_layer.update()
fan_c = fan.matrix_world.translation.copy()
fr = max(fan.dimensions) * 2 * 0.5  # fan radius in world units
# glowing disc right behind the blades (inside the shroud) — blades read as silhouettes against violet light
bpy.ops.mesh.primitive_circle_add(vertices=64, radius=fr * 0.62, fill_type='NGON', location=fan_c + Vector((0, 0.05, 0)), rotation=(math.radians(90), 0, 0))
disc = bpy.context.object; disc.data.materials.append(GLOW)
# spin pivot (fan spins about the world Y axis = its own axis after glTF Y-up → Z-up conversion)
piv = bpy.data.objects.new('fanpivot', None); piv.location = fan_c; sc.collection.objects.link(piv)
bpy.context.view_layer.update(); mw = fan.matrix_world.copy(); fan.parent = piv; fan.matrix_parent_inverse = piv.matrix_world.inverted(); fan.matrix_basis = mw
UNITS = [root]

def asic_copy(loc, rz=0.0, spin_phase=0.0, turns=6):
    """Duplicate the full ASIC (body+fan+disc+pivot) at loc, rotated rz about Z."""
    objs = [root, body, fan, disc, piv]
    m = {o: o.copy() for o in objs}
    for o, c in m.items():
        if o.data: c.data = o.data
        c.hide_render = False
        sc.collection.objects.link(c)
    for o, c in m.items():
        if o.parent in m: c.parent = m[o.parent]; c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
    holder = bpy.data.objects.new('unit', None); sc.collection.objects.link(holder)
    for o in (m[root], m[disc], m[piv]): o.parent = holder
    holder.location = loc; holder.rotation_euler = (0, 0, rz)
    animate_fan(m[piv], spin_phase, turns); return holder

def animate_fan(p, phase=0.0, turns=6):
    p.rotation_mode = 'XYZ'
    for f, ang in ((1, phase), (FR + 1, phase + 360 * turns)):
        p.rotation_euler = (0, math.radians(ang), 0); p.keyframe_insert('rotation_euler', frame=f)
    for fc in p.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    if MODE == 'still': sc.frame_set(1)

def floor():
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); fl = bpy.context.object; fl.data.materials.append(FLOOR); return fl

def load_coin():
    bpy.ops.wm.stl_import(filepath=COIN); c = bpy.context.selected_objects[0]
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS'); c.location = (0, 0, 0)
    d = c.dimensions; thin = min(range(3), key=lambda i: d[i])
    if thin == 0: c.rotation_euler = (0, math.pi / 2, 0)
    elif thin == 1: c.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(rotation=True)
    s = 1.0 / max(c.dimensions); c.scale = (s, s, s); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth(); c.data.materials.append(COINM); c.hide_render = True; return c

def keyloop(obj, path, v0, v1):
    setattr(obj, path, v0); obj.keyframe_insert(path, frame=1)
    setattr(obj, path, v1); obj.keyframe_insert(path, frame=FR + 1)
    for fc in obj.animation_data.action.fcurves:
        if fc.data_path == path:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

floor()
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.5

if SCENE == 'genesis':
    # hero ASIC, three-quarter front, fan glowing; a ring of the year's coins slowly orbits it
    # keep disc/pivot attached to the body rotation
    holder = bpy.data.objects.new('hero', None); sc.collection.objects.link(holder)
    for o in (root, disc, piv): o.parent = holder
    holder.rotation_euler = (0, 0, math.radians(8))
    animate_fan(piv, 0, 6)
    coin = load_coin(); ring = bpy.data.objects.new('ring', None); sc.collection.objects.link(ring)
    random.seed(4); n = 56
    for i in range(n):
        th = i / n * math.tau; R = 2.5 + (0.05 if i % 2 else -0.05)
        o = coin.copy(); o.data = coin.data; o.hide_render = False; sc.collection.objects.link(o); o.parent = ring
        o.location = (math.cos(th) * R, math.sin(th) * R, 0.75 + math.sin(th * 7) * 0.16)
        o.rotation_euler = (math.radians(90 + (8 if i % 4 == 1 else -6 if i % 4 == 3 else 0)), 0, th + math.pi / 2)
        o.scale = (0.22,) * 3
        if i % 8 == 0: o.data = coin.data.copy(); o.data.materials.clear(); o.data.materials.append(CHROME)
    keyloop(ring, 'rotation_euler', (0, 0, 0), (0, 0, math.tau / n * 8))
    light('key', (-6, -3, 8), 2200, size=2.0, target=(0, 0, 0.5))
    light('rim', (3.5, 4, 3.0), 2600, V, size=1.2, target=(0, 0, 0.8))
    light('rim2', (-5, 5, 2.5), 600, V, size=1.2, target=(0, 0, 1))
    light('strip', (5.5, -3.5, 1.6), 700, size=0.4, target=(0, 0, 1))
    light('top', (0, 0, 8), 300, size=4, target=(0, 0, 0))
    bpy.ops.object.light_add(type='POINT', location=fan_c + Vector((0, -0.9, 0))); pl = bpy.context.object; pl.data.energy = 0; pl.data.color = V; pl.data.shadow_soft_size = 0.5
    pl.parent = holder; pl.matrix_parent_inverse = holder.matrix_world.inverted()
    cam, tg = camera((-2.8, -6.2, 3.1), (0.25, 0.1, -0.35), lens=50)
elif SCENE == 'journey':
    # an aisle of miners receding into the dark; camera glides one bay per loop (seamless)
    root.location.x += 0; animate_fan(piv, 0, 8)
    holder = bpy.data.objects.new('hero', None); sc.collection.objects.link(holder)
    for o in (root, disc, piv): o.parent = holder
    holder.location = (-1.6, 0, 0); holder.rotation_euler = (0, 0, math.radians(90)); holder.hide_render = True
    for o in (root, body, fan, disc): o.hide_render = True
    BAY = 2.6; random.seed(2)
    for side in (-1, 1):
        for k in range(-1, 14):
            for lvl in range(3):
                u = asic_copy((side * 2.0, k * BAY, lvl * 1.12), math.radians(-90 * side), random.uniform(0, 360), random.choice([6, 7, 8]))
    light('key', (-2, -6, 9), 2200, size=3, target=(0, 6, 0))
    for k in range(0, 14, 2): light(f'v{k}', (0, k * BAY + 1, 4.2), 700, V, size=1.0, target=(0, k * BAY + 1, 0))
    light('end', (0, 42, 6), 2500, V, size=3, target=(0, 20, 0))
    cam, tg = camera((0.2, -6, 1.6), (0, 10, 1.3), lens=30)
    keyloop(cam, 'location', Vector((0.2, -6, 1.6)), Vector((0.2, -6 + BAY * 2, 1.6)))
    keyloop(tg, 'location', Vector((0, 10, 1.3)), Vector((0, 10 + BAY * 2, 1.3)))
elif SCENE == 'scale':
    # a tower of miners from a low angle, slowly turning; fans glowing in rhythm
    for o in (root, body, fan, disc): o.hide_render = True
    random.seed(5); tw = bpy.data.objects.new('tower', None); sc.collection.objects.link(tw)
    # twisted tower: one miner per month, each level turned a little further — the year stacking up
    for lvl in range(12):
        u = asic_copy((0, 0, lvl * 0.99), math.radians(-40 + lvl * 8.5), random.uniform(0, 360), random.choice([6, 7, 8])); u.parent = tw
    light('key', (-6, -6, 14), 9000, size=3, target=(0, 0, 6))
    light('strip', (-4.5, -3.5, 4), 2200, size=0.5, target=(0, 0, 4))
    light('strip2', (4.5, -3, 7), 1800, (0.8, 0.75, 1.0), size=0.5, target=(0, 0, 6))
    light('rim', (5, 5, 6), 7000, V, size=2, target=(0, 0, 5))
    light('rim2', (-5, 6, 2), 2000, V, size=1.5, target=(0, 0, 3))
    light('top', (0, 0, 16), 1500, size=3, target=(0, 0, 9))
    cam, tg = camera((0.5, -7.5, 0.6), (0, 0, 6.6), lens=23)

if MODE == 'anim':
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.join(OUT, SCENE, 'f_')
    bpy.ops.render.render(animation=True); print('rendered anim', SCENE)
else:
    sc.frame_set(int(os.environ.get('FRAME', '1')))
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.join(OUT, f'{SCENE}.png')
    bpy.ops.render.render(write_still=True); print('rendered', sc.render.filepath)
