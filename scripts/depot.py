"""Crate Trail / Lanovka. Build the original miniature railway assets.

blender --background --factory-startup --python scripts/depot.py -- art [classic lift pieces]
The output directory must be fresh. No user .blend file or external texture is read.
"""
from pathlib import Path
import math
import random
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
out = Path(argv[0])
out.mkdir(exist_ok=True, parents=True)
rng = random.Random(31981)
pi = math.pi
tilt = math.acos(7/8)
I = Matrix.Identity(4)
P = I
mats = {}
rgb = {}
batch = {}
world = None
objects = None
mx = 1

def hexcol(value):
    rgb = bytes.fromhex(value)
    return tuple(((v/255+0.055)/1.055)**2.4 for v in rgb) + (1.0,)

def paint(tag, color, rough=.78, metal=0, grain=None, glow=0):
    m = bpy.data.materials.new(tag)
    m.use_nodes = True
    tree = m.node_tree
    n = tree.nodes
    p = n.get('Principled BSDF')
    p.inputs['Base Color'].default_value = hexcol(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if glow:
        p.inputs['Emission Color'].default_value = hexcol(color)
        p.inputs['Emission Strength'].default_value = glow
    if grain:
        node = n.new('ShaderNodeTexNoise')
        node.inputs['Scale'].default_value = 4
        node.inputs['Detail'].default_value = 4
        node.inputs['Roughness'].default_value = .73
        node.inputs['Distortion'].default_value = .3
        vec = n.new('ShaderNodeTexCoord')
        mapping = n.new('ShaderNodeMapping')
        mapping.inputs['Scale'].default_value = (.61,8,2.1)
        ramp = n.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].position = .26
        ramp.color_ramp.elements[0].color = hexcol(grain)
        ramp.color_ramp.elements[1].position = .74
        ramp.color_ramp.elements[1].color = hexcol(color)
        bump = n.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .12
        bump.inputs['Distance'].default_value = .018
        def wire(a,b,c,d):
            tree.links.new(a.outputs[b],c.inputs[d])
        wire(vec,'Generated',mapping,'Vector')
        wire(mapping,'Vector',node,'Vector')
        wire(node,'Fac',ramp,'Fac')
        wire(node,'Fac',bump,'Height')
        wire(ramp,'Color',p,'Base Color')
        wire(bump,'Normal',p,'Normal')
    mats[tag] = m
    rgb[tag] = color

def point(x,y,z):
    return Matrix.Translation(Vector((x,y,z)))

def turn(x=0,y=0,z=0):
    return Euler((x,y,z)).to_matrix().to_4x4()

def scale(dx,dy,dz):
    return Matrix.Diagonal((dx,dy,dz,1))

def emit(name,data,material):
    obj = bpy.data.objects.new(name, data)
    objects.link(obj)
    if material:
        data.materials.append(mats[material])
    return obj

def mesh(key,create):
    if key in batch:
        return batch[key]
    b = bmesh.new()
    create(b)
    data = bpy.data.meshes.new(key[0])
    b.to_mesh(data)
    b.free()
    data.update()
    batch[key] = data
    return data

def segment(data, material, transform, smooth=False):
    first = len(data.materials)==0
    obj=emit(material,data,material if first else None)
    if first and smooth:
        for f in data.polygons: f.use_smooth=True
    obj.matrix_world=P@transform
    return obj

def box(x,y,z,dx,dy,dz,m,r=0,rot=(0,0,0)):
    # Bevel in physical units. Cache the rounded parts used in floorboards and roof tiles.
    if r>0:
        def make(b):
            bmesh.ops.create_cube(b,size=1)
            bmesh.ops.scale(b,verts=b.verts[:],vec=(dx,dy,dz))
            b.normal_update()
            bmesh.ops.bevel(b,geom=b.edges[:],offset=min(r,min(dx,dy,dz)*.48),segments=3,affect='EDGES')
            b.normal_update()
        d=mesh(('rounded',m,dx,dy,dz,r),make)
        return segment(d,m,point(x,y,z)@turn(*rot))
    d=mesh(('flat',m),lambda b:bmesh.ops.create_cube(b,size=1))
    return segment(d,m,point(x,y,z)@turn(*rot)@scale(dx,dy,dz))

