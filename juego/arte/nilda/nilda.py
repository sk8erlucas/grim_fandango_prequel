"""Nilda Farol: modelo, esqueleto y animaciones generados por codigo.
Uso: blender -b --factory-startup -P nilda.py -- ../../public/personajes/nilda"""
import bpy, bmesh, os, sys, json
from math import sin, cos, pi, atan2, acos, radians as rad
from mathutils import Vector, Matrix, Euler
OUT = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; FPS = 30; sc.render.fps = FPS

# ---------- materiales ----------
def srgb(h):
    return [((c/255)/12.92 if c/255 <= .04045 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(h)]+[1]
COL = dict(hueso=('EADFC4',.55), negro=('17131C',.5), campera=('1F6F73',.8), coral=('E4573D',.75),
    pantalon=('4A2E52',.85), cuero=('7A4424',.6), calendula=('F5A21B',.6), pelo=('33203A',.6),
    laton=('C9963F',.35), luz=('FFD27A',.4))
mats, MI = [], {}
for i,(n,(h,r)) in enumerate(COL.items()):
    m = bpy.data.materials.new(n)
    if not m.node_tree: m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(h); b.inputs['Roughness'].default_value = r
    if n == 'laton': b.inputs['Metallic'].default_value = .8
    if n == 'luz':
        b.inputs['Emission Color'].default_value = srgb(h); b.inputs['Emission Strength'].default_value = 4
    mats.append(m); MI[n] = i

# ---------- geometria ----------
V, F, FM, W = [], [], [], []
def grid(rows, mat, wf):
    """rows: anillos de puntos; tapa los extremos."""
    n = len(rows[0]); base = len(V)
    for r in rows:
        for p in r: V.append(tuple(p)); W.append(wf(p))
    for i in range(len(rows)-1):
        for j in range(n):
            a = base+i*n+j; b = base+i*n+(j+1)%n
            F.append((a, b, b+n, a+n)); FM.append(MI[mat])
    for k in (0, len(rows)-1):
        F.append(tuple(base+k*n+j for j in range(n))); FM.append(MI[mat])
def rigid(b): return lambda p: {b: 1}
def blend(a, b, z, w):
    """a por encima de z, b por debajo, con transicion suave"""
    def f(p):
        t = min(1, max(0, (z+w-p.z)/(2*w))); t = t*t*(3-2*t)
        return {a: 1-t, b: t}
    return f
def tube(rings, mat, wf, n=28):
    """rings: (x,y,z,rx,ry)"""
    grid([[Vector((x+rx*cos(2*pi*j/n), y+ry*sin(2*pi*j/n), z)) for j in range(n)] for x,y,z,rx,ry in rings], mat, wf)
def smooth_rings(keys, steps=5):
    out = []
    for i in range(len(keys)-1):
        p0, p1, p2, p3 = [Vector(keys[min(len(keys)-1, max(0, k))]) for k in (i-1, i, i+1, i+2)]
        for s in range(steps):
            t = s/steps
            out.append(tuple(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)))
    return out+[keys[-1]]
def blob(c, r, mat, wf, rot=(0,0,0), e=1, n=24, m=14):
    """superelipsoide: e=1 esfera, e<1 mas cuadrado"""
    R = Euler(rot).to_matrix(); c = Vector(c)
    pw = lambda x: (1 if x >= 0 else -1)*abs(x)**e
    rows = []
    for i in range(m+1):
        a = -pi/2+pi*(i+.02)/(m+.04)
        rows.append([c+R@Vector((r[0]*pw(cos(a))*pw(cos(2*pi*j/n)), r[1]*pw(cos(a))*pw(sin(2*pi*j/n)), r[2]*pw(sin(a)))) for j in range(n)])
    grid(rows, mat, wf)
