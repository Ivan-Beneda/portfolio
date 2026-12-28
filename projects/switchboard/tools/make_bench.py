"""Switchboard 07. Build a single, fictional 3D service jig in a new scene.

Run in a disposable background factory instance only. Millimetres, Z up.
The exporter intentionally keeps repeated mesh references, assembly names
and PBR constants. It needs no third-party exporter, UV atlas or decoder.
"""

import bpy
import bmesh
import collections
import gzip
import json
import math
from math import cos, sin, tau, pi, radians
from pathlib import Path
import random
import sys

if not bpy.app.background or "--factory-startup" not in sys.argv:
    raise RuntimeError("Run with --background --factory-startup")

scene = bpy.data.scenes.new("SERVICE JIG 07")
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 0.001
random.seed(701)
palette = {
    # sRGB, roughness, metallic factor
    'mask': ('163736', .48, .16), 'edge': ('32716d', .56, .11),
    'laminate': ('293334', .42, .34), 'ink': ('13191b', .61, .09),
    'graphite': ('252c2e', .48, .18), 'rubber': ('0b1014', .75, .04),
    'nylon': ('42494b', .59, .08), 'ivory': ('b3b7ac', .48, .04),
    'solder': ('bdc9c4', .34, .68), 'alloy': ('7c919a', .36, .72),
    'anodised': ('37434c', .34, .65), 'oil': ('202d34', .38, .56),
    'bronze': ('965c35', .37, .72), 'brass': ('e3a34b', .31, .75),
    'gold': ('f5bd61', .32, .78), 'copper': ('d7743d', .29, .74),
    'zinc': ('d7d9d3', .26, .74), 'aluminium': ('9ba8b1', .4, .65),
    'ceramic': ('ae9377', .65, .05), 'teal': ('2d9a95', .44, .22),
    'sea': ('1e5d60', .38, .17), 'sun': ('fb8c32', .45, .26),
    'vermilion': ('dc4829', .47, .12), 'red': ('ad2424', .52, .12),
    'oxide': ('692d26', .48, .18), 'blue': ('326c93', .63, .08),
    'carbon': ('41484a', .37, .48), 'balsa': ('af8060', .68, .01),
}
materials, prototypes, mesh_list, rigs = {}, {}, [], {}
for name, (color, roughness, metalness) in palette.items():
    material = bpy.data.materials.new(name)
    material.diffuse_color = [((v / 255 + .055) / 1.055) ** 2.4
                              for v in bytes.fromhex(color)] + [1]
    material.roughness, material.metallic = roughness, metalness
    materials[name] = material


def mesh(key, coords, faces, bevel=0):
    """Flat surfaces and bevels share vertices in the Blender source.
    Split the exported normals at hard edges so the WebGL shape matches."""
    if key in prototypes:
        return prototypes[key]
    data = bpy.data.meshes.new("part.%03d" % len(mesh_list))
    data.from_pydata(coords, [], faces)
    bm = bmesh.new()
    bm.from_mesh(data)
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1,
                        affect='EDGES', clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    data.update()
    data.materials.append(materials['graphite'])
    data.calc_loop_triangles()
    normals = collections.defaultdict(list)
    for face in data.polygons:
        for index in face.vertices:
            normals[index].append(face.normal.copy())
    records, unique, indices = [], {}, []
    for tri in data.loop_triangles:
        for v in tri.vertices:
            average = tri.normal.copy()
            if key[0] != 'box':
                average *= 0
                for n in normals[v]:
                    if tri.normal.dot(n) > .67:
                        average += n
                average.normalize()
            record = tuple(round(x * 1000) for x in data.vertices[v].co) + tuple(
                round(x * 2047) for x in average)
            if record not in unique:
                unique[record] = len(unique)
                records.extend(record)
            indices.append(unique[record])
    prototypes[key] = (len(mesh_list), data)
    mesh_list.append([records, indices])
    return prototypes[key]