def ball(x,y,z,dx,dy,dz,m,rot=(0,0,0),sub=2):
    d=mesh(('ball',m,sub),lambda b:bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1))
    return segment(d,m,point(x,y,z)@turn(*rot)@scale(dx,dy,dz),sub>1)

def tube(x,y,z,r,h,m,rot=(0,0,0),top=1,n=20):
    d=mesh(('tube',m,top,n),lambda b:bmesh.ops.create_cone(b,cap_ends=True,cap_tris=False,segments=n,radius1=1,radius2=top,depth=1))
    return segment(d,m,point(x,y,z)@turn(*rot)@scale(r,r,h))

def link(a,b,r,m):
    v=Vector(b)-Vector(a)
    d=mesh(('line',m),lambda bm:bmesh.ops.create_cone(bm,cap_ends=True,segments=12,radius1=1,radius2=1,depth=1))
    return segment(d,m,Matrix.Translation((Vector(a)+Vector(b))*.5)@v.to_track_quat('Z','Y').to_matrix().to_4x4()@scale(r,r,v.length))

def ring(x,y,z,r,h,m,width=.01,n=16):
    for j in range(n):
        def at(k):
            a=2*pi*k/n
            return (x+math.cos(a)*r,y+math.sin(a)*r,z+h)
        link(at(j),at(j+1),width,m)

def light(name,kind,loc,power,col,extent):
    source=bpy.data.lights.new(name,kind)
    source.energy=power
    source.color=col
    if kind=='SUN':
        source.angle=extent
    else:
        source.shape='DISK'
        source.size=extent
    lamp=emit(name,source,None)
    lamp.location=loc
    lamp.rotation_euler=Vector(loc).to_track_quat('Z','Y').to_euler()

def stage(name,size,w,transparent=False):
    global P,world,objects
    P=I
    world=bpy.data.scenes.new('Depot / '+name)
    objects=world.collection.objects
    world.world=bpy.data.worlds.new('Polar sky')
    world.world.use_nodes=True
    sky=world.world.node_tree.nodes.get('Background')
    sky.inputs['Color'].default_value=(.51,.64,.82,1)
    sky.inputs['Strength'].default_value=.58
    world.render.engine='CYCLES'
    prefs=bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type='OPTIX'
        prefs.get_devices()
        for d in prefs.devices: d.use=d.type=='OPTIX'
        if any(d.use for d in prefs.devices): world.cycles.device='GPU'
    except (TypeError,RuntimeError):
        pass
    world.cycles.samples=36
    world.cycles.use_denoising=True
    world.cycles.max_bounces=4
    world.render.film_transparent=transparent
    world.render.image_settings.file_format='PNG'
    world.render.image_settings.color_mode='RGBA' if transparent else 'RGB'
    world.render.resolution_x=w
    world.render.resolution_y=w*7//8
    world.render.resolution_percentage=100
    world.view_settings.view_transform='AgX'
    world.view_settings.look='AgX - Medium High Contrast'
    world.view_settings.exposure=.27
    cam=bpy.data.cameras.new(name)
    cam.type='ORTHO'
    cam.ortho_scale=size
    obj=emit('Rostrum',cam,None)
    obj.location=(0,-20*math.sin(tilt),20*math.cos(tilt))
    obj.rotation_euler=(tilt,0,0)
    world.camera=obj
    light('Winter sun','SUN',(-5,-4,9),3.1,(1,.84,.65),.23)
    light('Blue rim','AREA',(2,6,6),430,(.74,.87,1),6)