def path(pts, rad_, mat, wf, n=10, closed=False):
    pts = [Vector(p) for p in pts]; rows = []
    for i, p in enumerate(pts):
        a = pts[(i-1)%len(pts)] if closed or i else p
        b = pts[(i+1)%len(pts)] if closed or i < len(pts)-1 else p
        t = (b-a).normalized(); u = t.cross(Vector((0,0,1)) if abs(t.z) < .9 else Vector((0,1,0))).normalized(); v = t.cross(u)
        rows.append([p+(u*cos(2*pi*j/n)+v*sin(2*pi*j/n))*rad_ for j in range(n)])
    if closed: rows.append([q.copy() for q in rows[0]])
    grid(rows, mat, wf)

HIP, KNEE, ANK = .80, .45, .10; LX = .105
SH, ELB, WR = 1.235, 1.0, .785; AX = .235
HC = Vector((0, -.01, 1.53))            # centro del craneo
H = rigid('head')
# torso: campera corta y acampanada
def torso(p):
    z = p.z
    if z > 1.08: t = min(1, (z-1.08)/.1); return {'chest': t, 'spine': 1-t}
    t = min(1, max(0, (z-.86)/.14)); k = min(1, max(0, (.90-z)/.15))*.6*(1-t); l = min(1, max(0, .5+p.x/.16))
    return {'spine': t, 'hips': 1-t-k, 'thigh.L': k*l, 'thigh.R': k*(1-l)}   # el ruedo acompana a las piernas
TORSO = smooth_rings([(0,0,.74,.205,.170),(0,0,.80,.190,.152),(0,0,.95,.150,.115),(0,0,1.10,.175,.125),(0,0,1.21,.185,.118),(0,0,1.28,.120,.09),(0,0,1.31,.055,.055)])
tube(TORSO, 'campera', torso, 40)
tube([(0,0,.735,.207,.172),(0,0,.742,.212,.177),(0,0,.762,.209,.173),(0,0,.768,.200,.164)], 'calendula', torso, 40)
tube([(0,0,.70,.12,.10),(0,0,.76,.165,.125),(0,0,.85,.15,.11)], 'pantalon', rigid('hips'))
for z in (.84, .93, 1.02, 1.11):                         # botones
    ry = {.84:.135,.93:.118,1.02:.119,1.11:.126}[z]
    blob((0,-ry,z), (.014,.008,.014), 'laton', torso, n=12, m=6)
# cuello y bufanda
tube([(0,0,1.27,.035,.035),(0,0,1.40,.035,.035)], 'hueso', rigid('neck'), 16)
blob((0,0,1.315), (.105,.095,.045), 'coral', rigid('chest')); blob((0,-.005,1.345), (.085,.078,.035), 'coral', rigid('chest'))
blob((.050,-.112,1.235), (.032,.014,.085), 'coral', rigid('chest'), (-.16,-.15,0), .7)
# craneo ancho y redondo + mandibula chica
blob(HC+Vector((0,0,.03)), (.190,.172,.150), 'hueso', H, e=.92, n=40, m=26)
blob(HC+Vector((0,-.035,-.095)), (.112,.115,.080), 'hueso', H, e=.85, n=32, m=18)
def face(x, z, lift=0):
    """punto sobre la superficie frontal del craneo"""
    best = 0
    for c, r in ((HC+Vector((0,0,.03)), (.190,.172,.150)), (HC+Vector((0,-.035,-.095)), (.112,.115,.080))):
        k = 1-(abs(x-c.x)/r[0])**2.1-(abs(z-c.z)/r[2])**2.1
        if k > 0: best = min(best, c.y-r[1]*k**.48)
    return Vector((x, best-lift, z))
EZ = HC.z+.012
for s in (-1, 1):
    c = face(s*.076, EZ); yaw = s*.42
    blob(c+Vector((0,.006,0)), (.046,.020,.050), 'negro', H, (0,0,yaw))
    blob(c+Vector((0,-.013,.004)), (.011,.006,.011), 'luz', H, n=12, m=8)
    if s > 0:                                              # corona de calendula en un ojo
        for k in range(11):
            a = 2*pi*k/11; p = face(c.x+.061*cos(a), EZ+.066*sin(a))
            blob(p, (.018,.007,.010), 'calendula', H, (0,-a,yaw), n=12, m=8)
    else:                                                  # puntos del otro lado
        for k in range(5):
            a = pi+.25+k*.66; p = face(c.x+.064*cos(a), EZ+.068*sin(a))
            blob(p, (.008,.006,.008), 'campera', H, n=10, m=6)
