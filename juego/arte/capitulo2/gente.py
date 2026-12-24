"""Los secundarios del capitulo 2, generados por codigo: modelo, esqueleto, mandibula y animaciones. Disenos propios.
Uso: blender -b --factory-startup -P gente.py -- ../../public <domino|tacio|remedios|cuna|callado> [hojas de prueba]
Escribe personajes/<quien>/<quien>.glb y .json, y el retrato de los subtitulos en retratos/<quien>.webp"""
import bpy, bmesh, os, sys, json
from math import sin, cos, pi, atan2, acos
from mathutils import Vector, Euler
PUB, QUIEN, *PRUEBA = sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; FPS = 30; sc.render.fps = FPS
def srgb(h): return [((c/255)/12.92 if c/255 <= .04045 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(h)]+[1]
# ---------- fichas ----------
# e: altura de piernas y tronco; an: ancho; pz: panza; caderas, hombros y largo de brazos salen de ahi
FICHAS = {
  'domino':   dict(pierna=.90, tronco=.60, an=.165, pz=.0,  brazo=.62, lx=.085, craneo=(.128,.142,.165), quijada=(.078,.085,.062), saco='D19A2A', solapa='6B1730', pant='2A1B33', pelo='1B1016', acento='1F8F8A', ojo='FFC45A', falda=.12),
  'tacio':    dict(pierna=.50, tronco=.52, an=.215, pz=.06, brazo=.52, lx=.10,  craneo=(.168,.150,.122), quijada=(.128,.118,.066), saco='6E5637', solapa='4C3A25', pant='3D4238', pelo='9A958A', acento='4F6B3C', ojo='BFE39A', falda=.26),
  'remedios': dict(pierna=.66, tronco=.56, an=.225, pz=.03, brazo=.56, lx=.11,  craneo=(.165,.152,.150), quijada=(.098,.100,.058), saco='B8385E', solapa='F0E4CC', pant='2F3E57', pelo='2B1A2E', acento='E9A12B', ojo='FFB47A', falda=.40),
  'cuna':     dict(pierna=.62, tronco=.66, an=.300, pz=.03, brazo=.66, lx=.13,  craneo=(.122,.128,.132), quijada=(.128,.122,.078), saco='59646E', solapa='3C444C', pant='2B2F36', pelo='15161A', acento='A8402E', ojo='FF9A6A', falda=.22),
  'callado':  dict(pierna=.86, tronco=.68, an=.205, pz=.0,  brazo=.70, lx=.095, craneo=(.150,.150,.172), quijada=(.092,.095,.060), saco='1C2226', solapa='11161A', pant='14181B', pelo='0C0F11', acento='2E6B57', ojo='7CF2B0', falda=.42),
}
K = FICHAS[QUIEN]
COL = dict(hueso=('E9DDBE',.5), negro=('120E14',.5), saco=(K['saco'],.82), solapa=(K['solapa'],.7), pantalon=(K['pant'],.85), pelo=(K['pelo'],.28 if QUIEN == 'domino' else .7),
    acento=(K['acento'],.6), cuero=('3A2318',.45), camisa=('EFE6D2',.8), laton=('D2A048',.3), luz=(K['ojo'],.4), adorno=('C8405A',.6))
mats, MI = [], {}
for i,(n,(h,r)) in enumerate(COL.items()):
    m = bpy.data.materials.new(n)
    if not m.node_tree: m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(h); b.inputs['Roughness'].default_value = r
    if n == 'laton': b.inputs['Metallic'].default_value = .85
    if n == 'luz': b.inputs['Emission Color'].default_value = srgb(h); b.inputs['Emission Strength'].default_value = 4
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

# ---------- medidas ----------
ANK = .10; HIP = K['pierna']; KNEE = ANK+(HIP-ANK)*.5; LX = K['lx']; T = K['tronco']; AN = K['an']; PZ = K['pz']
ZC, ZP, ZN = HIP+T*.16, HIP+T*.55, HIP+T*.93; ZH = ZN+.07; SH = HIP+T*.83; AX = AN+.075
ELB = SH-K['brazo']*.5; WR = SH-K['brazo']*.93; A = K['saco']; H = rigid('head'); G = AN/.2   # G: grosor de brazos y piernas
CR, QU = K['craneo'], K['quijada']; HC = Vector((0, -.012, ZH+QU[2]*1.5+CR[2]*.72))
JOROBA = .05 if QUIEN == 'tacio' else 0
def torso(p):
    z = p.z
    if z > ZP: t = min(1, (z-ZP)/.1); return {'chest': t, 'spine': 1-t}
    t = min(1, max(0, (z-HIP-.02)/.14)); k = min(1, max(0, (HIP+.04-z)/.24))*.95*(1-t); l = min(1, max(0, .5+p.x/(AN*1.1)))
    return {'spine': t, 'hips': 1-t-k, 'thigh.L': k*l, 'thigh.R': k*(1-l)}
z0 = HIP-K['falda']; ab = 1+K['falda']*.55                     # ruedo del saco, mas acampanado cuanto mas largo
AH = AN*(1.12 if QUIEN in ('cuna','callado','domino') else .98)  # hombros
cin = {'domino':.74,'remedios':.80}.get(QUIEN, .95)               # cintura
TORSO = smooth_rings([(0,0,z0,AN*ab,AN*.86*ab),(0,0,(z0+HIP)/2+.02,AN*(1+(ab-1)*.6),AN*.84),(0,-PZ*.5,HIP+T*.12,AN*(cin+1)/2,AN*.80+PZ*.8),(0,-PZ*.6,HIP+T*.30,AN*cin,AN*.70*cin+.02+PZ),
    (0,JOROBA*.5,HIP+T*.60,AN*1.0,AN*.72+PZ*.4),(0,JOROBA,HIP+T*.80,AH,AN*.62+JOROBA*.6),(0,JOROBA*.6,HIP+T*.91,AH*.74,AN*.44),(0,0,ZN,.065,.065)])
tube(TORSO, 'saco', torso, 48)
tube([(0,0,z0+.03,AN*.7,AN*.6),(0,0,z0+.005,AN*ab*.93,AN*.8*ab),(0,0,z0-.012,AN*ab*1.005,AN*.865*ab),(0,0,z0-.006,AN*ab*1.02,AN*.88*ab),(0,0,z0+.028,AN*ab*1.01,AN*.87*ab)], 'solapa', torso, 48)
def perfil(z):
    for a, b in zip(TORSO, TORSO[1:]):
        if a[2] <= z <= b[2]: t = (z-a[2])/(b[2]-a[2]); return [a[i]+(b[i]-a[i])*t for i in (1,3,4)]
    return [TORSO[0][i] for i in (1,3,4)]
def piel(x, z, d=.004):
    y, rx, ry = perfil(z); return Vector((x, y-(ry+d)*(1-min(.98,(x/rx)**2))**.5, z))
zz = lambda f: HIP+T*f
def lamina(pts, mat, d=.014):
    """franja sobre el torso: (altura, x de un borde, x del otro)"""
    rows = []
    for z, a, b in pts: rows.append([piel(a+(b-a)*i/6, z, d) for i in range(7)]+[piel(a+(b-a)*i/6, z, -.006) for i in range(6, -1, -1)])
    grid(rows, mat, torso)
def boton(x, f, m='laton', r=.013): blob(piel(x, zz(f), .003), (r,.007,r), m, torso, n=12, m=6)
# pechera, solapas y abrigo segun quien
if QUIEN != 'remedios':
    if QUIEN != 'callado': lamina([(zz(.42),-.004,.004),(zz(.55),-AN*.2,AN*.2),(zz(.72),-AN*.32,AN*.32),(zz(.88),-AN*.26,AN*.26)], 'camisa', .005)
    for s in (-1, 1): lamina([(zz(.36),s*.004,s*.010),(zz(.46),s*AN*.06,s*AN*.38),(zz(.62),s*AN*.16,s*AN*.70),(zz(.64),s*AN*.18,s*AN*.50),(zz(.76),s*AN*.27,s*AN*.64),(zz(.88),s*AN*.26,s*AN*.52)], 'solapa', .016)
    for f in (.10,.24): boton(.012, f)
    for s in (-1, 1): blob(piel(s*AN*.62, zz(.06), .003), (AN*.26,.012,.016), 'solapa', torso, (0,0,s*.55), .5)
path([(0,0,ZN-.03),(0,0,ZH+.05)], .032, 'hueso', rigid('neck'), 14)
# ---------- cabeza: craneo y mandibula aparte, que gira al hablar ----------
SK = [(HC, CR)]; PQ = HC+Vector((0,-CR[1]*.16,-CR[2]*.80-QU[2]*.30)); e = .80 if QUIEN in ('tacio','cuna') else .94
blob(HC, CR, 'hueso', H, e=e, n=44, m=28)
POM = PQ+Vector((0,.004,QU[2]*.78)); blob(POM, (QU[0]*1.02,QU[1]*.98,QU[2]*.52), 'hueso', H, e=.8, n=32, m=14); SK.append((POM, (QU[0]*1.02,QU[1]*.98,QU[2]*.52)))
blob(PQ+Vector((0,.006,QU[2]*.25)), (QU[0]*.88,QU[1]*.86,QU[2]*.6), 'negro', H, n=24, m=10)      # lo oscuro de la boca
J0 = len(V); blob(PQ, QU, 'hueso', H, e=.78 if QUIEN in ('tacio','cuna') else .86, n=36, m=20)
def frente(c, r, x, z): k = 1-(abs(x-c.x)/r[0])**2.2-(abs(z-c.z)/r[2])**2.2; return c.y-r[1]*max(0, k)**.47 if k > 0 else 9
def face(x, z, lift=0): return Vector((x, min([0]+[frente(c, r, x, z) for c, r in SK])-lift, z))
def dientes(z, c, r, mat='negro', alto=.016, n=4, dorado=None):
    paso = r[0]*.72/n
    for i in range(-n, n+1): x = i*paso; y = frente(c, r, x, z); path([(x, y-.001, z-alto), (x, y-.002, z), (x, y-.001, z+alto)], .0024, mat, H, 6)
zb = PQ.z+QU[2]*.62; dientes(PQ.z+QU[2]*.45, PQ, QU, alto=.013)
if QUIEN == 'domino': blob((QU[0]*.36, frente(PQ, QU, QU[0]*.36, PQ.z+QU[2]*.45)-.001, PQ.z+QU[2]*.47), (.008,.005,.013), 'laton', H, n=10, m=6)   # diente de oro
J1 = len(V); dientes(POM.z-QU[2]*.02, POM, SK[1][1], alto=.014)
EX, EZ = CR[0]*.43, HC.z-CR[2]*.02; OJ = {'domino':(.036,.044),'tacio':(.034,.032),'remedios':(.045,.047),'cuna':(.031,.026),'callado':(.040,.034)}[QUIEN]
for s in (-1, 1):
    c = face(s*EX, EZ); yaw = s*.40; blob(c+Vector((0,.007,0)), (OJ[0],.020,OJ[1]), 'negro', H, (0,s*{'domino':.25,'cuna':-.3,'callado':-.2}.get(QUIEN,0),yaw), .9)
    blob(c+Vector((0,-.012,0)), (.010,.006,.010), 'luz', H, n=12, m=8)
for s in (-1, 1): blob(face(s*.008, HC.z-CR[2]*.36), (.0075,.010,.017), 'negro', H, (0,-s*.35,0), n=12, m=8)       # nariz
# ---------- lo propio de cada uno ----------
if QUIEN == 'domino':
    # jopo de laca en tres olas, bigote dibujado, panuelo al cuello, flor y panuelo de bolsillo
    blob(HC+Vector((0,.022,CR[2]*.42)), (CR[0]*1.05,CR[1]*1.02,CR[2]*.70), 'pelo', H, (-.28,0,0), n=40, m=22)
    for k,(y,z,r) in enumerate(((-.085,.135,.066),(-.040,.178,.074),(.030,.172,.078))): blob(HC+Vector((.012*(1-k),y,z)), (CR[0]*(.80+.05*k),r,r*.82), 'pelo', H, (-.35+.3*k,.10,0), n=36, m=18)
    path([face(x/100*s, POM.z+.030+.00016*x*x, .003) for s in (-1,) for x in range(-5, 6)], .0045, 'pelo', H)
    for s in (-1, 1): path([face(s*.05, POM.z+.034, .003), Vector((s*.075, face(s*.05, POM.z+.034).y+.012, POM.z+.052)), Vector((s*.082, face(s*.05, POM.z+.034).y+.022, POM.z+.066))], .0035, 'pelo', H)
    blob((0,-.02,ZN+.005), (.088,.078,.034), 'acento', rigid('chest')); blob(piel(0,zz(.84),.022), (.040,.020,.036), 'acento', torso, (.2,0,0), .8); blob(piel(0,zz(.72),.012), (.034,.013,.060), 'acento', torso, e=.7)
    boton(0,.80,'laton',.010); 
    for k in range(7): a = 2*pi*k/7; blob(piel(-AN*.50,zz(.76),.026)+Vector((.017*cos(a),0,.017*sin(a))), (.012,.008,.012), 'adorno', torso, n=10, m=6)
    blob(piel(AN*.52,zz(.66),.012), (.026,.007,.018), 'camisa', torso, (0,.3,.4), .5)
if QUIEN == 'tacio':
    # boina, anteojos remendados, bufanda raida, remiendos y un monedero con candado
    HO = HC+Vector((.012,.012,CR[2]*.62)); tube(smooth_rings([(HO.x,HO.y,HO.z-.028,CR[0]*.98,CR[1]*.98),(HO.x,HO.y,HO.z,CR[0]*1.08,CR[1]*1.08),(HO.x+.02,HO.y,HO.z+.035,CR[0]*1.24,CR[1]*1.22),(HO.x+.025,HO.y,HO.z+.062,CR[0]*1.02,CR[1]*1.0),(HO.x+.02,HO.y,HO.z+.074,.03,.03)]), 'acento', H, 40)
    blob(HO+Vector((.02,0,.084)), (.010,.010,.018), 'acento', H, n=10, m=6)
    for s in (-1, 1):
        c = face(s*EX, EZ, .024); path([c+Vector((.050*cos(2*pi*k/26), .012*abs(cos(2*pi*k/26)), .044*sin(2*pi*k/26))) for k in range(26)], .0048, 'laton', H, closed=True)
        path([c+Vector((s*.05,.012,0)), (s*CR[0]*.98,-.02,EZ+.006), (s*CR[0]*1.0,.05,EZ+.004)], .004, 'laton', H)
    path([face(-EX+.05, EZ, .024), face(0, EZ+.006, .022), face(EX-.05, EZ, .024)], .005, 'camisa', H)      # puente con cinta
    for s in (-1, 1): blob((s*CR[0]*.93,.03,HC.z-.02), (.020,.05,.045), 'pelo', H)
    blob((0,-.01,ZN+.004), (.112,.100,.040), 'acento', rigid('chest')); blob(piel(.05,zz(.76),.022), (.036,.014,.085), 'acento', torso, (.1,.15,0), .6)
    for x, f, w in ((-.10,.05,.040),(.12,.40,.034)): blob(piel(x,zz(f),.002), (w,.007,w), 'solapa', torso, (0,.2,x*2.5), .3)
    m = piel(.145,zz(.02),.03); blob(m, (.048,.030,.042), 'cuero', torso, e=.6); blob(m+Vector((0,-.030,-.004)), (.015,.009,.013), 'laton', torso, e=.5, n=12, m=8)
if QUIEN == 'remedios':
    # rodete con lapices, aros, flor, petalos alrededor de los ojos, cuello y delantal
    blob(HC+Vector((0,.030,.030)), (CR[0]*1.05,CR[1]*.98,CR[2]*.99), 'pelo', H, (-.45,0,0), n=40, m=24); blob(HC+Vector((0,.045,CR[2]*1.05)), (.085,.080,.070), 'pelo', H)
    path([HC+Vector((.075*cos(k/16*2*pi),.045+.07*sin(k/16*2*pi),CR[2]*.80)) for k in range(16)], .011, 'acento', H, closed=True)
    for s in (-1, 1): path([HC+Vector((-s*.10,.03,CR[2]*.92)), HC+Vector((s*.13,.05,CR[2]*1.30))], .006, 'acento' if s > 0 else 'adorno', H)
    for s in (-1, 1): path([Vector((s*(CR[0]*.99),-.005,HC.z-.065))+Vector((0,.026*cos(k/18*2*pi),.026*sin(k/18*2*pi)-.012)) for k in range(18)], .0045, 'laton', H, closed=True)
    for s in (-1, 1):
        for k in range(10): a = 2*pi*k/10; p = face(s*EX+.058*cos(a), EZ+.060*sin(a)); blob(p, (.013,.005,.009), 'adorno' if k%2 else 'acento', H, (0,-a,s*.4), n=10, m=6)
    f0 = HC+Vector((CR[0]*.80,-.055,CR[2]*.62))
    for k in range(9): a = 2*pi*k/9; blob(f0+Vector((.026*cos(a),-.012,.026*sin(a))), (.019,.012,.019), 'adorno', H, n=10, m=6)
    blob(f0+Vector((0,-.024,0)), (.014,.010,.014), 'acento', H, n=10, m=6)
    lamina([(z0+.05,-AN*.72,AN*.72),(HIP-.12,-AN*.74,AN*.74),(zz(.10),-AN*.70,AN*.70),(zz(.30),-AN*.56,AN*.56)], 'solapa', .014); lamina([(zz(.30),-AN*.40,AN*.40),(zz(.50),-AN*.46,AN*.46),(zz(.70),-AN*.44,AN*.44)], 'solapa', .014)
    tube([(0,-PZ*.6,zz(.27),AN*cin*1.0,AN*.70*cin+.02+PZ),(0,-PZ*.6,zz(.275),AN*cin*1.05,(AN*.70*cin+.02+PZ)*1.08),(0,-PZ*.6,zz(.34),AN*cin*1.07,(AN*.70*cin+.02+PZ)*1.10),(0,-PZ*.6,zz(.345),AN*cin*1.0,AN*.70*cin+.02+PZ)], 'acento', torso, 40)
    for s in (-1, 1): path([piel(s*AN*.40,zz(.69),.014), piel(s*AN*.36,zz(.80),.012), piel(s*AN*.30,zz(.89),.012)], .012, 'solapa', torso); blob(piel(s*.045,zz(.90),.012), (.050,.012,.026), 'camisa', torso, (0,s*.5,0), .7)
    blob(piel(AN*.35,HIP-.08,.012), (.055,.008,.045), 'camisa', torso, e=.4)
if QUIEN == 'cuna':
    # cabeza de cuna invertida, sombrero alto y angosto, corbata corta, cicatriz
    c0 = HC.z+CR[2]*.52; tube([(0,0,c0-.004,.12,.12),(0,0,c0-.008,.186,.180),(0,0,c0+.004,.192,.186),(0,0,c0+.012,.130,.130)], 'pelo', H, 40)
    tube(smooth_rings([(0,0,c0+.004,.132,.132),(0,0,c0+.09,.120,.120),(0,.004,c0+.19,.112,.112),(0,.006,c0+.215,.085,.085),(0,.006,c0+.212,.02,.02)]), 'pelo', H, 40); tube([(0,0,c0+.010,.130,.130),(0,0,c0+.012,.137,.137),(0,0,c0+.050,.132,.132),(0,0,c0+.052,.124,.124)], 'acento', H, 40)
    path([face(.030, HC.z+.045,.001), face(.050, HC.z+.010,.001), face(.066, HC.z-.055,.001)], .0035, 'negro', H)
    blob(piel(0,zz(.86),.018), (.026,.016,.020), 'acento', torso, e=.7); lamina([(zz(.60),-.006,.006),(zz(.64),-.045,.045),(zz(.84),-.022,.022)], 'acento', .020)
if QUIEN == 'callado':
    # cuello alto que le tapa la boca, hongo y guantes; solo se ven los ojos verdes
    tube(smooth_rings([(0,.0,ZN-.05,.16,.14),(0,.004,ZN+.03,.150,.140),(0,.006,PQ.z+QU[2]*.2,.150,.150),(0,.006,PQ.z+QU[2]*1.05,.168,.166),(0,.006,PQ.z+QU[2]*1.12,.160,.158),(0,.006,PQ.z+QU[2]*.2,.135,.135)]), 'solapa', rigid('chest'), 44)
    c0 = HC.z+CR[2]*.40; tube([(0,0,c0-.008,.12,.12),(0,0,c0-.020,.200,.206),(0,0,c0-.006,.215,.220),(0,0,c0+.006,.205,.210),(0,0,c0+.012,.150,.150)], 'pelo', H, 44)
    tube(smooth_rings([(0,0,c0,.158,.156),(0,0,c0+.06,.158,.156),(0,0,c0+.115,.128,.126),(0,0,c0+.140,.06,.06),(0,0,c0+.143,.01,.01)]), 'pelo', H, 44); tube([(0,0,c0+.006,.156,.154),(0,0,c0+.008,.164,.162),(0,0,c0+.036,.163,.161),(0,0,c0+.038,.154,.152)], 'acento', H, 44)
    for f in (.05,.22,.39,.56,.72): boton(-AN*.30,f,'acento',.015), boton(AN*.30,f,'acento',.015)
# ---------- brazos ----------
guante = 'solapa' if QUIEN == 'callado' else 'hueso'
for s, S in ((1,'L'), (-1,'R')):
    x = s*AX; ua, fa, hd = 'upperarm.'+S, 'forearm.'+S, 'hand.'+S; r = min(.068, .052*G**.6)
    def armw(p, ua=ua, fa=fa, s=s):
        d = blend(ua, fa, ELB, .05)(p); k = min(1, max(0, (s*p.x-AN*.72)/.075)) if p.z > SH-.11 else 1
        return {**{b: w*k for b, w in d.items()}, 'chest': 1-k}
    puno = {'remedios': ELB-.05}.get(QUIEN, WR+.035)
    tube(smooth_rings([(s*AH*.62,JOROBA*.7,SH+.045,.035,.045),(s*AH*.90,JOROBA*.5,SH+.036,r*1.05,r*1.15),(x-s*.012,0,SH-.022,r*1.18,r*1.24),(x,0,SH-.11,r*1.04,r*1.08),(x,0,ELB,r*.96,r),(x,0,(ELB+puno)/2,r*.94,r*.96),(x,0,puno,r*1.02,r*1.04)]), 'saco', armw, 26)
    tube([(x,0,puno-.012,r*.9,r*.9),(x,0,puno-.008,r*1.10,r*1.12),(x,0,puno+.030,r*1.10,r*1.12),(x,0,puno+.034,r*.94,r*.96)], 'solapa' if QUIEN != 'domino' else 'camisa', rigid(fa), 26)
    path([(x,0,puno+.03),(x,0,WR)], .017, guante, rigid(fa)); blob((x,0,WR-.035), (.021,.040,.042), guante, rigid(hd), e=.8)
    for k in range(4):
        y = -.030+k*.020; L = (.05,.06,.056,.045)[k]; g = .0135 if QUIEN == 'callado' else .0105
        blob((x,y,WR-.085), (g,g*.95,.023), guante, rigid(hd), n=10, m=8); blob((x-s*.005,y,WR-.09-L*.55), (g*.92,g*.88,.023), guante, rigid(hd), (0,s*.2,0), n=10, m=8)
    blob((x-s*.008,-.048,WR-.045), (.011,.012,.027), guante, rigid(hd), (-.6,0,0), n=10, m=8)
# ---------- piernas y zapatos ----------
for s, S in ((1,'L'), (-1,'R')):
    x = s*LX; th, sn, ft = 'thigh.'+S, 'shin.'+S, 'foot.'+S; r = .058*G**.7
    if QUIEN == 'remedios':
        path([(x,0,HIP-.12),(x,0,KNEE),(x,0,ANK+.02)], .022, 'hueso', blend(th, sn, KNEE, .05), 14); blob((x,-.004,KNEE), (.032,.034,.036), 'hueso', rigid(sn), n=14, m=8)
        tube([(x,0,.10,.030,.034),(x,0,.17,.034,.036),(x,0,.20,.038,.040),(x,0,.202,.026,.028)], 'camisa', rigid(sn), 20)
    else: tube(smooth_rings([(x,0,HIP+.02,r*1.2,r*1.35),(x,0,HIP-.12,r*1.12,r*1.24),(x,0,KNEE,r*.92,r),(x,0,.24,r*.90,r*1.0),(x,0,.085,r*1.02,r*1.14)]), 'pantalon', blend(th, sn, KNEE, .05), 28)
    lz = .150 if QUIEN == 'domino' else .122; an = .040 if QUIEN == 'domino' else .050+.012*(QUIEN == 'cuna')
    blob((x,-.052,.048), (an,lz,.042), 'cuero', rigid(ft), e=.8); blob((x,-.052,.012), (an*1.06,lz*1.03,.012), 'negro', rigid(ft), e=.6); blob((x,.045,.022), (an*.8,.040,.022), 'negro', rigid(ft), e=.5)
    if QUIEN == 'domino': blob((x,-.118,.060), (an*.82,.066,.034), 'camisa', rigid(ft), e=.85)                    # zapatos de dos colores

me = bpy.data.meshes.new(QUIEN); me.from_pydata(V, [], F)
for m in mats: me.materials.append(m)
me.polygons.foreach_set('material_index', FM); me.polygons.foreach_set('use_smooth', [True]*len(F)); me.update()
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new(QUIEN, me); sc.collection.objects.link(ob)
# mandibula: gira sobre las bisagras, a los costados del craneo
ob.shape_key_add(name='Basis'); ab_ = ob.shape_key_add(name='boca'); BI = Vector((0, PQ.y+QU[1]*.75, PQ.z+QU[2]*.9)); RB = Euler((.30,0,0)).to_matrix()
for i in range(J0, J1): ab_.data[i].co = BI+RB@(me.vertices[i].co-BI)

# ---------- esqueleto (mismos nombres de hueso que Manny y Nilda) ----------
B = {'root':((0,0,0),(0,0,.1),None), 'hips':((0,0,HIP),(0,0,ZC),'root'), 'spine':((0,0,ZC),(0,0,ZP),'hips'),
     'chest':((0,0,ZP),(0,0,ZN),'spine'), 'neck':((0,0,ZN),(0,0,ZH),'chest'), 'head':((0,0,ZH),(0,0,ZH+.3),'neck')}
for s, S in ((1,'L'), (-1,'R')):
    x, l = s*AX, s*LX
    B['upperarm.'+S] = ((s*(AX-.05),0,SH),(x,0,ELB),'chest'); B['forearm.'+S] = ((x,0,ELB),(x,0,WR),'upperarm.'+S); B['hand.'+S] = ((x,0,WR),(x,0,WR-.12),'forearm.'+S)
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
def sentar(P, abre=0):
    """cadera a la altura de un asiento, muslos al frente"""
    hz = ANK+L2+.012
    for S in 'LR': leg(P, S, L1*.97, ANK, 0, hz)
    P['_loc'] = (0, 0, hz-HIP); return P
def sentado(u):
    P = sentar(idle(u)); w = 2*pi*u
    for S, s in (('L',1), ('R',-1)): P['upperarm.'+S] = (-.52,-s*.10,0); P['forearm.'+S] = (-.95+.02*sin(2*w),0,-s*.35)
    P['spine'] = (.06,0,0); return P
def sentado_hablar(u):
    P = sentar(hablar(u)); w = 2*pi*u; a = .5+.5*sin(w); P['upperarm.L'] = (-.52,-.10,0); P['forearm.L'] = (-.95,0,-.35)
    P['upperarm.R'] = (-.55-.25*a,.10,0); P['forearm.R'] = (-.95-.35*a+.10*sin(4*w),0,.2); return P
def toser(u):
    P = idle(0); w = 2*pi*u; q = max(0, sin(3*w))**.6
    P['spine'] = (.28+.16*q,0,0); P['chest'] = (.20+.12*q,0,0); P['head'] = (.05+.16*q,0,.05*sin(w)); P['upperarm.R'] = (-.75,-.05,0); P['forearm.R'] = (-1.75,.45,0); P['upperarm.L'] = (-.35,-.1,0); P['forearm.L'] = (-1.2,0,-.6); return P
def limpiar(u):
    P = idle(0); w = 2*pi*u; P['spine'] = (.16,0,.05*sin(w)); P['chest'] = (.08,0,.06*sin(w)); P['head'] = (.18,0,.10*sin(w))
    P['upperarm.R'] = (-.72+.12*cos(w),.05+.10*sin(w),0); P['forearm.R'] = (-.80-.18*cos(w),0,.35*sin(w)); P['upperarm.L'] = (-.45,-.12,0); P['forearm.L'] = (-.85,0,0); return P
k = (HIP/.62)
WALK = dict(stance=.62, stride=.42*k, lift=.045, off=.8, drop=.050, bob=.016, bphase=pi+.9, lean=.04 if QUIEN != 'tacio' else .12, arm_a=.36, elbow=.35, yaw=.07)
RUN = dict(stance=.40, stride=.46*k, lift=.13, off=1.2, drop=.070, bob=.026, bphase=.75, lean=.22, arm_a=.62, elbow=1.35, yaw=.11)
CLIPS = {'idle':(idle,120), 'walk':(locomotion(**WALK),27), 'run':(locomotion(**RUN),17), 'saludar':(wave,78), 'alcanzar':(alcanzar,54), 'entregar':(entregar,60), 'pensar':(pensar,84), 'susto':(susto,54), 'hablar':(hablar,120),
         'sentado':(sentado,120), 'sentado_hablar':(sentado_hablar,120), 'toser':(toser,48), 'limpiar':(limpiar,45)}
for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'
arm.animation_data_create(); acts = {}
for name, (fn, N) in CLIPS.items():
    act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act; prev = {}
    for fr in range(N+1):
        P = fn(fr/N)
        for pb in arm.pose.bones:
            n = pb.name
            if n == 'root': continue
            q = (REST[n].inverted() @ Euler(P.get(n, (0,0,0))).to_matrix() @ REST[n]).to_quaternion()
            if n in prev and prev[n].dot(q) < 0: q.negate()
            prev[n] = q.copy(); pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=fr)
        hb = arm.pose.bones['hips']; hb.location = REST['hips'].inverted() @ Vector(P['_loc']); hb.keyframe_insert('location', frame=fr)
        pass
    acts[name] = act