def draw(name):
    target=out/(name+'.png')
    if target.exists(): raise FileExistsError(target)
    world.render.filepath=str(target.resolve())
    bpy.ops.render.render(write_still=True,scene=world.name)
    if target.stat().st_size<2500: raise RuntimeError(target)
    print('Depot:',name,len(objects),'objects',target.stat().st_size,'bytes')

for t,c in {
    'coal':'232733','bolt':'383d44','umber':'57342a','honey':'ffd468','scarlet':'ec4125',
    'carmine':'992a22','garnet':'78201e','plum':'48232b','gold':'ffc446','cream':'fff1c4',
    'teal':'006775','lake':'1284a5','violet':'423769','jade':'2e9996','night':'15374e',
    'frost':'f0fdff','beard':'874832','bread':'c28050','rose':'e57955','skin':'f2bc86',
    'pine':'144743','needle':'287463','sprig':'589573','moss':'808b40','larch':'b1ad54',
    'ground':'254242','shale':'334957','granite':'657273','silica':'859690','dirty':'b4a78a',
    'foam':'afede2','river':'0b6076','deep':'0b445d','rapid':'20939d','glint':'72cfcb',
    'packing':'edc887','shade':'4e3229','tar':'2b353d','canvas':'dfac69','slate':'42535d'
}.items(): paint(t,c)
for key,tone,veins in [
    ('cedar','ab5428','662f24'),('nut','763821','412620'),('deck','e4a866','ad693e'),
    ('wax','cd8546','8f532f'),('maple','efad56','b96529'),('lime','e6b781','bc8253'),
    ('bark','754733','382927'),('blackwood','575449','312d2c'),('painted','147775','10434a'),
    ('sienna','bd3219','751c16'),('boxwood','ee8e31','a2411c'),('ash','a07d5a','6c482e')
]: paint(key,tone,.65,0,veins)
paint('shine','fff196',.35,0,None,1.9)
paint('bronze','e89b41',.34,.66)
paint('cap','b6bdc2',.4,.69)
paint('steel','47545b',.4,.66)

def trunk(x,y,z,s):
    global P
    save=P
    P=P@point(x,y,z)@scale(s,s,s)@turn(z=rng.random()*pi)
    tube(0,0,.24,.085,.48,'nut',top=.72,n=9)
    for j in range(3):
        h=.27+j*.29
        rad=.57-j*.115
        con=['pine','needle','sprig'][j]
        tube(0,0,h+.29,rad*.92,.66,con,top=.075,n=9)
        for k in range(8):
            a=pi*.25*k+j*.36
            l=rad*rng.uniform(.64,.83)
            ball(math.cos(a)*l, math.sin(a)*l,h+.066,l*.59,l*.32,.094,con,(0,.57,a),sub=1)
    P=save

def rock(x,y,z,s):
    for j in range(5):
        a=j*1.6
        size=(1-j*.135)*s
        ball(x+math.cos(a)*s*j*.28,y+math.sin(a)*s*j*.25,z+size*.26,size,.82*size,.86*size,
             ['shale','slate','granite','slate','silica'][j],(.2,.2,a),sub=1)

def tussock(x,y,z,s):
    for i in range(6):
        a=pi*i/3
        ball(x+s*math.cos(a)*.064,y+s*math.sin(a)*.064,z+s*.082,s*.042,s*.024,s*rng.uniform(.091,.157),
             rng.choice(['needle','sprig','moss','larch']),(0,.55,a),sub=1)