blob(face(0, HC.z-.052), (.013,.010,.018), 'negro', H, n=12, m=8)
sm = [face(x/100, HC.z-.108+.22*(x/100)**2*9, .001) for x in range(-7, 8)]
path(sm, .0035, 'negro', H)
for p in sm[2:-2:2]: path([face(p.x, p.z-.013, .001), face(p.x, p.z, .002), face(p.x, p.z+.013, .001)], .0028, 'negro', H)
# gorra de cartera con farol
cap = lambda z, r: (0, .012, HC.z+z, r, r*.93)
tube(smooth_rings([cap(.105,.176),cap(.135,.180),cap(.165,.188),cap(.195,.178),cap(.215,.12),cap(.22,.02)], 4), 'campera', H, 36)
tube([cap(.100,.178),cap(.104,.184),cap(.132,.186),cap(.136,.180)], 'calendula', H, 36)
blob((0,-.165,HC.z+.108), (.125,.085,.011), 'cuero', H, (.22,0,0))
fz = HC.z+.215
tube([(0,0,fz,.045,.045),(0,0,fz+.02,.040,.040)], 'laton', H, 20)
blob((0,0,fz+.055), (.028,.028,.038), 'luz', H, n=16, m=10)
for k in range(4):
    a = pi/4+k*pi/2; path([(.038*cos(a),.038*sin(a),fz+.015),(.038*cos(a),.038*sin(a),fz+.095)], .004, 'laton', H, 6)
tube([(0,0,fz+.09,.048,.048),(0,0,fz+.10,.044,.044),(0,0,fz+.128,.010,.010)], 'laton', H, 20)
# trenza
bz = [HC.z-.04-i*.055 for i in range(8)]
def braid(p):
    t = min(1, max(0, (bz[1]-p.z+.03)/.09)); u = min(1, max(0, (bz[4]-p.z+.04)/.09))
    return {'head': 1-t, 'braid1': t*(1-u), 'braid2': t*u}
blob((0,.10,HC.z+.02), (.155,.085,.11), 'pelo', H)
for i, z in enumerate(bz):
    r = .046-.003*i
    for s in (-1, 1): blob((s*.018,.180+.004*i,z-(.018 if s > 0 else 0)), (r*.85,r*.8,r*.95), 'pelo', braid, (0,s*.5,0), n=14, m=8)
blob((0,.21,bz[-1]-.045), (.03,.03,.016), 'calendula', braid, n=14, m=8); blob((0,.21,bz[-1]-.085), (.024,.024,.04), 'pelo', braid, n=14, m=8)
# brazos
for s, S in ((1,'L'), (-1,'R')):
    x = s*AX; ua, fa, hd = 'upperarm.'+S, 'forearm.'+S, 'hand.'+S
    def armw(p, ua=ua, fa=fa, s=s):
        d = blend(ua, fa, ELB, .05)(p); k = min(1, max(0, (s*p.x-.145)/.055)) if p.z > 1.12 else 1
        return {**{b: w*k for b, w in d.items()}, 'chest': 1-k}
    tube(smooth_rings([(s*.15,0,1.275,.03,.04),(s*.195,0,1.262,.055,.062),(x-s*.008,0,1.215,.064,.067),(x,0,1.12,.056,.058),(x,0,ELB,.050,.052),(x,0,.90,.053,.054),(x,0,.83,.060,.060)]), 'campera', armw, 24)
    tube([(x,0,.818,.061,.061),(x,0,.822,.065,.065),(x,0,.85,.064,.064),(x,0,.854,.058,.058)], 'calendula', rigid(fa), 24)
    path([(x,0,.84),(x,0,WR)], .016, 'hueso', rigid(fa))
    blob((x,0,WR-.035), (.018,.036,.040), 'hueso', rigid(hd), e=.8)
    for k in range(4):
        y = -.027+k*.018; L = (.05,.06,.056,.044)[k]
        blob((x,y,WR-.085), (.009,.0085,.022), 'hueso', rigid(hd), n=10, m=8)
        blob((x-s*.004,y,WR-.09-L*.55), (.008,.0075,.022), 'hueso', rigid(hd), (0,s*.2,0), n=10, m=8)
    blob((x-s*.008,-.045,WR-.045), (.009,.010,.026), 'hueso', rigid(hd), (-.6,0,0), n=10, m=8)
