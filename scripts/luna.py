"""Original Luna Drift survey boat and remote lunar ridge.
Run in a new factory-startup Blender process. No scene from disk is opened.
blender -b --factory-startup --python scripts/luna.py -- /absolute/output
Use the resulting RGBA lander and opaque landscape in the canvas compositor.
"""
import bpy
import sys
import math
import random
from math import sin, cos, pi
from mathutils import Vector, noise
from pathlib import Path

target = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
target.mkdir(parents=True, exist_ok=True)
what = sys.argv[sys.argv.index('--') + 2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.render.resolution_percentage = 100
sc.cycles.samples = 24
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 5
sc.cycles.diffuse_bounces = 2
sc.cycles.transparent_max_bounces = 3
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.threads_mode = 'FIXED'
sc.render.threads = 7
sc.render.film_transparent = True
sc.world = bpy.data.worlds.new('Reflected basalt')
if not sc.world.node_tree: sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.20, .28, .40, 1)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .46

def add_mat(name, color, metallic=.0, rough=.42, glow=0, grain=0):
    m = bpy.data.materials.new(name)
    if not m.node_tree: m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    if glow:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = glow
    if grain:
        n = m.node_tree.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = grain
        n.inputs['Detail'].default_value = 4
        bump = m.node_tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .38 if grain > 35 else .64
        bump.inputs['Distance'].default_value = .03
        m.node_tree.links.new(n.outputs['Fac'], bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m

def finish(o, m, bevel=0, smooth=False):
    if m:
        o.data.materials.append(m)
        o.name = m.name
    if bevel:
        b = o.modifiers.new('Milled edge', 'BEVEL')
        b.width = bevel
        b.segments = 3
        b.harden_normals = True
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o

def box(p, size, m, bevel=.016, r=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    o = bpy.context.object
    o.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler[2] = r
    return finish(o, m, bevel)

def drum(p, r, h, m, top=None, sides=32, bevel=.008):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r, radius2=top if top is not None else r, depth=h, location=p)
    return finish(bpy.context.object, m, bevel)

def oval(p, radii, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=18, radius=1, location=p)
    o = bpy.context.object
    o.scale = radii
    return finish(o, m, 0, True)

def along(a, b, rad, m, top=None, sides=16):
    a, b = Vector(a), Vector(b)
    d = b - a
    o = drum((a+b)*.5, rad, d.length, m, top=top, sides=sides, bevel=min(.007, rad*.2))
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return o

def light(name, p, aim, energy, size, color, style='AREA'):
    bpy.ops.object.light_add(type=style, location=p)
    o = bpy.context.object
    o.name = name
    o.data.energy = energy
    o.data.color = color
    if style == 'SUN':
        o.data.angle = size
    else:
        o.data.shape = 'DISK'
        o.data.size = size
    o.rotation_euler = (Vector(aim)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return o

def camera(p, aim, ortho, width, height):
    bpy.ops.object.camera_add(location=p)
    sc.camera = bpy.context.object
    sc.camera.rotation_euler = (Vector(aim)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    if ortho:
        sc.camera.data.type = 'ORTHO'
        sc.camera.data.ortho_scale = ortho
    else:
        sc.camera.data.lens = 40
        sc.camera.data.clip_end = 2000
    sc.render.resolution_x = width
    sc.render.resolution_y = height

def save(name):
    for suffix in ['.blend', '.png']:
        assert not (target/(name+suffix)).exists(), 'Choose a new output directory'
    sc.render.filepath = str(target/(name+'.png'))
    bpy.ops.wm.save_as_mainfile(filepath=str(target/(name+'.blend')))
    bpy.ops.render.render(write_still=True)

def vehicle():
    shell = add_mat('Ceramic plates', (.78,.79,.70), .13,.34,grain=90)
    mica = add_mat('Mica insulation', (.75,.315,.055),.84,.30,grain=11)
    foam = add_mat('Grey insulation', (.36,.41,.42),.72,.42,grain=19)
    metal = add_mat('Nickel hinges', (.56,.61,.66),.82,.21)
    tube = add_mat('Hydraulic tube',(.16,.18,.21),.82,.22)
    ink = add_mat('Basalt composite',(.022,.028,.030),.28,.32,grain=74)
    red = add_mat('Vermilion paint',(.85,.074,.022),.42,.25)
    glass = add_mat('Sealed optics',(.013,.079,.12),.76,.083)
    lamp = add_mat('Beacon',(.50,.90,1),.23,.20,5)
    fire = add_mat('Landing hazard', (1,.042,.005),.1,.15,4)
    gold = add_mat('Survey marks',(1,.64,.04),.17,.23,1.3)
    # Piston and triangular braces at each pad. The front and rear
    # joints spread in depth but align horizontally in the game view.
    for i in [-1,1]:
        for j in [-1,1]:
            pos = Vector((i*1.36,j*.70,.112))
            foot = (pos.x,pos.y,.049)
            drum(foot,.224,.098,metal,top=.172)
            drum((pos.x,pos.y,.008),.217,.026,ink)
            drum((pos.x,pos.y,.12),.075,.075,red)
            shoulder = Vector((.676*i,.43*j,1.083))
            along(pos,shoulder,.042,metal)
            along(pos.lerp(shoulder,.334),shoulder,.064,shell)
            along(pos.lerp(shoulder,.45),pos.lerp(shoulder,.56),.067,red)
            along(pos.lerp(shoulder,.66),pos.lerp(shoulder,.75),.067,ink)
            along(pos.lerp(shoulder,.29),(.418*i,.22*j,.63),.028,metal)
            along(pos.lerp(shoulder,.33),(.628*i,.028*j,.789),.023,tube)
            oval(shoulder,(.097,.097,.097),tube)
    drum((0,0,.467),.247,.38,tube,.151)
    for k in range(7):
        drum((0,0,.303+k*.042),.251-k*.010,.016,metal if k==1 else ink)
    drum((0,0,.73),.663,.21,mica,.766,12)
    drum((0,0,.815),.81,.06,tube,sides=12)
    drum((0,0,1.017),.78,.348,mica,sides=12)
    drum((0,0,1.215),.84,.067,metal,sides=12)
    for k in range(12):
        a = k*pi/6
        along((.78*sin(a),.78*cos(a),.79),(.78*sin(a),.78*cos(a),1.25),.025,tube)
        if k%3:
            box((.767*sin(a+pi/12),.767*cos(a+pi/12),1.022),(.31,.059,.239),shell if k%2 else ink,.023,-(a+pi/12))
            box((.802*sin(a+pi/12),.802*cos(a+pi/12),1.022),(.16,.024,.047),red if k%2 else gold,.006,-(a+pi/12))
    drum((0,0,1.314),.674,.144,ink,sides=16)
    drum((0,0,1.472),.72,.214,shell,.681,16)
    drum((0,0,1.56),.71,.053,red,sides=16)
    drum((0,0,1.866),.674,.57,shell,.471,16)
    drum((0,0,2.184),.505,.094,tube,sides=16)
    drum((0,0,2.245),.416,.062,shell,sides=16)
    # A two-light blue observation blister, recessed in a ceramic hood.
    oval((0,-.441,1.892),(.581,.303,.305),ink)
    oval((0,-.50,1.898),(.532,.289,.247),metal)
    oval((0,-.548,1.892),(.493,.27,.214),glass)
    along((0,-.676,2.080),(0,-.821,1.716),.023,shell)
    box((0,-.70,1.466),(.539,.041,.088),ink)
    for k in range(7):
        box((-.18+k*.06,-.725,1.468),(.031,.01,.038),lamp if k<4 else red,.002)
    for i in [-1,1]:
        oval((i*.82,.027,1.417),(.234,.298,.365),foam)
        drum((i*.82,.027,1.43),.272,.315,shell,sides=16)
        drum((i*.82,.027,1.48),.275,.066,red,sides=16)
        drum((i*.82,.027,1.23),.24,.113,ink,sides=16)
        box((i*.778,-.279,1.563),(.226,.283,.216),tube)
        along((i*.766,-.264,1.559),(i*.766,-.422,1.559),.075,metal)
        along((i*.766,-.415,1.559),(i*.766,-.43,1.559),.054,lamp)
        along((i*.98,.028,1.305),(i*1.176,.028,1.305),.061,tube,.122)
        along((i*1.177,.028,1.305),(i*1.18,.028,1.305),.091,ink)
        for h in range(5):
            box((i*.847,-.746,.96+h*.057),(.112,.04,.019),metal,.004)
        box((i*.492,-.315,1.987),(.18,.121,.113),red)
    along((-.217,.068,2.263),(-.217,.068,2.85),.022,tube)
    along((-.217,.068,2.796),(-.217,.068,2.891),.035,fire)
    along((.18,.08,2.23),(.3,.08,2.41),.043,tube)
    along((.21,.08,2.397),(.44,.08,2.606),.056,shell,.217)
    along((.44,.08,2.606),(.538,.08,2.703),.015,ink)
    oval((.55,.08,2.718),(.024,.024,.024),mica)
    along((-.557,.11,1.84),(-.893,.072,2.321),.031,shell)
    box((-.907,.072,2.362),(.121,.133,.119),ink)
    box((-.907,-.002,2.362),(.09,.039,.08),lamp)
    camera((.21,-13,3.737),(0,0,1.387),3.49,1024,1024)
    light('Hard sun',(-4.42,-3.39,5.3),(0,0,1.45),1480,1.34,(1,.873,.64))
    light('Crescent rim',(2.4,2.3,1.77),(0,0,1.34),1123,1.75,(.41,.63,1))
    light('Cabin softbox',(1.1,-3.27,3.62),(0,0,1.5),159,1.26,(.8,.89,1))
    save('Ornis')
if not what or 'boat' in what:
    vehicle()

def ridge():
    # Range coordinates are in metres, including the dish and pressure vessels.
    for obj in sc.objects:
        obj.hide_render = True
    rng = random.Random(9054)
    noise.seed_set(947)
    regolith = add_mat('Brecciated rock',(.217,.221,.214),.064,.87,grain=350)
    tree = regolith.node_tree
    tone = tree.nodes.new('ShaderNodeTexNoise')
    tone.inputs['Scale'].default_value = 22
    tone.inputs['Detail'].default_value = 10
    tone.inputs['Roughness'].default_value = .64
    rock = tree.nodes.new('ShaderNodeValToRGB')
    rock.color_ramp.elements[0].position=.262
    rock.color_ramp.elements[0].color=(.035,.037,.041,1)
    rock.color_ramp.elements[1].position=.755
    rock.color_ramp.elements[1].color=(.519,.480,.411,1)
    tree.links.new(tone.outputs['Fac'],rock.inputs['Fac'])
    tree.links.new(rock.outputs[0],tree.nodes['Principled BSDF'].inputs['Base Color'])
    seed = rng.uniform(-20,20)
    craters = [(-8,4,5.4),(-4.3,5.1,.7),(6.1,-.3,2.1),(10,15,4.7),(-14,28,2.8),(-22,18,3.8),(1.2,15,2.65)]
    for _ in range(32):
        craters.append((rng.uniform(-26,26),rng.uniform(-5,25),rng.uniform(.24,1.56)))
    def sq(a):return a*a
    def mountain(x,y):
        v=Vector((x*.083,(y-19)*.072,seed))
        d=noise.fractal(v,1.03,2.05,7)
        m=noise.ridged_multi_fractal(v*.63,.97,2.03,7,1.,2.)
        slope = (1.3+6.6*math.exp(-sq((y-53)/10))+
                2.4*math.exp(-sq((y-19)/6)))
        h=-.43+slope*(.31+.52*m+.42*d)+max(0.,y-36)*.066
        h+=noise.noise(v*12)*.061
        for a,b,r in craters:
            if abs(y-b)>1.67*r or abs(x-a)>1.67*r:continue
            u=math.sqrt(sq(x-a)+sq(y-b))/r
            h+=r*(.141*math.exp(-sq((u-1.)/.22))-.285*max(0,1-sq(u)))
        return h
    width, length = 840, 620
    vertices=[]
    for j in range(length+1):
        y=-13+j*88/length
        for i in range(width+1):
            x=(i/width-.5)*(y+42)*1.12
            vertices.append((x,y,mountain(x,y)))
    stride=width+1
    faces=[(i,i+1,i+stride+1,i+stride) for j in range(length)
           for i in range(j*stride,j*stride+width)]
    mesh=bpy.data.meshes.new('Ejecta ridge')
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    ground=bpy.data.objects.new('Skeld basin',mesh)
    sc.collection.objects.link(ground)
    finish(ground, regolith, smooth=True)
    del vertices, faces
    rockmat=add_mat('Basalt',(.081,.085,.092),.03,.86,grain=140)
    # A single combined rubble layer avoids thousands of render objects.
    verts=[]; fs=[]
    for n in range(4400):
        y=rng.uniform(-7.3,28.5)
        x=rng.uniform(-.45,.45)*(y+39)
        z=mountain(x,y)
        scale=.017+.25*rng.random()**7
        idx=len(verts)
        for k in range(5):
            a=k*2*pi/5
            v=scale*rng.uniform(.64,1.14)
            verts.append((x+v*sin(a),y+v*cos(a),z-scale*.19))
            verts.append((x+v*.78*sin(a),y+v*.6*cos(a),z+scale*rng.uniform(.2,.8)))
        for k in range(0,10,2):
            end=(k+2)%10
            fs.append((idx+k,idx+k+1,idx+end+1,idx+end))
        fs.append(tuple(idx+i for i in [9,7,5,3,1]))
    m=bpy.data.meshes.new('Debris')
    m.from_pydata(verts,[],fs)
    m.update()
    debris=bpy.data.objects.new('Rubble',m)
    sc.collection.objects.link(debris)
    finish(debris,rockmat)
    white=add_mat('Pressure shell',(.69,.60,.47),.23,.52)
    strut=add_mat('Truss',(.124,.156,.198),.72,.47)
    orange=add_mat('Pressure door',(.81,.106,.046),.18,.40)
    lit=add_mat('Window', (1,.62,.234),.15,.22,6)
    beacon=add_mat('Relay', (1,.04,.015),0,.1,10)
    # Remote station. Keep the near landing area free of architecture.
    for k in [-1,0,1]:
        x,y=12.4+k*1.52,18+k*.36
        z=mountain(x,y)
        if k==0:
            mast=Vector((x,y,z+1.44))
            drum(mast,.28,3.26,strut,sides=8)
            drum((x,y,z+3.1),.47,.15,white,sides=16)
            along((x,y,z+3.09),(x-.181,y,z+3.94),.088,orange)
            along((x+.08,y,z+3.59),(x-.51,y,z+4.14),.12,white,.862,36)
            along((x-.51,y,z+4.14),(x-.93,y,z+4.55),.024,strut)
            oval((x-.94,y,z+4.56),(.056,.05,.058),beacon)
            for h in range(6):
                drum((x,y,z+.45*h),.30,.105,white)
        else:
            box((x,y,z-.19),(1.44,1.21,.8),strut)
            box((x,y,z+.553),(1.38,1.15,.788),white,.162)
            box((x+.36,y-.558,z+.53),(.248,.104,.617),orange)
            for i in range(6):
                box((x-.554+i*.134,y-.593,z+.64),(.08,.051,.172),lit)
            for i in range(3):
                box((x-.47+i*.494,y,z+1.03),(.13,1.04,.136),strut)
            for j in [-1,1]:
                along((x+.52*j,y,z+.38),(x+.52*j,y,z-1.11),.073,white)
    for k in range(16):
        a=k/15
        x=6+14*a+.68*math.cos(10*a)
        y=5+23*a
        z=mountain(x,y)
        drum((x,y,z+.079),.024,.265,white,sides=6)
        oval((x,y,z+.232),(.045,.044,.038),lit)
    # A cold clouded companion. Its terminator comes from the same
    # low grazing sun that projects all of the crater shadows.
    planet=add_mat('Stratosphere',(.29,.50,.53),.0,.62)
    tree=planet.node_tree
    sky=tree.nodes.new('ShaderNodeTexNoise')
    sky.inputs['Scale'].default_value=3.27
    sky.inputs['Detail'].default_value=10
    sky.inputs['Roughness'].default_value=.67
    sky.inputs['Distortion'].default_value=1.88
    uv=tree.nodes.new('ShaderNodeTexCoord')
    bands=tree.nodes.new('ShaderNodeMapping')
    bands.inputs['Scale'].default_value=(.67,1.,2.8)
    bands.inputs['Rotation'].default_value=(.08,.31,0)
    tree.links.new(uv.outputs['Generated'],bands.inputs['Vector'])
    tree.links.new(bands.outputs['Vector'],sky.inputs['Vector'])
    remap=tree.nodes.new('ShaderNodeValToRGB')
    ramp=remap.color_ramp
    ramp.elements[0].position=.273
    ramp.elements[0].color=(.023,.089,.147,1)
    ramp.elements[1].position=.625
    ramp.elements[1].color=(.85,.94,.88,1)
    for pos,c in [(.366,(.07,.23,.337)),(.43,(.1,.318,.363)),(.497,(.2,.39,.45)),(.553,(.39,.59,.65))]:
        ramp.elements.new(pos).color=(*c,1)
    tree.links.new(sky.outputs['Fac'],remap.inputs['Fac'])
    tree.links.new(remap.outputs[0],tree.nodes['Principled BSDF'].inputs['Base Color'])
    fres=tree.nodes.new('ShaderNodeLayerWeight')
    fres.inputs['Blend'].default_value=.205
    edge=tree.nodes.new('ShaderNodeValToRGB')
    edge.color_ramp.elements[0].position=.515
    edge.color_ramp.elements[0].color=(0,0,0,1)
    edge.color_ramp.elements[1].position=.97
    edge.color_ramp.elements[1].color=(.37,.68,.93,1)
    tree.links.new(fres.outputs['Fresnel'],edge.inputs['Fac'])
    tree.links.new(edge.outputs[0],tree.nodes['Principled BSDF'].inputs['Emission Color'])
    tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.85
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=22,location=(53,210,27))
    finish(bpy.context.object,planet,smooth=True)
    light('Low sun',(-30,13,7.96),(0,0,0),6.55,.02,(1,.86,.66),'SUN')
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.165
    camera((0,-39,8),(0,1,7),None,2304,1152)
    sc.cycles.samples=10
    save('Ridge')
def locations():
    # Re-light and move the camera around the same surveyed valley so
    # a ridge seen on the return flight can be recognised from the ground.
    star = bpy.data.objects['Low sun']
    body = bpy.data.objects['Stratosphere']
    dark = sc.world.node_tree.nodes['Background']
    definitions = [
        ('Basin', (-8,-23,6.35), (-4,17,5.1), (35,18,14), (.73,.88,1), (-19,182,32), .72, .258),
        ('Eclipse', (-10,-7,7.2), (-10,29,6.24), (-2,31,9), (.96,.57,.37), (-36,190,21), 1.26, .24),
        ('Outpost', (11,-27,6.65), (10.4,6,5.82), (-24,-17,9), (1,.82,.59), (79,288,34), .72, .135),
        ('Glacier', (7,-28,6.76), (6.2,0,6.8), (31,23,4), (.58,.72,1), (-39,201,23), 1.87, .31),
    ]
    for name,p,aim,source,colour,centre,size,level in definitions:
        if what and 'variants' not in what and name.lower() not in what:
            continue
        camera(p,aim,None,2304,1152)
        body.location=centre
        body.scale=(size,)*3
        star.rotation_euler=(-Vector(source)).to_track_quat('-Z','Y').to_euler()
        star.data.color=colour
        star.data.energy=5.75
        dark.inputs['Strength'].default_value=level
        if name=='Glacier':
            mat=bpy.data.materials['Brecciated rock']
            rock=next(n for n in mat.node_tree.nodes if n.type=='VALTORGB')
            rock.color_ramp.elements[0].color=(.043,.056,.11,1)
            rock.color_ramp.elements[1].color=(.63,.88,.92,1)
            mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.31
        if name=='Outpost':
            cell=add_mat('PV',(.026,.06,.12),.51,.22)
            white=bpy.data.materials['Pressure shell']
            silver=bpy.data.materials['Truss']
            amber=bpy.data.materials['Window']
            for i in range(3):
                x,y=17+1.79*i,14.4+i*.5
                drum((x,y,1.64),.065,5.35,silver)
                box((x,y,4.35),(1.72,.094,1.02),white)
                for k in range(6):
                    for j in range(3):
                        box((x-.68+k*.277,y-.058,4.04+j*.31),(.26,.021,.294),cell,.002)
                oval((x-.81,y,4.95),(.031,.035,.038),amber)
        dest=target/(name+'.png')
        assert not dest.exists(), 'Choose a new output directory'
        sc.render.filepath=str(dest)
        bpy.ops.render.render(write_still=True)

if not what or any(item != 'boat' for item in what):
    ridge()
    locations()