def box_shape(w, d, h, bevel=0):
    key = ('box', w, d, h, bevel)
    if key not in prototypes:
        matrix = [(x*w, y*d, z*h) for z in (-.5, .5) for y in (-.5, .5) for x in (-.5, .5)]
        faces = [(0, 1, 3, 2), (4, 5, 7, 6), (0, 4, 5, 1),
                 (2, 6, 7, 3), (0, 4, 6, 2), (1, 5, 7, 3)]
        mesh(key, matrix, faces, bevel)
    return prototypes[key]


def lathe(profile, n=24):
    key = ('lathe', tuple(profile), n)
    if key not in prototypes:
        coords = [(r*cos(i*tau/n), r*sin(i*tau/n), z)
                  for r, z in profile for i in range(n)]
        faces = []
        for j in range(len(profile)):
            a, b = n*j, n*((j+1) % len(profile))
            for i in range(n):
                k = (i+1) % n
                faces.append((a+i, a+k, b+k, b+i))
        mesh(key, coords, faces)
    return prototypes[key]


def mount(name, origin):
    global rig
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    rigs[name] = [list(origin), [], c]
    rig = rigs[name]


def part(unit, mat, x, y, z, rx=0, ry=0, rz=0):
    key, geom = unit
    obj = bpy.data.objects.new(f"p{key:03} {mat}", geom)
    rig[2].objects.link(obj)
    obj.material_slots[0].link = 'OBJECT'
    obj.material_slots[0].material = materials[mat]
    obj.location = x, y, z
    obj.rotation_euler = tuple(map(radians, (rx, ry, rz)))
    values = [round(v, 4) for v in (x, y, z, rx, ry, rz)]
    while len(values) > 3 and not values[-1]:
        values.pop()
    rig[1].append([key, mat] + values)


def box(mat, x, y, z, w, d, h, bevel=0, *angles):
    part(box_shape(w, d, h, bevel), mat, x, y, z, *angles)


def cyl(mat, x, y, z, r, h, n=20, *angles):
    half, bevel = h/2, min(.28, h*.14, r*.12)
    shape = lathe(((.002, -half), (r-bevel, -half), (r, bevel-half),
                   (r, half-bevel), (r-bevel, half), (.002, half)), n)
    part(shape, mat, x, y, z, *angles)


def ring(mat, x, y, z, r, inner, h, n=32, *angles):
    half = h/2
    shape = lathe(((inner, -half), (r, -half), (r, half), (inner, half)), n)
    part(shape, mat, x, y, z, *angles)


def bolt(x, y, z, r=2.3, mat='zinc'):
    cyl(mat, x, y, z, r, r*.62, 16)
    a = random.randrange(0, 75)
    for b in (a, a+90):
        box('rubber', x, y, z+r*.32, r*1.35, r*.26, .11, 0, 0, 0, b)


def capacitor(x, y, r=3, h=9):
    cyl('anodised', x, y, h*.5+1, r, h, 14)
    cyl('aluminium', x, y, h+1, r*.96, .65, 14)
    box('blue', x, y+r*.59, h+1.35, r*1.17, .85, .09)
    box('graphite', x, y-.75, h+1.35, .3, 1.9, .09)


def ic(x, y, w=8, d=6, h=1.6):
    box('ink', x, y, 1.0+h*.5, w, d, h, .19)
    for dy in (-1, 1):
        for i in range(int(w/1.2)):
            box('solder', x-w*.5+1+i*1.2, y+dy*(d*.5+.35), 1.27, .49, 1.29, .54)


def fanblade(r, hub, twist, n=6):
    """Cambered blade with swept tip and varied pitch."""
    key = ('blade', r, hub, twist, n)
    if key not in prototypes:
        coords, faces = [], []
        cross_section = [(-1, -.44), (-.36, -.44), (.36, -.44), (1, -.44),
                         (1, .44), (.36, .44), (-.36, .44), (-1, .44)]
        for i in range(n+1):
            t = i/n
            a = -.36 + 1.07*t - .53*t*t
            radius = hub*.82 + t*(r-hub*.82)
            spread = twist*(.43+.06*sin(pi*t)-.14*t)
            for s, z in cross_section:
                u = a + s*spread
                coords.append((radius*cos(u), radius*sin(u),
                               z+s*(2.85-1.6*t)+sin(pi*t)*1.25+(1-s*s)*1.32))
            if i < n:
                for j in range(8):
                    v, w = i*8+j, i*8+(j+1)%8
                    faces.append((v, w, w+8, v+8))
        faces.extend([tuple(range(8)), tuple(range(n*8, n*8+8))])
        mesh(key, coords, faces)
    return prototypes[key]


