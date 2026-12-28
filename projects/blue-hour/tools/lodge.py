"""Blue Hour | a winter house, authored in metres.

Run with Blender 5.3.1 in a fresh background process using --factory-startup,
--disable-autoexec and --offline-mode. Never run this script in an open scene.
The generator creates a separate scene and exports a new glTF 2.0 binary.
"""

import argparse
import math
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import random
import sys
import time

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


if not bpy.app.background or '--factory-startup' not in sys.argv or bpy.data.filepath:
    raise RuntimeError('Use a clean Blender background process.')

args = argparse.ArgumentParser(description=__doc__)
args.add_argument('glb', type=Path)
args.add_argument('--occlusion', type=int, default=0, choices=range(65))
args.add_argument('--blend', type=Path)
args.add_argument('--map', type=Path)
args.add_argument('--texels', type=int, default=27)
args.add_argument('--rays', type=int, default=7)
opts = args.parse_args(sys.argv[sys.argv.index('--') + 1:])
for target in (opts.glb, opts.blend, opts.map):
    if target is not None and (target.exists() or not target.parent.is_dir()):
        raise RuntimeError('Use an unused output path.')

start = time.perf_counter()
rng = random.Random(487135)
V = Vector
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
axes = (X, Y, Z)
batches = {}
ao_positions = []
ao_faces = []
materials = {
    # Base colour in sRGB, roughness, metallic.
    'Larch': ('735443', .76, 0),
    'Cedar': ('a26843', .72, 0),
    'Scorch': ('362d29', .75, 0),
    'Reveal': ('221d19', .8, 0),
    'Ash': ('8e6e52', .74, 0),
    'Pine': ('ce9461', .65, 0),
    'Beam': ('96704b', .72, 0),
    'Slate': ('696762', .95, 0),
    'Basalt': ('333d43', .77, 0),
    'Iron': ('373638', .43, .69),
    'Black': ('17191e', .58, .38),
    'Brass': ('b58640', .35, .76),
    'Copper': ('8f4227', .48, .65),
    'Rust': ('a12819', .57, .15),
    'Ocher': ('dfa347', .58, 0),
    'Ice': ('cae7f2', .2, .025),
    'Snow': ('eef4fb', .88, 0),
    'Fleece': ('d7c6a9', .94, 0),
    'Linen': ('a68168', .96, 0),
    'Moss': ('465949', .91, 0),
    'Ink': ('2c3d41', .8, 0),
    'Pages': ('d3be96', .89, 0),
    'Glass': ('b7d3e2', .13, 0),
    'GlassSmall': ('c5e0dc', .16, 0),
    'Flame': ('ffa440', .26, 0),
    'Wick': ('ffcb79', .17, 0),
    'Lamps': ('ffd180', .2, 0),
    'Loft': ('eeb679', .24, 0),
    'Bark': ('4b4137', .94, 0),
    'Endgrain': ('c09664', .83, 0),
}
transparent = {'Glass', 'GlassSmall', 'Ice', 'Wick', 'Flame', 'Lamps', 'Loft'}


def linear(c):
    value = c / 255
    return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4


def convert(p):
    # The authoring frame is right-handed Y up. Blender uses Z up.
    return (p.x, -p.z, p.y)


class Parts:
    def __init__(self, mat, inside):
        self.mat = mat
        self.inside = inside
        self.vertices = []
        self.colors = []
        self.uv = []
        self.edges = []
        self.chart = None
        self.faces = []
        self.smooth = []

    def add(self, pts, faces, texcoords, shade, smooth, occluder):
        idx = len(self.vertices)
        self.vertices.extend(convert(p) for p in pts)
        self.colors.extend([(shade, shade, shade, 1)] * len(pts))
        self.uv.extend(texcoords)
        trim = [(0, 0), (1, 0), (1, 1), (0, 1)] * 6
        self.edges.extend(trim if len(pts) == 24 and len(faces) == 6 else [(.5, .5)] * len(pts))
        self.faces.extend(tuple(idx + a for a in f) for f in faces)
        self.smooth.extend([smooth] * len(faces))
        if opts.occlusion and occluder and self.mat not in transparent:
            idx = len(ao_positions)
            ao_positions.extend(convert(p) for p in pts)
            ao_faces.extend(tuple(idx + a for a in f) for f in faces)

    def mesh(self, scene, bv):
        suffix = '_in' if self.inside else ''
        name = self.mat + suffix
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        for polygon, smooth in zip(mesh.polygons, self.smooth):
            polygon.use_smooth = smooth
        mesh.uv_layers.new(name='Surface')
        mesh.uv_layers.new(name='Trim')
        uv, trim = mesh.uv_layers[:]
        colors = mesh.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
        mesh.color_attributes.active_color_index = 0
        memo = {}
        for face in mesh.polygons:
            normal = face.normal
            for index in face.loop_indices:
                vertex = mesh.loops[index].vertex_index
                uv.data[index].uv = self.uv[vertex]
                if self.chart is not None:
                    chart = self.chart.get(face.index)
                    trim.data[index].uv = chart[index-face.loop_start] if chart else (0., 1.)
                else:
                    trim.data[index].uv = self.edges[vertex]
                tint = self.colors[vertex][0]
                if bv is not None and self.mat not in transparent:
                    axis = mesh.vertices[vertex].normal if face.use_smooth else normal
                    key = (vertex, tuple(round(v, 2) for v in axis))
                    if key not in memo:
                        memo[key] = occlusion(bv, mesh.vertices[vertex].co, axis, self.inside)
                    tint *= memo[key]
                colors.data[index].color = (tint, tint, tint, 1)
        obj = bpy.data.objects.new(name, mesh)
        material = bpy.data.materials.new(name)
        color, roughness, metal = materials[self.mat]
        material.diffuse_color = [linear(v) for v in bytes.fromhex(color)] + [1]
        material.roughness = roughness
        material.metallic = metal
        mesh.materials.append(material)
        scene.collection.objects.link(obj)
        return len(mesh.polygons)