# piernas: bombachudo, tibias de hueso, botas
for s, S in ((1,'L'), (-1,'R')):
    x = s*LX; th, sn, ft = 'thigh.'+S, 'shin.'+S, 'foot.'+S
    def legw(p, th=th, sn=sn):
        k = min(1, max(0, (.84-p.z)/.10)); d = blend(th, sn, KNEE, .055)(p)
        return {**{b: w*k for b, w in d.items()}, 'hips': 1-k}
    tube(smooth_rings([(x,0,.83,.06,.08),(x,0,.76,.083,.105),(x,0,.62,.086,.096),(x,0,KNEE,.082,.086),(x,0,.37,.088,.090),(x,0,.335,.060,.062)]), 'pantalon', legw, 28)
    tube([(x,0,.345,.05,.05),(x,0,.30,.020,.020),(x,0,.22,.016,.016),(x,0,.15,.02,.02)], 'hueso', rigid(sn), 14)
    tube([(x,0,.07,.048,.056),(x,0,.12,.047,.052),(x,0,.195,.052,.056),(x,0,.205,.056,.060),(x,0,.222,.055,.059),(x,0,.226,.03,.03)], 'cuero', blend(sn, ft, .13, .035), 24)
    blob((x,-.055,.055), (.056,.125,.048), 'cuero', rigid(ft), e=.8); blob((x,-.053,.014), (.060,.130,.014), 'negro', rigid(ft), e=.6)
# bolso de correo con tira cruzada
blob((-.225,.02,.76), (.040,.105,.085), 'cuero', rigid('hips'), (0,-.06,0), .45)
blob((-.236,.02,.795), (.036,.110,.055), 'coral', rigid('hips'), (0,-.06,0), .45); blob((-.275,.02,.755), (.006,.016,.016), 'laton', rigid('hips'), n=12, m=6)
st = []
def perfil(z):
    for a, b in zip(TORSO, TORSO[1:]):
        if a[2] <= z <= b[2]: t = (z-a[2])/(b[2]-a[2]); return a[3]+(b[3]-a[3])*t, a[4]+(b[4]-a[4])*t
for k in range(49):                                       # la correa sigue la superficie del torso
    t = k/48*2*pi; z = .80+.455*(1+cos(t))/2; rx, ry = perfil(z)
    st.append(((rx+.006)*cos(t), (ry+.006)*sin(t), z))
path(st[:-1], .011, 'cuero', torso, closed=True)

me = bpy.data.meshes.new('Nilda'); me.from_pydata(V, [], F)
for m in mats: me.materials.append(m)
me.polygons.foreach_set('material_index', FM); me.polygons.foreach_set('use_smooth', [True]*len(F)); me.update()
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new('Nilda', me); sc.collection.objects.link(ob)

# ---------- esqueleto ----------
B = {'root':((0,0,0),(0,0,.1),None), 'hips':((0,0,HIP),(0,0,.90),'root'), 'spine':((0,0,.90),(0,0,1.08),'hips'),
     'chest':((0,0,1.08),(0,0,1.28),'spine'), 'neck':((0,0,1.28),(0,0,1.39),'chest'), 'head':((0,0,1.39),(0,0,1.72),'neck'),
     'braid1':((0,.18,bz[1]),(0,.19,bz[4]),'head'), 'braid2':((0,.19,bz[4]),(0,.21,bz[-1]-.1),'braid1')}
for s, S in ((1,'L'), (-1,'R')):
    x, l = s*AX, s*LX
    B['upperarm.'+S] = ((s*.205,0,SH),(x,0,ELB),'chest'); B['forearm.'+S] = ((x,0,ELB),(x,0,WR),'upperarm.'+S); B['hand.'+S] = ((x,0,WR),(x,0,WR-.12),'forearm.'+S)
    B['thigh.'+S] = ((l,0,HIP),(l,0,KNEE),'hips'); B['shin.'+S] = ((l,0,KNEE),(l,0,ANK),'thigh.'+S); B['foot.'+S] = ((l,0,ANK),(l,-.14,.03),'shin.'+S)