def rotor(name, x, y, z, r, count, mat, vertical=False, accent='sun'):
    mount(name, (x, y, z))
    hub = r*.31
    for i in range(count):
        a = i*360/count
        if vertical:
            # Rotations use XYZ, spin in the XZ plane after turning upright.
            part(fanblade(r, hub, pi/count*1.85), mat, x, y, z, 90, -a, 0)
        else:
            part(fanblade(r, hub, pi/count*1.85), mat, x, y, z, 0, 0, a)
    beta = 90 if vertical else 0
    cyl('graphite', x, y, z, hub, 9.5, 32, beta)
    for dz, rad, tint in ((4.7, .85, 'rubber'), (5, .71, accent), (5.2, .61, 'ink')):
        cyl(tint, x, y-dz*vertical, z+dz*(not vertical), hub*rad, .37, 28, beta)
    for i in (-1, 0, 1):
        box('ivory', x+i*hub*.22, y-5.48*vertical, z+5.48*(not vertical),
            1.06, hub*(.7-.23*abs(i)), .13, 0, beta, -18 if vertical else 0, 18)

# Insulating bench feet, laminate and mounting holes.
mount('board', (0, 0, 0))
box('mask', 0, 0, 0, 244, 244, 1.7, .48)
for x, y in ((-115, -114), (-115, -9), (-115, 115), (46, 115), (114, 115),
             (115, -20), (37, -114), (115, -114)):
    cyl('anodised', x, y, -6.3, 5, 11, 12)
    cyl('rubber', x, y, -11.9, 6, 1.8, 14)
    ring('brass', x, y, .99, 5.3, 1.5, .25, 16)
    bolt(x, y, 1.9, 2.8)
    for i in range(6):
        a = i*tau/6
        box('solder', x+4.4*cos(a), y+4.4*sin(a), 1.2, 1, 1.2, .2, 0, 0, 0, i*60)

# Rear I/O towers, audio jacks and finned power stage.
for y, d, h, color in ((94, 24, 21, 'ink'), (68, 23, 18, 'blue'),
                       (38, 29, 26, 'red'), (13, 17, 27, 'graphite')):
    box('alloy', -112, y, h*.5+1, 23, d, h, 1.4)
    for i in (-1, 1):
        box('ink', -123.7, y, 1+h*(.5+.2*i), .4, d*.62, h*.28)
        box(color, -124, y, 1+h*(.5+.2*i), .4, d*.57, h*.13)
        box('zinc', -112, y+i*(d*.5-2), h+1.07, 15, .55, .22)
for y, mat in ((-18, 'blue'), (-28, 'teal'), (-38, 'vermilion')):
    box('graphite', -111, y, 7, 21, 9.5, 12, .5)
    ring(mat, -123, y, 7, 4.1, 2.3, 3, 16, 0, 90)
for x, y, w, d in ((-86, 56, 20, 84), (-20, 111, 73, 12)):
    box('oil', x, y, 5.3, w, d, 8, .65)
    horizontal = w > d
    for i in range(19):
        u = (i-9)/20
        box('carbon', x+w*u*horizontal, y+d*u*(not horizontal), 15,
            1.9 if horizontal else w-2, d-2 if horizontal else 2, 14, .29)
    box('copper', x-w*.37*(not horizontal), y+d*.36*horizontal, 22.2,
        w if horizontal else 1.67, 1.67 if horizontal else d, .9, .14)