inside = False


def parts(mat):
    key = (mat, inside)
    if key not in batches:
        batches[key] = Parts(mat, inside)
    return batches[key]


def occlusion(bv, p, n, interior):
    if n.length_squared < .5:
        return 1
    t = n.orthogonal().normalized()
    b = n.cross(t)
    total = 0
    count = opts.occlusion
    distance = 1.05 if interior else 1.55
    origin = p + n * .008
    for i in range(count):
        radius = sqrt((i + .5) / count)
        angle = i * 2.39996323
        ray = t * (cos(angle) * radius) + b * (sin(angle) * radius) + n * sqrt(1 - radius * radius)
        hit = bv.ray_cast(origin, ray, distance)[3]
        if hit is not None:
            total += (1 - hit / distance) ** 1.4
    return max(.23, (1 - total / count) ** .79)


def block(mat, center, size, basis=axes, shade=1., grain=1, ao=True):
    # Independent planks with UVs aligned to their grain in local metres.
    c = V(center)
    h = [V(axis) * (.5 * d) for axis, d in zip(basis, size)]
    pts, faces, uv = [], [], []
    offset = rng.uniform(.0, 5.)
    offset2 = rng.uniform(.0, 7.)
    for i in range(3):
        j, k = (i + 1) % 3, (i + 2) % 3
        a, b = h[j], h[k]
        for side in (-1, 1):
            u = a * side
            origin = c + h[i] * side
            first = len(pts)
            pts.extend([origin - u - b, origin + u - b, origin + u + b, origin - u + b])
            faces.append((first, first + 1, first + 2, first + 3))
            coords = ((0, 0), (size[j], 0), (size[j], size[k]), (0, size[k]))
            for s, t in coords:
                uv.append((t + offset, s + offset2) if grain == j else (s + offset, t + offset2))
    parts(mat).add(pts, faces, uv, shade, False, ao)


def board(mat, a, b, width, depth, normal=Z, shade=1., ao=True):
    a, b, n = V(a), V(b), V(normal)
    j = (b - a).normalized()
    i = j.cross(n).normalized()
    k = i.cross(j)
    block(mat, (a + b) * .5, (width, (b - a).length, depth), (i, j, k), shade, ao=ao)


def tube(mat, a, b, r, tip=None, count=10, shade=1., smooth=True, caps=True, ao=True):
    a, b = V(a), V(b)
    length = (b - a).length
    d = (b - a).normalized()
    right = d.orthogonal().normalized()
    up = d.cross(right)
    tip = r if tip is None else tip
    pts, faces, uv = [], [], []
    for i in range(count + 1):
        angle = tau * i / count
        p = right * cos(angle) + up * sin(angle)
        pts.extend([a + p * r, b + p * tip])
        uv.extend([(angle * r, 0), (angle * r, length)])
        k = i * 2
        if i:
            faces.append((k - 2, k, k + 1, k - 1))
    parts(mat).add(pts, faces, uv, shade, smooth, ao)
    if caps:
        for j in (0, 1):
            ring = pts[j:count * 2:2]
            faces = [tuple(range(count)) if j else tuple(reversed(range(count)))]
            tex = [(cos(tau * i / count), sin(tau * i / count)) for i in range(count)]
            parts(mat).add(ring, faces, tex, shade, False, ao)


def surface(mat, fn, nx, nz, shade=1., smooth=True, flip=False, ao=True):
    pts, faces, uv = [], [], []
    for i in range(nx + 1):
        for j in range(nz + 1):
            p = V(fn(i / nx, j / nz))
            pts.append(p)
            uv.append((p.x, p.z))
            if i and j:
                k = len(pts) - 1
                face = (k - nz - 2, k - nz - 1, k, k - 1)
                faces.append(tuple(reversed(face)) if flip else face)
    parts(mat).add(pts, faces, uv, shade, smooth, ao)


def yaw(a):
    return (V((cos(a), 0, -sin(a))), Y, V((sin(a), 0, cos(a))))


def flat_pane(mat, pts, shade=1):
    vertices = [V(p) for p in pts]
    uv = [(p.x + p.z, p.y) for p in vertices]
    parts(mat).add(vertices, [tuple(range(len(pts)))], uv, shade, False, False)


def cube(x, y, z, w, h, d, mat='Scorch', shade=1, grain=1):
    block(mat, (x, y, z), (w, h, d), shade=shade, grain=grain)


def beam(a, b, w, d, mat='Beam', normal=Z):
    board(mat, a, b, w, d, normal, rng.uniform(.8, 1))


