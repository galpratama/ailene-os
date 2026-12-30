# Renders the hero object of a /specialist/<division> page: slug, out.png, scale %, samples (see DESIGN.md).
import math
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

slug, out, scale, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def lin(hex_, a=1.0):
    c = [int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [a]


LIME, LEAF, GREEN, MINT, TEAL = "#d8f329", "#71bb56", "#2e7a36", "#49d494", "#0f6b62"


def nodes_of(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    return m, n, l, n["Principled BSDF"]


def glass_dark(name, color="#ffffff", rough=0.28):
    m, n, l, b = nodes_of(name)
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["IOR"].default_value = 1.45
    b.inputs["Coat Weight"].default_value = 1
    b.inputs["Coat Roughness"].default_value = 0.05
    return m


def poured(name, stops, reach, strength):
    """Colour that pours down from the top edge into white, with grain."""
    m, n, l, b = nodes_of(name)
    b.inputs["Base Color"].default_value = lin("#0a0f0c")
    b.inputs["Roughness"].default_value = 0.26
    b.inputs["Coat Weight"].default_value = 1
    b.inputs["Coat Roughness"].default_value = 0.05
    attr = n.new("ShaderNodeAttribute")
    attr.attribute_type = "OBJECT"
    attr.attribute_name = "top"
    geo = n.new("ShaderNodeNewGeometry")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(geo.outputs["Position"], sep.inputs[0])
    sub = n.new("ShaderNodeMath")
    sub.operation = "SUBTRACT"
    l.new(attr.outputs["Fac"], sub.inputs[0])
    l.new(sep.outputs["Z"], sub.inputs[1])
    div = n.new("ShaderNodeMath")
    div.operation = "DIVIDE"
    div.inputs[1].default_value = reach
    l.new(sub.outputs[0], div.inputs[0])
    white = n.new("ShaderNodeTexWhiteNoise")
    snap = n.new("ShaderNodeVectorMath")
    snap.operation = "SNAP"
    snap.inputs[1].default_value = (0.012, 0.012, 0.012)
    l.new(geo.outputs["Position"], snap.inputs[0])
    l.new(snap.outputs[0], white.inputs["Vector"])
    grain = n.new("ShaderNodeMapRange")
    grain.inputs["To Min"].default_value = -0.07
    grain.inputs["To Max"].default_value = 0.07
    l.new(white.outputs["Value"], grain.inputs["Value"])
    add = n.new("ShaderNodeMath")
    l.new(div.outputs[0], add.inputs[0])
    l.new(grain.outputs[0], add.inputs[1])
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], stops[0][1]
    e[1].position, e[1].color = stops[-1][0], stops[-1][1]
    for pos, col in stops[1:-1]:
        x = e.new(pos)
        x.color = col
    l.new(add.outputs[0], ramp.inputs[0])
    l.new(ramp.outputs[0], b.inputs["Base Color"])
    nz = n.new("ShaderNodeSeparateXYZ")
    l.new(geo.outputs["Normal"], nz.inputs[0])
    face = n.new("ShaderNodeCombineXYZ")
    facing = n.new("ShaderNodeVectorMath")
    facing.operation = "DOT_PRODUCT"
    # left face full, right face dimmer, top dimmest
    facing.inputs[1].default_value = (-1.0, -0.62, 0.5)
    l.new(geo.outputs["Normal"], facing.inputs[0])
    mul = n.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = strength
    l.new(facing.outputs["Value"], mul.inputs[0])
    b.inputs["Emission Strength"].default_value = 0
    return m


PALE = lin("#eef5e6")
obsidian = glass_dark("obsidian")
lit_lime = poured("lime", [(0, lin("#c9de62")), (0.28, lin("#b2d566")), (0.6, lin("#8cc968")), (1, PALE)], 6.2, 1)
lit_mint = poured("mint", [(0, lin("#2fbf83")), (0.35, lin("#63cf9d")), (0.7, lin("#b5e6cb")), (1, PALE)], 4.8, 1)
lit_deep = poured("deep", [(0, lin("#2e7a36")), (0.35, lin("#55a04a")), (0.7, lin("#a9d597")), (1, PALE)], 4.6, 1)


def glow(name, color, strength):
    m, n, l, b = nodes_of(name)
    b.inputs["Base Color"].default_value = [0, 0, 0, 1]
    b.inputs["Emission Color"].default_value = lin(color)
    b.inputs["Emission Strength"].default_value = strength
    return m


line_mint, line_lime = glow("lm", "#2e9a5c", 1.0), glow("ll", "#2e7a36", 1.0)

metal, n, l, b = nodes_of("metal")
b.inputs["Base Color"].default_value = lin("#efdf9a")
b.inputs["Metallic"].default_value = 1
b.inputs["Roughness"].default_value = 0.3


def shade(ob, bevel, segs=6):
    mod = ob.modifiers.new("b", "BEVEL")
    mod.width, mod.segments, mod.limit_method = bevel, segs, "ANGLE"
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.modifiers.new("n", "WEIGHTED_NORMAL").keep_sharp = True


FLOOR, STEP, W = -8.0, 1.34, 1.16


def pillar(ix, iy, top, mat, inlay=None):
    x, y = ix * STEP, iy * STEP
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, (top + FLOOR) / 2))
    ob = bpy.context.object
    ob.scale = (W, W, top - FLOOR)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    ob["top"] = float(top)
    shade(ob, 0.075)
    if inlay:
        s = W * 0.33
        curve = bpy.data.curves.new("sq", "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = 0.014
        sp = curve.splines.new("POLY")
        sp.points.add(3)
        for p, (a, c) in zip(sp.points, [(-s, -s), (s, -s), (s, s), (-s, s)]):
            p.co = (a, c, 0, 1)
        sp.use_cyclic_u = True
        o = bpy.data.objects.new("sq", curve)
        o.location = (x, y, top + 0.004)
        o.data.materials.append(inlay)
        scene.collection.objects.link(o)


def coin(x, y, z, r=0.47, h=0.095, mat=metal):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=h, location=(x, y, z))
    ob = bpy.context.object
    ob.data.materials.append(mat)
    shade(ob, 0.016, 4)