def depot(x,y,z,s,slate=False):
    global P
    before=P
    P=P@point(x,y,z)@scale(s,s,s)
    for i in range(6):
        box(0,0,.085+i*.13,1.67,.88,.13,'cedar' if i%2 else 'nut',.023)
        for sign in (-1,1):
            box(sign*.73,0,.085+i*.13,.13,1.05,.13,'nut' if i%2 else 'cedar',.021)
    for side in (-1,1):
        for j in range(3):
            box(side*.48+(j-1)*.124,-.452,.46,.106,.066,.266,'shine',.014)
        for k in (.27,.44,.63):
            box(side*.48,-.491,k,.46,.07,.044,'shade',.01)
        for k in (-1,1): box(side*.48+k*.236,-.485,.45,.055,.079,.428,'wax',.01)
    box(0,-.466,.34,.34,.068,.62,'painted',.012)
    box(0,-.522,.32,.231,.03,.43,'night',.006)
    ball(.087,-.542,.35,.046,.041,.046,'bronze')
    for sign in (-1,1):
        A=-sign*.51
        box(0,sign*.282,.92,1.99,.81,.116,'tar',.02,(A,0,0))
        for k in range(3):
            for j in range(11):
                box((j-5)*.177,sign*(.09+.227*k),1.146-k*.14,.173,.294,.047,
                    rng.choice(['slate','shale','slate'] if slate else ['sienna','carmine','sienna','cedar']),
                    .018,(A,0,0))
    tube(0,0,1.238,.073,2.025,'bronze' if slate else 'nut',(0,pi/2,0))
    box(-.49,.23,1.25,.25,.23,.55,'shale',.025)
    box(-.49,.23,1.56,.31,.29,.12,'granite',.026)
    box(-.49,.23,1.626,.205,.174,.02,'coal',.007)
    P=before

def palisade(x,y,s,angle):
    global P
    before=P
    P=P@point(x,y,.012)@turn(z=angle)@scale(s,s,s)
    for dx in (-.41,.41):
        box(dx,0,.16,.139,.129,.45,'nut',.024)
        box(dx,0,.397,.17,.158,.085,'wax',.022)
    for k in range(2):
        box(0,-.06,.08+.18*k,.983,.071,.129,'cedar',.018)
        for d in (-1,1): tube(d*.41,-.106,.084+.18*k,.023,.02,'steel',(pi/2,0,0),n=8)
    P=before

def river():
    box(0,0,-.495,1.33,9,.22,'river')
    for i in range(214):
        x=rng.uniform(-.524,.524)
        y=rng.uniform(-4.4,4.4)
        l=rng.uniform(.16,.91)
        ball(x,y,rng.uniform(-.416,-.39),rng.uniform(.016,.11),l,.036,
             rng.choice(['rapid','river','river','deep','rapid']),(0,0,rng.uniform(-.09,.09)),sub=1)
    for i in range(181):
        x=rng.uniform(-.49,.49)
        y=rng.uniform(-4.55,4.55)
        ball(x,y,-.365,rng.uniform(.006,.026),rng.uniform(.02,.175),.008,
             rng.choice(['glint','foam','rapid','rapid']),(0,0,rng.uniform(-.16,.16)),sub=1)
    for side in (-1,1):
        for j in range(26):
            rock(side*.546,(j-13)*.334,-.32,rng.uniform(.084,.177))

def square(x,y,lift=False):
    box(x,y,-.113,.999,.999,.142,'bark',.006)
    for k in range(4):
        wood=rng.choice(['lime','deck','lime','deck','wax','deck','lime'] if not lift else ['deck','wax','lime','deck','wax'])
        box(x,y-.361+k*.241,-.056,.969,.24,.113,wood,.017)
        for dx in (-.39,.39):
            if k in (0,3):
                tube(x+dx,y-.356+k*.237,.002,.023,.006,'ash',n=9)
                tube(x+dx,y-.355+k*.237,.006,.014,.006,'bronze',n=8)
        if rng.random()<.54:
            cell=rng.uniform(-.31,.31)
            ball(x+cell,y-.36+k*.24,.001,.052,.019,.0012,'ash')
            ball(x+cell,y-.36+k*.24,.002,.035,.01,.0012,'wax')

def railway(y,extent):
    for j in range(-14,15):
        box(j*.31,y,-.192,.165,.75,.098,'blackwood',.018)
    for off in (-.218,.218):
        box(0,y+off,-.088,extent,.069,.119,'steel',.015)
        box(0,y+off,-.022,extent,.075,.026,'cap',.009)