def exterior():
    # The dry stone base is inset under a suspended spruce floor.
    cube(0, .04, -.92, 7.04, .91, 8.07, 'Basalt')
    cube(5.1, .04, -1.97, 3.45, .91, 5.46, 'Basalt')
    cube(0, .54, -.91, 7.22, .21, 8.2, 'Scorch', grain=0)
    cube(5.11, .54, -1.98, 3.63, .21, 5.54, 'Scorch', grain=0)
    for yy, offset in [(.09, .3), (.305, 0)]:
        for x0, x1, z in [(-3.55, 3.55, 3.19), (3.57, 6.89, .78)]:
            x = x0 + offset
            while x < x1 - .04:
                w = min(rng.uniform(.27, .7), x1 - x)
                cube(x + w * .5, yy, z, w - .009, .205, rng.uniform(.13, .22),
                     'Slate', rng.uniform(.53, .98), 0)
                x += w
        for x0, z0, z1 in [(6.91, -4.7, .79), (3.56, .8, 3.15)]:
            z = z0 + offset
            while z < z1 - .04:
                w = min(rng.uniform(.28, .63), z1 - z)
                cube(x0, yy, z + w * .5, .15, .205, w - .01, 'Slate', rng.uniform(.5, 1))
                z += w
    # Solid back of the central gable and large front reveal.
    for side in (-1, 1):
        front = side == 1
        z = 3.15 if front else -4.98
        for i in range(48):
            x = -3.6 + (i + .5) * .15
            high = 7.64 - abs(x) * .96
            if front and abs(x) < 2.4:
                continue
            h = high - .62
            cube(x, h / 2 + .62, z, .147, h, .17 + rng.random() * .012,
                 'Larch', rng.uniform(.55, 1))
            if front:
                cube(x + .065, h / 2 + .62, 3.256, .033, h, .04, 'Scorch', rng.uniform(.6, 1))
        if front:
            for x in (-2.47, 2.47):
                cube(x, 2.96, 3.248, .2, 4.68, .34, 'Beam')
        for x in (-3.54, 3.54):
            cube(x, 2.35, z, .22, 3.47, .28, 'Scorch')
    for s in (-1, 1):
        # Main side walls have a punched kitchen window next to the veranda.
        for i in range(50):
            z = -4.95 + (i + .5) * .162
            if 1.18 < z < 2.55 and s == 1:
                cube(s * 3.556, .955, z, .18, .64, .159, 'Larch', rng.uniform(.63, 1))
                cube(s * 3.556, 3.50, z, .18, 1.18, .159, 'Larch', rng.uniform(.63, 1))
            else:
                cube(s * 3.556, 2.36, z, .18, 3.49, .159, 'Larch', rng.uniform(.55, 1))
            if z < 1:
                cube(s * 3.665, 2.35, z, .031, 3.45, .025, 'Scorch')
        for z in (-4.2, -2.0, .37, 2.9):
            cube(s * 3.64, 2.36, z, .14, 3.48, .16, 'Scorch')
        cube(s * 3.64, .77, -.9, .15, .26, 8.34, 'Reveal', grain=2)
    for y in (1.25, 2.9):
        cube(3.64, y, 1.881, .27, .113, 1.61, 'Beam', grain=2)
    for z in (1.19, 1.88, 2.575):
        cube(3.65, 2.077, z, .26, 1.74, .099, 'Black')
    flat_pane('Glass', [(3.626, 1.25, 2.55), (3.626, 1.25, 1.18),
                        (3.626, 2.89, 1.18), (3.626, 2.89, 2.55)])
    # Full-height glazing. Sash bars are separate pieces, with glass behind.
    for x in (-2.36, -1.18, 0, 1.18, 2.36):
        h = 6.9 - abs(x) * .96
        cube(x, h * .5 + .665, 3.146, .105 if x else .19, h, .245,
             'Black' if x else 'Beam')
        cube(x, h * .5 + .665, 3.29, .039, h, .065, 'Iron' if x else 'Scorch')
    for y, h, mat in [(.708, .127, 'Black'), (3.37, .21, 'Beam'), (5.18, .096, 'Black')]:
        cube(0, y, 3.142, 4.79, h, .24, mat, grain=0)
    for x in (-1.77, -.59, .59, 1.77):
        left, right = x - .59, x + .59
        flat_pane('Glass', [(left, .7, 3.175), (right, .7, 3.175),
                            (right, 7.5 - abs(right) * .96, 3.175),
                            (left, 7.5 - abs(left) * .96, 3.175)])
    cube(1.776, 2.89, 3.18, 1.18, .11, .23, 'Black', grain=0)
    tube('Brass', (1.331, 1.38, 3.348), (1.331, 2.03, 3.348), .019)
    for y in [1.41, 2.]:
        tube('Brass', (1.331, y, 3.274), (1.331, y, 3.35), .021)
    for s in (-1, 1):
        beam((0, 7.47, 3.16), (s * 3.56, 4.037, 3.16), .24, .38)
    # Smaller workshop under a single pitched zinc roof.
    for i in range(22):
        x = 3.6 + (i + .5) * .151
        top = 4.26 - (x - 3.6) * .331
        for z in [-4.6, .687]:
            if z > 0 and 4.35 < x < 6.31:
                cube(x, .929, z, .148, .56, .17, 'Scorch', rng.uniform(.61, 1))
                cube(x, (top + 2.71) / 2, z, .148, top - 2.71, .17,
                     'Scorch', rng.uniform(.61, 1))
            else:
                cube(x, (top + .6) / 2, z, .148, top - .6, .182, 'Scorch', rng.uniform(.6, 1))
    cube(6.875, 1.844, -1.96, .18, 2.64, 5.52, 'Scorch')
    for i in range(36):
        z = -4.655 + i * .152
        cube(6.998, 1.844, z, .07, 2.64, .108, 'Larch', rng.uniform(.51, .92))
    for x in [4.35, 5., 5.65, 6.31]:
        cube(x, 1.96, .757, .09, 1.56, .22, 'Black')
    for y in [1.204, 2.29, 2.725]:
        cube(5.334, y, .754, 2.05, .106, .255, 'Black', grain=0)
    cube(5.334, 1.134, .841, 2.2, .097, .314, 'Snow', grain=0)
    flat_pane('GlassSmall', [(4.35, 1.2, .721), (6.31, 1.2, .721),
                             (6.31, 2.73, .721), (4.35, 2.73, .721)])
    for x in (4.31, 6.34):
        cube(x, 1.967, .701, .16, 1.83, .263, 'Beam')