def stack(ix, iy, top, count):
    for i in range(count):
        coin(ix * STEP + math.sin(i * 2.3 + ix) * 0.05, iy * STEP + math.cos(i * 1.9 + iy) * 0.05, top + 0.05 + i * 0.099)


# Finance pillars: position -> height, colour, inlay. The back corner is the tallest.
O, M, D, L = obsidian, lit_mint, lit_deep, lit_lime
PILLARS = {
    (-1, -1): (-1.9, O, line_mint), (0, -1): (-1.05, M, None), (1, -1): (-0.35, O, None), (2, -1): (0.55, D, None),
    (-1, 0): (-1.2, D, None), (0, 0): (0.0, O, None), (1, 0): (0.95, L, None), (2, 0): (1.7, O, line_mint),
    (-1, 1): (-0.45, O, line_mint), (0, 1): (0.7, M, None), (1, 1): (1.95, O, None), (2, 1): (3.1, L, line_lime),
}
# turn that makes a flat face look at the camera
FACE = math.atan2(-14.6 - 0.1, -9.2 - 0.72) + math.pi / 2


white, forest, leaf, lime, mint = (
    glass_dark("white", "#f4faef", 0.25),
    glass_dark("forest", "#1c5a2c", 0.25),
    glass_dark("leaf", "#58b36a", 0.25),
    glass_dark("limeP", "#c9e23c", 0.25),
    glass_dark("mintP", "#4fc793", 0.25),
)


def spin(profile, loc, mat, segs=96):
    """Lathe a list of (radius, height) pairs around the vertical axis."""
    verts, faces = [], []
    for r, z in profile:
        for i in range(segs):
            a = 2 * math.pi * i / segs
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(profile) - 1):
        for i in range(segs):
            k = (i + 1) % segs
            faces.append((j * segs + i, j * segs + k, (j + 1) * segs + k, (j + 1) * segs + i))
    mesh = bpy.data.meshes.new("spin")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    ob = bpy.data.objects.new("spin", mesh)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.data.materials.append(mat)
    shade(ob, 0.012, 3)
    return ob