for i in range(8):
    y = 18+i*10.3
    box('nylon', -69, y, 4.4, 9.1, 8.8, 7, .43)
    box('anodised', -69, y, 8.02, 4.9, 3.3, .25)
    capacitor(-60.5, y)
for i in range(10):
    capacitor(-43+i*7.6, 98, 2.9, 7)
for i in range(6):
    capacitor(-103, -107+8.8*i, 3.3, 10)
for x, y in ((-84, -12), (-67, -75), (94, 32), (-81, -51),
             (21, -19), (52, -94), (15, -72), (-27, -67)):
    ic(x, y)
for x, y, num in ((-90, -110, 8), (49, -106, 19), (108, -34, 8),
                  (-47, -49, 16), (-5, -81, 14), (43, -11, 17), (41, 12, 14),
                  (-102, -7, 6), (-80, -89, 11), (57, -22, 16)):
    for i in range(num):
        xx, yy = x+(i%8)*3.1, y+int(i/8)*4.5
        box('solder', xx, yy, 1.14, 1.41, 2.75, .48)
        box('ceramic' if i%3 else 'ink', xx, yy, 1.35, 1.26, 1.83, .67)
for x, y, n in ((-66, -114, 11), (-28, -114, 11), (13, -114, 7),
                (78, -114, 9), (24, 110, 4), (90, 110, 4), (39, 101, 4)):
    box('graphite', x, y, 2, n*2.52, 5, 2, .32)
    for i in range(n):
        for j in (-1, 1):
            box('brass', x+(i-(n-1)*.5)*2.52, y+1.3*j, 5, .74, .74, 6)
# CMOS cell and small passive chipset cooler.
cyl('ink', -84, -70, 2.2, 12, 2.8, 24)
cyl('zinc', -84, -70, 4, 10, 2.2, 28)
box('alloy', -84, -70, 5.22, 5, .66, .16)
box('alloy', -84, -70, 5.22, .66, 5, .16)
box('ink', -84, -60, 4.3, 6, 3, 2)
box('oil', 68, -64, 4.2, 47, 42, 6.5, 1)
for i in range(13):
    box('anodised', 47+i*3.46, -64, 9.3, 1.76, 35, 5, .23)
box('copper', 68, -60, 11.8, 42, 4, .76, .25, 0, 0, 23)
bolt(48, -83, 7.8, 1.8)
bolt(88, -45, 7.8, 1.8)

# ATX and EPS connectors use separate 2 x N keyed black cavities.
def power_base(x, y, n, vertical=False, level=1):
    w, d = (9, n*4.2) if vertical else (n*4.2, 9)
    box('graphite', x, y, level+4, w+1, d+1, 8, .34)
    for i in range(n):
        for j in (-1, 1):
            a, b = (i-(n-1)*.5)*4.2, j*2.1
            u, v = (b, a) if vertical else (a, b)
            box('rubber', x+u, y+v, level+8, 3.29, 3.29, .41)
            box('brass', x+u, y+v, level+8.16, 1.22, 1.22, .32)


def power_latch(x, y, z, n, vertical=False):
    w, d = (9.5, n*4.2) if vertical else (n*4.2, 9.5)
    box('ink', x, y, z+5.25, w, d, 10.5, .5)
    box('nylon', x, y-d*.5, z+2.7, 5.3, 1.8, 8, .2)
    for i in range(n-1):
        a = (i-(n-2)*.5)*4.2
        box('nylon', x+(0 if vertical else a), y+(a if vertical else 0), z+10.4,
            w if vertical else .47, .47 if vertical else d, .48)


power_base(-69, 111, 4)
power_base(106, 69, 12, True)
power_latch(106, 69, 9.2, 12, True)
for i in range(4):
    box('ivory', 99+i*5.7, 3, 2.2, 3.9, 3.0, 2.25, .42)
    box('graphite', 99+i*5.7, -1.6, 1.4, 2.7, 1.37, .88)
for i in range(7):
    capacitor(94, 51+i*8, 2.8, 7.8)