ad = bpy.data.armatures.new('Esqueleto'); arm = bpy.data.objects.new('Esqueleto', ad); sc.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, (h, t, p) in B.items():
    e = ad.edit_bones.new(n); e.head = h; e.tail = t
    if p: e.parent = ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
groups = {n: ob.vertex_groups.new(name=n) for n in B}
for i, w in enumerate(W):
    for b, x in w.items():
        if x > 1e-3: groups[b].add([i], x, 'REPLACE')
ob.parent = arm; ob.modifiers.new('rig', 'ARMATURE').object = arm

# ---------- animaciones ----------
REST = {b.name: b.matrix_local.to_3x3() for b in ad.bones}
L1, L2 = HIP-KNEE, KNEE-ANK
def leg(P, S, fwd, ank, pitch, hz):
    """IK de dos huesos: tobillo en (fwd, ank); hz = altura de cadera"""
    dz = hz-ank; D = min((L1+L2)*.9995, (fwd*fwd+dz*dz)**.5); phi = atan2(fwd, dz)
    a = phi+acos((L1*L1+D*D-L2*L2)/(2*L1*D)); k = pi-acos((L1*L1+L2*L2-D*D)/(2*L1*L2))
    P['thigh.'+S] = (-a,0,0); P['shin.'+S] = (k,0,0); P['foot.'+S] = (pitch+a-k,0,0)
def gait(u, stance, stride, lift, off):
    """posicion del pie en la fase u: apoyo a velocidad constante, luego vuelo"""
    u %= 1
    if u < stance:
        t = u/stance; f = stride*(.5-t); r = max(0, (t-.65)/.35)**1.5; land = max(0, 1-t/.14)
        return f, ANK+.085*r*off, off*.62*r-.28*land*(off < 1.2)
    t = (u-stance)/(1-stance); v = stride/stance*(1-stance)      # hermite: empalma velocidades
    h0, h1, h2, h3 = 2*t**3-3*t*t+1, t**3-2*t*t+t, 3*t*t-2*t**3, t**3-t*t
    f = -stride/2*h0-v*h1+stride/2*h2-v*h3
    return f, ANK+.085*off*(1-t)**2+lift*sin(pi*t)**1.3, off*.62*(1-t)**1.5-.28*t**3*(off < 1.2)
def locomotion(stance, stride, lift, off, drop, bob, bphase, lean, arm_a, elbow, yaw):
    def f(u):
        P = {}; w = 2*pi*u; hz = HIP-drop+bob*cos(2*w+bphase)
        for S, o in (('L',0), ('R',.5)): leg(P, S, *gait(u+o, stance, stride, lift, off), hz)
        sw = cos(w)
        P['hips'] = (0, .03*sin(w), 0); P['_loc'] = (.012*sin(w), 0, hz-HIP)
        P['spine'] = (lean*.6, -.02*sin(w), yaw*sw); P['chest'] = (lean*.4, -.015*sin(w), yaw*sw)
        P['neck'] = (-lean*.4, 0, -yaw*sw); P['head'] = (-lean*.45+.025*cos(2*w), .02*sin(w), -yaw*sw)
        for S, s in (('L',1), ('R',-1)):
            P['upperarm.'+S] = (s*arm_a*sw+.10*(elbow > 1), -s*.13, 0)
            P['forearm.'+S] = (-elbow+s*arm_a*.45*cos(w-.5), 0, 0); P['hand.'+S] = (-.12, 0, 0)
        P['braid1'] = (-lean*.3-.10*cos(2*w-1)*(1+lean*3), .07*sin(w-.6), 0); P['braid2'] = (-.10*cos(2*w-2)*(1+lean*3), .10*sin(w-1.3), 0)
        return P
    return f
