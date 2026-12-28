"""Static interior visibility from soft sources, sampled against the actual Blender mesh.
Output is linear data stored in a grayscale PNG, not a photograph or a screen capture.
"""
from pathlib import Path
import math
import struct
import zlib

from mathutils import Vector


def png(path, width, height, samples):
    if path.exists():
        raise FileExistsError(path)

    def chunk(name, body):
        return struct.pack('>I', len(body)) + name + body + struct.pack('>I', zlib.crc32(name + body))
    header = struct.pack('>IIBBBBB', width, height, 8, 0, 0, 0, 0)
    lines = b''.join(b'\0' + samples[i:i+width] for i in range(0, width*height, width))
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header)
    data += chunk(b'IDAT', zlib.compress(lines, 9)) + chunk(b'IEND', b'')
    with path.open('xb') as stream:
        stream.write(data)
    if path.read_bytes() != data:
        raise IOError('Map verification failed')


def sources(samples):
    fixtures = [
        (-.65, 3.455, 1.07, 3.61, .29),
        (.21, 4.25, .21, 4.75, .21),
        (1.376, 2.118, .11, 1.59, .133),
        (-2.356, 1.52, 1.93, 1.61, .17),
        (4.96, 2.36, -.23, 3.39, .21),
        (-1.23, 4.98, -3.86, 2.33, .38),
        (-.91, 2.437, -2.43, 2.71, .51),
    ]
    spread = []
    for x, y, z, watts, radius in fixtures:
        lamp = Vector((x, -z, y))
        points = []
        for i in range(samples):
            angle = i * 2.39996323
            r = radius * math.sqrt((i + .5) / samples)
            points.append(lamp + Vector((math.cos(angle)*r, math.sin(angle)*r, 0.)))
        spread.append((lamp, watts, points))
    return spread


def brightness(origin, normal, lamps, bv):
    p = origin + normal * .0093
    total, arriving = .063, .021
    for light, flux, points in lamps:
        delta = light - p
        d2 = delta.length_squared
        if d2 > 29.:
            continue
        ndotl = delta.dot(normal) / max(.023, math.sqrt(d2))
        if ndotl < -.033:
            continue
        weight = flux * (.074 + max(0., ndotl)) / (.177 + d2)
        total += weight
        visible = 0
        for target in points:
            to = target - p
            distance = to.length
            hit = bv.ray_cast(p, to / max(.0001, distance), max(.0001, distance - .086))[3]
            if hit is None:
                visible += 1
        arriving += weight * visible / len(points)
    return min(255, round(255 * (.13 + .87 * arriving / total) ** .718))


def bake(path, width, texels, count, bv, batches):
    faces = []
    for batch in batches.values():
        if not batch.inside:
            continue
        batch.chart = {}
        for face_id, indices in enumerate(batch.faces):
            if len(indices) != 4 or batch.smooth[face_id] or batch.mat in {'Wick', 'Lamps', 'Flame', 'Loft'}:
                continue
            origin, v, corner, q = (Vector(batch.vertices[i]) for i in indices)
            right, down = v-origin, q-origin
            if (v+q-origin-corner).length > .001:
                continue
            size_x, size_y = right.length, down.length
            if size_x*size_y < .013:
                continue
            sx, sy = max(2, round(texels * size_x)), max(2, round(texels * size_y))
            faces.append((sy, sx, origin, right, down, batch, face_id))
    # One texel of guard space on each side prevents adjacent charts bleeding.
    faces.sort(key=lambda f:-f[0])
    x, y, tallest = 3, 0, 0
    packed = []
    for sy, sx, origin, right, down, batch, key in faces:
        if x + sx + 2 > width:
            x, y, tallest = 0, y + tallest + 2, 0
        packed.append((x, y, sx, sy, origin, right, down, batch, key))
        x += sx+2
        tallest = max(tallest, sy)
    height = y+tallest+2
    data = bytearray([212])*(width*height)
    fixtures = sources(count)
    written = 0
    for x, y, sx, sy, origin, right, down, batch, key in packed:
        normal = right.cross(down).normalized()
        for row in range(sy):
            start = origin + down * ((row+.397)/sy)
            offset = (y+1+row)*width+x+1
            for col in range(sx):
                point = start + right * ((col+.52)/sx)
                data[offset+col] = brightness(point, normal, fixtures, bv)
            data[offset-1] = data[offset]
            data[offset+sx] = data[offset+sx-1]
        top, bottom = y*width+x, (y+sy)*width+x
        data[top:top+sx+2] = data[top+width:top+width+sx+2]
        data[bottom+width:bottom+width+sx+2] = data[bottom:bottom+sx+2]
        a, b = (x+1.5)/width, (x+sx+.5)/width
        c, d = (y+1.5)/height, (y+sy+.5)/height
        batch.chart[key] = [(a, 1-c), (b, 1-c), (b, 1-d), (a, 1-d)]
        written += sx*sy
    png(Path(path), width, height, data)
    print('Interior map', width, 'x', height, len(packed), 'faces', written, 'texels', flush=True)
