"""Evaristo Luna: modelo, esqueleto y animaciones generados por codigo.
Uso: blender -b --factory-startup -P evaristo.py -- ../../public/personajes/evaristo"""
import bpy, bmesh, os, sys, json
from math import sin, cos, pi, atan2, acos, radians as rad
from mathutils import Vector, Matrix, Euler
OUT = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; FPS = 30; sc.render.fps = FPS

# ---------- materiales ----------
def srgb(h):
    return [((c/255)/12.92 if c/255 <= .04045 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(h)]+[1]
COL = dict(hueso=('E9DDBE',.55), negro=('17131C',.5), piloto=('C8922B',.8), solapa=('A87420',.8), bufanda=('1F8A8C',.75),
    pantalon=('3A3442',.85), cuero=('5A3524',.6), sombrero=('6B4630',.85), cinta=('B23A48',.7), bigote=('8D8791',.8),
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

HIP, KNEE, ANK = .62, .36, .10; LX = .12
SH, ELB, WR = .965, .765, .575; AX = .345
HC = Vector((0, -.015, 1.235)); H = rigid('head')
def torso(p):
    z = p.z
    if z > .84: t = min(1, (z-.84)/.1); return {'chest': t, 'spine': 1-t}
    t = min(1, max(0, (z-.66)/.14)); k = min(1, max(0, (.68-z)/.24))*.96*(1-t); l = min(1, max(0, .5+p.x/.26))
    return {'spine': t, 'hips': 1-t-k, 'thigh.L': k*l, 'thigh.R': k*(1-l)}
# piloto largo, panzon
TORSO = smooth_rings([(0,0,.37,.300,.262),(0,0,.50,.280,.245),(0,0,.66,.262,.228),(0,-.01,.80,.272,.235),(0,0,.93,.262,.195),(0,0,1.01,.205,.145),(0,0,1.06,.08,.08)])
tube(TORSO, 'piloto', torso, 48)
tube([(0,0,.40,.20,.18),(0,0,.375,.27,.235),(0,0,.36,.302,.264),(0,0,.365,.307,.269),(0,0,.395,.303,.264)], 'solapa', torso, 48)
def perfil(z):
    for a, b in zip(TORSO, TORSO[1:]):
        if a[2] <= z <= b[2]: t = (z-a[2])/(b[2]-a[2]); return [a[i]+(b[i]-a[i])*t for i in (1,3,4)]
def piel(x, z, d=.004):
    y, rx, ry = perfil(z); return Vector((x, y-(ry+d)*(1-min(.98,(x/rx)**2))**.5, z))
tube([(0,0,.665,.262,.228),(0,0,.670,.273,.239),(0,0,.708,.273,.241),(0,0,.713,.262,.230)], 'cuero', torso, 48)
blob(piel(0,.69,.014), (.036,.010,.030), 'laton', torso, e=.4, n=16, m=8)
path([piel(.075,.39+.028*i) for i in range(10)], .005, 'solapa', torso)
for z in (.47,.57,.76,.84): blob(piel(.035,z,.004), (.015,.008,.015), 'cuero', torso, n=12, m=6)
for s in (-1,1):
    rows = []                                             # solapa: lamina que sigue la superficie del piloto
    for zz, a, b in ((.80,.012,.016),(.84,.020,.070),(.885,.034,.125),(.892,.036,.095),(.94,.055,.120),(.985,.075,.125)):
        fr = [piel(s*(a+(b-a)*i/6), zz, .016) for i in range(7)]; tr = [piel(s*(a+(b-a)*i/6), zz, -.004) for i in range(6, -1, -1)]
        rows.append(fr+tr)
    grid(rows, 'solapa', torso)
    blob(piel(s*.165,.56,.003), (.058,.014,.018), 'solapa', torso, (0,0,s*.6), .5)
# cuello y bufanda
tube([(0,0,1.03,.04,.04),(0,0,1.15,.04,.04)], 'hueso', rigid('neck'), 16)
blob((0,-.005,1.055), (.140,.125,.045), 'bufanda', rigid('chest')); blob((0,-.01,1.088), (.115,.105,.034), 'bufanda', rigid('chest'))
blob((-.06,-.185,.965), (.036,.016,.085), 'bufanda', rigid('chest'), (-.42,.12,0), .7)
# craneo redondo y ancho
SK = ((HC+Vector((0,0,.02)), (.205,.180,.150)), (HC+Vector((0,-.03,-.085)), (.140,.130,.070)))
blob(*SK[0], 'hueso', H, e=.95, n=40, m=26); blob(*SK[1], 'hueso', H, e=.85, n=32, m=18)
def face(x, z, lift=0):
    best = 0
    for c, r in SK:
        k = 1-(abs(x-c.x)/r[0])**2.1-(abs(z-c.z)/r[2])**2.1
        if k > 0: best = min(best, c.y-r[1]*k**.48)
    return Vector((x, best-lift, z))
EZ = HC.z+.008
for s in (-1, 1):
    c = face(s*.080, EZ); yaw = s*.42
    blob(c+Vector((0,.006,0)), (.048,.020,.043), 'negro', H, (0,0,yaw), .85)
    blob(c+Vector((0,-.014,0)), (.012,.006,.012), 'luz', H, n=12, m=8)
    if s > 0:                                              # lupa de laton calzada en el ojo
        M = Euler((0,0,yaw)).to_matrix()
        path([c+M@Vector((.060*cos(2*pi*k/28),-.022,.060*sin(2*pi*k/28))) for k in range(28)], .009, 'laton', H, closed=True)
        path([c+M@Vector((.062,-.018,0)), c+M@Vector((.085,.012,.002)), c+M@Vector((.105,.045,.004))], .006, 'cuero', H)
grieta = [(-.060,.052),(-.072,.068),(-.062,.080),(-.080,.096),(-.074,.112)]
path([face(x, HC.z+z, .001) for x,z in grieta], .0035, 'negro', H)
path([face(x, HC.z+z, .001) for x,z in ((-.072,.068),(-.092,.074),(-.100,.084))], .003, 'negro', H)
blob(face(0, HC.z-.045), (.016,.010,.016), 'negro', H, n=12, m=8)
for s in (-1, 1):                                          # bigote
    for k in range(5):
        x = s*(.018+.021*k); blob(face(x, HC.z-.078-.0045*k*k*.6, .006), (.020,.016,.019-.002*k), 'bigote', H, (0,s*.5,s*.3), n=14, m=8)
path([face(x/100, HC.z-.122+.00012*x*x, .001) for x in range(-5, 6)], .0035, 'negro', H)
# sombrero aplastado y ladeado
TILT = Euler((-.06,.10,0)).to_matrix(); HO = HC+Vector((0,.012,.098)); i0 = len(V)
rows = []
for r, dz in ((.17,-.004),(.25,-.010),(.285,-.002),(.287,.006),(.25,.004),(.19,.014)):
    rows.append([HO+TILT@Vector((r*cos(2*pi*j/40), r*.95*sin(2*pi*j/40), dz+.022*(r/.28)**2*cos(4*pi*j/40))) for j in range(40)])
grid(rows, 'sombrero', H)
rows = []
for r, z in ((.192,.0),(.190,.05),(.186,.09),(.176,.118),(.150,.134),(.10,.128),(.04,.116)):
    q = []
    for j in range(40):
        a = 2*pi*j/40; x, y = r*cos(a), r*.93*sin(a); hund = .030*max(0, (z-.05)/.07)*max(0, 1-(x/.07)**2) if z > .05 else 0
        q.append(HO+TILT@Vector((x, y, z-hund-.018*max(0,x/.19)*(z/.13))))
    rows.append(q)
grid(rows, 'sombrero', H)
grid([[HO+TILT@Vector((r*cos(2*pi*j/40), r*.93*sin(2*pi*j/40), z)) for j in range(40)] for r, z in ((.190,.012),(.197,.014),(.195,.046),(.188,.048))], 'cinta', H)
# brazos
for s, S in ((1,'L'), (-1,'R')):
    x = s*AX; ua, fa, hd = 'upperarm.'+S, 'forearm.'+S, 'hand.'+S
    def armw(p, ua=ua, fa=fa, s=s):
        d = blend(ua, fa, ELB, .05)(p); k = min(1, max(0, (s*p.x-.20)/.075)) if p.z > .86 else 1
        return {**{b: w*k for b, w in d.items()}, 'chest': 1-k}
    tube(smooth_rings([(s*.19,0,1.005,.04,.05),(s*.25,0,1.000,.07,.078),(x-s*.015,0,.945,.080,.084),(x,0,.86,.072,.075),(x,0,ELB,.066,.069),(x,0,.67,.070,.072),(x,0,.605,.078,.080)]), 'piloto', armw, 26)
    tube([(x,0,.595,.07,.07),(x,0,.598,.083,.085),(x,0,.64,.082,.084),(x,0,.644,.072,.074)], 'solapa', rigid(fa), 26)
    path([(x,0,.64),(x,0,WR)], .02, 'hueso', rigid(fa)); blob((x,0,WR-.035), (.024,.044,.042), 'hueso', rigid(hd), e=.8)
    for k in range(4):
        y = -.033+k*.022; L = (.045,.053,.05,.04)[k]
        blob((x,y,WR-.085), (.012,.011,.022), 'hueso', rigid(hd), n=10, m=8); blob((x-s*.005,y,WR-.09-L*.55), (.011,.010,.021), 'hueso', rigid(hd), (0,s*.2,0), n=10, m=8)
    blob((x-s*.008,-.052,WR-.045), (.012,.012,.027), 'hueso', rigid(hd), (-.6,0,0), n=10, m=8)
# piernas y botas pesadas
for s, S in ((1,'L'), (-1,'R')):
    x = s*LX; th, sn, ft = 'thigh.'+S, 'shin.'+S, 'foot.'+S
    tube(smooth_rings([(x,0,.64,.08,.09),(x,0,.50,.074,.080),(x,0,KNEE,.068,.072),(x,0,.24,.074,.080),(x,0,.17,.066,.070)]), 'pantalon', blend(th, sn, KNEE, .05), 28)
    tube([(x,0,.06,.062,.070),(x,0,.12,.062,.068),(x,0,.19,.072,.076),(x,0,.205,.078,.082),(x,0,.225,.076,.080),(x,0,.23,.05,.05)], 'cuero', blend(sn, ft, .13, .03), 26)
    blob((x,-.060,.060), (.076,.140,.056), 'cuero', rigid(ft), e=.75); blob((x,-.058,.016), (.081,.146,.016), 'negro', rigid(ft), e=.6)

me = bpy.data.meshes.new('Evaristo'); me.from_pydata(V, [], F)
for m in mats: me.materials.append(m)
me.polygons.foreach_set('material_index', FM); me.polygons.foreach_set('use_smooth', [True]*len(F)); me.update()
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new('Evaristo', me); sc.collection.objects.link(ob)

# ---------- esqueleto (mismos nombres de hueso que Nilda) ----------
B = {'root':((0,0,0),(0,0,.1),None), 'hips':((0,0,HIP),(0,0,.69),'root'), 'spine':((0,0,.69),(0,0,.86),'hips'),
     'chest':((0,0,.86),(0,0,1.03),'spine'), 'neck':((0,0,1.03),(0,0,1.12),'chest'), 'head':((0,0,1.12),(0,0,1.42),'neck')}
for s, S in ((1,'L'), (-1,'R')):
    x, l = s*AX, s*LX
    B['upperarm.'+S] = ((s*.275,0,SH),(x,0,ELB),'chest'); B['forearm.'+S] = ((x,0,ELB),(x,0,WR),'upperarm.'+S); B['hand.'+S] = ((x,0,WR),(x,0,WR-.12),'forearm.'+S)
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
        P['hips'] = (0, .065*sin(w), 0); P['_loc'] = (.026*sin(w), 0, hz-HIP)
        P['spine'] = (lean*.6, -.02*sin(w), yaw*sw); P['chest'] = (lean*.4, -.015*sin(w), yaw*sw)
        P['neck'] = (-lean*.4, 0, -yaw*sw); P['head'] = (-lean*.45+.025*cos(2*w), .02*sin(w), -yaw*sw)
        for S, s in (('L',1), ('R',-1)):
            P['upperarm.'+S] = (s*arm_a*sw+.10*(elbow > 1), -s*.20, 0)
            P['forearm.'+S] = (-elbow+s*arm_a*.45*cos(w-.5), 0, 0); P['hand.'+S] = (-.12, 0, 0)
        P['_b1'] = (-lean*.3-.10*cos(2*w-1)*(1+lean*3), .07*sin(w-.6), 0); P['_b2'] = (-.10*cos(2*w-2)*(1+lean*3), .10*sin(w-1.3), 0)
        return P
    return f
def idle(u):
    P = {}; w = 2*pi*u; br = sin(2*w); hz = HIP-.018+.004*br
    for S, f in (('L',.03), ('R',-.03)): leg(P, S, f, ANK, 0, hz)
    look = sin(w)*abs(sin(w))
    P['_loc'] = (.010*sin(w), 0, hz-HIP); P['hips'] = (0,0,0); P['spine'] = (.02+.012*br,0,0); P['chest'] = (.018*br,0,.05*look)
    P['neck'] = (0,0,.12*look); P['head'] = (.03-.015*br,.05*sin(w+.8),.28*look)
    for S, s in (('L',1), ('R',-1)):
        P['upperarm.'+S] = (.04+.015*br,-s*(.17+.015*br),0); P['forearm.'+S] = (-.28-.02*br,0,0); P['hand.'+S] = (-.05,0,0)
    P['_b1'] = (.03*br,.04*sin(w-.5),0); P['_b2'] = (.03*br,.06*sin(w-1),0)
    return P
def wave(u):
    P = idle(0); s = lambda a, b: (lambda t: t*t*(3-2*t))(min(1, max(0, (u-a)/(b-a))))
    k = s(0,.2)*(1-s(.78,1)); q = sin(2*pi*u*5)*k
    P['upperarm.R'] = (.04*(1-k)-.35*k, .17+1.75*k, 0); P['forearm.R'] = (-.28*(1-k)-.15*k, (.85+.38*q)*k, 0); P['hand.R'] = (-.05, .22*sin(2*pi*u*5-.7)*k, 0)
    P['head'] = (.03-.06*k, -.13*k, 0); P['chest'] = (-.03*k, -.05*k, 0); P['_b1'] = (0, .10*k, 0)
    return P
# gestos: van de la postura quieta a `meta` y vuelven. hz: cuánto baja la cadera; pies: (adelante, alto, giro) de cada uno
SUAVE = lambda t: (lambda t: t*t*(3-2*t))(min(1, max(0, t)))
def gesto(meta, llega, vuelve, baja=0, pies=((.03,0,0),(-.03,0,0)), extra=None):
    def f(u):
        P = idle(0); k = SUAVE(u/llega)*(1-SUAVE((u-vuelve)/(1-vuelve))); hz = HIP-.018-baja*k
        for S, o, (fw, al, gi) in (('L',.03,pies[0]), ('R',-.03,pies[1])): leg(P, S, o+(fw-o)*k, ANK+al*k, gi*k, hz)
        P['_loc'] = (0, 0, hz-HIP)
        for n, m in {**meta, **(extra(u) if extra else {})}.items(): P[n] = tuple(a+(b-a)*k for a, b in zip(P.get(n, (0,0,0)), m))
        return P
    return f
agacharse = gesto({'spine': (.42,0,0), 'chest': (.34,0,-.12), 'neck': (-.1,0,0), 'head': (.02,0,0), 'upperarm.R': (-1.0,.02,0), 'forearm.R': (-.22,0,0), 'hand.R': (-.25,0,0),
                   'upperarm.L': (-.55,-.12,0), 'forearm.L': (-.95,0,0)}, .36, .62, baja=.20, pies=((.13,0,0),(-.13,.055,.75)))
def tirar(u):                                                 # las manos llegan al cajón y tiran
    t = SUAVE((u-.42)/.2)
    return {'upperarm.R': (-1.15+.45*t,.02,0), 'forearm.R': (-.45-.75*t,0,0), 'upperarm.L': (-1.05+.42*t,-.02,0), 'forearm.L': (-.5-.7*t,0,0), 'spine': (.16-.18*t,0,0)}
alcanzar = gesto({'head': (.16,0,0), 'hand.R': (-.1,0,0)}, .32, .70, extra=tirar)
entregar = gesto({'spine': (.10,0,0), 'chest': (.08,0,.16), 'head': (0,0,-.08), 'upperarm.R': (-.95,-.04,0), 'forearm.R': (-.55,0,0), 'hand.R': (.1,0,0)}, .25, .75)
pensar = gesto({'spine': (.05,0,0), 'chest': (.04,0,.06), 'neck': (.04,0,0), 'head': (.06,.09,-.05), 'upperarm.R': (-.60,-.10,0), 'forearm.R': (-1.95,.62,0), 'hand.R': (-.25,0,0),
                'upperarm.L': (-.18,-.10,0), 'forearm.L': (-1.30,0,-.75)}, .18, .82)
def agitar(u):
    q = sin(2*pi*u*5)
    return {'upperarm.R': (-.95+.10*q,.42,0), 'forearm.R': (-1.45-.12*q,0,0), 'upperarm.L': (-.95-.10*q,-.42,0), 'forearm.L': (-1.45+.12*q,0,0), 'head': (.22,0,.22*q)}
susto = gesto({'spine': (.16,0,0), 'chest': (.14,0,0)}, .14, .78, baja=.05, extra=agitar)
def hablar(u):
    P = idle(0); w = 2*pi*u; hz = HIP-.018; a, b = .5+.5*sin(w-.6), .5+.5*sin(w+2.2)
    for S, f in (('L',.03), ('R',-.03)): leg(P, S, f, ANK, 0, hz)
    P['spine'] = (.03+.015*sin(2*w),0,.03*sin(w)); P['chest'] = (.02*sin(2*w),0,.06*sin(w)); P['head'] = (.03+.06*sin(3*w),.05*sin(w+1),.09*sin(w+.5))
    P['upperarm.R'] = (-.12-.38*a,.14,0); P['forearm.R'] = (-.55-.75*a+.14*sin(4*w)*a,0,0); P['hand.R'] = (.05+.25*sin(4*w-.6)*a,0,0)
    P['upperarm.L'] = (-.06-.22*b,-.15,0); P['forearm.L'] = (-.45-.55*b+.12*sin(3*w)*b,0,0); P['hand.L'] = (.2*sin(3*w-.6)*b,0,0)
    return P
WALK = dict(stance=.62, stride=.42, lift=.045, off=.8, drop=.050, bob=.016, bphase=pi+.9, lean=.04, arm_a=.36, elbow=.35, yaw=.07)
RUN = dict(stance=.40, stride=.46, lift=.13, off=1.2, drop=.070, bob=.026, bphase=.75, lean=.22, arm_a=.62, elbow=1.35, yaw=.11)
CLIPS = {'idle':(idle,120), 'walk':(locomotion(**WALK),27), 'run':(locomotion(**RUN),17), 'saludar':(wave,78), 'agacharse':(agacharse,62), 'alcanzar':(alcanzar,54), 'entregar':(entregar,60), 'pensar':(pensar,84), 'susto':(susto,54), 'hablar':(hablar,120)}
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
json.dump(vel, open(OUT+'/evaristo.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'evaristo.blend'))
bpy.ops.export_scene.gltf(filepath=OUT+'/evaristo.glb', export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS')
print('VERTS', len(V), 'VEL', vel, 'DESLIZAMIENTO_M', deslizamiento)