arm.animation_data.action = None
for name, act in acts.items():
    tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act); tr.mute = True
for pb in arm.pose.bones: pb.rotation_quaternion = (1,0,0,0); pb.location = (0,0,0)
vel = {n: round(c['stride']/(c['stance']*CLIPS[n][1]/FPS), 4) for n, c in (('walk',WALK), ('run',RUN))}
DEST = f'{PUB}/personajes/{QUIEN}'; os.makedirs(DEST, exist_ok=True); json.dump(vel, open(f'{DEST}/{QUIEN}.json', 'w'))
bpy.ops.export_scene.gltf(filepath=f'{DEST}/{QUIEN}.glb', export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_morph=True, export_morph_normal=False, export_try_sparse_sk=True)
print('VERTS', len(V), 'ALTO', max(v[2] for v in V), 'ASIENTO', ANK+L2-.05, 'VEL', vel)
# ---------- retrato ----------
def luz(c, e, t, p):
    d = bpy.data.lights.new('l', 'AREA'); d.color = c; d.energy = e; d.size = t; o = bpy.data.objects.new('l', d); o.location = p; sc.collection.objects.link(o); o.rotation_euler = (HC-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
def foto(archivo, pos, mira, foco, w, h, fondo=True):
    cd = bpy.data.cameras.new('c'); cd.lens = foco; o = bpy.data.objects.new('c', cd); o.location = pos; sc.collection.objects.link(o); o.rotation_euler = (Vector(mira)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.image_settings.file_format = 'WEBP' if archivo.endswith('webp') else 'PNG'; sc.render.filepath = os.path.abspath(archivo); bpy.ops.render.render(write_still=True)
sc.render.engine = 'BLENDER_EEVEE'; w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('3A2414'); w.node_tree.nodes['Background'].inputs[1].default_value = .7; sc.world = w; sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [] else 'None'
luz((1,.78,.5), 38, .6, (-.9,-1.1,HC.z+.7)); luz((.45,.65,1), 26, .5, (1.1,.5,HC.z+.3)); luz((1,.9,.75), 9, 1.2, (.6,-1.5,HC.z-.1))
arm.animation_data.nla_tracks['idle'].mute = False; sc.frame_set(0)
foto(f'{PUB}/retratos/{QUIEN}.webp', (-.42,-1.55,HC.z+.02), (0,0,HC.z-.02), 85, 256, 256)
if PRUEBA: arm.animation_data.nla_tracks['idle'].mute = True; arm.animation_data.nla_tracks['sentado_hablar' if QUIEN in ('cuna','callado') else 'hablar'].mute = False; ob.data.shape_keys.key_blocks['boca'].value = .8; foto(f'{PRUEBA[0]}/{QUIEN}.png', (-1.1,-4.2,HC.z*.75), (0,0,HC.z*.56), 60, 480, 800)