def logs(x,y,z,amount=4):
    for j in range(2):
        for q in range(amount-j):
            py=y+(q-(amount-j-1)/2)*.204
            pz=z+.094+j*.18
            tube(x,py,pz,.106,.93,'bark',(0,pi/2,0),n=10)
            for sign in (-1,1):
                tube(x+sign*.466,py,pz,.095,.01,'maple',(0,pi/2,0),n=12)
    for dx in (-.35,.35):
        box(x+dx,y,z+.38,.051,.2*(amount-1),.027,'steel',.009)
        for sign in (-1,1):box(x+dx,y+sign*.1*amount,z+.195,.052,.05,.403,'steel',.008,(sign*.212,0,0))

def landscape(lift):
    tag='lift' if lift else 'classic'
    stage(tag,8,1792)
    if lift:
        box(-2.51,0,-.43,4,9,.49,'ground')
        box(2.51,0,-.43,4,9,.49,'ground')
        river()
    else:
        box(0,0,-.47,9,9,.52,'ground')
    for i in range(160 if not lift else 131):
        x,y=rng.choice((-1,1))*rng.uniform(2.763 if not lift else 3.78,4.29),rng.uniform(-4.3,4.3)
        if rng.random()<.52:
            x,y=y,x
        if lift and abs(x)<.57:continue
        ball(x,y,-.22,.31,.25,.115,rng.choice(['pine','ground','needle','sprig']),(0,0,rng.random()*pi),sub=1)
        if i%3==0:tussock(x,y,-.134,.69)
        elif i%9==2:rock(x,y,-.11,.124)
    span=3 if lift else 2
    for x in range(-span,span+1):
        if lift and x==0: continue
        for y in range(-span,span+1):
            square(x,y,lift)
    for sign in (-1,1):
        d=span+.539
        for coord in range(-span,span+1):
            box(sign*d,coord,-.078,.12,.996,.165,'nut',.014)
            if lift and not coord: continue
            box(coord,sign*d,-.078,.996,.127,.165,'nut',.014)
            for dx in (-.454,.454):
                tube(coord+dx,sign*d,.012,.034,.027,'bronze',n=7)
            if not lift and coord!=0:
                palisade(sign*2.675,coord,.98,sign*pi/2)
    if not lift:
        railway(-3.23,9)
        depot(-.497,3.257,-.169,1.077)
        depot(1.188,3.18,-.147,.752,True)
        for x,y in [(-2.868,1.482),(2.936,.844),(3.262,-1.876),(-3.243,-1.61),(-1.847,3.376)]:
            logs(x,y,-.154,3)
        for x in (-3.46,-2.36,2.47):
            box(x,-3.23,.078,1.066,.74,.145,'sienna',.032)
            for sx in (-.365,.365):
                for sy in (-.316,.316):
                    tube(x+sx,-3.23+sy,.004,.094,.109,'steel',(pi/2,0,0))
                    box(x+sx,-3.23+sy,.186,.06,.073,.293,'bronze',.015)
            logs(x,-3.23,.155,3)
        for sign in (-1,1):
            for y in (-2.72,-.34,2.7):
                x=sign*2.807
                box(x,y,.148,.113,.11,.851,'nut',.012)
                box(x,y,.71,.244,.237,.27,'shine',.016)
                tube(x,y,.931,.265,.162,'steel',top=.18,n=5)
                ball(x,y,1.053,.052,.052,.072,'bronze')
    for side in (-1,1):
        for j in range(15 if lift else 19):
            x=side*rng.uniform(3.92 if lift else 3.26,4.44)
            y=(j-8)*.514+rng.uniform(-.153,.125) if lift else (j-9)*.458
            trunk(x,y,-.23,rng.uniform(.48,.97 if not lift else .68))
        for j in range(8):
            x=side*(.815+j*.485)
            if lift:
                trunk(x,3.913,-.203,.602)
            elif abs(x)>1.94:
                trunk(x,2.967+rng.uniform(-.137,.612),-.211,rng.uniform(.63,.961))
    draw(tag)

