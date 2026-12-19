"""Blue hour on the viaduct. Build the landing artwork from the actual Snowline car.

Blender 5.3 with factory settings. The command at the bottom accepts the source
line47.blend, an output filename, a width in pixels and a Cycles sample count.
The file is linked into a fresh scene in memory. The game asset is never saved.
"""
import bpy
import sys
import math
import random
from math import cos, sin, tau
from mathutils import Vector
from pathlib import Path
from collections import defaultdict


def rgb(code):
    def channel(x):
        c = int(x, 16) / 255
        return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(channel(code[i:i+2]) for i in [0, 2, 4])


def surface(code, shine=0, metal=0, rough=.53):
    m = bpy.data.materials.new('47 · ' + code)
    if m.node_tree is None:
        m.use_nodes = True
    c = (*rgb(code), 1)
    m.diffuse_color = c
    s = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    s.inputs['Base Color'].default_value = c
    s.inputs['Metallic'].default_value = metal
    s.inputs['Roughness'].default_value = rough
    if shine:
        s.inputs['Emission Color'].default_value = c
        s.inputs['Emission Strength'].default_value = shine
    return m


class Shapes:
    def __init__(self):
        self.by = defaultdict(lambda: ([], []))

    def face(self, mat, points):
        verts, faces = self.by[mat]
        faces.append(list(range(len(verts), len(verts)+len(points))))
        verts.extend(points)

    def extrusion(self, mat, lo, hi):
        verts, faces = self.by[mat]
        start, n = len(verts), len(lo)
        verts.extend(lo)
        verts.extend(hi)
        faces.append([start+i for i in reversed(range(n))])
        faces.append([start+n+i for i in range(n)])
        for i in range(n):
            a, b = start+i, start+(i+1)%n
            faces.append([a,b,b+n,a+n])

    def box(self, mat, x, y, z, w, l, h):
        self.extrusion(mat, *[[(x+dx*w/2,y+dy*l/2,z+dz*h/2) for dx,dy in
            ((-1,-1),(1,-1),(1,1),(-1,1))] for dz in (-1,1)])

    def post(self, mat, a, b, radius, length=8, taper=1):
        a,b = Vector(a),Vector(b)
        w = (b-a).normalized()
        u = w.orthogonal().normalized()
        v = w.cross(u)
        ring = [(cos(i*tau/length)*u+sin(i*tau/length)*v)*radius for i in range(length)]
        self.extrusion(mat, [a+d for d in ring], [b+d*taper for d in ring])

    def finish(self, scene, label):
        for i,(mat,(v,f)) in enumerate(self.by.items()):
            mesh = bpy.data.meshes.new(f'{label} {i}')
            mesh.from_pydata(v,[],f)
            mesh.materials.append(mat)
            mesh.update()
            ob = bpy.data.objects.new(mesh.name, mesh)
            scene.collection.objects.link(ob)
        self.by.clear()