def snowcap(x0, x1, z0, z1, y0, y1, depth, rough=.04, steps=20, gable=False):
    # Irregular continuous upper surface, with a round, wind-packed cornice.
    def p(a, b, low=False):
        x, z = x0 + a * (x1 - x0), z0 + b * (z1 - z0)
        base = y0 * (1 - a) + y1 * a
        if gable:
            base = 7.939 - .96 * sqrt(x*x+.024)
        nearest = min((x1 - x0) * min(a, 1 - a), (z1 - z0) * min(b, 1 - b))
        undulation = sin(3.2 * z + 1.4 * x) * .64 + sin(7 * x - 5.1 * z) * .32
        undulation += cos(5 * x + 1.34 * z) + .29 * cos(13 * z + 9 * x)
        y = base - .014 if low else base + depth + rough * undulation - max(0, .085 - nearest) * .55
        return V((x, y, z))

    surface('Snow', p, steps, steps)
    for edge, flip in [(lambda u: (u, 1), False), (lambda u: (u, 0), True),
                       (lambda u: (1, u), True), (lambda u: (0, u), False)]:
        def side(a, b):
            u, v = edge(a)
            lo, hi = p(u, v, True), p(u, v)
            out = V(((u - .5) * 2 if u in (0, 1) else 0, 0,
                     (v - .5) * 2 if v in (0, 1) else 0))
            return lo.lerp(hi, b) + out * (.31 * depth * sin(b * pi))
        surface('Snow', side, steps, 4, flip=not flip)