# Socket, retainer, die, screws and lever stay in place when the cooler lifts.
cx, cy = -16, 54
box('ink', cx, cy, 2.7, 61, 58, 3.8, .54)
box('alloy', cx, cy, 5.3, 50, 50, 2.1, .7)
box('edge', cx, cy, 6.8, 41, 41, 1.2, .4)
box('zinc', cx, cy, 8.2, 34, 34, 2.4, 1.0)
for i in (-1, 1):
    for j in (-1, 1):
        x, y = cx+i*34, cy+j*34
        cyl('alloy', x, y, 5.4, 2.8, 9, 12)
        bolt(x, y, 10, 2)
        bolt(cx+i*22, cy+j*22, 6.8, 1.75)
box('zinc', cx+27, cy, 7, 2.1, 52, 2.2, .44)
box('alloy', cx+25, cy-25, 7.7, 7, 2.8, 3, .63)
for i in range(14):
    for j in (-1, 1):
        box('gold', cx-17+i*2.6, cy+j*19, 7.5, 1.52, .78, .36)
# Four DIMM sockets and ejector arms.
for i, x in enumerate((48, 57, 66, 75)):
    t = 'anodised' if not i%2 else 'nylon'
    box(t, x, 47, 5, 6.3, 135, 8, .44)
    box('rubber', x, 47, 9, 2.2, 131, .31)
    box(t, x, 36, 9.2, 2.38, 1.63, .49)
    for s in (-1, 1):
        box('ivory' if i%2 else 'graphite', x, 47+s*67, 9.7, 6, 5, 12, .66, s*9)
    for j in range(33):
        box('gold', x-.56, -16+j*3.87, 9.09, .63, 1.39, .21)
# PCIe slots, M.2 sockets and paired SATA.
for yy, w in ((-32, 99), (-61, 30), (-84, 99)):
    xx = -78+w*.5
    box('alloy' if yy == -32 else 'graphite', xx, yy, 5.7, w, 9, 9, .65)
    box('rubber', xx, yy, 10.31, w-3, 2.4, .55)
    box('nylon', -60, yy, 10.5, 1.44, 2.63, .51)
    for i in range(int(w/2.5)-1):
        box('gold', -76+i*2.5, yy-.61, 10.53, 1.12, .58, .26)
    if w > 50:
        box('nylon', xx+w*.5+3, yy, 7.3, 9, 7, 8, .74)
for yy in (-7.5, -100):
    box('ink', 13, yy, 3.8, 8, 23, 5.8, .49)
    for j in range(18):
        box('brass', 8, yy-9+j*1.03, 4.73, 3.4, .66, .59)
    for xx in (-68, -49, -30):
        ring('alloy', xx, yy, 2.71, 2.94, 1.3, 3.49, 12)
for yy in (-47, -75):
    box('graphite', 113, yy, 5.9, 15, 20, 10, .7)
    box('rubber', 120.5, yy, 5.87, .4, 15, 5.9)
    box('brass', 120.8, yy, 5.87, .43, 12, 1.7)

mount('eps', (-69, 111, 14))
power_latch(-69, 111, 9.2, 4)
mount('fanPlug', (24, 110, 8))
box('ivory', 24, 110, 8, 11.6, 6, 8.5, .47)
box('nylon', 24, 113, 9.5, 6.4, 1, 4.7, .23)

# CPU heat exchanger. Brushed alloy fins, copper pipes, venturi and rotor.
mount('cooler', (cx, cy, 34))
box('copper', cx, cy, 12, 38, 38, 5, .88)
for i in range(-19, 20):
    depth = 2*math.sqrt(39**2-(i*1.94)**2)
    box('aluminium', cx+i*1.94, cy, 25.32, .91, depth, 24.7, .19)
for j in (-1, 1):
    for k in (-1, 1):
        x, y = cx+34*j, cy+34*k
        box('carbon', x, y, 42, 10, 10, 9.2, 1.7)
        cyl('alloy', x, y, 25.8, 2.71, 27, 16)
        bolt(x, y, 47)
        cyl('copper', cx+j*21, cy+k*32, 25.9, 2.47, 22.9)
    for dx in (-8, 0, 8):
        cyl('copper', cx+dx, cy, 15, 2.27, 72, 12, 90)