def porter(face,pose):
    global P
    save=P
    # Position the face toward the lens and tilt the knitted cap back.
    P=P@point(0,-.157,0)@turn(z=[pi,pi/2,0,-pi/2][face])@scale(.92,.92,.92)
    for s in (-1,1):
        y=s*.125 if pose else 0
        ball(s*.166,y-.047,.103,.15,.207,.097,'umber')
        tube(s*.167,y,.264,.122,.259,'night',top=1.07)
        tube(s*.167,y,.186,.126,.069,'bread')
    box(0,.026,.495,.536,.428,.52,'lake',.122)
    box(0,.247,.577,.405,.277,.436,'nut',.078)
    box(0,.33,.466,.369,.136,.182,'maple',.039)
    tube(0,.311,.771,.083,.466,'frost',(0,pi/2,0))
    for sign in (-1,1):
        box(sign*.124,.314,.759,.044,.159,.193,'bread',.016)
        box(sign*.124,-.18,.594,.056,.072,.191,'night',.017)
        tube(sign*.124,-.222,.54,.035,.03,'bronze',(pi/2,0,0))
        v=-.28 if pose else -.135
        lift=.48 if pose else .412
        ball(sign*.313,-.013,.557,.128,.139,.183,'lake',(-.48,0,0))
        link((sign*.306,-.036,.55),(sign*.335,v,lift),.099,'teal')
        ball(sign*.33,v-.039,lift,.124,.138,.119,'gold')
    ball(0,0,.734,.387,.343,.142,'scarlet')
    box(.232,.165,.641,.132,.426,.116,'carmine',.045,(-.61,.12,-.47))
    P=P@point(0,-.045,.944)@turn(x=-.69 if not pose else -.488)
    ball(0,0,0,.346,.323,.318,'beard',sub=3)
    ball(0,-.087,.01,.329,.316,.311,'skin',sub=3)
    for s in (-1,1):
        ball(s*.326,-.068,-.029,.073,.086,.093,'rose')
        ball(s*.281,-.214,.072,.082,.084,.144,'beard')
        ball(s*.13,-.373,.031,.033,.036,.058,'coal')
        ball(s*.128,-.403,.062,.012,.014,.017,'frost')
        ball(s*.209,-.317,-.05,.057,.024,.037,'rose',(0,0,s*.48))
        ball(s*.103,-.376,-.103,.128,.073,.054,'beard',(0,s*.24,0))
        ball(s*.126,-.367,.122,.092,.03,.021,'umber',(0,-s*.13,0))
    ball(0,-.413,-.047,.083,.066,.059,'rose')
    ball(0,.064,.194,.393,.366,.291,'carmine',sub=3)
    tube(0,.027,.194,.407,.115,'scarlet',n=32)
    for i in range(32):
        a=pi*i/16
        ball(.399*math.sin(a),.027+.395*math.cos(a),.195,.021,.022,.063,'scarlet')
    box(0,-.379,.19,.201,.068,.135,'cream',.026)
    box(0,-.415,.19,.103,.011,.078,'carmine',.003,(0,.15,0))
    for s in (-1,1):
        ball(s*.121,.095,.493,.094,.112,.088,'cream')
    ball(0,.085,.528,.133,.137,.111,'cream')
    P=save

def emblem(m,x,y,z,size):
    if m==0:
        tube(x,y,z,.263*size,.03,'gold',n=6)
        for k in range(4):
            a=pi/2*k
            box(x+math.cos(a)*size*.092,y+math.sin(a)*size*.092,z+.017,
                size*.167,size*.079,.023,'umber',.008,(0,0,a))
    elif m==1:
        tube(x,y,z,.282*size,.023,'cream',n=3)
        tube(x,y,z+.016,.13*size,.021,'carmine',n=3)
    else:
        tube(x,y,z,.233*size,.022,'frost',n=30)
        tube(x,y,z+.015,.131*size,.019,'teal',n=30)