def roof(x0, x1, z0, z1, y0, y1, snow, mono=False):
    slope = (y1 - y0) / (x1 - x0)
    i = V((1, slope, 0)).normalized()
    j = Z.cross(i)
    length = (x1 - x0) / i.x
    width = z1 - z0
    mid = V(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    basis = (i, j, Z)
    block('Iron', mid + j * .045, (length, .104, width), basis, grain=2)
    block('Beam', mid - j * .058, (length, .112, width - .034), basis, grain=0)
    for z in [z0 - .049, z1 + .049]:
        block('Scorch', (mid.x, mid.y - .082, z), (length + .11, .33, .126), basis, grain=0)
        block('Iron', (mid.x, mid.y + .067, z), (length + .17, .082, .156), basis, grain=0)
        block('Larch', (mid.x, mid.y - .228, z), (length + .16, .055, .15), basis, grain=0)
    for k in range(13):
        z = z0 + .13 + (width - .26) * k / 12
        block('Beam', (mid.x, mid.y - .257, z), (length + .025, .24, .148), basis, grain=0)
        if z > 3 or mono:
            block('Scorch', (mid.x, mid.y - .39, z), (length, .037, .123), basis, grain=0)
    edge, low = (x0, y0) if y0 < y1 else (x1, y1)
    cube(edge, low - .044, mid.z, .16, .28, width, 'Scorch', grain=2)
    cube(edge, low + .073, mid.z, .22, .09, width + .32, 'Iron', grain=2)
    for _ in range(28 if not mono else 18):
        z = rng.uniform(z0, z1)
        if not mono and edge > 0 and z < 1:
            continue
        length = rng.uniform(.056, .44) * rng.uniform(.63, 1)
        a = V((edge + (.127 if edge > 0 else -.127), low + .1, z))
        tube('Ice', a, a - Y * length, .009 + length * .047, .002, 5, ao=False)
    if mono:
        snowcap(x0 - .093, x1 + .093, z0 - .167, z1 + .167, y0 + .107 - slope * .093,
                y1 + .107 + slope * .093, snow, .036, 28)


def rooftops():
    roof(-4.29, 0, -5.71, 4.13, 3.69, 7.815, .361)
    roof(0, 4.29, -5.71, 4.13, 7.815, 3.69, .361)
    snowcap(-4.383, 4.383, -5.877, 4.297, 0, 0, .373, .033, 54, True)
    roof(3.494, 7.47, -5.11, 1.535, 4.339, 3.041, .297, True)
    for x in (-3.17, 3.17):
        cube(x, 2.45, 3.841, .183, 3.86, .207, 'Beam')
        for s in (-1, 1):
            beam((x, 3.11, 3.841), (x + .48 * s, 4.39 - .51 * (s * x / 3.17), 3.841),
                 .126, .159, 'Beam')
        cube(x, 1.201, 3.841, .198, .32, .221, 'Iron')
        cube(x, 3.256, 3.858, .201, .177, .226, 'Black')
        for y in (1.14, 1.26, 3.25):
            tube('Iron', (x, y, 3.95), (x, y, 3.999), .027, count=6, smooth=False)
    # A stone chimney with ventilated metal rain hood above the roof.
    for i in range(10):
        cube(1.728, 6.32 + .211 * i, -1.768, .736 + rng.uniform(-.027, .027),
             .204, .758, 'Slate', rng.uniform(.55, 1))
    cube(1.728, 8.354, -1.768, .879, .081, .902, 'Iron')
    for s in (-1, 1):
        for t in (-1, 1):
            cube(1.728 + .31 * s, 8.571, -1.768 + .31 * t, .057, .404, .057, 'Black')
    tube('Black', (1.728, 8.236, -1.768), (1.728, 8.458, -1.768), .19)
    cube(1.728, 8.775, -1.768, .949, .096, .975, 'Black')
    snowcap(1.217, 2.226, -2.265, -1.26, 8.82, 8.82, .175, .018, 8)


def lantern(x, y, z, small=False):
    s = .78 if small else 1
    tube('Black', (x, y - .14 * s, z), (x, y - .18 * s, z), .111 * s)
    tube('Wick', (x, y - .14 * s, z), (x, y + .14 * s, z), .066 * s)
    tube('Black', (x, y + .124 * s, z), (x, y + .249 * s, z), .183 * s, .041 * s)
    if small:
        tube('Snow', (x, y + .132 * s, z), (x, y + .295 * s, z), .193 * s, .042 * s)
    for a in range(4):
        b = V((x + cos(a * pi / 2) * s * .086, y - .148 * s, z + sin(a * pi / 2) * .086 * s))
        tube('Iron', b, b + Y * s * .278, .006, count=6, ao=False)


def terrace():
    # 1.65 m veranda with a gap in the railing for the path to the studio.
    cube(0, .451, 4.04, 7.37, .231, 1.74, 'Scorch', grain=0)
    # Recessed plinth and ventilated timber skirting, visible below the boards.
    cube(0, .035, 4.323, 7.081, .674, .761, 'Basalt', .57)
    for i in range(4):
        cube(-1.528, -.097 + i * .122, 4.743, 3.998, .108, .074, 'Scorch', .77, 0)
        cube(3.086, -.097 + i * .122, 4.743, .959, .108, .074, 'Scorch', .77, 0)
        for side in (-1, 1):
            cube(side * 3.553, -.097 + i * .122, 3.964, .098, .108, 1.606, 'Scorch', .8, 2)
    for i in range(11):
        cube(.0, .591, 3.344 + .148 * i, 7.38, .069, .14, 'Beam', rng.uniform(.63, 1), 0)
    for i in range(4):
        z = 5.051 + i * .348
        top = .498 - .135 * i
        cube(1.61, top - .095, z, 2.014, .19, .359, 'Scorch', grain=0)
        cube(1.61, top + .016, z, 2.082, .046, .331, 'Beam', grain=0)
        for x in (.807, 2.413):
            cube(x, top + .067, z, .421, .058, .342, 'Snow')
    for x in [-3.6, -2.245, -.865, .516, 2.728, 3.608]:
        cube(x, .666, 4.8, .164, 1.93, .164, 'Scorch')
        cube(x, 1.598, 4.8, .207, .102, .214, 'Beam')
        if x not in (.516, 2.728):
            cube(x, 1.734, 4.8, .217, .192, .223, 'Snow')
        if x in (.516, 2.728):
            cube(x, 1.661, 4.8, .187, .116, .191, 'Black')
            lantern(x, 1.837, 4.799, True)
    for left, right in [(-3.618, .51), (2.72, 3.62)]:
        width = right - left
        for y, h in [(1.531, .122), (.809, .091)]:
            cube((left + right) / 2, y, 4.8, width, h, .126, 'Larch', grain=0)
        for i in range(round(width / .148)):
            x = left + .071 + i * .148
            cube(x, 1.158, 4.8, .047, .667, .05, 'Beam', rng.uniform(.72, 1))
        snowcap(left, right, 4.71, 4.89, 1.6, 1.6, .141, .019, 8)
    for x in (-3.59, 3.598):
        for y in (.82, 1.535):
            cube(x, y, 4.014, .14, .122, 1.614, 'Larch', grain=2)
        cube(x, 1.641, 4.014, .177, .121, 1.59, 'Snow', grain=2)
        for i in range(10):
            cube(x, 1.158, 3.331 + i * .148, .049, .658, .044, 'Beam')
        for z in (3.41, 4.13):
            cube(x, .081, z, .226, 1.05, .223, 'Scorch')
    for x in [-2.808, 2.808]:
        cube(x, 2.874, 3.332, .128, .27, .114, 'Black')
        cube(x, 2.93, 3.493, .073, .08, .339, 'Black')
        lantern(x, 2.667, 3.595)
    # Snow gathers outside the windbreak while the centre boards stay clear.
    for left, right in [(-3.699, .405), (2.91, 3.681)]:
        snowcap(left, right, 4.485, 4.929, .61, .61, .078, .019, 11)
    # Split logs, rain cover and two pairs of old skis along the veranda wall.
    for row in range(7):
        for col in range(8 - int(row > 4)):
            x = -3.246 + col * .174 + (row % 2) * .086
            y = .692 + row * .138
            z = rng.uniform(3.678, 3.764)
            r = rng.uniform(.067, .092)
            tube('Bark', (x, y, 3.333), (x, y, z), r, count=8, smooth=False)
            tube('Endgrain', (x, y, z), (x, y, z + .009), r * .87, count=8,
                 shade=rng.uniform(.51, .93), smooth=False, ao=False)
    cube(-2.58, 1.704, 3.547, 1.48, .079, .611, 'Larch', grain=0)
    for x, slope, mat in [(2.59, .232, 'Rust'), (2.756, .245, 'Rust'),
                          (-1.84, -.32, 'Ocher'), (-1.69, -.317, 'Ocher')]:
        p, q = V((x, .637, 3.788)), V((x + slope, 2.27, 3.392))
        axis = (q - p).normalized()
        board(mat, p, q, .117, .045)
        board(mat, q, q + axis * .14 + Z * .106, .115, .044)
        board('Fleece', q - axis * .15 + Z * .024, q - axis * .115 + Z * .024, .106, .008)
        for t in (.33, .52):
            cube(*p.lerp(q, t), .129, .105, .159, 'Black')
        for t in (.31, .534):
            cube(*p.lerp(q, t), .113, .028, .18, 'Iron')


def pendant(x, y, z, radius):
    top = 7.357 - abs(x) * .96
    tube('Black', (x, y + .237, z), (x, top, z), .01, count=7, ao=False)
    tube('Copper', (x, y, z), (x, y + .223, z), radius, .061, count=20, caps=False)
    tube('Brass', (x, y + .213, z), (x, y + .275, z), .061)
    tube('Lamps', (x, y - .021, z), (x, y + .068, z), radius * .858, radius * .663, 18)
    tube('Lamps', (x, y - .085, z), (x, y + .062, z), .047, .097)


def upholstery(mat, center, size, lean=0., tip=0.):
    # A softly compressed superellipsoid with rounded corners.
    c, h = V(center), V(size)*.5

    def profile(t):
        return math.copysign(abs(t)**.265, t)

    def form(u, v):
        a, b = u*tau, (v-.5)*(pi-.00001)
        x = h.x * profile(cos(a)*cos(b))
        z = h.z * profile(sin(a)*cos(b))
        y = h.y * profile(sin(b))
        z += h.z*.043*sin(8*a)*sin(2*b)
        p = V((x*cos(lean)-y*sin(lean), x*sin(lean)+y*cos(lean), z))
        return c + V((p.x, p.y*cos(tip)-p.z*sin(tip), p.z*cos(tip)+p.y*sin(tip)))

    surface(mat, form, 22, 12)


def reading_corner():
    # A relief of the ridge above the stove, in three layers of veneer.
    cube(-3.281, 2.466, .301, .076, 1.293, 1.904, 'Scorch')
    cube(-3.238, 2.466, .301, .016, 1.217, 1.829, 'Pages')
    for axis in (0, 1, 2):
        for i in range(35):
            t = i / 34
            z = -.524 + 1.643*t
            h = .46-.088*axis + .128*sin(9*t+3.89*axis) + .061*sin(31*t+7*axis)
            h += .037*sin(17*t) + .201*max(0., 1-abs(t-.621)*5)
            cube(-3.223+axis*.006, 1.963+h/2, z, .006, h, .049,
                 ['Linen', 'Moss', 'Ink'][axis])
    # Stitched border and fringe on the rug.
    for side in (-1, 1):
        for i in range(21):
            x = -.369 + side*1.609
            z = -.022+i*.098
            block('Rust', (x, .769, z), (.045, .008, .044), yaw(pi/4))
    for i in range(54):
        x = -2.113+i*.065
        beam((x, .731, 2.221), (x+.019*sin(i), .72, 2.311+.019*sin(i*.4)),
             .019, .011, 'Pages', Y)
    # Cup, handle, coaster and bookmark.
    tube('Scorch', (-.069, 1.144, 1.387), (-.069, 1.151, 1.387), .091, count=18)
    tube('Cedar', (-.069, 1.265, 1.387), (-.069, 1.268, 1.387), .054, count=19)

    def loop_point(step):
        angle = (step/8-.5)*pi
        return (-.011+.047*cos(angle), 1.209+.037*sin(angle), 1.395)

    for i in range(8):
        tube('Fleece', loop_point(i), loop_point(i+1), .009, count=5, ao=False)
    cube(-.4, 1.239, 1.517, .024, .012, .139, 'Rust')
    for i in range(4):
        cube(.336, 3.64+i*.069, -2.423, .285, .061, .261, ['Rust', 'Ink'][i%2])
    for y in (1.312, 1.735, 2.158, 2.581):
        for k in range(6):
            x = -2.471 + k*.864
            if (round((y-1.312)/.423)*3+k)%4:
                for j in range(3):
                    cube(x+j*.084, y-.108, -3.698, .057, .013, .005, 'Brass')
    for i, x in enumerate((-1.339, .751)):
        cube(x, 2.969, -3.925, .303, .327, .04, 'Rust' if i else 'Scorch')
        cube(x, 2.969, -3.894, .252, .281, .016, 'Pages')
        cube(x, 2.961, -3.882, .171, .207, .008, 'Moss' if i else 'Linen')


def interior():
    global inside
    inside = True
    # The furniture and lighting are visible through both panes.
    for i in range(45):
        cube(-3.34 + i * .151, .681, -.75, .148, .058, 7.76,
             'Pine', rng.uniform(.73, 1), 2)
    for i in range(30):
        cube(-3.33, .77 + i * .109, -.66, .05, .106, 7.52,
             'Cedar', rng.uniform(.71, 1), 2)
    for i in range(20):
        cube(3.36, 1.77, -4.784 + i * .281, .087, 2.92, .278, 'Pine')
    for s in (-1, 1):
        for i in range(26):
            x = s * (.066 + i * .13)
            basis = (V((1, -.96 * s, 0)).normalized(), V((.96 * s, 1, 0)).normalized(), Z)
            block('Pine', (x, 7.258 - .96 * abs(x), -.773), (.176, .081, 7.766),
                  basis, rng.uniform(.68, 1), grain=2)
        for z in (-3.81, -2.167, -.545, 1.13, 2.883):
            beam((0, 7.16, z), (s * 3.42, 3.88, z), .16, .197, 'Cedar')
    cube(0, 7.02, -.84, .232, .364, 7.783, 'Scorch', grain=2)
    # A sleeping loft at the rear leaves a clear view of the pitched ceiling.
    cube(0, 3.48, -3.1, 6.822, .237, 3.3, 'Cedar', grain=0)
    cube(0, 4.528, -1.528, 6.52, .095, .097, 'Pine', grain=0)
    for i in range(32):
        cube(-3.168 + i * .204, 4.015, -1.528, .042, .991, .05, 'Pine')
    for y in [4.78, 4.96]:
        cube(-1.106, y, -4.746, 1.718, .162, .064, 'Loft', grain=0)
    cube(-1.31, 3.776, -3.1, 2.697, .349, 1.883, 'Fleece')
    # Sofa, upholstered back and loose cushions.
    for x in (-1.422, .681):
        for z in (-.356, .279):
            tube('Beam', (x, .727, z), (x, .918, z), .055)
    upholstery('Linen', (-.371, .995, .022), (2.608, .329, 1.02))
    upholstery('Linen', (-.371, 1.441, -.459), (2.605, .755, .221), tip=-.09)
    for x in (-1.132, -.377, .388):
        upholstery('Fleece', (x, 1.175, .058), (.751, .164, .859))
    for x in (-1.591, .844):
        upholstery('Linen', (x, 1.325, .09), (.224, .467, 1.066))
    for x, mat, tilt in [(-1.058, 'Rust', .149), (-.516, 'Fleece', -.187), (.437, 'Moss', .107)]:
        upholstery(mat, (x, 1.488, -.147), (.449, .459, .221), tilt, -.227)
    cube(-.369, .738, .979, 3.63, .055, 2.463, 'Moss')
    for x in (-1.97, -1.868, 1.125, 1.231):
        cube(x, .768, .979, .037, .008, 2.463, 'Fleece')
    tube('Pine', (-.267, 1.083, 1.269), (-.267, 1.143, 1.269), .611, count=27)
    for i in range(3):
        q = V((-.267 + cos(tau * i / 3) * .344, .77, 1.269 + sin(tau * i / 3) * .344))
        tube('Cedar', q, q + Y * .327, .039)
    for y, mat in [(1.159, 'Rust'), (1.199, 'Pages'), (1.231, 'Ink')]:
        cube(-.47, y, 1.359, .324, .031, .218, mat)
    tube('Fleece', (-.069, 1.149, 1.387), (-.069, 1.265, 1.387), .061)
    # Stove, flue, glowing logs, slim heat shield.
    cube(-2.409, .778, 1.437, 1.308, .077, 1.322, 'Basalt')
    tube('Black', (-2.425, .832, 1.396), (-2.425, 1.045, 1.396), .27)
    tube('Black', (-2.425, 1.043, 1.396), (-2.425, 2.037, 1.396), .389, count=22)
    tube('Iron', (-2.425, 2.04, 1.396), (-2.425, 5.023, 1.396), .123, count=16)
    cube(-2.34, 1.508, 1.704, .569, .667, .193, 'Iron')
    cube(-2.34, 1.508, 1.814, .497, .561, .019, 'Flame')
    for i in range(3):
        beam((-2.554, 1.301 + i * .064, 1.829), (-2.143, 1.275 + i * .094, 1.832),
             .064, .068, 'Bark')
    # Patterned hearth screen, split logs on the hearth and a kettle.
    tube('Iron', (-2.12, 2.04, 1.58), (-2.12, 2.208, 1.58), .131, .086, 14)
    for i in range(4):
        tube('Bark', (-1.82, .867 + i * .117, 1.138),
             (-1.82, .867 + i * .117, 1.61), .067, count=9)
    # A wall of books and cupboards, a brass reading light.
    cube(.0, 2.085, -4.249, 5.39, 2.729, .175, 'Scorch')
    for x in (-2.568, -1.694, -.829, .036, .901, 1.766, 2.631):
        cube(x, 2.002, -3.917, .062, 2.553, .516, 'Pine')
    for i in range(5):
        y = 1.07 + i * .423
        cube(.0, y, -3.946, 5.278, .059, .586, 'Cedar', grain=0)
        for j in range(6):
            if (i * 3 + j) % 4:
                for k in range(rng.randint(3, 9)):
                    x = -2.47 + j * .864 + k * .084
                    h = rng.uniform(.166, .322)
                    cube(x, y + .031 + h * .5, -3.817, .077, h, .235,
                         rng.choice(['Ocher', 'Moss', 'Rust', 'Ink', 'Pages', 'Cedar']), rng.uniform(.56, 1))
    pendant(-.672, 3.61, 1.065, .403)
    pendant(.252, 4.434, .209, .291)
    pendant(-.702, 4.96, -.513, .217)
    tube('Brass', (1.375, .739, .0), (1.375, 2.009, .0), .021)
    tube('Lamps', (1.375, 1.98, 0), (1.375, 2.376, 0), .328, .167, 16)
    # Short curtains at the large mullions.
    for s in (-1, 1):
        for i in range(9):
            x = s * (2.065 + .049 * i)
            cube(x, 2.079, 2.935 + .048 * sin(i * 2.33), .064, 2.562, .079,
                 'Fleece', .62 + .288 * cos(i * 2.16))
    cube(4.994, 1.221, -.079, 2.953, 1.053, .455, 'Cedar')
    cube(4.995, 1.809, -.07, 3.16, .072, .591, 'Pine')
    cube(5.483, 1.823, -1.268, 3.204, 2.72, .097, 'Cedar')
    cube(5.491, 2.562, -.93, 2.084, .054, .271, 'Lamps', grain=0)
    for i in range(7):
        x = 4.489 + i * .243
        tube('Fleece' if i % 2 else 'Moss', (x, 1.83, -.092), (x, 1.997 + .069 * sin(i), -.092),
             .079, .052)
    for i in range(14):
        cube(5.167, .724 + .159 * i, -1.075, 3.565, .149, .151, 'Pine', rng.uniform(.65, 1), 0)
    reading_corner()
    inside = False


def fence():
    # A low split-rail fence just off the packed path.
    poles = [(-7.12, 4.24), (-5.85, 6.22), (-4.327, 8.114), (-2.686, 9.971)]
    for i, (x, z) in enumerate(poles):
        cube(x, .57, z, .186, 1.942, .19, 'Bark')
        cube(x, 1.55, z, .216, .078, .22, 'Scorch')
        cube(x, 1.65, z, .231, .173, .221, 'Snow')
        if i:
            prev, nxt = V((poles[i - 1][0], 0, poles[i - 1][1])), V((x, 0, z))
            for y in (.63, 1.202):
                beam(prev + Y * y, nxt + Y * y, .125, .16, 'Larch', Y)
                beam(prev + Y * (y + .128), nxt + Y * (y + .128), .147, .116, 'Snow', Y)
    for x, z in ((3.956, 7.244), (4.791, 10.468)):
        cube(x, .212, z, .164, 1.24, .177, 'Scorch')
        cube(x, .779, z, .191, .128, .196, 'Iron')
        lantern(x, .966, z, True)


def export():
    scene = bpy.data.scenes.new('Blue Hour | Model')
    bpy.context.window.scene = scene
    scene.unit_settings.system = 'METRIC'
    exterior()
    rooftops()
    terrace()
    interior()
    fence()
    print('Parts', len(batches), 'occluders', len(ao_faces), flush=True)
    bv = BVHTree.FromPolygons(ao_positions, ao_faces) if opts.occlusion else None
    if opts.map:
        if bv is None:
            raise ValueError('The interior map needs occlusion samples.')
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        # Blender may ignore PYTHONDONTWRITEBYTECODE in an isolated background run.
        prior = sys.dont_write_bytecode
        sys.dont_write_bytecode = True
        try:
            from visibility import bake
        finally:
            sys.dont_write_bytecode = prior
        bake(opts.map, 1024, opts.texels, opts.rays, bv, batches)
    faces = sum(batch.mesh(scene, bv) for batch in batches.values())
    bpy.context.view_layer.update()
    print('Faces', faces, 'after seconds', round(time.perf_counter() - start, 2), flush=True)
    if opts.blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(opts.blend.resolve()), copy=True)
    status = bpy.ops.export_scene.gltf(
        filepath=str(opts.glb.resolve()), export_format='GLB', use_active_scene=True,
        export_yup=True, export_materials='VIEWPORT', export_vertex_color='ACTIVE',
        export_all_vertex_colors=False, export_texcoords=True, export_normals=True,
        export_animations=False, export_cameras=False, export_lights=False,
        export_extras=False, export_attributes=False, export_apply=False,
    )
    if 'FINISHED' not in status or opts.glb.read_bytes()[:4] != b'glTF':
        raise RuntimeError('Model export failed.')
    print('Exported GLB', opts.glb.stat().st_size, 'bytes', flush=True)


export()