def ball(loc, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=loc)
    ob = bpy.context.object
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def box(loc, size, mat, rot=(0, 0, 0), bevel=0.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    shade(ob, bevel)
    return ob


def tube(loc, r, h, mat, rot=(0, 0, 0), bevel=0.02, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=128, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.data.materials.append(mat)
    shade(ob, bevel, 4)
    return ob


def ring(loc, r, t, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=128, minor_segments=32, major_radius=r, minor_radius=t, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def extrude(points, loc, depth, mat, bevel=0.03, hole=0):
    """Flat outline in x-z, standing up and turned to the camera."""
    curve = bpy.data.curves.new("ex", "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    curve.extrude = depth / 2
    curve.bevel_depth, curve.bevel_resolution = bevel, 5
    outlines = [points]
    if hole:
        outlines.append([(hole * math.cos(2 * math.pi * i / 48), hole * math.sin(2 * math.pi * i / 48)) for i in range(48)])
    for line in outlines:
        sp = curve.splines.new("POLY")
        sp.points.add(len(line) - 1)
        for p, (x, z) in zip(sp.points, line):
            p.co = (x, z, 0, 1)
        sp.use_cyclic_u = True
    ob = bpy.data.objects.new("ex", curve)
    ob.location = loc
    ob.rotation_euler = (math.pi / 2, 0, FACE)
    ob.data.materials.append(mat)
    scene.collection.objects.link(ob)
    return ob


def slab(points, loc, depth, mat, bevel=0.05):
    """Same as extrude, but facing -y so a group can turn it."""
    ob = extrude(points, loc, depth, mat, bevel)
    ob.rotation_euler = (math.pi / 2, 0, 0)
    return ob


def label(text, loc, size, mat, rot, depth=0.02):
    curve = bpy.data.curves.new("t", "FONT")
    curve.body, curve.size, curve.extrude = text, size, depth
    curve.align_x, curve.align_y = "CENTER", "CENTER"
    curve.offset = 0.012
    ob = bpy.data.objects.new("t", curve)
    ob.location, ob.rotation_euler = loc, rot
    ob.data.materials.append(mat)
    scene.collection.objects.link(ob)


def wire(points, r, mat):
    curve = bpy.data.curves.new("wire", "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", r, 8
    curve.use_fill_caps = True
    sp = curve.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for p, q in zip(sp.points, points):
        p.co = (*q, 1)
    ob = bpy.data.objects.new("wire", curve)
    ob.data.materials.append(mat)
    scene.collection.objects.link(ob)


def toward(loc, d):
    """Move a point d units toward the camera, on the ground plane."""
    return (loc[0] + math.sin(FACE) * d, loc[1] - math.cos(FACE) * d, loc[2])


def side(loc, d):
    return (loc[0] + math.cos(FACE) * d, loc[1] + math.sin(FACE) * d, loc[2])


def up(loc, d):
    return (loc[0], loc[1], loc[2] + d)


def rounded(w, h, r, n=10):
    pts = []
    for cx, cz, a0 in [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]:
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts


BASE = [(0, 0), (0.42, 0), (0.42, 0.1), (0.36, 0.14), (0.34, 0.2), (0.24, 0.26)]


def pawn(at, mat, k=1.0):
    prof = BASE + [(0.15, 0.42), (0.125, 0.62), (0.23, 0.68), (0.23, 0.72), (0.1, 0.77), (0, 0.77)]
    spin([(r * k, z * k) for r, z in prof], at, mat)
    ball(up(at, 0.93 * k), 0.215 * k, mat)


def king(at, mat):
    prof = BASE + [(0.17, 0.5), (0.14, 0.9), (0.27, 0.97), (0.27, 1.03), (0.16, 1.07), (0.27, 1.38), (0.25, 1.43), (0.09, 1.5), (0, 1.5)]
    spin(prof, at, mat)
    box(up(at, 1.66), (0.085, 0.085, 0.34), mat, (0, 0, FACE), 0.02)
    box(up(at, 1.69), (0.26, 0.085, 0.085), mat, (0, 0, FACE), 0.02)


def person(at, mat, k=1.0):
    prof = [(0, 0), (0.4, 0), (0.42, 0.04), (0.42, 0.22), (0.4, 0.38), (0.33, 0.53), (0.21, 0.63), (0.08, 0.66), (0, 0.66)]
    spin([(r * k, z * k) for r, z in prof], at, mat)
    ball(up(at, 0.95 * k), 0.255 * k, mat)


def bubble(at, w, h, mat, dots, flip=1):
    c = up(at, h / 2 + 0.24)
    extrude(rounded(w, h, 0.2), c, 0.2, mat, 0.045)
    x = -w / 2 + 0.16
    tail = [(x, -h / 2 - 0.2), (x + 0.26, -h / 2 + 0.04), (x, -h / 2 + 0.04)]
    extrude([(px * flip, z) for px, z in (tail if flip == 1 else tail[::-1])], c, 0.2, mat, 0.03)
    for i in (-1, 0, 1):
        ball(toward(side(c, i * w * 0.24), 0.145), 0.072, dots)


def gear(at, r, mat, teeth=10):
    pts, s = [], 2 * math.pi / teeth
    for i in range(teeth):
        for da, k in [(-0.3, 0.8), (-0.18, 1.0), (0.18, 1.0), (0.3, 0.8)]:
            pts.append((r * k * math.cos((i + da) * s), r * k * math.sin((i + da) * s)))
    extrude(pts, at, 0.18, mat, 0.025, r * 0.34)


def crate(at, s, mat, tape, turn=0.0):
    c = up(at, s * 0.46)
    box(c, (s, s, s * 0.92), mat, (0, 0, turn), 0.035)
    box(c, (s * 0.2, s * 1.012, s * 0.934), tape, (0, 0, turn), 0.004)


def key(at, w, text, cap, ink, turn):
    h = 0.46
    ob = box(up(at, h / 2), (w, w, h), cap, (0, 0, turn), 0.09)
    for v in ob.data.vertices:
        if v.co.z > 0:
            v.co.x *= 0.82
            v.co.y *= 0.82
    label(text, up(at, h + 0.004), w * 0.4, ink, (0, 0, turn), 0.012)


C = (0.72, 0.1, 0.0)
ORIGIN = (0, 0, 0)


def P(x, y=0.0, z=0.0):
    """Scene point as the camera sees it: right, toward the camera, up."""
    return up(toward(side(C, x), y), z)


def aligned(d):
    return tuple(Vector(d).to_track_quat("Z", "Y").to_euler())


def moved(build, k=1.0, turn=0.0, lean=0.0, at=C):
    """Build at the origin, then scale, turn and place the whole group."""
    before = {o.name for o in scene.objects}
    build()
    bpy.context.view_layer.update()
    m = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(lean, 4, "X") @ Matrix.Scale(k, 4)
    for o in [o for o in scene.objects if o.name not in before]:
        o.matrix_world = m @ o.matrix_world


def finance():
    for (ix, iy), (top, mat, inlay) in PILLARS.items():
        pillar(ix, iy, top, mat, inlay)
    stack(0, 0, 0.0, 7)
    stack(1, -1, -0.35, 3)
    stack(1, 1, 1.95, 3)


def executive():
    """Chess endgame on a floating board."""
    s, turn = 1.3, FACE + math.pi / 4
    ax, ay = Vector((math.cos(turn), math.sin(turn), 0)), Vector((-math.sin(turn), math.cos(turn), 0))

    def tile(i, j, z=0.0):
        return tuple(Vector(C) + ax * (i - 1.5) * s + ay * (j - 1.5) * s + Vector((0, 0, z)))

    box(up(C, -0.5), (4 * s + 0.36, 4 * s + 0.36, 0.42), forest, (0, 0, turn), 0.12)
    for i in range(4):
        for j in range(4):
            mat = lime if (i, j) == (2, 2) else white if (i + j) % 2 else leaf
            box(tile(i, j, -0.2), (s - 0.05, s - 0.05, 0.34), mat, (0, 0, turn), 0.05)
    moved(lambda: king(ORIGIN, metal), 2.25, FACE, 0, tile(2, 2))
    moved(lambda: pawn(ORIGIN, metal), 1.7, 0, 0, tile(1, 3))
    moved(lambda: pawn(ORIGIN, metal), 1.7, 0, 0, tile(3, 1))
    moved(lambda: pawn(ORIGIN, forest), 1.7, 0, 0, tile(0, 2))
    moved(lambda: pawn(ORIGIN, forest), 1.5, FACE + 0.6, math.radians(-82), up(tile(1.2, 0.9), 0.6))


def sales():
    """Sales funnel: many leads in at the top, one gold deal out below."""
    z = 4.1
    for r, r2, m in [(2.55, 2.2, white), (2.1, 1.72, mint), (1.62, 1.28, lime), (1.18, 0.88, leaf), (0.78, 0.56, forest)]:
        spin([(r2, z - 0.86), (r, z), (r - 0.2, z), (r2 - 0.2, z - 0.86), (r2, z - 0.86)], C, m, 160)
        z -= 1.02
    for x, y, h, r, m in [
        (-1.3, 0.5, 4.35, 0.42, white), (-0.35, 0.9, 4.2, 0.36, metal), (0.7, 0.6, 4.3, 0.46, leaf), (1.45, 0, 4.4, 0.36, white),
        (0.2, -0.4, 4.6, 0.5, metal), (-0.9, -0.8, 4.6, 0.4, mint), (-0.5, 0, 5.75, 0.3, white), (0.95, 0, 5.6, 0.34, metal),
    ]:
        ball(P(x, y, h), r, m)
    ball(P(0, 0, -1.65), 0.5, metal)
    for i, m in enumerate([forest, white, leaf]):
        tube(P(0, 0, -3.1 + i * 0.3), 1.5 - i * 0.28, 0.26, m, bevel=0.06)


def marketing():
    """Megaphone with the content flying out of it."""
    d = (Vector(P(0.8, 0.62, 0.42)) - Vector(C)).normalized()
    base = Vector(P(-1.55, 0, 0.35))
    ax = aligned(d)
    shell = [(0.42, 0), (0.62, 0.7), (1.05, 1.6), (1.78, 2.5), (1.86, 2.62), (1.7, 2.62), (0.95, 1.6), (0.5, 0.7), (0, 0.5)]
    spin(shell, tuple(base), white, 160).rotation_euler = ax
    spin([(0.3, 0.56), (0.48, 0.74), (0.92, 1.62), (1.67, 2.6)], tuple(base), lime, 160).rotation_euler = ax
    ring(tuple(base + d * 2.6), 1.78, 0.11, metal, ax)
    ball(tuple(base + d * 0.95), 0.34, metal)
    tube(tuple(base - d * 0.42), 0.56, 0.95, forest, ax, 0.1)
    tube(tuple(base - d * 0.95), 0.44, 0.2, metal, ax, 0.06)
    ring(tuple(base + d * 0.66), 0.62, 0.07, leaf, ax)
    box(P(-1.75, 0.1, -0.75), (0.46, 0.5, 1.5), forest, (0, math.radians(10), FACE), 0.18)
    play = P(2.0, 0, 4.35)
    extrude(rounded(1.9, 1.4, 0.36), play, 0.3, metal, 0.08)
    extrude([(-0.24, 0.36), (-0.24, -0.36), (0.38, 0)], toward(play, 0.26), 0.08, white, 0.05)
    moved(lambda: bubble(ORIGIN, 1.12, 0.74, leaf, white), 1.35, 0, 0, P(-0.75, 0, 3.3))
    heart = []
    for i in [i for i in range(72) if 2 < i < 34 or 38 < i < 70]:
        a = 2 * math.pi * i / 72
        heart.append((0.65 * math.sin(a) ** 3, 0.044 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))))
    extrude(heart[::-1], P(2.85, 0, 2.1), 0.26, forest, 0.05)
    for x, h, r, m in [(0.75, 5.5, 0.2, leaf), (3.1, 3.2, 0.16, metal), (0.55, 3.1, 0.15, metal), (-1.9, 2.9, 0.18, white)]:
        ball(P(x, 0, h), r, m)


def human_capital():
    """A team standing together on round steps."""
    for i, (r, m) in enumerate([(3.05, white), (2.2, mint), (1.25, lime)]):
        tube(P(0, 0, -1.1 + i * 0.62), r, 0.6, m, bevel=0.1)
    ring(P(0, 0, -0.78), 2.72, 0.035, leaf)

    def place(a, r, z, k, m):
        moved(lambda: person(ORIGIN, m), k, 0, 0, P(r * math.sin(a), r * math.cos(a), z))

    place(0, 0, 0.44, 1.95, metal)
    for a, m in [(-1.25, forest), (0.15, white), (1.35, leaf), (2.6, forest), (-2.5, leaf)]:
        place(a, 1.74, -0.17, 1.45, m)
    for a, m in [(-1.75, white), (-0.72, metal), (0.72, forest), (1.85, metal)]:
        place(a, 2.6, -0.8, 1.25, m)


def operations():
    """Crates riding a conveyor belt, with the gears that move it."""

    def line():
        n, loop = 5.6, []
        for x, a0 in [(1, -90), (-1, 90)]:
            for i in range(17):
                a = math.radians(a0 + 180 * i / 16)
                loop.append((x * n / 2 + 0.46 * math.cos(a), 0.46 * math.sin(a)))
        slab(loop, ORIGIN, 1.7, forest, 0.03)
        for s in (-1, 1):
            box((0, s * 1.02, 0.1), (n + 0.5, 0.2, 0.62), white, bevel=0.08)
            for x in (-2.2, 2.2):
                box((x, s * 0.86, -1.35), (0.34, 0.34, 2.3), white, bevel=0.08)
        for i in range(5):
            tube((-2.4 + i * 1.2, -1.16, 0.1), 0.19, 0.12, metal, (math.pi / 2, 0, 0), 0.03)
        crate((-1.95, 0, 0.5), 1.35, metal, forest, 0.12)
        crate((0.1, 0.05, 0.5), 1.6, white, leaf, -0.1)
        crate((0.15, 0, 1.99), 0.95, lime, forest, 0.4)
        crate((2.1, 0, 0.5), 1.15, leaf, white, 0.2)

    moved(line, 1.0, FACE + 0.62, 0, P(0, 0, 0.55))
    gear(P(-1.75, -1.2, 4.35), 1.15, metal, 12)
    gear(P(0.1, -1.2, 5.05), 0.82, forest, 9)
    tube(P(-1.75, -0.95, 4.35), 0.2, 0.3, white, (math.pi / 2, 0, FACE), 0.04)
    tube(P(0.1, -0.95, 5.05), 0.16, 0.3, lime, (math.pi / 2, 0, FACE), 0.04)


def it():
    """A code window with three keys in front of it."""

    def window(body, bar, code):
        w, h = 5.0, 3.7
        slab(rounded(w, h, 0.36), ORIGIN, 0.26, body)
        slab(rounded(w - 0.3, 0.5, 0.2), (0, -0.17, h / 2 - 0.42), 0.05, bar)
        if not code:
            return
        for i, m in enumerate([metal, lime, white]):
            ball((-w / 2 + 0.5 + i * 0.32, -0.24, h / 2 - 0.42), 0.1, m)
        rows = [
            [(1.1, lime), (1.5, white)],
            [(0.45, None), (0.9, leaf), (1.2, white)],
            [(0.45, None), (1.7, mint), (0.7, lime)],
            [(0.9, None), (1.3, white)],
            [(0.8, lime)],
        ]
        for r, row in enumerate(rows):
            x, z = -w / 2 + 0.42, h / 2 - 1.12 - r * 0.5
            for size, m in row:
                if m:
                    slab(rounded(size, 0.22, 0.11), (x + size / 2, -0.17, z), 0.06, m, 0.02)
                x += size + 0.16

    turn = FACE + 0.3
    moved(lambda: window(white, mint, False), 0.86, turn, math.radians(-6), P(1.0, -1.6, 4.2))
    moved(lambda: window(forest, leaf, True), 1.0, turn, math.radians(-6), P(-0.1, 0, 2.6))
    moved(lambda: key(ORIGIN, 1.0, "</>", leaf, white, 0), 1.7, turn, 0, P(-1.55, 1.9, -0.2))
    moved(lambda: key(ORIGIN, 1.0, "{ }", white, forest, 0), 1.7, turn, 0, P(0.4, 2.35, -0.2))
    moved(lambda: key(ORIGIN, 1.0, "AI", lime, forest, 0), 1.7, turn, 0, P(2.35, 2.8, -0.2))


def legal():
    """Balance scale on two law books, with a gavel."""

    def book(cover, page):
        box((0, 0, 0.3), (3.5, 2.4, 0.42), page, bevel=0.03)
        for z in (0.04, 0.56):
            box((0.04, 0, z), (3.75, 2.6, 0.1), cover, bevel=0.04)
        box((-1.8, 0, 0.3), (0.12, 2.6, 0.6), cover, bevel=0.05)

    def scales():
        spin([(0, 0), (0.42, 0), (0.42, 0.08), (0.14, 0.16), (0.065, 0.3), (0.055, 1.72), (0.1, 1.78), (0, 1.86)], ORIGIN, metal)
        for s in (-1, 1):
            x, z = s * 0.95, 1.6 - s * 0.09
            wire([(0, 0, 1.62), (x, 0, z)], 0.042, metal)
            ball((x, 0, z), 0.065, metal)
            for dx, dy in [(-0.36, 0), (0.36, 0), (0, -0.36)]:
                wire([(x, 0, z), (x + dx, dy, z - 0.74)], 0.012, metal)
            pan = (x, 0, z - 0.92)
            spin([(0, 0), (0.17, 0.01), (0.33, 0.09), (0.41, 0.19), (0.38, 0.19), (0, 0.07)], pan, metal)
            if s == 1:
                ball(up(pan, 0.27), 0.21, forest)
            else:
                box(up(pan, 0.25), (0.3, 0.3, 0.3), lime, (0, 0, 0.4), 0.05)
        ball((0, 0, 1.62), 0.11, forest)

    def gavel():
        x = (0, math.pi / 2, 0)
        tube(ORIGIN, 0.36, 1.05, leaf, x, 0.03)
        for s in (-1, 1):
            tube((s * 0.55, 0, 0), 0.43, 0.2, metal, x, 0.05)
        wire([(0, -0.2, 0), (0, -2.3, -0.12)], 0.1, metal)
        ball((0, -2.3, -0.12), 0.15, metal)

    turn = FACE + 0.35
    moved(lambda: book(forest, white), 1.25, turn, 0, P(0, 0, -1.5))
    moved(lambda: book(leaf, white), 1.08, turn - 0.22, 0, P(0.05, 0, -0.72))
    moved(scales, 2.05, FACE, 0, P(0, -0.1, -0.05))
    tube(P(2.35, 2.5, -1.9), 0.8, 0.28, forest, bevel=0.06)
    moved(gavel, 1.0, FACE - 0.55, 0, P(2.2, 2.5, -1.3))


def customer_service():
    """A headset wrapped around the conversation."""

    def headset():
        def arc(r, h, a, b):
            return [(r * math.cos(math.pi * i / 60), 0, h * math.sin(math.pi * i / 60)) for i in range(a, b)]

        wire(arc(2.35, 2.7, 0, 61), 0.2, white)
        wire(arc(2.12, 2.42, 8, 53), 0.1, leaf)
        x = (0, math.pi / 2, 0)
        for s in (-1, 1):
            tube((s * 2.3, 0, -0.35), 1.02, 0.62, forest, x, 0.16)
            tube((s * 1.92, 0, -0.35), 0.92, 0.3, lime, x, 0.13)
            tube((s * 2.66, 0, -0.35), 0.72, 0.16, metal, x, 0.06)
        mic = []
        for i in range(25):
            t, a = i / 24, math.sin(i / 24 * math.pi / 2)
            mic.append((-2.5 + 1.9 * t, -a, -0.9 - 1.25 * a))
        wire(mic, 0.075, metal)
        tube((-0.45, -1.0, -2.15), 0.19, 0.55, forest, x, 0.15)

    moved(headset, 1.0, FACE + 0.22, 0, P(0, 0, 2.45))
    moved(lambda: bubble(ORIGIN, 1.12, 0.78, metal, forest), 2.15, 0, 0, P(0.1, 0.3, 1.45))
    moved(lambda: bubble(ORIGIN, 1.0, 0.64, white, leaf, -1), 1.45, 0, 0, P(1.75, 1.6, -0.45))
    moved(lambda: bubble(ORIGIN, 1.0, 0.62, mint, white), 1.05, 0, 0, P(2.1, -1.0, 4.9))
    for x, h, r, m in [(-2.0, 5.3, 0.2, metal), (2.95, 4.2, 0.16, lime), (-2.7, 0.1, 0.17, leaf)]:
        ball(P(x, 0.5, h), r, m)


def finance_small():
    """Three bars and their coins; the glowing pillars only work at full size."""
    for i, (h, m) in enumerate([(1.5, mint), (2.5, leaf), (3.6, forest)]):
        x = -1.75 + i * 1.75
        box(P(x, 0, h / 2), (1.5, 1.5, h), m, (0, 0, FACE), 0.09)
        for n in range([5, 4, 3][i]):
            tube(P(x, 0, h + 0.12 + n * 0.22), 0.56, 0.2, metal, bevel=0.04)


def specialist():
    """All nine divisions on one floating board, for the /specialist page."""
    teams = [
        [(executive, white), (marketing, leaf), (it, white)],
        [(human_capital, mint), (finance_small, white), (sales, mint)],
        [(customer_service, white), (operations, leaf), (legal, white)],
    ]
    step, turn = 3.3, FACE + math.pi / 4
    ax, ay = Vector((math.cos(turn), math.sin(turn), 0)), Vector((-math.sin(turn), math.cos(turn), 0))
    box(up(C, -0.52), (3 * step + 0.5, 3 * step + 0.5, 0.42), forest, (0, 0, turn), 0.16)
    for i, row in enumerate(teams):
        for j, (build, mat) in enumerate(row):
            at = Vector(C) + ax * (j - 1) * step + ay * (1 - i) * step
            box(tuple(at + Vector((0, 0, -0.18))), (step - 0.12, step - 0.12, 0.36), mat, (0, 0, turn), 0.1)
            before = {o.name for o in scene.objects}
            build()
            bpy.context.view_layer.update()
            parts = [o for o in scene.objects if o.name not in before]
            graph = bpy.context.evaluated_depsgraph_get()
            pts = []
            for o in parts:
                ev = o.evaluated_get(graph)
                pts += [ev.matrix_world @ v.co for v in ev.to_mesh().vertices]
                ev.to_mesh_clear()
            right = Vector((math.cos(FACE), math.sin(FACE), 0))
            near = Vector((math.sin(FACE), -math.cos(FACE), 0))
            us, vs, zs = [p.dot(right) for p in pts], [p.dot(near) for p in pts], [p.z for p in pts]
            k = min(2.9 / (max(us) - min(us)), 2.9 / (max(zs) - min(zs)))
            mid = right * (max(us) + min(us)) / 2 + near * (max(vs) + min(vs)) / 2 + Vector((0, 0, min(zs)))
            m = Matrix.Translation(at + near * 0.35) @ Matrix.Scale(k, 4) @ Matrix.Translation(-mid)
            for o in parts:
                o.matrix_world = m @ o.matrix_world


def trophy(at, k=1.0):
    def cup():
        spin([(0, 0), (0.5, 0), (0.5, 0.26), (0.42, 0.32), (0, 0.32)], ORIGIN, forest)
        spin([(0, 0.32), (0.3, 0.32), (0.27, 0.4), (0.09, 0.52), (0.085, 0.76), (0.2, 0.86), (0.46, 1.08), (0.6, 1.46), (0.63, 1.86), (0.56, 1.86), (0.5, 1.46), (0.3, 1.1), (0, 1.0)], ORIGIN, metal)
        for s in (-1, 1):
            ring((s * 0.66, 0, 1.46), 0.25, 0.055, metal, (math.pi / 2, 0, 0))

    moved(cup, k, 0, 0, at)


def sprint():
    """Ten weeks as ten steps, with the Demo Day trophy on the last one."""

    def stairs():
        for i in range(10):
            h, last = 0.62 + i * 0.46, i == 9
            w = 1.9 if last else 1.0
            x = -4.5 + i + (0.45 if last else 0)
            mat = lime if last else white if i < 2 else leaf if i % 2 else mint
            box((x, 0, h / 2), (w - 0.05, 2.5, h), mat, bevel=0.07)
            ink = forest if last or i < 2 else white
            label(str(i + 1), (x, -1.262, h - 0.36), 0.62 if last else 0.44, ink, (math.pi / 2, 0, 0), 0.012)
        for i, y, m, k in [(1, 0.1, forest, 0.95), (4, -0.35, white, 0.95), (4, 0.55, metal, 0.95), (7, 0.05, forest, 0.95)]:
            person((-4.5 + i, y, 0.62 + i * 0.46), m, k)
        trophy((4.95, 0, 4.76), 1.35)
        for x, y, z, r, m in [(3.1, -0.3, 6.7, 0.14, leaf), (6.75, 0, 6.3, 0.16, mint), (3.7, 0, 7.9, 0.12, metal), (6.3, -0.2, 7.8, 0.13, lime)]:
            ball((x, y, z), r, m)

    moved(stairs, 1.0, FACE + 0.5, 0, C)


def lms():
    """An open laptop with the learning path on screen, a star and a check beside it."""

    def screen():
        slab(rounded(6.4, 4.3, 0.34), (0, 0, 2.2), 0.24, forest)
        slab(rounded(6.0, 3.9, 0.22), (0, -0.15, 2.2), 0.05, white, 0.02)
        slab(rounded(1.25, 3.5, 0.16), (-2.2, -0.21, 2.2), 0.06, leaf, 0.02)
        for i in range(5):
            slab(rounded(0.8, 0.16, 0.08), (-2.2, -0.27, 3.5 - i * 0.42), 0.04, lime if i == 1 else white, 0.01)
        slab(rounded(3.5, 0.1, 0.05), (0.75, -0.21, 3.35), 0.05, mint, 0.01)
        for x, m in [(-0.85, leaf), (0.75, lime), (2.35, white)]:
            tube((x, -0.27, 3.35), 0.34, 0.12, m, (math.pi / 2, 0, 0), 0.03)
            ring((x, -0.27, 3.35), 0.34, 0.04, leaf, (math.pi / 2, 0, 0))
        for i, h in enumerate([0.55, 0.8, 0.7, 1.15, 1.5]):
            slab(rounded(0.46, h, 0.1), (-0.65 + i * 0.7, -0.24, 0.72 + h / 2), 0.12, [mint, mint, mint, leaf, metal][i], 0.02)

    def laptop():
        box((0, 0, 0), (6.4, 4.3, 0.28), white, bevel=0.13)
        for row in range(4):
            for c in range(10):
                box((-2.52 + c * 0.56, 1.35 - row * 0.54, 0.18), (0.46, 0.44, 0.12), lime if (row, c) == (1, 9) else forest if (row, c) == (3, 0) else leaf, bevel=0.05)
        box((0, -1.4, 0.15), (2.0, 0.95, 0.04), mint, bevel=0.02)
        moved(screen, 1.0, 0, math.radians(-13), (0, 2.05, 0.12))

    def star():
        pts = []
        for i in range(10):
            a, k = math.pi / 2 + i * math.pi / 5, 1.0 if i % 2 == 0 else 0.5
            pts.append((k * math.cos(a), k * math.sin(a)))
        slab(pts, ORIGIN, 0.34, metal, 0.12)

    def check():
        tube(ORIGIN, 0.82, 0.3, lime, (math.pi / 2, 0, 0), 0.08)
        slab([(-0.42, 0.02), (-0.14, -0.3), (0.44, 0.3), (0.3, 0.44), (-0.14, -0.02), (-0.28, 0.16)][::-1], (0, -0.2, 0), 0.08, forest, 0.03)

    turn = FACE + 0.42
    moved(laptop, 1.0, turn, 0, C)
    moved(star, 0.78, turn, 0, P(2.55, 1.2, 4.95))
    moved(check, 0.95, turn, 0, P(-3.15, 1.6, 3.5))
    for x, h, rad, m in [(1.45, 5.75, 0.16, mint), (3.3, 3.75, 0.2, leaf), (-3.6, 5.1, 0.15, metal), (-2.3, 5.9, 0.12, lime)]:
        ball(P(x, 0.8, h), rad, m)


def governance():
    """A shield with a padlock, and a customer file whose names are masked."""

    def crest(k):
        side_, half = [(2.1, 1.62), (2.1, 0.2), (1.92, -0.72), (1.45, -1.55), (0.8, -2.2), (0, -2.65), (-0.8, -2.2)], []
        for a, b in [((0, 2.3), (1.1, 1.72)), ((1.1, 1.72), (2.1, 1.62))]:
            half += [(a[0] + (b[0] - a[0]) * t / 8, a[1] + (b[1] - a[1]) * (1 - math.cos(math.pi * t / 8)) / 2) for t in range(8)]
        for n in range(5):
            q = [side_[max(n - 1, 0)], side_[n], side_[n + 1], side_[min(n + 2, 6)]]
            for t in [t / 8 for t in range(8)]:
                half.append(tuple(0.5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t**2 + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t**3) for c in (0, 1)))
        half.append((0, -2.65))
        return [(x * k, z * k) for x, z in (half + [(-x, z) for x, z in half[-2:0:-1]])[::-1]]

    def shield():
        slab(crest(1.25), ORIGIN, 0.5, forest, 0.14)
        slab(crest(1.05), (0, -0.34, 0), 0.16, mint, 0.06)
        slab(crest(0.84), (0, -0.48, 0), 0.12, leaf, 0.05)

    def padlock():
        slab(rounded(2.1, 1.7, 0.34), ORIGIN, 0.7, metal, 0.12)
        arc = [(0.66 * math.cos(math.pi * i / 40), 0, 0.85 + 0.75 * math.sin(math.pi * i / 40)) for i in range(41)]
        wire([(0.66, 0, 0.5)] + arc + [(-0.66, 0, 0.5)], 0.17, white)
        tube((0, -0.5, 0.12), 0.24, 0.12, forest, (math.pi / 2, 0, 0), 0.03)
        slab([(-0.09, 0.05), (-0.15, -0.5), (0.15, -0.5), (0.09, 0.05)], (0, -0.5, 0), 0.1, forest, 0.01)

    def file():
        slab(rounded(2.5, 3.1, 0.24), ORIGIN, 0.18, white, 0.05)
        slab(rounded(1.3, 0.22, 0.11), (-0.4, -0.16, 1.15), 0.06, leaf, 0.02)
        for i, (w, m) in enumerate([(1.0, forest), (0.7, forest), (1.15, forest), (0.85, forest)]):
            z = 0.5 - i * 0.5
            tube((-0.92, -0.16, z), 0.13, 0.07, lime, (math.pi / 2, 0, 0), 0.02)
            slab(rounded(w, 0.27, 0.05), (-0.64 + w / 2, -0.16, z), 0.08, m, 0.02)

    turn = FACE + 0.36
    moved(shield, 1.0, turn, 0, P(0.2, 0, 2.6))
    moved(padlock, 1.08, turn, 0, P(0.35, 1.5, 2.25))
    moved(file, 0.92, turn - 0.16, math.radians(-6), P(-2.5, 2.4, 0.6))
    moved(lambda: tube(ORIGIN, 0.66, 0.26, lime, (math.pi / 2, 0, 0), 0.07), 1.0, turn, 0, P(2.7, 1.6, 4.45))
    moved(lambda: slab([(-0.34, 0.02), (-0.11, -0.24), (0.36, 0.24), (0.24, 0.35), (-0.11, -0.02), (-0.23, 0.13)][::-1], ORIGIN, 0.08, forest, 0.03), 1.0, turn, 0, P(2.7, 1.84, 4.45))
    for x, h, rad, m in [(-2.35, 4.9, 0.18, metal), (3.1, 1.2, 0.2, mint), (2.7, 0.1, 0.13, lime), (-2.9, 3.6, 0.13, leaf)]:
        ball(P(x, 0.9, h), rad, m)


SCENES = {
    "governance": governance,
    "lms": lms,
    "sprint": sprint,
    "specialist": specialist,
    "finance": finance,
    "executive": executive,
    "sales": sales,
    "marketing": marketing,
    "human-capital": human_capital,
    "operations": operations,
    "it": it,
    "legal": legal,
    "customer-service": customer_service,
}
SCENES[slug]()

# The board is seen from higher up, so the back row stays visible.
cam_pos = Vector((-13.6, -22.1, 23.5) if slug == "specialist" else (-9.2, -14.6, 10.4))
target = Vector((0.72, 0.1, 1.45))

def area(loc, look, size, color, power, sy=None):
    d = bpy.data.lights.new("a", "AREA")
    d.shape, d.size, d.size_y = "RECTANGLE", size, sy or size
    d.color, d.energy = lin(color)[:3], power
    o = bpy.data.objects.new("a", d)
    o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(o)
    o.visible_camera = False



area((-9, -7, 9), (0.7, 0, 1), 5, "#ffffff", 900)
area((9, -6, 6), (1, 0, 0), 4, "#f3ffd8", 260, 9)
area((0, 5, 12), (0.7, 0, 1), 8, "#ffffff", 900)
area((-7, 3, 7), (0, 0, 0), 3, "#d9ffe9", 200, 8)

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = lin("#eef6ea")
world.node_tree.nodes["Background"].inputs[1].default_value = 0.8

cam = bpy.data.cameras.new("c")
cam.lens = 71
co = bpy.data.objects.new("c", cam)
co.location = cam_pos
co.rotation_euler = (target - cam_pos).to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(co)
scene.camera = co

r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = 960, 1120, scale


def fit_camera(margin=0.96):
    """Zoom and shift so the object fills the frame, whatever its shape."""
    bpy.context.view_layer.update()
    graph, us, vs = bpy.context.evaluated_depsgraph_get(), [], []
    for o in [o for o in scene.objects if o.type in {"MESH", "CURVE", "FONT"}]:
        ev = o.evaluated_get(graph)
        for v in ev.to_mesh().vertices:
            u, w, _ = world_to_camera_view(scene, co, ev.matrix_world @ v.co)
            us.append(u)
            vs.append(w)
        ev.to_mesh_clear()
    k = margin / max(max(us) - min(us), max(vs) - min(vs))
    cam.lens *= k
    size = max(r.resolution_x, r.resolution_y)
    cam.shift_x = ((min(us) + max(us)) / 2 - 0.5) * k * r.resolution_x / size
    cam.shift_y = ((min(vs) + max(vs)) / 2 - 0.5) * k * r.resolution_y / size


if slug == "finance":
    r.resolution_x, r.resolution_y = 1200, 1360
else:
    if slug in {"specialist", "sprint", "lms", "governance"}:
        r.resolution_x, r.resolution_y = 1400, 1200
    fit_camera()
r.engine = "CYCLES"
r.film_transparent = True
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.view_settings.exposure = 0.0
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.filepath = out
bpy.ops.render.render(write_still=True)