def boxcar(m,landed):
    body=['boxwood','sienna','painted'][m]
    trim=['nut','garnet','night'][m]
    stripe=['gold','scarlet','jade'][m]
    ink=['umber','carmine','teal'][m]
    box(0,0,.264,.777,.771,.493,trim,.043)
    for j in range(5):
        box(0,(j-2)*.149,.514,.73,.147,.05,body,.007)
    for s in (-1,1):
        for j in range(3):box(0,s*.388,.251+j*.091,.636,.03,.086,body,.006)
        for sx in (-1,1):
            box(sx*.35,s*.346,.288,.109,.114,.549,trim,.016)
            box(sx*.35,s*.346,.551,.128,.117,.037,'bronze',.013)
            tube(sx*.35,s*.346,.58,.033,.027,'steel',n=6)
        for k in (.097,.439):box(0,s*.384,k,.657,.066,.066,body,.012)
        box(0,s*.348,.539,.613,.075,.069,'maple',.012)
        box(s*.336,0,.538,.062,.604,.068,'maple',.008)
        box(s*.284,0,.55,.027,.785,.033,'bronze',.005)
    box(0,-.402,.271,.217,.024,.149,'cream',.009)
    box(0,-.418,.272,.124,.014,.023,trim)
    tube(0,0,.564,.298,.06,ink,n=10)
    if landed:
        tube(0,0,.601,.255,.026,'pine',n=10)
        link((-.176,0,.62),(-.052,-.121,.62),.042,'cream')
        link((-.052,-.121,.62),(.16,.131,.62),.042,'cream')
        for s in (-1,1):
            box(s*.227,0,.594,.044,.759,.03,'cream',.008)
    else:emblem(m,0,0,.603,1)

def socket(m):
    base=['nut','garnet','night'][m]
    tone=['bronze','scarlet','lake'][m]
    for s in (-1,1):
        for t in (-1,1):
            box(s*.279,t*.393,.02,.251,.086,.044,base,.012)
            box(s*.393,t*.287,.02,.086,.238,.044,base,.012)
    tube(0,0,.023,.351,.043,base,n=8)
    tube(0,0,.05,.308,.024,tone,n=8)
    if m==0:
        tube(0,0,.074,.259,.023,base,n=8)
    emblem(m,0,0,.092,1.1)

def stop(n):
    box(0,0,.03,.909,.887,.061,'steel',.034)
    for j in (-1,1):
        box(0,j*.366,.083,.907,.116,.068,'bronze',.022)
        for k in range(-2,3):
            box(.151*k,j*.366,.117,.06,.122,.008,'coal',.002,(0,0,.308))
        box(.369*j,0,.079,.077,.627,.064,'cap',.012)
    tube(0,0,.085,.327,.055,'night',n=32)
    ring(0,0,.11,.286,.018,'gold',.016,28)
    for j in range(n):
        box(.126*(j-(n-1)*.5),0,.145,.058,.318,.023,'cream',.007)

def signpost():
    for q in (-.208,.208):
        box(q,0,.213,.071,.074,.416,'bark',.006)
    box(0,0,.399,.722,.21,.115,'ash',.021)
    for j in (-.122,.122):
        box(j,-.02,.468,.084,.224,.031,'cream',.005,(0,0,.45))
    for i in (-1,1):
        box(.307*i,-.023,.469,.074,.184,.023,'sienna',.011,(0,0,.45))