def idle(u):
    P = {}; w = 2*pi*u; br = sin(2*w); hz = HIP-.018+.004*br
    for S, f in (('L',.03), ('R',-.03)): leg(P, S, f, ANK, 0, hz)
    look = sin(w)*abs(sin(w))
    P['_loc'] = (.010*sin(w), 0, hz-HIP); P['hips'] = (0,0,0); P['spine'] = (.02+.012*br,0,0); P['chest'] = (.018*br,0,.05*look)
    P['neck'] = (0,0,.12*look); P['head'] = (.03-.015*br,.05*sin(w+.8),.28*look)
    for S, s in (('L',1), ('R',-1)):
        P['upperarm.'+S] = (.04+.015*br,-s*(.12+.01*br),0); P['forearm.'+S] = (-.28-.02*br,0,0); P['hand.'+S] = (-.05,0,0)
    P['braid1'] = (.03*br,.04*sin(w-.5),0); P['braid2'] = (.03*br,.06*sin(w-1),0)
    return P
def wave(u):
    P = idle(0); s = lambda a, b: (lambda t: t*t*(3-2*t))(min(1, max(0, (u-a)/(b-a))))
    k = s(0,.2)*(1-s(.78,1)); q = sin(2*pi*u*5)*k
    P['upperarm.R'] = (.04*(1-k)-.35*k, .12+1.85*k, 0); P['forearm.R'] = (-.28*(1-k)-.15*k, (.85+.38*q)*k, 0); P['hand.R'] = (-.05, .22*sin(2*pi*u*5-.7)*k, 0)
    P['head'] = (.03-.06*k, -.13*k, 0); P['chest'] = (-.03*k, -.05*k, 0); P['braid1'] = (0, .10*k, 0)
    return P
WALK = dict(stance=.60, stride=.60, lift=.055, off=1, drop=.048, bob=.016, bphase=pi+.9, lean=.07, arm_a=.42, elbow=.30, yaw=.07)
RUN = dict(stance=.36, stride=.62, lift=.20, off=1.25, drop=.075, bob=.030, bphase=.75, lean=.30, arm_a=.78, elbow=1.45, yaw=.11)
CLIPS = {'idle':(idle,120), 'walk':(locomotion(**WALK),28), 'run':(locomotion(**RUN),19), 'saludar':(wave,78)}
for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'
arm.animation_data_create(); acts = {}; deslizamiento = {}
for name, (fn, N) in CLIPS.items():
    act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act; prev = {}; st_ = []
    for fr in range(N+1):
        P = fn(fr/N)
        for pb in arm.pose.bones:
            n = pb.name
            if n == 'root': continue
            q = (REST[n].inverted() @ Euler(P.get(n, (0,0,0))).to_matrix() @ REST[n]).to_quaternion()
            if n in prev and prev[n].dot(q) < 0: q.negate()
            prev[n] = q.copy(); pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=fr)
        hb = arm.pose.bones['hips']; hb.location = REST['hips'].inverted() @ Vector(P['_loc']); hb.keyframe_insert('location', frame=fr)
        bpy.context.view_layer.update(); st_.append(arm.pose.bones['foot.L'].head.copy())
    acts[name] = act
    if name in ('walk', 'run'):                          # control: el pie apoyado retrocede a velocidad constante
        c = WALK if name == 'walk' else RUN; v = c['stride']/(c['stance']*N/FPS); k = int(c['stance']*N*.95)
        deslizamiento[name] = max(abs((st_[i].y-st_[0].y)-v*i/FPS) for i in range(k))
arm.animation_data.action = None
for name, act in acts.items():
    tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act); tr.mute = True
for pb in arm.pose.bones: pb.rotation_quaternion = (1,0,0,0); pb.location = (0,0,0)
vel = {n: round(c['stride']/(c['stance']*CLIPS[n][1]/FPS), 4) for n, c in (('walk',WALK), ('run',RUN))}
json.dump(vel, open(OUT+'/nilda.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nilda.blend'))
bpy.ops.export_scene.gltf(filepath=OUT+'/nilda.glb', export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS')
print('VERTS', len(V), 'VEL', vel, 'DESLIZAMIENTO_M', deslizamiento)