def lamp(scene, name, kind, energy, col, pos, radius, target=(0,0,1.5)):
    light = bpy.data.lights.new(name, kind)
    light.energy, light.color = energy, rgb(col)
    if kind == 'AREA':
        light.size = radius
    else:
        light.shadow_soft_size = radius
    ob = bpy.data.objects.new(name,light)
    scene.collection.objects.link(ob)
    ob.location = pos
    ob.rotation_euler = (Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    return ob


def photography(scene, width, samples):
    try:
        scene.render.engine = 'CYCLES'
    except TypeError as e:
        raise RuntimeError('Cycles is required') from e
    prefs = bpy.context.preferences.addons['cycles'].preferences
    if any('OptiX' in item[1] for item in prefs.get_device_types(bpy.context)):
        prefs.compute_device_type = next(item[0] for item in prefs.get_device_types(bpy.context) if 'OptiX' in item[1])
        prefs.refresh_devices()
        if any(d.use and d.type == prefs.compute_device_type for d in prefs.devices):
            scene.cycles.device = 'GPU'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width*13/32)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.quality = 92
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = bpy.data.worlds.new('After sunset')
    scene.world.color = (.042,.065,.185)
    cam = bpy.data.objects.new("Camera at the abutment", bpy.data.cameras.new("Postcard"))
    scene.collection.objects.link(cam)
    cam.data.lens = 29
    cam.data.shift_x = -.244
    cam.data.shift_y = .021
    cam.data.clip_end = 1000
    cam.location = (-15, 15, 5.15)
    cam.rotation_euler = (Vector((0,0,1.45))-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.camera = cam
    lamp(scene,'Sun behind the pass','AREA',3250,'ff9c51',(4,5,7.2),5)
    lamp(scene,'Near bank','AREA',780,'a7b5ff',(-5,9,7),7)
    lamp(scene,'Open sky','AREA',2920,'93acff',(-5,-6,9),9)
    lamp(scene,'Red reflector','AREA',200,'ff6558',(-7,-3,1),4)
    for x in [-.764,.764]:
        lamp(scene,'Headlight','POINT',60,'ffe396',(x,5.91,1.215),.20)
    lamp(scene,'Hot rails','AREA',270,'ffb751',(0,6.43,.83),1.25,(0,9,-.15))
    # Keep bright, localised light around the lit windows and star points.
    comp = bpy.data.node_groups.new('Window bloom','CompositorNodeTree')
    scene.compositing_node_group = comp
    comp.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    renders = comp.nodes.new('CompositorNodeRLayers')
    renders.scene = scene
    glow = comp.nodes.new('CompositorNodeGlare')
    glow.inputs['Type'].default_value = 'Fog Glow'
    glow.inputs['Size'].default_value = .35
    glow.inputs['Strength'].default_value = .66
    glow.inputs['Threshold'].default_value = 1.37
    end = comp.nodes.new('NodeGroupOutput')
    comp.links.new(renders.outputs['Image'],glow.inputs['Image'])
    comp.links.new(glow.outputs[0],end.inputs[0])
    return cam


def road(scene, r):
    s = Shapes()
    steel, sleeper, iron = surface('364771',0,.66), surface('68443c'), surface('1b2545',0,.26)
    lining, rail = surface('bf7045',0,.65),surface('cbd1db',0,.82,.22)
    snow,below = surface('e8f4ff'),surface('566798')
    s.box(iron,0,-13,-.7,3.8,62,.84)
    s.box(below,0,-13,-.395,3.99,62,.205)
    s.box(snow,0,-13,-.263,3.8,62,.2)
    for side in (-1,1):
        x = side*1.854
        for z,w,h,mat in [(-.951,.23,.17,iron),(-.58,.184,.40,steel),(-.33,.25,.06,iron),
                          (-.2,.36,.081,snow),(-.67,.228,.029,lining)]:
            s.box(mat,x,-13,z,w,62,h)
        for z,w,h,mat in [(-.138,.19,.034,iron),(-.09,.064,.071,steel),(-.024,.13,.048,rail)]:
            s.box(mat,side*.717,-13,z,w,62,h)
        s.box(iron,x,-13,.252,.047,62,.037)
        s.box(iron,x,-13,.719,.067,62,.061)
        s.box(snow,x,-13,.761,.077,62,.031)
        for i in range(-27,12):
            y=1.48*i+.38
            s.box(iron,x,y,.245,.066,.071,1.05)
            s.box(steel,x,y,-.08,.111,.124,.23)
            s.box(lining,x,y,.686,.108,.107,.079)
            s.box(snow,x,y,.789,.115,.132,.068)
            s.box(iron,x+side*.12,y,-.611,.136,.111,.668)
            s.post(steel,(x,y,-1.03),(x,y+1.48,-2.36),.061,5)
            s.post(steel,(x,y+1.48,-1.02),(x,y,-2.36),.061,5)
            s.box(iron,x,y,-2.39,.153,2.41,.138)
    for i in range(-70,31):
        y = i*.58
        s.box(sleeper,0,y,-.19,2.46,.232,.118)
        for x in (-.87,.87):
            s.box(iron,x,y,-.119,.12,.134,.071)
        for x in (-1.35,1.35):
            s.box(snow,x,y,-.147,.442,.60,r.uniform(.055,.185))
        if i%10==0:
            s.box(iron,0,y,-3.91,3.42,.84,5.86)
            for x in (-1.84,1.84):
                s.box(steel,x,y,-3.431,.25,.42,4.87)
    for y in range(-39,12,10):
        side = 1 if y > -5 else -1
        if y>-5: continue
        x=2.026*side
        s.post(steel,(x,y,-1.11),(x,y,5.74),.105,9,.58)
        s.post(iron,(x,y,5.32),(-side*.628,y,5.32),.041)
        s.post(iron,(x,y,4.17),(.63*side,y,5.32),.028)
        s.post(steel,(0,y,5.34),(0,y,4.66),.027)
        s.post(snow,(x,y,5.78),(x,y,5.84),.094,7,.6)
        for z in (-.68,.125,1.32,1.53,4.43,5.32):
            s.post(lining,(x,y,z),(x,y,z+.065),.114)
    for z in (4.675,):
        s.post(iron,(0,-50,z),(0,19,z),.014)
    for y in range(-42,-9,4):
        s.post(iron,(0,y,4.675),(0,y,5.4),.009)
    s.post(iron,(0,-50,5.4),(0,-9,5.4),.014)
    s.finish(scene,'Bridge')


def sky(scene, cam, r):
    # A perspective theatre. Each ridge is a separate, faceted cutout with a
    # hand-set irregular skyline. Coordinates are fractions of the camera gate.
    camrot = cam.rotation_euler.to_quaternion()
    spread = 36/cam.data.lens
    def gate(u,v,d):
        return cam.location+camrot@Vector(((u-.5+cam.data.shift_x)*d*spread,
                      ((.5-v)*13/32+cam.data.shift_y)*d*spread, -d))
    # Vertex-painted, unlit scenery does not tint the physically lit foreground.
    mat = bpy.data.materials.new("Paint · alpine twilight")
    if mat.node_tree is None:
        mat.use_nodes = True
    tree=mat.node_tree
    output = next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
    shader=tree.nodes.new('ShaderNodeEmission')
    paint=tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name='Atmosphere'
    tree.links.new(paint.outputs['Color'],shader.inputs['Color'])
    tree.links.new(shader.outputs[0],output.inputs['Surface'])
    quads=[]
    def polygon(d, pts, colours, boost=1.0):
        if isinstance(colours,str): colours=[colours]*len(pts)
        d -= (len(quads) % 512) * .00012
        quads.append(([gate(u,v,d) for u,v in pts],
                      [tuple(val*boost for val in rgb(c))+(1,) for c in colours]))
    def disc(d, u,v, h, col, boost, n=14):
        polygon(d,[(u+h*13/32*cos(tau*i/n),v+h*sin(tau*i/n)) for i in range(n)],col,boost)
    def finish(label):
        verts,faces,cols=[],[],[]
        for vs,cs in quads:
            faces.append(list(range(len(verts),len(verts)+len(vs))))
            verts.extend(vs)
            cols.extend(cs)
        mesh = bpy.data.meshes.new(label)
        mesh.from_pydata(verts,[],faces)
        layer = mesh.color_attributes.new(name='Atmosphere',type='FLOAT_COLOR',domain='POINT')
        layer.data.foreach_set('color',[v for c in cols for v in c])
        mesh.materials.append(mat)
        mesh.update()
        ob=bpy.data.objects.new(label,mesh)
        scene.collection.objects.link(ob)
        for what in ['shadow','diffuse','glossy','transmission','volume_scatter']:
            setattr(ob,'visible_'+what,False)
        quads.clear()

    stops=[(-.1,'0d0e35'),(.10,'322d73'),(.22,'8d579b'),(.32,'ee7082'),
           (.42,'ffae54'),(.50,'ffdd98'),(.70,'664684'),(1.1,'201a37')]
    for (a,ac),(b,bc) in zip(stops,stops[1:]):
        polygon(375,[(-.2,a),(1.2,a),(1.2,b),(-.2,b)],[ac,ac,bc,bc],1.28)
    for i in range(285):
        u, v = r.random(), r.uniform(-.05,.29)
        h = r.uniform(.00045,.00148)*(1.36-2.27*v)
        if i%21==0: h*=1.8
        disc(360,u,v,h,'f3f5ff',r.uniform(.7,3.11),6)
        if i%21==0:
            for a,b in [(h*3,h*.17),(h*.17,h*3.4)]:
                polygon(359,[(u-a*.406,v),(u,v-b),(u+a*.406,v),(u,v+b)],'f8f6ff',1.8)
    # A thin crescent above the pass.
    u,v,h=.555,.115,.055
    for i in range(48):
        points=[]
        for t,offset in [(i/48,0),((i+1)/48,0),((i+1)/48,.50),(i/48,.50)]:
            a = (.06+t*.98)*math.pi
            x = h*cos(a)
            y = h*(sin(a)-offset*sin(t*math.pi))
            points.append((u+(x*.79+y*.61)*.40625,v+y*.79-x*.61))
        polygon(358,points,'ffdf98',3.65)
    for i in range(42):
        u,v = r.uniform(.12,1),r.uniform(.19,.433)
        length,h = r.uniform(.018,.155),r.uniform(.003,.018)
        pts=[(u,v),(u+.28*length,v-h*.37),(u+.50*length,v-h),(u+.76*length,v-h*.65),(u+length,v)]
        c = 'ec89ac' if v>.298 else '827ac3'
        polygon(330-i,pts,c,1.0)
        polygon(329.9-i,[pts[0],pts[-1],(u+.54*length,v+h*.25)],'ffae91' if v>.29 else 'd68ebc',1.36)
    finish('Night sky')
    ranges=[
    (281,[(0,.38),(.14,.28),(.32,.43),(.36,.34),(.4,.365),(.454,.236),(.474,.275),(.508,.217),(.582,.404),(.631,.284),(.657,.244),(.688,.304),(.71,.236),(.734,.271),(.845,.158),(.872,.321),(.89,.227),(.914,.31),(.942,.18),(1.06,.375)],
         ['645aa5','9479bc','ff9a87','ffd59a','cc7d92']),
    (223,[(0,.25),(.19,.38),(.279,.231),(.362,.355),(.401,.318),(.483,.509),(.527,.368),(.558,.417),(.601,.33),(.627,.419),(.698,.45),(.769,.296),(.811,.41),(.842,.326),(.913,.41),(.963,.276),(1.04,.42)],
         ['4c468c','7659a2','b788bf','ffb191','9770a2']),
    (169,[(0,.28),(.1,.45),(.25,.33),(.33,.56),(.407,.432),(.478,.554),(.533,.622),(.581,.492),(.66,.62),(.755,.457),(.788,.433),(.877,.56),(.94,.39),(1.04,.26)],
         ['373878','4e498b','8576b1','eb8e92','65508b'])]
    for k,(dist,outline,sw) in enumerate(ranges):
        prev=None
        for (u0,v0),(u1,v1) in zip(outline,outline[1:]):
            n=max(1,int((u1-u0)*85))
            for j in range(n+1):
                if prev and not j: continue
                mix=j/n
                x=u0+mix*(u1-u0)
                y=v0+mix*(v1-v0)+(r.uniform(-.012,.013) if j not in (0,n) else 0)
                a=(x,y)
                b=(x+r.uniform(-.029,-.014),y+r.uniform(.058,.136))
                c=(x+r.uniform(-.094,-.046),.69+.043*k+r.uniform(-.067,.064))
                if prev:
                    p,q,m=prev
                    col=sw[3 if a[1]<p[1] else 2]
                    polygon(dist+2,[a,p,(p[0],.99),(a[0],.99)],sw[1])
                    polygon(dist,[a,p,q],col if r.random()<.78 else sw[1])
                    polygon(dist,[a,q,b],sw[2 if r.random()<.54 else 1])
                    polygon(dist,[b,q,m],[sw[0],sw[1],sw[4]])
                    polygon(dist,[b,m,c],[sw[1] if r.random()<.35 else sw[0],sw[4],sw[4]])
                    polygon(dist,[m,c,(c[0],1.16),(m[0],1.16)],sw[4])
                prev=(a,b,c)
        finish('Pass '+str(k+1))
    # The summit is recognisable from the last station. The cupola is built
    # from narrow ribs to keep a curved silhouette even at small sizes.
    def place(x,y,w,h,colour,d=77,power=1):
        polygon(d,[(x,y),(x+w,y),(x+w,y+h),(x,y+h)],colour,power)
    u,v=.488,.506
    polygon(83,[(u-.138,v+.150),(u-.045,v+.015),(u,v-.011),(u+.026,v-.012),
              (u+.065,v+.074),(u+.102,v+.22),(u-.012,v+.37),(u-.18,v+.29)],
              ['222b65','453e83','624e8c','655b93','3a376c','25305d','222553','243066'])
    for j in range(72):
        x=u-.091+j*.00215
        h=r.uniform(.01,.045)
        y=v+max(0,abs(x-u)-.024)*(2.1 if x>u else 1.4)+r.uniform(0,.01)
        if abs(x-u)>.027:
            polygon(80,[(x-.004,y),(x,y-h),(x+.004,y)],'2e326a')
    place(u-.027,v-.022,.061,.03,'34316a')
    place(u-.025,v-.029,.058,.007,'a189b4')
    place(u-.012,v-.075,.032,.054,['704270','3b3465','45386a','504677'])
    for j in range(6):
        place(u-.010+j*.0051,v-.055,.002,.013,'ffb555',76.8,2.4)
    for j in range(11):
        place(u-.024+j*.0053,v-.019,.003,.008,'ffba45',76.8,2.15 if j%3 else .95)
    place(u-.016,v-.076,.039,.009,'332554',76.4)
    place(u-.016,v-.081,.039,.005,'ffc67b',76.1)
    polygon(76,[(u+.003,v-.109),(u+.025,v-.145),(u+.03,v-.132),(u+.017,v-.091)],'59395f')
    polygon(75.9,[(u+.023,v-.145),(u+.026,v-.151),(u+.032,v-.134),(u+.028,v-.128)],'ffad53')
    for j in range(14):
        a,b=math.pi*j/14,math.pi*(j+1)/14
        point=lambda angle:(u+.003+.018*cos(angle),v-.081-.048*sin(angle))
        polygon(75,[(u+.003,v-.077),point(a),point(b)],['473767','665078','866282','ad7983','f69b6b','ffc76c','f8be68'][j//2])
    place(u+.002,v-.145,.001,.018,'66415d',74)
    disc(73,u+.002,v-.145,.0047,'ffb74c',7.4)
    # A trail of rooflines and the final climb of the footpath.
    for j in range(24):
        x=u-.061+.00215*j
        y=v+.145-.0048*j+.007*cos(.61*j)
        disc(72,x,y,.00143,'ffab31',2.55,5)
    houses=random.Random(9217)
    for j in range(9):
        x=u+houses.uniform(-.045,.027)
        y=v+.11+houses.uniform(-.023,.022)+.009*cos(117*x)
        place(x,y,.007,.012,'282046',71)
        polygon(70.9,[(x-.001,y),(x+.002,y-.007),(x+.008,y-.007),(x+.006,y)],'9892be')
        for k in range(2):
            place(x+.00087+k*.00294,y+.002,.0016,.0032,'ffae3f',70.8,2.1)
    finish('Observatory')
    # Distant spruce woods with two pools of village light.
    for i,(d,base,shade,rim,ht) in enumerate([(132,.546,'38417a','5a558e',.027),
                        (111,.645,'232e65','424777',.044),(86,.798,'121f49','232955',.091)]):
        last=None
        for j in range(200):
            x=j/193
            y=base+.087*sin(13*x+i*.71)+.03*cos(22*x+i*2.7)+r.uniform(-.005,.005)
            if last:
                a,b=last
                polygon(d,[(a,b),(x,y),(x,1.13),(a,1.13)],[shade,shade,rim,rim])
                for _ in range(4):
                    f=r.random()
                    u=a*(1-f)+x*f
                    v=b*(1-f)+y*f+.005
                    h=r.uniform(.16,1.14)*ht
                    polygon(d-.1-r.random(),[(u-.086*h,v),(u,v-h),(u+.086*h,v)],shade)
            last=(x,y)
        for j in range(54):
            u,v=r.choice([(.478,.729),(.522,.658),(.436,.697),(.392,.667)])
            x=r.normalvariate(u,.017)
            y=r.normalvariate(v,.011)+.012*sin(x*71)
            disc(d-2,x,y,r.uniform(.00062,.00197),r.choice(['ffa243','ffe27c','ffa33d']),2.15,4)
        finish('Valley '+str(i+1))

def forest(scene,cam,r):
    dark,dusk,ice,edge,bark = [surface(c) for c in ('0c2543','284363','c7e0f9','7c98ca','301f39')]
    s = Shapes()
    def tree(x,y,z,h,detail=True):
        s.post(bark,(x,y,z),(x,y,z+.84*h),h*.028,7,.2)
        for k in range(5 if detail else 3):
            deck = .116 + k*(.135 if detail else .226)
            radius = (.214-.175*deck)*r.uniform(.91,1.08)
            top = .987 if k == (4 if detail else 2) else deck+.32
            s.post(dark,(x,y,z+h*deck),(x,y,z+h*top),radius*h,8,.021)
            if detail:
                for j in range(12):
                    angle = .62*k+j*tau/12
                    v=Vector((cos(angle),sin(angle),0))
                    a=Vector((x,y,z+h*(deck+.168)))
                    b=Vector((x,y,z+h*(deck+r.uniform(-.053,.034))))+v*(radius*h*r.uniform(.88,1.14))
                    s.post(dusk,a,b,h*radius*.355,5,.396)
                    s.post(ice if k>1 else edge,a+Vector((0,0,.031*h)),
                         b+Vector((0,0,.032*h)),h*radius*.352,5,.328)
            s.post(ice if k>2 else edge,(x,y,z+h*(deck+.071)),
                   (x,y,z+h*(top+.03)),radius*h*.77,8,.026)

    for i in range(40):
        x=-r.uniform(9.9,19.5)
        y=r.uniform(-18,-5.7)
        z=-3+r.uniform(-2.51,.83)
        tree(x,y,z,r.uniform(3.1,10.4),i<12)
    for i in range(101):
        x=r.uniform(12.4,32.2)
        y=r.uniform(4.5,26.8)
        tree(x,y,-14+r.uniform(-2.1,2.1),r.uniform(3.2,12.76),i<9)
    for i in range(34):
        x=r.uniform(-6.8,-4.41)
        y=r.uniform(10.811,24.8)
        tree(x,y,-8.2,r.uniform(3.8,7.71),i<9)
    tree(-9.46,3.62,-4.18,10.18)
    tree(-7.3,1.35,-4.7,7.53)
    tree(-10.68,6.1,-3.9,4.26)
    tree(-9.1,7.4,-5.22,5.3)
    tree(-11.63,13.9,-4.7,8.4)
    s.finish(scene,'Pines')


def build(model,width=1280,samples=6):
    r=random.Random(4347)
    scene = bpy.data.scenes.new("Line 47 · winter crossing")
    if bpy.context.window:
        bpy.context.window.scene=scene
    cam = photography(scene,width,samples)
    with bpy.data.libraries.load(str(model), link=False) as (data, dest):
        dest.objects = [n for n in data.objects if n.startswith(('LeafA_','LeafB_','Cabin_'))]
    assert len(dest.objects) >= 20
    for ob in dest.objects:
        scene.collection.objects.link(ob)
        s=next(n for n in ob.data.materials[0].node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        col=ob.name.split('_')[1].split('.')[0]
        if col in ('Window','Toplight','Lamp','RedLamp'):
            s.inputs['Emission Strength'].default_value={'Window':2.38,'Toplight':3.3,'Lamp':13,'RedLamp':3}[col]
            if col=='Window':
                s.inputs['Emission Color'].default_value=(*rgb('ff9015'),1)
                s.inputs['Base Color'].default_value=(*rgb('911801'),1)
        if col=='Cherry':
            s.inputs['Base Color'].default_value=(*rgb('e12027'),1)
    sky(scene,cam,r)
    road(scene,r)
    forest(scene,cam,r)
    return scene


def render(model,out,width,samples):
    scene=build(Path(model).resolve(strict=True),int(width),int(samples))
    scene.render.filepath=str(Path(out).resolve())
    bpy.ops.render.render(write_still=True,scene=scene.name)
    print('POSTER',Path(out).stat().st_size)


if __name__ == '__main__':
    render(*sys.argv[sys.argv.index('--')+1:])