ring('graphite', cx, cy, 45, 41, 37, 15, 54)
ring('anodised', cx, cy, 52.3, 40.55, 37.83, .67, 54)
ring('copper', cx, cy, 52.8, 38.87, 38, .52, 54)
for i in range(4):
    a = 45+i*90
    box('graphite', cx+16*cos(radians(a)), cy+16*sin(radians(a)),
        39, 43, 4.23, 2, .5, 0, 0, a)
rotor('cpuRotor', cx, cy, 46, 36.2, 11, 'nylon', accent='copper')

for i, x in enumerate((57, 75)):
    mount('stick'+str(i), (x, 47, 19))
    box('mask', x, 47, 19, 1.3, 130, 28, .42)
    box('gold', x, 47, 7.31, 1.5, 127, 3.4, .11)
    for s in (-1, 1):
        for j in range(8):
            box('rubber', x+s*1.14, -5+j*15, 21, 1.15, 12, 17, .3)
        box('oil', x+s*2.15, 47, 25, 1.44, 129, 25, .48)
        box('anodised', x+s*3, 46, 31, .75, 110, 7, .22)
        box('ivory', x+s*3.48, 47, 22, .21, 32, 7)
        for j in range(3):
            box('sun', x+s*3.52, 78+j*5.7, 27, .32, 2.5, 17, .14, -22)
    box('sun', x, 47, 37.12, 4.57, 118, 2.27, .49)
    for j in range(7):
        box('graphite', x, 12+j*11.52, 38, 5.52, 2.33, 1.68, .25, 0, 0, 21)

mount('m2', (-28, -7.5, 6))
box('laminate', -28, -7.5, 5.78, 80, 22, 1.34, .43)
for i in range(18):
    box('gold', 9.2, -16+i, 6.53, 4, .56, .26)
for i in range(3):
    box('ink', -53+i*21, -7.5, 7.24, 18, 17, 1.72, .35)
for y in (-14, -10, -5, -1):
    box('ceramic', 2, y, 7.2, 2.47, 1.41, 1.1)
bolt(-67, -7.5, 6.6, 2)

# A short dual-fan graphics card, with exposed extrusion, shroud and heatpipes.
mount('gpu', (-4, -33, 49))
box('mask', -4, -32, 48, 195, 1.7, 80, .7)
box('gold', -27, -32, 9.6, 91, 1.82, 5.37)
box('anodised', -4, -29, 49, 195, 2.87, 79, .76)
box('graphite', -5, -35, 44, 193, 5, 68, 1.7)
for i in range(76):
    box('aluminium', -95+i*2.42, -41, 48, 1, 10, 62, .2)
for dz in (18, 23, 76):
    cyl('copper', -4, -44, dz, 2.17, 188, 12, 0, 90)
box('carbon', -4, -45, 83, 194, 25, 9, 1.65)
box('oil', -4, -51, 13, 194, 13.6, 7.6, 1.26)
box('teal', -4, -54.7, 87.6, 183, 2.6, .95, .38)
for x in (-97, -4, 89):
    box('oil', x, -52.5, 48, 8, 12.5, 72, 1.48)
    for dd in (-1, 1):
        box('anodised', x, -52.7, 48+dd*27, 13, 11, 16, 1.5, 0, 32)
for x in (-51, 43):
    ring('graphite', x, -52, 48, 39.9, 35, 13.9, 48, 90)
    ring('alloy', x, -59, 48, 38, 36.8, .83, 48, 90)
    box('anodised', x, -47, 48, 76, 2.7, 4, .6, 0, 45)
for i in range(8):
    box('alloy', -89+i*5.4, -45, 87.6, 2, 9.21, .53, .16, 0, 0, 28)
box('alloy', -105, -43, 50, 3, 34, 96, .7)
box('zinc', -113, -43, 98, 18, 34, 2.6, .54)
for i in range(4):
    box('rubber', -107, -44, 20+18*i, 1.8, 16, 9, .51)