def pieces():
    global P
    stage('pieces',10.5,2304,True)
    def slot(i):
        # 6 x 6, 1.75 units per slot. The footprint is 0.195 below the centre.
        global P
        P=point(((i%6)-2.5)*1.75,(2.5-(i//6))*1.75-.195,0)
    for f in range(8):
        slot(f)
        porter(f%4,f>3)
    for m in range(3):
        slot(8+m)
        boxcar(m,False)
        slot(11+m)
        boxcar(m,True)
        slot(14+m)
        socket(m)
    slot(17)
    box(0,0,.111,.875,.869,.221,'blackwood',.056)
    logs(0,0,.218,4)
    slot(18)
    rock(.023,.026,0,.362)
    trunk(-.122,.104,.099,.654)
    tussock(.215,-.194,.047,.92)
    slot(19)
    rock(-.146,.053,0,.309)
    rock(.157,-.08,0,.292)
    tussock(.228,.216,.047,.87)
    slot(20)
    for j in range(-2,3):
        box(0,j*.188,.014,1.09,.176,.173,'ash' if j%2==0 else 'lime',.017,(0,0,j*.022))
        for s in (-1,1):
            tube(.365*s,j*.188,.118,.023,.038,'steel',n=7)
    for j in (-1,1):
        box(0,j*.435,.169,1.111,.047,.126,'nut',.012)
    for j in (1,2):
        slot(20+j)
        stop(j)
    slot(23)
    box(0,0,.114,1.09,.092,.122,'steel',.022)
    box(0,0,.184,1.104,.036,.054,'cap',.009)
    for s in (-1,1):
        box(0,s*.166,.087,1.111,.047,.069,'nut',.01)
        tube(0,s*.166,.123,.062,.036,'bronze',n=10)
    slot(24)
    signpost()
    slot(25)
    depot(0,0,.012,.481)
    slot(26)
    palisade(0,0,.861,0)
    slot(27)
    for k in range(3):
        x=(k-1)*.233
        link((x,0,0),(x,.08*k,.25+k*.114),.022,'pine')
        for l in range(6):
            ball(x+math.cos(l*pi/3)*.07,k*.08+math.sin(l*pi/3)*.07,.26+k*.114,.061,.061,.037,'cream')
        ball(x,k*.08,.299+k*.114,.061,.061,.051,'gold')
    slot(28)
    tube(0,0,.281,.11,.491,'bark')
    tube(0,0,.626,.181,.344,'shine',n=8)
    for q in range(4):
        tube(.164*math.sin(pi*q/2),.164*math.cos(pi*q/2),.608,.023,.393,'coal',n=6)
    tube(0,0,.88,.299,.192,'sienna',top=.116,n=8)
    ball(0,0,1.006,.067,.067,.074,'bronze')
    slot(29)
    box(0,0,.135,.927,.747,.178,'sienna',.039)
    logs(0,0,.239,3)
    slot(30)
    tube(0,0,.146,.395,.193,'bronze')
    tube(0,0,.339,.27,.25,'bronze',top=.78)
    ball(0,0,.504,.214,.214,.115,'bronze')
    tube(0,0,.654,.117,.17,'steel')
    ball(0,0,.723,.158,.158,.114,'scarlet')
    for j in range(5):
        slot(31+j)
        P=P@turn(z=(j-2)*.103)
        tube(0,0,.114,.416,.141,'bronze',n=24)
        tube(0,0,.198,.367,.037,['night','carmine','pine','teal','nut'][j],n=24)
        ring(0,0,.222,.319,0,'cream',.009,24)
        for k in range(5):
            a=k*pi*.4+pi/2
            box(.146*math.cos(a),.146*math.sin(a),.226,.191,.107,.041,'gold',.012,(0,0,a))
        tube(0,0,.233,.123,.043,'shine',n=5)
    draw('pieces')

for name in argv[1:] or ['classic','lift','pieces']:
    rng.seed(31981 if name=='classic' else 2027 if name=='lift' else 9987)
    if name in ('classic','lift'):
        landscape(name=='lift')
    elif name=='pieces':
        pieces()
    else:
        raise ValueError(name)