for i in (-1, 1):
    bolt(-114, -43+i*11, 99.8)
power_base(72, -35, 4, False, 87)
mount('gpuPlug', (72, -35, 100))
power_latch(72, -35, 95.35, 4)
rotor('gfx0', -51, -53.6, 48, 34, 9, 'nylon', True, 'teal')
rotor('gfx1', 43, -53.6, 48, 34, 9, 'nylon', True, 'teal')

# Peripheral tray with reversible extraction fan.
ex, ey = 178, 62
mount('air', (ex, ey, 7))
ring('oil', ex, ey, 3, 44.6, 40.6, 26, 54)
ring('alloy', ex, ey, 16, 44.3, 43.5, .66, 54)
for j in (-1, 1):
    for k in (-1, 1):
        x, y = ex+j*38, ey+k*38
        box('graphite', x, y, 2, 14, 14, 26, 1.6)
        bolt(x, y, 15.9, 2.58, 'alloy')
        cyl('rubber', x, y, -11.65, 5, 2.4)
    for z in (-8, 12):
        box('graphite', ex+j*43.2, ey, z, 3.73, 82, 5.33, .71)
        box('graphite', ex, ey+j*43.2, z, 82, 3.73, 5.33, .71)
for i in range(4):
    a = 45+i*90
    box('ink', ex+18*cos(radians(a)), ey+18*sin(radians(a)),
        -7, 47, 4.2, 3.1, .41, 0, 0, a)
cyl('ink', ex, ey, -8, 14, 4, 24)
cyl('ivory', ex, ey, -10, 11, .38, 24)
cyl('graphite', ex, ey, -10.3, 8, .38, 24)
rotor('airRotor', ex, ey, 4, 39.56, 9, 'ivory', accent='teal')

mount('sata', (ex, -54, -7))
box('ink', ex, -54, -7, 70, 100, 8, 1.8)
box('carbon', ex, -54, -2.63, 69, 99, 1.5, .52)
for x in (ex-29, ex+29):
    for y in (-98, -10):
        bolt(x, y, -1.32, 1.88)
        cyl('rubber', x, y, -11.73, 3.57, 2)
for x, w in ((164, 15), (191, 24)):
    box('graphite', x, -3, -6.5, w+3, 5, 5.1, .55)
    box('gold', x, .82, -6.5, w, 4.9, 1.22, .43)
mount('sataPower', (191, 6, -6.5))
box('rubber', 191, 6, -6.5, 26.4, 14, 7.23, .79)
for i in range(6):
    box('nylon', 181+i*4, 9, -2.88, 1, 5.36, .34)
mount('sataData', (164, 6, -6.5))
box('oxide', 164, 6, -6.5, 17.4, 14, 7.23, .79)
box('zinc', 164, 5, -2.78, 11.6, 6.81, .34)
mount('sataPort', (126, -47, 6))
box('ink', 126, -47, 6, 14, 17.6, 8.24, .69)
box('zinc', 126, -47, 10.1, 7.34, 12.7, .54)

payload = {
    'version': 1, 'palette': palette, 'geometry': mesh_list,
    'assemblies': {name: data[:2] for name, data in rigs.items()},
}
count = sum(len(data[1]) for data in rigs.values())
tris = sum(len(mesh_list[o[0]][1])//3 for data in rigs.values() for o in data[1])
raw = json.dumps(payload, separators=(',', ':'), allow_nan=False).encode()
compressed = gzip.compress(raw, 9, mtime=0)
if gzip.decompress(compressed) != raw:
    raise RuntimeError("gzip verification failed")
destination = Path(__file__).resolve().parents[1] / 'models' / 'bench.sbz'
destination.parent.mkdir(parents=True, exist_ok=True)
if not destination.is_file() or destination.read_bytes() != compressed:
    destination.write_bytes(compressed)
assert destination.read_bytes() == compressed
print('BUILT', len(rigs), 'assemblies', count, 'parts', len(mesh_list), 'meshes',
      tris, 'triangles', len(compressed), 'bytes')
