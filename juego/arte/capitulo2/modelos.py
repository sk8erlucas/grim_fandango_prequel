"""Objetos del capitulo 2, modelados por codigo. Disenos propios.
Uso: blender -b --factory-startup -P modelos.py -- ../../public <nombre>... [--iconos] [--prueba carpeta]
Escribe objetos2/<nombre>.glb. Con --iconos hace public/inventario/<id>.webp (600 x 800, transparente) de los que van al bolsillo.
Las piezas que el juego mueve van como objetos aparte, con nombre y con el origen en su eje. El frente mira a -Y (en el juego, +z). Metros.
Los materiales llevan nombre: el juego cambia 'madera*', 'chapa*' y otros por sus texturas pintadas (ver src/capitulo2/modelos.js)."""
import bpy, bmesh, os, sys
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index('--')+1:]; PUB = A[0]; ICONOS = '--iconos' in A; PRUEBA = A[A.index('--prueba')+1] if '--prueba' in A else None
PEDIDOS = [a for i, a in enumerate(A[1:], 1) if not a.startswith('--') and A[i-1] != '--prueba']
def srgb(h): return [((c/255)/12.92 if c/255 <= .04045 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(h)]+[1]
# nombre: (color, rugosidad, metal, emision)
MAT = dict(madera=('6B4326',.6,0,0), madera_oscura=('3A2114',.5,0,0), madera_clara=('A9773F',.6,0,0), madera_roja=('6A2A18',.45,0,0), bronce=('B98A3E',.34,.9,0), cobre=('B4623A',.35,.9,0), cromo=('D5D6D2',.16,1,0), hierro=('34373C',.5,.8,0), acero=('8C9096',.32,.95,0),
    chapa_verde=('2F5547',.5,.4,0), chapa_roja=('8A2F20',.5,.35,0), chapa_gris=('59615F',.55,.5,0), oxido=('7A4424',.88,.35,0), oxido_claro=('A3622F',.9,.2,0), laca=('4A0F1C',.16,.25,0), laca_crema=('E2D2AC',.2,.1,0), goma=('17171A',.85,0,0), blanco=('EDE4CE',.35,0,0), negro=('0C0B0D',.4,0,0),
    vidrio=('101A20',.06,.2,0), vidrio_luz=('FFE0A0',.2,0,2.2), luz_roja=('FF5030',.3,0,2.4), luz_verde=('5CE0A0',.3,0,2.0), cuero_verde=('1F5A48',.42,0,0), cuero_rojo=('7E1F28',.4,0,0), cuero=('4A2C1B',.55,0,0), marmol=('D9D2C2',.18,0,0), papel=('E4D7B0',.9,0,0), tela=('B8AE98',.95,0,0), tela_sucia=('8C7F68',.95,0,0),
    cafe=('2A130A',.08,0,0), grasa=('15100B',.25,.1,0), rojo=('B5301F',.4,0,0), verde=('2C7546',.5,0,0), pimienta=('C9E8E0',.3,0,1.2), cordon=('5B4632',.9,0,0), marmol_negro=('14181B',.16,.05,0), jade=('2F7A70',.3,.05,0), marfil=('E6D9B8',.4,0,0), hoja=('1F5232',.6,0,0), hormigon=('858A86',.92,0,0), mostaza=('C7952B',.6,0,0))
MATS = {}
def material(n):
    if n in MATS: return MATS[n]
    h, r, m, e = MAT[n]; k = bpy.data.materials.new(n); k.use_nodes = True; b = next(x for x in k.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(h); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = srgb(h); b.inputs['Emission Strength'].default_value = e
    MATS[n] = k; return k

class Pieza:
    """Una malla que se arma sumando formas. `eje`: origen de la pieza en el modelo."""
    def __init__(s, nombre, eje=(0,0,0), padre=None): s.n, s.eje, s.padre, s.V, s.F, s.M, s.m = nombre, Vector(eje), padre, [], [], [], []; PIEZAS.append(s)
    def mi(s, mat):
        if mat not in s.m: s.m.append(mat)
        return s.m.index(mat)
    def sumar(s, bm, mat, T=None):
        b = len(s.V); bm.verts.index_update(); s.V += [(T@v.co if T else v.co.copy()) for v in bm.verts]; k = s.mi(mat)
        for f in bm.faces: s.F.append([b+v.index for v in f.verts]); s.M.append(k)
        bm.free(); return s
    def caja(s, c, t, mat, bisel=.008, rot=(0,0,0), seg=2):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = Vector((v.co.x*t[0], v.co.y*t[1], v.co.z*t[2]))
        w = min(bisel, min(t)*.45)
        if w > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=w, segments=seg, profile=.5, affect='EDGES')
        return s.sumar(bm, mat, Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4())
    def aros(s, rows, mat, cerrar=True, vuelta=False):
        n = len(rows[0]); b = len(s.V); k = s.mi(mat)
        for r in rows: s.V += [Vector(p) for p in r]
        for i in range(len(rows)-(0 if vuelta else 1)):
            for j in range(n): a, c, d, e = i*n+j, i*n+(j+1)%n, ((i+1)%len(rows))*n+(j+1)%n, ((i+1)%len(rows))*n+j; s.F.append([b+a, b+c, b+d, b+e]); s.M.append(k)
        if cerrar and not vuelta:
            for i in (0, len(rows)-1): s.F.append([b+i*n+j for j in range(n)]); s.M.append(k)
        return s
    def torno(s, perfil, mat, c=(0,0,0), eje='z', n=32, rot=None):
        """perfil: (radio, altura) girado alrededor del eje"""
        R = Euler(rot).to_matrix() if rot else {'z': Matrix.Identity(3), 'x': Euler((0,pi/2,0)).to_matrix(), 'y': Euler((-pi/2,0,0)).to_matrix()}[eje]; c = Vector(c)
        return s.aros([[c+R@Vector((max(r,.0005)*cos(2*pi*j/n), max(r,.0005)*sin(2*pi*j/n), h)) for j in range(n)] for r, h in perfil], mat)
    def cil(s, c, r, h, mat, eje='z', n=28, b=.004, rot=None): b = min(b, r*.4, h*.4); return s.torno([(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2)], mat, c, eje, n, rot)
    def bola(s, c, t, mat, n=24, m=14, e=1): t = (t,)*3 if not hasattr(t, '__len__') else t; pw = lambda x: (1 if x >= 0 else -1)*abs(x)**e; return s.aros([[Vector(c)+Vector((t[0]*pw(cos(a))*pw(cos(2*pi*j/n)), t[1]*pw(cos(a))*pw(sin(2*pi*j/n)), t[2]*pw(sin(a)))) for j in range(n)] for a in [-pi/2+pi*(i+.03)/(m+.06) for i in range(m+1)]], mat)
    def tubo(s, pts, r, mat, n=12, cerrado=False, esc=None):
        """tubo por los puntos; r fijo o lista. esc=(ancho, alto) aplasta la seccion"""
        P = [Vector(p) for p in pts]; N = len(P); rows = []; u0 = None
        for i, p in enumerate(P):
            a = P[(i-1)%N] if cerrado or i else p; d = P[(i+1)%N] if cerrado or i < N-1 else p; t = (d-a).normalized()
            if u0 is None: u0 = t.cross(Vector((0,0,1)) if abs(t.z) < .9 else Vector((0,1,0))).normalized()
            u = (u0-t*u0.dot(t)).normalized(); u0 = u; v = t.cross(u); q = r[i] if hasattr(r, '__len__') else r; ex, ey = esc or (1,1)
            rows.append([p+(u*cos(2*pi*j/n)*ex+v*sin(2*pi*j/n)*ey)*q for j in range(n)])
        return s.aros(rows, mat, vuelta=cerrado)
    def aro(s, c, R, r, mat, eje='z', n=36, m=10):
        q = {'z': lambda a: (cos(a),sin(a),0), 'x': lambda a: (0,cos(a),sin(a)), 'y': lambda a: (cos(a),0,sin(a))}[eje]; return s.tubo([Vector(c)+Vector(q(2*pi*k/n))*R for k in range(n)], r, mat, m, True)
    def plancha(s, pts, alto, mat, eje='y', c=(0,0,0)):
        """silueta plana (x, z) con espesor"""
        bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in pts]; f = bm.faces.new(vs); q = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in q['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, alto, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(.003, alto*.3), segments=1, affect='EDGES'); return s.sumar(bm, mat, Matrix.Translation(c)@{'y': Matrix.Identity(4), 'z': Euler((-pi/2,0,0)).to_matrix().to_4x4(), 'x': Euler((0,0,pi/2)).to_matrix().to_4x4()}[eje])
    def hacer(s):
        me = bpy.data.meshes.new(s.n); me.from_pydata([v-s.eje for v in s.V], [], s.F); [me.materials.append(material(m)) for m in s.m]; me.polygons.foreach_set('material_index', s.M); me.update()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); uv = bm.loops.layers.uv.new('uv')
        for f in bm.faces:                                  # UV en metros, por la cara dominante
            f.smooth = True; n = f.normal; k = max(range(3), key=lambda i: abs(n[i]))
            for l in f.loops: p = l.vert.co+s.eje; l[uv].uv = {0:(p.y,p.z),1:(p.x,p.z),2:(p.x,p.y)}[k]
        bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=rad(38)); o = bpy.data.objects.new(s.n, me); bpy.context.scene.collection.objects.link(o); s.o = o; return o
PIEZAS = []
def arco(cx, cz, r, a0, a1, n=20, y=0): return [(cx+r*cos(a0+(a1-a0)*i/n), y, cz+r*sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
def catmull(k, pasos=6):
    out = []; k = [Vector(p) for p in k]
    for i in range(len(k)-1):
        a, b, c, d = k[max(0,i-1)], k[i], k[i+1], k[min(len(k)-1,i+2)]
        for q in range(pasos): t = q/pasos; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[k[-1]]

# ================= garaje =================
def limusina():
    """Nariz hacia +x. El costado que se ve es -y. Motor bajo el capo, con el panel lateral que se levanta."""
    b = Pieza('carroceria'); n = 36
    def seccion(x, w, z0, z1, e, y=0):
        pw = lambda q: (1 if q >= 0 else -1)*abs(q)**e; return [(x, y+w*pw(cos(2*pi*j/n)), (z0+z1)/2+(z1-z0)/2*pw(sin(2*pi*j/n))) for j in range(n)]
    def loft(keys, mat, pieza=b, pasos=5): pieza.aros([seccion(k[0],k[1],k[2],k[3],k[4]) for k in catmull(keys, pasos)] if 0 else [seccion(*q) for q in interp(keys, pasos)], mat)
    def interp(keys, pasos):
        out = []
        for i in range(len(keys)-1):
            a, c, d, e = keys[max(0,i-1)], keys[i], keys[i+1], keys[min(len(keys)-1,i+2)]
            for q in range(pasos): t = q/pasos; out.append([.5*(2*c[j]+(d[j]-a[j])*t+(2*a[j]-5*c[j]+4*d[j]-e[j])*t*t+(3*c[j]-a[j]-3*d[j]+e[j])*t**3) for j in range(5)])
        return out+[list(keys[-1])]
    loft([(-2.95,.40,.42,.62,.7),(-2.88,.62,.36,.90,.55),(-2.4,.76,.32,1.10,.45),(-1.6,.80,.30,1.14,.40),(.2,.80,.30,1.14,.40),(.62,.76,.30,1.14,.40),(.70,.70,.30,1.12,.40)], 'laca')
    cabina = [(-2.62,.30,.90,1.06,.7),(-2.45,.56,.88,1.38,.6),(-2.05,.66,.86,1.68,.5),(-1.2,.69,.86,1.76,.46),(-.1,.69,.86,1.75,.46),(.30,.66,.86,1.66,.5),(.62,.60,.86,1.16,.6)]; loft(cabina, 'laca')
    # parabrisas partido en dos, apoyado sobre la caida de la cabina: q va del techo (0) al capo (1) y u de lado a lado (-1 a 1)
    filas = interp(cabina, 5)[25:]
    def sobre(q, u, alto):
        k = min(int(q*5), 4); x, w, z0, z1, e = [a+(d-a)*(q*5-k) for a, d in zip(filas[k], filas[k+1])]; h = (z1-z0)/2; y = u*w; z = (z0+z1)/2+h*max(0,1-abs(u)**(2/e))**(e/2); return Vector((x+alto*.8, y, z+alto*.6))
    for s in (-1, 1):
        orilla = [(.20,.03),(.20,.40),(.24,.66),(.34,.76),(.60,.80),(.78,.78),(.80,.40),(.80,.03)]; lado = lambda q: next((a[1]+(c[1]-a[1])*(q-a[0])/(c[0]-a[0]) for a, c in zip(orilla[1:6], orilla[2:6]) if a[0] <= q <= c[0] and c[0] > a[0]), .78)
        b.aros([[sobre(.20+.60*i/10, s*(.03+(lado(.20+.60*i/10)-.03)*j/8), .016) for j in range(9)]+[sobre(.20+.60*i/10, s*(.03+(lado(.20+.60*i/10)-.03)*j/8), -.03) for j in range(8,-1,-1)] for i in range(11)], 'vidrio')
        b.tubo([sobre(.20+.60*i/10, s*.03, .018) for i in range(11)]+[sobre(.80, s*(.03+(lado(.80)-.03)*j/8), .018) for j in range(1,9)]+[sobre(.80-.60*i/10, s*lado(.80-.60*i/10), .018) for i in range(1,11)]+[sobre(.20, s*(.03+(lado(.20)-.03)*j/8), .018) for j in range(7,0,-1)], .013, 'cromo', 8, True)
        b.tubo([sobre(.86, s*.30, .02), sobre(.62, s*.36, .034), sobre(.36, s*.42, .034)], .006, 'negro', 6)   # limpiaparabrisas
    b.caja((1.62,0,.40), (1.95,1.10,.20), 'negro', .03); b.caja((.72,0,.80), (.06,1.34,.62), 'hierro', .02); b.caja((1.62,.56,.80), (1.90,.05,.62), 'laca', .02)        # hueco del motor
    for s in (-1, 1):                                       # ventanillas, molduras, estribos y guardabarros
        for x0, x1, z1 in ((-2.05,-1.36,1.56),(-1.28,-.52,1.60),(-.44,.24,1.58)): b.caja(((x0+x1)/2, s*.672, (1.18+z1)/2), (x1-x0+.05,.035,z1-1.18+.05), 'cromo', .015); b.caja(((x0+x1)/2, s*.682, (1.18+z1)/2), (x1-x0,.035,z1-1.18), 'vidrio', .015)
        b.caja((-.85,s*.800,1.065), (3.2,.022,.028), 'cromo', .008); b.caja((-.85,s*.802,1.02), (3.2,.016,.010), 'laca_crema', .003); b.caja((-.55,s*.90,.30), (2.5,.26,.05), 'hierro', .015)
        for x in range(9): b.caja((-1.62+x*.27,s*.90,.330), (.20,.20,.010), 'cromo', .004)
        for x in (-1.32,-.48,.30): b.caja((x,s*.803,.72), (.012,.012,.68), 'negro', .002)
        for x in (-1.20,-.36): b.caja((x+.02,s*.825,.92), (.15,.022,.024), 'cromo', .010)
        for cx, cz, R in ((-1.98,.43,.56),(2.02,.43,.55)):
            P = catmull([(cx-R*1.35,s*.80,.30),(cx-R*1.0,s*.80,.62),(cx-R*.5,s*.80,.93),(cx,s*.80,1.02),(cx+R*.55,s*.80,.90),(cx+R*.96,s*.80,.58),(cx+R*1.10,s*.80,.32)], 6); N = len(P); g = Pieza('guardabarros', (cx,-.8,.43)) if s < 0 and cx > 0 else b; g.tubo(P, [.17*(.45+.55*sin(pi*(i+1.5)/(N+2))**.5) for i in range(N)], 'laca', 18, esc=(1.15,.42)); 
            Q = [p+Vector((0,-0,.0)) for p in P]; g.tubo([(p.x, s*.995 if 0 else p.y+s*.185, p.z) for p in P[2:-2]], .011, 'cromo', 8)
    # frente: parrilla en cascada, polilla en la trompa, paragolpes
    b.aros([seccion(x, w, .34, z, .55) for x, w, z in ((2.56,.36,1.12),(2.60,.36,1.13),(2.68,.30,1.10),(2.72,.24,1.04))], 'laca')
    for i in range(-5, 6): y = i*.045; q = 1-abs(i)*.055; b.tubo(catmull([(2.60,y,1.16*q+.02),(2.72,y,1.04*q),(2.755,y,.80),(2.74,y,.42)], 4), .012, 'cromo', 8)
    b.tubo([(2.62,0,1.16),(2.62,0,1.22)], .012, 'cromo', 10); b.bola((2.62,0,1.235), (.035,.016,.018), 'cromo', 14, 8)
    for s in (-1, 1): b.bola((2.575,s*.055,1.245), (.050,.055,.010), 'cromo', 14, 8); b.bola((2.545,s*.035,1.235), (.034,.038,.008), 'cromo', 14, 8)
    for x, d in ((2.95,1), (-3.10,-1)): b.tubo(catmull([(x-d*.22,-.88,.40),(x-d*.05,-.70,.40),(x,0,.40),(x-d*.05,.70,.40),(x-d*.22,.88,.40)], 6), .045, 'cromo', 14, esc=(.6,1.1)); [b.cil((x-d*.10,s*.36,.40), .030, .26, 'cromo', 'x') for s in (-1,1)]; [b.bola((x+d*.02,s*.36,.41), (.04,.04,.085), 'cromo') for s in (-1,1)]
    b.caja((-2.86,0,.70), (.05,.44,.16), 'laca_crema', .012); [b.torno([(.05,0),(.055,.03),(.03,.055),(.002,.06)], 'rojo', (-2.86,s*.58,.80), rot=(0,-pi/2,0), n=18) for s in (-1,1)]
    b.tubo([(2.1,.2,.24),(-2.6,.42,.24),(-3.05,.42,.24)], .035, 'hierro', 12)
    # faros en gota; el del lado de la camara tiene el hueco sin bombilla
    for s, nom in ((-1,'faro_roto'),(1,'faro_sano')):
        b.torno([(.02,-.34),(.07,-.28),(.125,-.12),(.140,0),(.146,.012),(.140,.025),(.128,.02)], 'laca', (2.52,s*.66,.98), rot=(0,pi/2,0)); b.aro((2.538,s*.66,.98), .137, .012, 'cromo', 'x'); b.tubo([(2.36,s*.66,.88),(2.36,s*.52,.78)], .026, 'laca', 10)
        p = Pieza(nom, (2.55,s*.66,.98)); p.torno([(.125,0),(.10,.030),(.05,.048),(.001,.052)], 'vidrio', (2.545,s*.66,.98), rot=(0,pi/2,0))
    for i, (x, y) in enumerate(((-1.98,-1),(2.02,-1),(-1.98,1),(2.02,1))):
        p = Pieza(f'rueda_{i}', (x,y*.80,.38)); c = (x,y*.80,.38); p.torno([(.25,-.09),(.33,-.10),(.375,-.07),(.385,0),(.375,.07),(.33,.10),(.25,.09)], 'goma', c, 'y'); [p.torno([(.225,0),(.318,0),(.322,.006),(.225,.010)], 'laca_crema', (x,y*.80+(q*.100 if q > 0 else -.110),.38), 'y') for q in (-1,1)]
        for q in (-1,1): p.torno([(.235,0),(.23,.02),(.16,.03),(.08,.055),(.04,.07),(.001,.072)], 'cromo', (x,y*.80+q*.085,.38), rot=(pi/2*q*1 if q < 0 else -pi/2,0,0)) if q > 0 else p.torno([(.235,0),(.23,.02),(.16,.03),(.08,.055),(.04,.07),(.001,.072)], 'cromo', (x,y*.80-.085,.38), rot=(pi/2,0,0))
        for k in range(10): a = 2*pi*k/10; p.cil((x+.19*cos(a),y*.80+(-1)*.105*(1 if y < 0 else -1),.38+.19*sin(a)), .018, .02, 'laca', 'y', 10)
    # capo: tapa de arriba fija y panel lateral que se levanta
    b.aros([seccion(x, w, 1.055, z, .5) for x, w, z in ((.66,.70,1.17),(1.2,.66,1.18),(1.9,.56,1.175),(2.5,.40,1.15),(2.60,.36,1.13))], 'laca'); b.tubo([(.68,0,1.175),(2.58,0,1.15)], .013, 'cromo', 8)
    p = Pieza('panel', (1.62,-.60,1.09)); L = [(.72,-.735),(2.52,-.44)]
    p.aros([[(x, y+dy, z) for dy, z in ((0,.52),(-.02,.52),(-.03,.80),(-.02,1.08),(0,1.08),(.008,.80))] for x, y in ((.73,-.715),(1.3,-.69),(1.9,-.62),(2.50,-.47))], 'laca')
    for k in range(9): x = .95+k*.15; y = -.745+max(0,x-1.3)*.13; p.caja((x,y,.80), (.055,.022,.34), 'cromo' if k%2 == 0 else 'laca_crema', .010, (0,.14,.10))
    motor()
def motor():
    """Dentro del hueco del capo; todo lo que se toca mira a -y."""
    X, Y = 1.58, -.30; m = Pieza('bloque')
    m.caja((X,0,.66), (1.24,.50,.34), 'chapa_verde', .03); m.caja((X,.02,.88), (1.16,.40,.12), 'acero', .02); m.caja((X,.02,.955), (1.10,.26,.045), 'bronce', .02)
    for k in range(4): x = X-.42+k*.28; m.cil((x,-.02,.98), .035, .05, 'acero'); m.torno([(.028,0),(.030,.03),(.018,.036),(.016,.07),(.010,.075)], 'blanco', (x,-.262,.80), rot=(pi/2,0,0), n=16); m.torno([(.040,0),(.040,.012),(.03,.016)], 'bronce', (x,-.25,.80), rot=(pi/2,0,0), n=6); m.caja((x,-.262,.665), (.075,.012,.075), 'laca_crema', .005)
    for k in range(-5, 6): m.caja((X+k*.11,-.262,.545), (.03,.03,.10), 'chapa_verde', .008)
    for i in range(4): m.tubo(catmull([(X-.42+i*.28,.20,.86),(X-.42+i*.28,.34,.84),(X-.42+i*.28,.40,.70),(X-.6,.42,.52)], 4), .035, 'oxido', 10)
    f = Pieza('ventilador', (2.32,0,.72)); f.cil((2.32,0,.72), .05, .08, 'bronce', 'x')
    for k in range(5): a = 2*pi*k/5; f.caja((2.32,.13*cos(a),.72+.13*sin(a)), (.012,.09,.22), 'chapa_roja', .004, (a-pi/2,0,0))
    m.caja((2.42,0,.72), (.06,.62,.50), 'cobre', .02); [m.caja((2.385,-.28+k*.056,.72), (.02,.014,.46), 'bronce', .003) for k in range(11)]
    # base del carburador, con cuatro agujeros; carburador y sus tornillos en cruz
    cx, cz = .86, .83; m.caja((cx,-.10,cz-.20), (.24,.26,.26), 'hierro', .02); m.tubo(catmull([(cx,-.02,cz),(cx+.05,.06,cz+.06),(cx+.16,.06,cz+.03)], 4), .045, 'acero', 12); m.cil((cx,-.235,cz), .105, .02, 'acero', 'y')
    c = Pieza('carburador', (cx,-.25,cz)); c.cil((cx,-.252,cz), .118, .018, 'bronce', 'y', b=.004); c.torno([(.075,0),(.080,.03),(.062,.05),(.062,.10),(.078,.115),(.070,.14),(.03,.15)], 'cobre', (cx,-.26,cz), rot=(pi/2,0,0)); c.cil((cx+.02,-.33,cz+.085), .032, .10, 'bronce'); c.torno([(.03,0),(.045,.02),(.045,.03),(.01,.05)], 'bronce', (cx+.02,-.33,cz+.135)); c.tubo(catmull([(cx-.06,-.33,cz),(cx-.13,-.34,cz+.02),(cx-.14,-.28,cz+.10)], 4), .014, 'cobre', 8); c.aro((cx,-.405,cz), .030, .006, 'cromo', 'y', 20, 6)
    for k in range(4):
        a = pi/2*k+pi/4; q = (cx+.098*cos(a),-.268,cz+.098*sin(a)); t = Pieza(f'tornillo_{k}', q); t.torno([(.019,0),(.020,.008),(.014,.014),(.001,.015)], 'cromo', q, rot=(pi/2,0,0), n=20); t.caja((q[0],-.283,q[2]), (.030,.004,.005), 'negro', .001)
    e = Pieza('cafetera_puesta', (cx,-.25,cz)); cuerpo_cafetera(e, Vector((cx,-.345,cz-.13)), 1.05); e.cil((cx,-.265,cz-.01), .07, .05, 'bronce', 'y')
    # tanque con embudo, placa y su mugre, bornes y cables
    m.caja((X+.64,-.30,.62), (.24,.14,.24), 'chapa_roja', .03); m.cil((X+.64,-.30,.755), .045, .03, 'bronce'); m.cil((X+.64,-.30,.775), .055, .02, 'cromo', n=8)
    p = Pieza('placa', (X-.05,-.275,.655)); 
    d = Pieza('distribuidor', (X+.10,-.30,1.0)); d.caja((X,-.17,1.0), (.86,.10,.075), 'negro', .02)
    for k in range(4): x = X-.30+k*.20; d.torno([(.024,0),(.024,.015),(.012,.02),(.012,.04),(.002,.045)], 'cobre', (x,-.22,1.0), rot=(pi/2,0,0), n=14)
    for k in range(4):                                      # cada cable sale del borne y cuelga hasta su bujia
        x = X-.30+k*.20; bx = X-.42+k*.28; q = Pieza(f'cable_{k}', (x,-.26,1.0)); q.tubo(catmull([(x,-.255,1.0),(x+(bx-x)*.2,-.34,.97),(x+(bx-x)*.7,-.385,.88),(bx,-.350,.80)], 6), .012, 'rojo', 10); q.torno([(.020,0),(.022,.02),(.014,.05),(.012,.055)], 'goma', (bx,-.325,.80), rot=(pi/2,0,0), n=14); q.cil((x,-.258,1.0), .018, .03, 'goma', 'y', 14)
def elevador():
    b = Pieza('base')
    for x in (-1.75, 1.75):
        b.caja((x,.98,1.45), (.30,.26,2.9), 'chapa_verde', .02); b.caja((x,.98,.06), (.62,.60,.12), 'hierro', .02); b.caja((x,.98,2.93), (.38,.34,.10), 'bronce', .02)
        for z in range(11): b.caja((x,.835,.4+z*.23), (.13,.02,.12), 'negro', .004)
    b.caja((0,.98,2.86), (3.4,.14,.12), 'chapa_verde', .02); b.cil((0,.86,2.80), .16, .10, 'bronce', 'y'); [b.tubo([(s*.16,.86,2.80),(s*1.75,.84,2.80)], .010, 'acero', 6) for s in (-1,1)]
    # tablero con boton y tambor donde va la correa
    b.caja((3.70,.95,.62), (.62,.42,1.24), 'chapa_gris', .025); b.caja((3.70,.735,1.02), (.44,.03,.26), 'negro', .01); b.torno([(.055,0),(.055,.02),(.045,.035),(.001,.04)], 'luz_roja', (3.61,.72,1.02), rot=(pi/2,0,0), n=20); b.torno([(.055,0),(.055,.02),(.045,.035),(.001,.04)], 'luz_verde', (3.78,.72,1.02), rot=(pi/2,0,0), n=20)
    t = Pieza('tambor', (3.70,.66,.48)); t.torno([(.02,-.09),(.19,-.09),(.19,-.07),(.155,-.06),(.155,.06),(.19,.07),(.19,.09),(.02,.09)], 'acero', (3.70,.66,.48), 'y'); [t.caja((3.70+.10*cos(a),.565,.48+.10*sin(a)), (.05,.012,.05), 'chapa_roja', .006) for a in (0,2.1,4.2)]
    p = Pieza('plataforma', (0,0,0)); [p.caja((0,y,.10), (4.6,.42,.10), 'chapa_gris', .02) for y in (-.72,.72)]; [p.caja((x,.10,.075), (.28,2.0,.09), 'hierro', .015) for x in (-1.75,1.75)]; [p.caja((-2.2+k*.4,-.72,.153), (.05,.36,.008), 'bronce', .002) for k in range(12)]; [p.caja((x,.86,.30), (.36,.10,.50), 'chapa_roja', .015) for x in (-1.75,1.75)]
def rodillos():
    b = Pieza('marco'); [b.caja((0,y,.07), (.80,.06,.12), 'chapa_gris', .012) for y in (-.34,.34)]
    for k, x in enumerate((-.22,.22)): r = Pieza(f'rodillo_{k}', (x,0,.11)); r.cil((x,0,.11), .085, .60, 'acero', 'y'); [r.caja((x,yy,.11+.083), (.02,.10,.01), 'chapa_roja', .002) for yy in (-.15,.15)]
    p = Pieza('polea', (.22,.42,.11)); p.torno([(.02,-.05),(.10,-.05),(.10,-.035),(.075,-.03),(.075,.03),(.10,.035),(.10,.05),(.02,.05)], 'bronce', (.22,.42,.11), 'y')
def rueda_rayos(n, c, r, mat='oxido'):
    p = Pieza(n, c); p.aro(c, r, .032, 'goma', 'y'); p.aro(c, r-.038, .012, mat, 'y'); p.cil(c, .032, .12, 'acero', 'y', 16); [p.tubo([Vector(c)+Vector((.03*cos(a),s*.03,.03*sin(a))), Vector(c)+Vector(((r-.04)*cos(a+.2),0,(r-.04)*sin(a+.2)))], .0035, 'acero', 6) for k in range(16) for a, s in ((2*pi*k/16, 1 if k%2 else -1),)]; return p
def triciclo():
    """Adelante es +x: cajon de carga con dos ruedas; atras, la rueda de los pedales"""
    b = Pieza('cuadro'); t = lambda *p, r=.022, m='oxido': b.tubo(p, r, m, 12)
    t((-.62,0,.30),(-.16,0,.32)); t((-.16,0,.32),(-.32,0,.86)); t((-.62,0,.30),(-.30,0,.72)); t((-.29,0,.74),(.14,0,.70), r=.026); t((-.16,0,.32),(.14,0,.44), r=.026); t((.14,0,.36),(.14,0,.94), r=.028); [t((-.62,s*.05,.30),(-.45,s*.05,.50), r=.012) for s in (-1,1)]
    b.tubo(catmull([(-.12,-.30,.98),(.06,-.24,.98),(.14,0,.94),(.06,.24,.98),(-.12,.30,.98)], 5), .016, 'oxido_claro', 10); [b.cil((-.12,s*.33,.98), .024, .13, 'goma', 'y') for s in (-1,1)]
    b.bola((-.34,0,.90), (.15,.10,.04), 'cuero', e=.8); [b.torno([(.03,0),(.018,.012),(.03,.024),(.018,.036),(.03,.05)], 'acero', (-.38,s*.05,.83), n=12) for s in (-1,1)]
    b.caja((.52,0,.40), (.80,.72,.04), 'madera', .01); [b.caja((.52,s*.35,.44+k*.105), (.80,.025,.095), 'madera' if k%2 else 'madera_clara', .006) for s in (-1,1) for k in range(4)]; [b.caja((x,0,.44+k*.105), (.025,.68,.095), 'madera' if k%2 == 0 else 'madera_clara', .006) for x in (.13,.91) for k in range(4)]; [b.caja((x,s*.365,.60), (.03,.012,.42), 'oxido', .004) for x in (.17,.87) for s in (-1,1)]
    t((.52,-.44,.30),(.52,.44,.30)); b.torno([(.04,0),(.045,.02),(.03,.05),(.002,.055)], 'bronce', (-.02,-.20,1.0)); b.caja((-.50,0,.655), (.34,.13,.012), 'oxido_claro', .004); b.tubo(arco(-.62,.30,.34,.55,2.7), .05, 'oxido_claro', 10, esc=(1,.16))
    rueda_rayos('rueda_atras', (-.62,0,.30), .29); rueda_rayos('rueda_izq', (.52,-.46,.30), .29); rueda_rayos('rueda_der', (.52,.46,.30), .29)
    p = Pieza('pedales', (-.16,0,.32)); p.aro((-.16,-.05,.32), .09, .010, 'oxido_claro', 'y', 24, 8); p.cil((-.16,0,.32), .024, .24, 'acero', 'y', 14); [(p.caja((-.16+s*.07,s*.12,.32), (.17,.016,.026), 'acero', .005), p.caja((-.16+s*.15,s*.17,.32), (.08,.10,.026), 'goma', .006)) for s in (-1,1)]
    b.tubo([(-.16,-.05,.41),(-.62,-.05,.335)], .006, 'hierro', 6); b.tubo([(-.16,-.05,.23),(-.62,-.05,.265)], .006, 'hierro', 6)
def ventilador_pared():
    b = Pieza('marco'); b.aro((0,-.10,0), .52, .035, 'chapa_verde', 'y'); b.torno([(.55,0),(.55,.10),(.50,.10),(.50,0)], 'hierro', (0,0,0), rot=(pi/2,0,0), n=40); [b.tubo([(0,-.16,0),(.52*cos(a),-.12,.52*sin(a))], .010, 'bronce', 8) for a in [2*pi*k/8 for k in range(8)]]; b.aro((0,-.15,0), .28, .008, 'bronce', 'y')
    a_ = Pieza('aspas', (0,-.06,0)); a_.cil((0,-.06,0), .07, .10, 'bronce', 'y'); [a_.caja((.27*cos(a),-.06,.27*sin(a)), (.40,.012,.17), 'chapa_gris', .004, (.35 if 1 else 0,-a,0)) for a in [2*pi*k/4 for k in range(4)]]
    a_.torno([(.02,-.02),(.10,-.02),(.10,-.01),(.085,0),(.10,.01),(.10,.02),(.02,.02)], 'acero', (0,-.17,0), 'y')
    c = Pieza('correa_puesta', (0,-.17,0)); P = [(.092*cos(a),-.17,.092*sin(a)) for a in [pi*k/12 for k in range(13)]]+[(-.05+.02*cos(a),-.17,-.72+.05*sin(a)) for a in [pi+pi*k/8 for k in range(9)]]; c.tubo(P, .014, 'cuero', 8, True, (1.6,.5))
def estante():
    b = Pieza('mueble'); [b.caja((x,0,1.0), (.06,.42,2.0), 'chapa_verde', .01) for x in (-.95,.95)]; [b.caja((0,0,z), (1.9,.44,.04), 'madera', .008) for z in (.22,.80,1.36,1.90)]
    lata = lambda x, z, r, h, m, t='acero': (b.cil((x,0,z+h/2), r, h, m), b.cil((x,0,z+h+.005), r*.94, .012, t))
    lata(-.72,.24,.13,.34,'chapa_roja'); lata(-.42,.24,.13,.34,'chapa_gris'); b.caja((.10,0,.40), (.44,.32,.30), 'madera_clara', .01); b.torno([(.03,0),(.19,0),(.21,.06),(.10,.07),(.10,.20),(.21,.21),(.19,.27),(.03,.27)], 'goma', (.62,0,.24))
    lata(-.76,.82,.07,.18,'laca_crema','rojo'); lata(-.58,.82,.07,.18,'verde','bronce'); lata(-.76,1.38,.09,.24,'chapa_roja'); lata(-.52,1.38,.07,.15,'bronce'); lata(.70,1.38,.10,.20,'chapa_verde'); [b.caja((.05+k*.09,0,1.52), (.065,.24,.26+.03*(k%3)), ('cuero_verde','cuero_rojo','laca_crema','cuero')[k%4], .006) for k in range(6)]
    [b.aro((.60,.02,.86+k*.045), .13, .022, 'goma') for k in range(4)]; b.caja((-.30,0,2.02), (.60,.32,.20), 'madera_clara', .01)
def montacargas():
    """Jaula vista de frente: 1,9 de ancho, 2,5 de alto. La reja se pliega hacia la izquierda"""
    b = Pieza('jaula'); b.caja((0,0,.03), (1.9,1.7,.06), 'hierro', .01); b.caja((0,.84,1.30), (1.9,.04,2.5), 'chapa_verde', .01); [b.caja((s*.94,0,1.30), (.04,1.7,2.5), 'chapa_verde', .01) for s in (-1,1)]; b.caja((0,0,2.56), (1.98,1.75,.08), 'hierro', .015)
    [b.caja((s*.99,-.84,1.33), (.12,.10,2.66), 'bronce', .015) for s in (-1,1)]; b.caja((0,-.84,2.72), (2.10,.12,.24), 'bronce', .02); [b.caja((0,-.90,2.68+k*.045), (1.5-k*.35,.03,.02), 'laca', .004) for k in range(3)]
    for k in range(7): b.caja((-.78+k*.26,.81,1.3), (.02,.02,2.4), 'hierro', .004)
    b.caja((.72,.70,1.25), (.20,.06,.36), 'bronce', .012); [b.cil((.72,.66,1.35-k*.10), .032, .02, 'luz_roja' if k == 0 else 'blanco', 'y', 18) for k in range(3)]
    b.tubo([(0,-.1,2.52),(0,-.1,2.36)], .012, 'cordon', 8); b.torno([(.03,0),(.032,.05),(.02,.06)], 'bronce', (0,-.1,2.31)); b.torno([(.035,.05),(.17,-.02),(.175,-.03),(.03,.045)], 'chapa_verde', (0,-.1,2.32))
    q = Pieza('bombilla', (0,-.1,2.26)); foquito(q, Vector((0,-.1,2.31)), -1)
    r = Pieza('reja', (-.92,-.86,0)); N = 7; w = 1.84/N
    for k in range(N):
        x = -.92+k*w; r.caja((x,-.86,1.28), (.022,.022,2.42), 'hierro', .004)
        for j in range(4): z = .10+j*.60; r.tubo([(x,-.87,z),(x+w,-.87,z+.60)], .008, 'bronce', 6); r.tubo([(x,-.85,z+.60),(x+w,-.85,z)], .008, 'bronce', 6)
    r.caja((.92,-.86,1.28), (.05,.05,2.42), 'bronce', .008)
def foquito(p, c, s=1, luz='vidrio_luz'): p.torno([(.012,-.012*s),(.022,0),(.022,.03*s),(.026,.034*s)], 'bronce', c, n=20); p.torno([(q.x,q.y) for q in catmull([(.022,.03*s,0),(.028,.05*s,0),(.047,.082*s,0),(.056,.115*s,0),(.046,.148*s,0),(.022,.167*s,0),(.001,.170*s,0)], 5)], luz, c, n=32)
def balde_goteo():
    b = Pieza('cano'); b.tubo(catmull([(0,.30,1.2),(0,.30,.62),(0,.25,.52),(0,.05,.50),(0,0,.44),(0,0,.36)], 5), .055, 'cobre', 14); b.torno([(.075,-.02),(.075,.02),(.06,.03)], 'bronce', (0,0,.38)); b.torno([(.07,-.03),(.085,-.03),(.085,.03),(.07,.03)], 'bronce', (0,.30,.80))
def portones():
    b = Pieza('marco'); b.caja((0,.0,1.45), (.0001,.0001,.0001), 'hierro', 0)
    for k in range(12): b.caja((0,0,.12+k*.235), (2.6,.05,.215), 'chapa_verde' if k%4 else 'chapa_roja', .018)
    b.caja((0,-.05,.14), (.50,.04,.05), 'bronce', .01)

# ================= oficina =================
def silla(p, c, giro=0, m='madera_oscura', t='cuero_verde'):
    R = Euler((0,0,giro)).to_matrix(); c = Vector(c); q = lambda x, y, z: c+R@Vector((x,y,z)); r = (0,0,giro)
    p.caja(q(0,0,.44), (.46,.44,.05), m, .015, r); p.caja(q(0,-.01,.475), (.40,.38,.05), t, .02, r); [p.tubo([q(sx*.19,sy*.18,.43), q(sx*.215,sy*.21,.0)], .018, m, 10) for sx in (-1,1) for sy in (-1,1)]; [p.tubo([q(sx*.20,.20,.42), q(sx*.21,.27,.98)], .018, m, 10) for sx in (-1,1)]; p.caja(q(0,.262,.90), (.46,.035,.16), m, .015, r); [p.caja(q(k*.10,.245,.68), (.035,.018,.34), m, .006, r) for k in (-1,0,1)]
def escritorio():
    b = Pieza('mueble'); b.caja((0,0,.755), (1.6,.76,.05), 'madera', .014); b.caja((0,0,.787), (1.30,.52,.008), 'cuero_verde', .003); b.caja((0,.30,.44), (1.46,.03,.58), 'madera_oscura', .008); b.caja((0,0,.725), (1.54,.70,.02), 'bronce', .006)
    for s in (-1, 1): b.caja((s*.54,.02,.38), (.42,.62,.70), 'madera', .012); b.caja((s*.54,.02,.03), (.46,.66,.06), 'madera_oscura', .01)
    for s in (-1, 1): [(b.caja((s*.54,-.295,.16+k*.21), (.36,.02,.18), 'madera_oscura', .008), b.torno([(.012,0),(.010,.015),(.020,.025),(.001,.032)], 'bronce', (s*.54,-.305,.16+k*.21), rot=(pi/2,0,0), n=14)) for k in range(3)]
def cosas_escritorio():
    b = Pieza('lampara'); b.torno([(.09,0),(.09,.015),(.03,.03),(.012,.04),(.012,.30),(.02,.32)], 'bronce', (-.60,.12,.78)); b.tubo([(-.60,.12,1.08),(-.60,.02,1.12)], .008, 'bronce', 8); b.tubo([(-.74,0,1.13),(-.66,0,1.155),(-.54,0,1.155),(-.46,0,1.13)], [.045,.06,.06,.045], 'verde', 18, esc=(1.1,.7)); b.cil((-.60,-.005,1.108), .022, .22, 'vidrio_luz', 'x', 14)
    t = Pieza('telefono'); t.torno([(.085,0),(.085,.02),(.05,.05),(.045,.10),(.055,.11)], 'negro', (-.30,.16,.78)); t.torno([(.045,0),(.045,.012),(.03,.018)], 'bronce', (-.30,.105,.835), rot=(pi/2+.5,0,0)); t.tubo(catmull([(-.42,.16,.905),(-.36,.16,.935),(-.24,.16,.935),(-.18,.16,.905)], 4), .016, 'negro', 12); [t.torno([(.032,0),(.036,.02),(.02,.035)], 'negro', (x,.16,.875)) for x in (-.42,-.18)]
    m = Pieza('maquina'); m.caja((.12,.06,.83), (.38,.34,.10), 'chapa_verde', .03); m.caja((.12,.14,.90), (.36,.16,.08), 'chapa_verde', .03); m.cil((.12,.16,.955), .030, .42, 'goma', 'x'); [m.cil((x,.16,.955), .034, .03, 'bronce', 'x') for x in (-.10,.34)]; [m.cil((.12+(k-4)*.038+(f%2)*.018,-.045-f*.040,.888-f*.016), .013, .012, 'laca_crema', n=12) for f in range(3) for k in range(9)]; m.caja((.12,.18,1.05), (.24,.004,.22), 'papel', .001, (-.12,0,0))
    c = Pieza('campana', (.60,-.10,.78)); c.torno([(.07,0),(.07,.012),(.03,.02)], 'madera_oscura', (.60,-.10,.78)); c.torno([(.060,.02),(.055,.05),(.035,.075),(.008,.082),(.008,.095),(.001,.097)], 'bronce', (.60,-.10,.78))
    f = Pieza('ficha', (.36,-.16,.795)); [f.caja((.36+k*.004,-.17,.795+k*.004), (.22,.29,.003), 'papel' if k else 'tela', .0005, (0,0,.12-k*.05)) for k in range(4)]
def silla_sola(): b = Pieza('silla'); silla(b, (0,0,0))
def mampara():
    b = Pieza('mampara'); b.caja((0,0,.62), (1.5,.05,1.14), 'madera_oscura', .01); [b.caja((x,-.028,.62), (.40,.02,.86), 'madera', .012) for x in (-.48,0,.48)]; b.caja((0,0,1.55), (1.5,.02,.62), 'vidrio', .004); [b.caja((x,0,1.0), (.06,.07,2.0), 'madera_oscura', .012) for x in (-.76,.76)]; b.caja((0,0,1.90), (1.5,.06,.07), 'madera_oscura', .012); b.caja((0,0,1.21), (1.5,.07,.05), 'bronce', .010); b.caja((0,0,.04), (1.5,.08,.08), 'madera_oscura', .01)
def cafetera_oficina():
    b = Pieza('mueble'); b.caja((0,0,.42), (.66,.46,.84), 'madera', .012); b.caja((0,-.235,.42), (.54,.02,.68), 'madera_oscura', .01); b.torno([(.16,0),(.18,.03),(.15,.06),(.17,.12),(.17,.42),(.14,.50),(.05,.56),(.02,.58),(.03,.61),(.001,.63)], 'cobre', (0,.02,.84)); [b.torno([(.176,0),(.180,.012),(.176,.024)], 'bronce', (0,.02,z)) for z in (.97,1.22)]; b.tubo([(0,-.14,.99),(0,-.21,.99),(0,-.215,.95)], .014, 'bronce', 10); b.caja((0,-.19,1.01), (.05,.012,.03), 'negro', .004)
    b.torno([(.045,0),(.05,.012),(.015,.02)], 'bronce', (0,-.145,1.12), rot=(pi/2,0,0), n=20); l = Pieza('testigo', (0,-.17,1.12)); l.bola((0,-.17,1.12), .020, 'luz_roja'); [b.torno([(.025,0),(.036,.06),(.033,.06),(.02,.01)], 'blanco', (.24,-.10+k*.11,.84), n=20) for k in range(3)]
def caja_fuerte():
    b = Pieza('caja'); b.caja((0,.10,0), (.80,.26,.80), 'hierro', .02); b.caja((0,-.034,0), (.76,.02,.76), 'negro', .008); b.caja((0,-.055,-.10), (.50,.01,.02), 'bronce', .003)
    p = Pieza('puerta', (-.36,-.07,0)); p.caja((0,-.075,0), (.72,.06,.72), 'chapa_verde', .02); p.caja((0,-.108,0), (.62,.012,.62), 'hierro', .008); p.caja((0,-.115,.13), (.50,.012,.20), 'bronce', .010); [p.cil((s*.33,-.110,t*.33), .018, .02, 'bronce', 'y', 14) for s in (-1,1) for t in (-1,1)]
    p.torno([(.085,0),(.085,.02),(.03,.03),(.03,.06)], 'bronce', (0,-.112,-.14), rot=(pi/2,0,0)); 
    for k in range(3):
        q = Pieza(f'rueda_{k}', ((k-1)*.155,-.085,.13)); q.cil(((k-1)*.155,-.085,.13), .085, .10, 'laca_crema', 'x', 40, .006)
        for s in (-1,1): q.cil(((k-1)*.155+s*.054,-.085,.13), .092, .010, 'bronce', 'x', 40)
    m = Pieza('manija', (0,-.18,-.14)); m.cil((0,-.175,-.14), .028, .03, 'bronce', 'y'); [m.tubo([(0,-.18,-.14),(.11*cos(a),-.18,-.14+.11*sin(a))], .010, 'cromo', 10) for a in (pi/2,pi/2+2.094,pi/2+4.189)]; [m.bola((.12*cos(a),-.18,-.14+.12*sin(a)), .018, 'negro', 14, 8) for a in (pi/2,pi/2+2.094,pi/2+4.189)]
def papelera(): b = Pieza('papelera'); b.torno([(.12,0),(.15,.34),(.158,.35),(.158,.36),(.145,.36),(.115,.02)], 'bronce'); [b.bola((x,y,.33+z), .06, 'papel', 9, 6, .7) for x, y, z in ((.04,.03,0),(-.05,-.02,.01),(.0,-.06,.03),(.03,.06,.05))]
def perchero(): b = Pieza('perchero'); b.torno([(.17,0),(.17,.03),(.04,.06),(.022,.10),(.020,1.70),(.035,1.74),(.001,1.79)], 'madera_oscura'); [b.tubo(catmull([(.02*cos(a),.02*sin(a),1.62),(.12*cos(a),.12*sin(a),1.60),(.17*cos(a),.17*sin(a),1.70)], 4), .010, 'bronce', 8) for a in (.3,1.9,3.4,5.0)]; b.torno([(.16,0),(.17,.008),(.09,.014),(.085,.09),(.06,.10),(.001,.10)], 'laca_crema', (.17,.05,1.68), rot=(.2,.3,0))
def sillon():
    b = Pieza('sillon'); b.caja((0,0,.28), (.86,.80,.22), 'cuero_rojo', .06, seg=4); b.caja((0,-.04,.44), (.60,.66,.16), 'cuero_rojo', .06, seg=4); b.caja((0,.34,.74), (.82,.20,.78), 'cuero_rojo', .09, (-.12,0,0), 4); [b.caja((s*.40,-.02,.46), (.20,.78,.40), 'cuero_rojo', .08, seg=4) for s in (-1,1)]; [b.torno([(.022,0),(.034,.10),(.034,.12)], 'bronce', (sx*.34,sy*.30,.04)) for sx in (-1,1) for sy in (-1,1)]; [b.bola((x,.235-.0+(z-.7)*.12,z), .012, 'bronce', 10, 6) for x in (-.18,0,.18) for z in (.72,.92)]

# ================= cafeteria =================
def barra():
    b = Pieza('mostrador'); L = 4.2; b.caja((0,0,.50), (L,.56,1.0), 'madera_roja', .012); b.caja((0,-.03,1.035), (L+.16,.74,.07), 'marmol', .018); b.caja((0,-.06,.985), (L+.10,.70,.03), 'bronce', .008); b.caja((0,-.30,.06), (L,.06,.12), 'negro', .01)
    for k in range(7): x = -1.8+k*.6; b.caja((x,-.285,.55), (.50,.022,.72), 'madera_oscura', .010); b.caja((x,-.298,.55), (.38,.014,.60), 'madera_roja', .010); [b.caja((x+s*.10,-.308,.55), (.012,.010,.52), 'bronce', .003) for s in (-1,0,1)]
    b.tubo([(-L/2,-.42,.20),(L/2,-.42,.20)], .024, 'bronce', 12); [b.tubo([(x,-.28,.26),(x,-.42,.20)], .012, 'bronce', 8) for x in (-1.9,-.95,0,.95,1.9)]
    # fregadero
    b.caja((1.62,.05,1.085), (.62,.46,.05), 'cromo', .012); b.caja((1.62,.05,1.112), (.50,.34,.004), 'negro', .001); b.tubo(catmull([(1.62,.24,1.10),(1.62,.24,1.36),(1.62,.18,1.44),(1.62,.08,1.42),(1.62,.05,1.34)], 5), .016, 'cromo', 10); [b.torno([(.012,0),(.012,.04),(.03,.05),(.001,.06)], 'cromo', (1.62+s*.10,.24,1.11), n=12) for s in (-1,1)]
def estanteria_cafe():
    b = Pieza('estanteria'); b.caja((0,.10,.62), (4.4,.04,1.40), 'vidrio', .01); [b.caja((x,0,.62), (.10,.26,1.50), 'madera_roja', .015) for x in (-2.2,-.75,.75,2.2)]; b.caja((0,0,1.40), (4.6,.32,.10), 'madera_roja', .02); b.caja((0,-.02,1.48), (4.2,.26,.06), 'bronce', .015); [b.caja((0,0,z), (4.4,.24,.03), 'bronce', .006) for z in (.02,.52,.96)]
    col = ('verde','vidrio','cuero_rojo','laca_crema','cobre','cuero_verde'); import random; r = random.Random(5)
    for z in (.035,.535,.975):
        x = -2.05
        while x < 2.05:
            if min(abs(x-q) for q in (-2.2,-.75,.75,2.2)) > .13:
                k = r.random(); h = r.uniform(.22,.34); w = r.uniform(.032,.048)
                if k < .7: b.torno([(w*.9,0),(w,.01),(w,h*.55),(w*.35,h*.75),(w*.32,h),(w*.40,h+.005),(w*.40,h+.025),(.001,h+.026)], r.choice(col), (x,-.02,z), n=14)
                else: b.torno([(.030,0),(.045,.07),(.042,.07),(.024,.01)], 'blanco', (x,-.02,z), n=14)
            x += r.uniform(.10,.15)
def espresso():
    b = Pieza('maquina'); b.caja((0,0,.05), (.78,.42,.10), 'cromo', .03); b.caja((0,.06,.30), (.74,.28,.42), 'laca', .05, seg=4); b.caja((0,.06,.53), (.80,.34,.05), 'cromo', .02); b.torno([(.17,0),(.18,.04),(.16,.14),(.10,.22),(.03,.26),(.03,.30),(.05,.32),(.001,.36)], 'cobre', (0,.06,.55)); [b.bola((s*.10,.06,.93), (.10,.012,.045), 'bronce', 16, 8) for s in (-1,1)]
    for x in (-.22,.22): b.cil((x,-.12,.33), .045, .06, 'cromo'); b.cil((x,-.12,.285), .050, .03, 'bronce'); b.tubo([(x,-.14,.285),(x,-.30,.275)], .015, 'negro', 10); b.tubo([(x,-.12,.36),(x+.02,-.14,.60)], .010, 'cromo', 8); b.bola((x+.02,-.14,.61), .022, 'negro', 14, 8)
    b.torno([(.05,0),(.055,.015),(.02,.02)], 'laca_crema', (0,-.085,.40), rot=(pi/2,0,0), n=24); b.caja((0,-.17,.105), (.66,.12,.012), 'hierro', .003)
def taburete(): b = Pieza('taburete'); b.torno([(.19,0),(.19,.02),(.06,.05),(.028,.08),(.028,.66),(.06,.69)], 'cromo'); b.torno([(.17,.69),(.195,.71),(.195,.75),(.17,.785),(.08,.795),(.001,.797)], 'cuero_rojo'); b.torno([(.196,.722),(.202,.73),(.196,.738)], 'cromo'); b.aro((0,0,.28), .15, .011, 'cromo')
def mesa_fondo():
    b = Pieza('mesa'); b.torno([(.30,0),(.30,.03),(.07,.07),(.05,.12),(.05,.66),(.12,.70)], 'hierro'); b.torno([(.52,.70),(.56,.705),(.56,.745),(.53,.75),(.001,.75)], 'marmol', n=44); b.torno([(.562,.708),(.570,.725),(.562,.742)], 'bronce', n=44)
    l = Pieza('velador'); l.torno([(.06,0),(.06,.012),(.012,.03),(.010,.15),(.02,.16)], 'bronce', (0,.12,.75)); l.torno([(.05,.24),(.10,.14),(.103,.14),(.053,.245)], 'vidrio_luz', (0,.12,.75))
def banqueta():
    """asiento en curva contra la pared, abierto hacia -y"""
    b = Pieza('banqueta'); 
    def arcoy(r, z, a0=-.10, a1=pi+.10, n=28): return [(r*cos(a0+(a1-a0)*i/n), r*.92*sin(a0+(a1-a0)*i/n), z) for i in range(n+1)]
    def barrido(perfil, mat): N = 29; ps = [arcoy(r, z) for r, z in perfil]; b.aros([[p[i] for p in ps] for i in range(N)], mat)
    barrido([(.78,.02),(1.30,.02),(1.30,.30),(.80,.30)], 'madera_roja'); barrido([(.76,.30),(1.28,.30),(1.28,.40),(1.20,.445),(.82,.445),(.75,.40)], 'cuero_verde'); barrido([(1.16,.40),(1.34,.40),(1.40,1.10),(1.34,1.16),(1.26,1.12)], 'cuero_verde'); barrido([(1.25,1.13),(1.42,1.13),(1.42,1.18),(1.25,1.18)], 'madera_roja')
    for k in range(13): a = -.05+(pi+.1)*k/12; b.tubo([(1.195*cos(a),1.10*sin(a),.46),(1.285*cos(a),1.182*sin(a),1.10)], .012, 'cuero_verde', 8)
def taza():
    b = Pieza('taza'); b.torno([(.03,0),(.075,.010),(.080,.014),(.03,.008)], 'blanco', n=32); b.torno([(.022,.010),(.034,.020),(.043,.060),(.045,.070),(.041,.070),(.036,.055),(.001,.054)], 'blanco', n=32); b.torno([(.0385,.056),(.0385,.0585),(.001,.0585)], 'cafe', n=28); b.tubo(catmull([(.040,0,.058),(.068,0,.055),(.066,0,.032),(.036,0,.028)], 5), .0055, 'blanco', 10); b.torno([(.0455,.048),(.0462,.052),(.0455,.056)], 'rojo', n=32)
def comandero(): b = Pieza('comandero'); b.torno([(.05,0),(.05,.014),(.008,.02),(.004,.03),(.003,.17),(.001,.18)], 'bronce'); [b.caja((.0,-.012*k,.055+k*.022), (.13,.17,.002), 'papel', .0004, (.10*k-.1,.05*k,.3*k)) for k in range(4)]
def gramola():
    b = Pieza('gramola'); b.caja((0,0,.42), (.62,.50,.84), 'madera_roja', .03); b.caja((0,-.255,.42), (.48,.02,.62), 'madera_oscura', .01); [b.caja((-.18+k*.09,-.27,.42), (.02,.015,.54), 'bronce', .004) for k in range(5)]; b.caja((0,0,.87), (.68,.56,.06), 'madera_oscura', .015); d = Pieza('disco', (0,-.04,.91)); d.cil((0,-.04,.912), .17, .010, 'negro', n=40, b=.002); d.cil((0,-.04,.918), .055, .004, 'rojo', b=.001); b.tubo(catmull([(.24,.14,.90),(.24,.14,1.00),(.20,.05,1.00),(.10,-.06,.94)], 5), .012, 'bronce', 10)
    P = catmull([(-.16,.16,.90),(-.20,.20,1.10),(-.10,.18,1.28),(.02,.02,1.36),(.08,-.22,1.42)], 6); N = len(P); b.tubo(P, [.022+.20*(i/(N-1))**3 for i in range(N)], 'bronce', 24)
def lampara_cafe(): b = Pieza('lampara'); b.tubo([(0,0,.30),(0,0,1.0)], .008, 'bronce', 8); b.torno([(.03,.32),(.05,.28),(.05,.26)], 'bronce'); b.torno([(.05,.26),(.12,.22),(.19,.10),(.205,.04),(.20,.03),(.18,.09),(.10,.20)], 'cuero_verde', n=36); b.torno([(.204,.026),(.210,.036),(.204,.046)], 'bronce', n=36); b.torno([(.001,.05),(.05,.06),(.07,.11),(.04,.18),(.001,.19)], 'vidrio_luz', n=20)
def callejon():
    b = Pieza('alcantarilla'); b.aro((0,0,.012), .36, .020, 'hierro', n=44); [b.caja((0,-.30+k*.075,.012), (2*(.34**2-(-.30+k*.075)**2)**.5,.030,.018), 'hierro', .004) for k in range(9)]; b.cil((0,0,.001), .35, .002, 'negro', b=0, n=40)
    t = Pieza('tachos'); 
    for x, y, h in ((0,0,.70),(.55,.10,.58)): c = (x+2.2,y+.5,0); t.torno([(.22,0),(.24,.02),(.265,h),(.275,h+.01),(.25,h+.01)], 'chapa_gris', c); t.torno([(.29,h),(.29,h+.04),(.15,h+.09),(.03,h+.10),(.03,h+.13),(.001,h+.135)], 'chapa_gris', c); [t.torno([(.255,z),(.268,z+.012),(.255,z+.024)], 'hierro', c) for z in (h*.35,h*.65)]
    k = Pieza('cajones'); [k.caja((-1.9+dx,.5,z), (.62,.46,.05), 'madera_clara', .006) for dx, z in [(d, .06+j*.10) for d, n in ((0,6),) for j in range(n)]]; [k.caja((-1.9+sx*.29,.5+sy*.21,.31), (.05,.05,.60), 'madera', .005) for sx in (-1,1) for sy in (-1,1)]

# ================= cosas que se llevan (tambien son los iconos) =================
def cuerpo_cafetera(p, c, k=1):
    c = Vector(c); T = lambda prf, m, n=8: p.torno([(r*k, h*k) for r, h in prf], m, c, n=n)
    T([(.050,0),(.052,.006),(.046,.085),(.044,.090)], 'acero'); T([(.047,.088),(.049,.094),(.049,.104),(.047,.110)], 'bronce', 28); T([(.040,.108),(.056,.195),(.058,.200)], 'acero'); T([(.058,.200),(.040,.216),(.010,.224),(.008,.232)], 'acero'); T([(.008,.230),(.015,.238),(.013,.252),(.001,.256)], 'negro', 16)
    p.tubo([c+Vector((-.052,0,.180))*k, c+Vector((-.078,0,.202))*k], [.016*k,.006*k], 'acero', 10); p.tubo(catmull([c+Vector(q)*k for q in ((.052,0,.190),(.090,0,.196),(.104,0,.170),(.092,0,.105))], 5), .010*k, 'negro', 10)
def cafetera(): p = Pieza('cafetera'); cuerpo_cafetera(p, (0,0,0))
def baston():
    p = Pieza('baston'); P = catmull([(-.075,0,.80),(-.080,0,.845),(-.045,0,.885),(0,0,.880),(.012,0,.835),(.008,0,.70),(0,0,.02)], 7); p.tubo(P, [.017-.004*(i/len(P)) for i in range(len(P))], 'madera_clara', 14); p.torno([(.016,.68),(.018,.685),(.018,.715),(.016,.72)], 'bronce', (.008,0,0), n=20); p.torno([(.012,0),(.014,.004),(.014,.05),(.013,.055)], 'goma', n=16)
def zapatos():
    p = Pieza('zapatos')
    for s, g in ((-1,.16),(1,-.10)):
        R = Euler((0,0,g)).to_matrix(); q = lambda x, y, z: Vector((s*.075,0,0))+R@Vector((x,y,z)); N = 26
        def suela(k, z, e=0): return [q((.043+.008*cos(2*pi*j/N+pi/2)*-1)*k*cos(2*pi*j/N)*(1 if sin(2*pi*j/N) < .2 else .82), .135*k*sin(2*pi*j/N), z) for j in range(N)]
        p.aros([suela(1.05,0), suela(1.07,.010), suela(1.03,.018)], 'negro'); p.aros([suela(1.0,.016), suela(1.02,.035)]+[[Vector((v.x, v.y, 0))+Vector((0,0,.035+h*max(0,min(1,(v.y+.10)/.14)))) if 0 else v+Vector((0,0,h*(.35+.65*max(0,min(1,(v.y+.09)/.13))))) for v in suela(k, .035)] for k, h in ((.98,.02),(.90,.042),(.80,.056),(.70,.062),(.62,.058))], 'cuero')
        p.bola(q(0,.066,.088), (.026,.044,.010), 'negro', 16, 8); [p.tubo([q(-.022,-.010-.018*k,.079-.008*k), q(.022,-.016-.018*k,.079-.008*k)], .0030, 'cordon', 6) for k in range(4)]; p.tubo(catmull([q(.020,.0,.082), q(.045,-.03,.062), q(.056,-.06,.020)], 4), .0026, 'cordon', 6); p.caja(q(0,.095,.008), (.066,.060,.026), 'negro', .008, (0,0,g))
        if s > 0: p.bola(q(.004,-.118,.036), (.020,.016,.010), 'papel', 12, 6)
def llave_maestra(): p = Pieza('llave'); p.plancha([(-.012,.116),(.012,.116),(.040,.140),(.046,.176),(.022,.190),(0,.176),(-.022,.190),(-.046,.176),(-.040,.140)], .012, 'bronce', c=(0,-.006,0)); [p.cil((x*.022,0,.155), .010, .0125, 'negro', 'y', 20, 0) for x in (-1,1)]; p.torno([(.008,0),(.0075,.10),(.012,.104),(.012,.112),(.008,.116)], 'bronce', n=16); p.caja((.019,0,.022), (.032,.0065,.034), 'bronce', .0015); p.caja((.028,0,.022), (.010,.010,.007), 'negro', 0); p.caja((.012,0,.056), (.016,.006,.010), 'bronce', .001)
def llave_inglesa():
    p = Pieza('llave_inglesa'); p.plancha([(-.018,.03),(.018,.03),(.022,.34),(.050,.38),(.062,.43),(.046,.47),(.030,.455),(.030,.425),(-.004,.425),(-.004,.475),(-.034,.468),(-.044,.42),(-.030,.37),(-.022,.34)], .022, 'acero', c=(0,-.011,0)); p.aro((0,0,.022), .024, .010, 'acero', 'y', 24, 10); p.plancha([(.030,.424),(.052,.428),(.044,.474),(.022,.480),(.018,.446)], .020, 'cromo', c=(0,-.010,.004)); p.cil((.010,0,.402), .014, .034, 'bronce', 'x', 20); p.caja((0,-.012,.19), (.018,.004,.22), 'chapa_roja', .002); p.caja((0,.012,.19), (.018,.004,.22), 'chapa_roja', .002)
def correa():
    p = Pieza('correa'); P = [((.13+.018*sin(3*a+k*.5))*cos(a), -.02*k+.010*sin(2*a), .15+(.115+.012*sin(2*a+k))*sin(a)) for k in range(3) for a in [2*pi*i/36 for i in range(36)]]; p.tubo(P, .0105, 'cuero', 8, True, (1.8,.5)); p.caja((.118,-.022,.12), (.020,.030,.045), 'bronce', .004)
def pimienta(): p = Pieza('pimienta'); p.torno([(.034,0),(.038,.006),(.038,.095),(.030,.115),(.026,.118)], 'pimienta', n=28); p.torno([(.030,.114),(.032,.118),(.032,.145),(.024,.160),(.006,.166),(.001,.166)], 'cromo', n=28); [p.cil((.013*cos(a),.013*sin(a),.164), .0026, .004, 'negro', n=8) for a in (0,2.1,4.2)]; p.caja((0,-.0375,.052), (.046,.004,.050), 'papel', .001); p.bola((0,-.041,.058), (.012,.003,.012), 'negro', 14, 8); p.caja((0,-.041,.044), (.012,.004,.008), 'negro', .001); p.aro((0,0,.108), .031, .003, 'cordon')
def carburador():
    p = Pieza('carburador'); c = Vector((0,0,.10)); p.cil(c, .10, .016, 'bronce', 'y'); [p.cil(c+Vector((.082*cos(a),-.004,.082*sin(a))), .010, .020, 'negro', 'y', 12) for a in (pi/4,3*pi/4,5*pi/4,7*pi/4)]; p.torno([(.066,0),(.070,.03),(.055,.05),(.055,.10),(.070,.115),(.062,.14),(.03,.15)], 'cobre', c, rot=(pi/2,0,0)); p.cil(c+Vector((.02,-.07,.080)), .028, .09, 'bronce'); p.torno([(.028,0),(.042,.02),(.042,.03),(.01,.05)], 'bronce', c+Vector((.02,-.07,.125))); p.tubo(catmull([c+Vector(q) for q in ((-.05,-.07,0),(-.12,-.08,.02),(-.13,-.03,.09))], 4), .012, 'cobre', 8); p.aro(c+Vector((0,-.148,0)), .028, .006, 'cromo', 'y', 20, 6)
def bombilla(): p = Pieza('bombilla'); foquito(p, Vector((0,0,.03)))
def linterna(): p = Pieza('linterna'); p.torno([(.022,0),(.024,.01),(.024,.13),(.040,.17),(.042,.20),(.038,.20)], 'chapa_gris', n=24); p.torno([(.038,.195),(.02,.205),(.001,.207)], 'vidrio_luz', n=24); p.caja((0,-.026,.09), (.012,.008,.03), 'rojo', .003)
def trapo():
    p = Pieza('trapo'); N = 22; rows = []
    for i in range(N+1):
        u = i/N*2-1; rows.append([(u*.14+.012*sin(v*5+u*3), .040*sin(u*6+v*2)*(.4+.6*abs(v))+.02*cos(v*7), .13+v*.115+.020*sin(u*4+1)-.02*u*u) for v in [j/N*2-1 for j in range(N+1)]])
    b = len(p.V); k = p.mi('tela_sucia'); [p.V.append(Vector(q)) for r in rows for q in r]
    for i in range(N):
        for j in range(N): a = b+i*(N+1)+j; p.F.append([a,a+1,a+N+2,a+N+1]); p.M.append(k)
    for u, v, r in ((.3,.2,.030),(-.4,-.3,.024),(.1,-.6,.02)): i, j = int((u+1)/2*N), int((v+1)/2*N); q = p.V[b+i*(N+1)+j]; p.bola((q[0],q[1]-.003,q[2]), (r,.004,r), 'grasa', 14, 8)
def lata():
    p = Pieza('lata'); p.torno([(.058,0),(.062,.004),(.062,.150),(.058,.154),(.055,.150),(.055,.02),(.001,.018)], 'acero', n=32); p.torno([(.0625,.03),(.0635,.034),(.0635,.120),(.0625,.124)], 'chapa_roja', n=32); [p.torno([(.062,z),(.0655,z+.004),(.062,z+.008)], 'acero', n=32) for z in (.012,.134)]
    p.torno([(.010,.10),(.012,.15),(.062,.225),(.066,.226),(.060,.222),(.010,.155)], 'bronce', n=32)
def lata_llena(): lata(); p = PIEZAS[-1]; p.torno([(.050,.214),(.050,.217),(.001,.217)], 'cafe', n=28)
ICONO = {'baston':(24,'baston'), 'zapatos':(28,'zapatos'), 'llave_maestra':(14,'llave_maestra'), 'llave_inglesa':(18,'llave_inglesa'), 'correa':(16,'correa'), 'pimienta':(16,'pimienta'), 'carburador':(30,'carburador'), 'bombilla':(12,'bombilla'), 'trapo':(20,'trapo'), 'lata':(24,'lata'), 'lata_llena':(34,'lata_llena'), 'cafetera':(24,'cafetera')}

# ================= la torre: art deco con motivos mesoamericanos =================
def greca(p, x, y, z, k, mat, s=1, hondo=.03):
    """Greca escalonada: tres peldanos y el gancho que vuelve. s=-1 la espeja"""
    for a, b, w, h in ((0,0,3,1),(.5,1,2,1),(1,2,1,1),(2.5,0,1,4),(1.6,3.4,2.2,.8),(4.1,0,.5,3)): p.caja((x+s*(a+w/2-2)*k, y, z+(b+h/2)*k), (w*k*.92, hondo, h*k*.92), mat, .003, seg=1)
def columna_torre():
    """Pilar de marmol negro de 3,7 m con capitel de piramide invertida"""
    p = Pieza('columna'); p.caja((0,0,1.60), (.36,.22,2.9), 'marmol_negro', .02); [p.caja((x,-.115,1.60), (.022,.02,2.7), 'bronce', .004) for x in (-.11,0,.11)]
    for i, (w, h) in enumerate(((.60,.12),(.52,.12),(.44,.10))): p.caja((0,0,.06+i*.115), (w,.36-i*.04,h), 'marmol_negro', .012); p.caja((0,0,.118+i*.115), (w+.012,.372-i*.04,.012), 'bronce', .003)
    for i in range(5): p.caja((0,-.02*i,3.02+i*.135), (.42+i*.10,.26+i*.06,.13), 'marmol_negro' if i%2 else 'jade', .012); p.caja((0,-.02*i,3.082+i*.135), (.432+i*.10,.272+i*.06,.014), 'bronce', .003)
    greca(p, .01, -.135, 2.62, .042, 'bronce')
def dintel():
    """Corona escalonada para la puerta del montacargas, con indicador de piso"""
    p = Pieza('dintel')
    for i, (w, h) in enumerate(((2.02,.20),(1.62,.18),(1.22,.16),(.82,.14))): z = .10+sum((.20,.18,.16,.14)[:i])+(h-.20)/2; p.caja((0,.02*i,z), (w,.20-.03*i,h), 'jade' if i%2 else 'marmol_negro', .014); p.caja((0,.02*i,z+h/2), (w+.02,.22-.03*i,.018), 'bronce', .004)
    p.torno([(.27,0),(.27,.03),(.24,.045),(.001,.045)], 'marfil', (0,-.10,.26), rot=(pi/2,0,0)); p.aro((0,-.135,.26), .262, .018, 'bronce', 'y'); [p.caja((.20*cos(a),-.150,.26+.20*sin(a)), (.010,.006,.05), 'negro', .001, (0,pi/2-a,0)) for a in [pi*k/6 for k in range(7)]]; p.caja((.07,-.156,.33), (.012,.008,.21), 'rojo', .002, (0,.78,0)); p.bola((0,-.155,.26), .022, 'bronce', 14, 8)
    for s in (-1,1): greca(p, s*.66, -.095, .035, .034, 'bronce', s, .02)
def arana():
    """Lampara de zigurat invertido, cuelga de z=0"""
    p = Pieza('arana'); p.cil((0,0,-.02), .14, .04, 'bronce'); p.cil((0,0,-.28), .012, .5, 'bronce')
    for i, r in enumerate((.46,.35,.24,.13)): z = -.56-i*.105; p.torno([(r,-.045),(r+.004,0),(r,.045)], 'vidrio_luz', (0,0,z), n=8); p.torno([(r-.06,.045),(r+.022,.045),(r+.022,.062),(r-.06,.062)], 'bronce', (0,0,z), n=8); [p.caja(((r+.004)*cos(a),(r+.004)*sin(a),z), (.016,.016,.10), 'bronce', .003, (0,0,a)) for a in [2*pi*k/8 for k in range(8)]]
    p.torno([(.001,-.10),(.03,-.06),(.13,-.035),(.13,-.045)], 'bronce', (0,0,-.90), n=8)
def sol():
    """Relieve de pared: un sol escalonado con cara de calavera. Radio 1,05; el frente mira a -y"""
    p = Pieza('sol'); c = (0,0,0); p.cil(c, .74, .05, 'marmol_negro', 'y', 64)
    for k in range(16):
        a = 2*pi*k/16; R = 1.05 if k%2 == 0 else .92; q = lambda r, t: (r*cos(a+t), r*sin(a+t)); p.plancha([q(.70,-.15),q(R,0),q(.70,.15)], .05 if k%2 == 0 else .035, 'bronce' if k%2 == 0 else 'jade', c=(0,-.03,0))
    for R, r, m in ((.74,.028,'bronce'),(.56,.018,'bronce'),(.40,.022,'bronce')): p.aro((0,-.035,0), R, r, m, 'y', 64)
    for k in range(20): a = 2*pi*k/20; p.caja((.65*cos(a),-.035,.65*sin(a)), (.085,.03,.075), 'jade' if k%2 else 'marfil', .008, (0,-a,0))
    for k in range(12): a = 2*pi*k/12; p.bola((.48*cos(a),-.03,.48*sin(a)), (.040,.022,.040), 'bronce', 16, 8)
    p.bola((0,-.04,.05), (.27,.10,.26), 'marfil', 32, 16); p.caja((0,-.06,-.19), (.28,.12,.17), 'marfil', .05)
    for s in (-1,1): p.bola((s*.105,-.125,.05), (.066,.03,.075), 'negro', 20, 12); p.bola((s*.105,-.150,.05), (.022,.012,.024), 'bronce', 14, 8)
    p.bola((0,-.142,-.065), (.022,.02,.035), 'negro', 14, 8); [p.caja((x*.036,-.124,-.185), (.028,.012,.075), 'negro' if 0 else 'marmol', .006) for x in range(-3,4)]; p.caja((0,-.121,-.185), (.262,.012,.008), 'negro', .002)
def palmera():
    p = Pieza('palmera'); p.torno([(.15,0),(.17,.02),(.17,.06),(.20,.10),(.23,.36),(.25,.38),(.25,.42),(.21,.42),(.20,.38),(.001,.38)], 'jade', n=8); p.torno([(.176,.03),(.182,.045),(.176,.06)], 'bronce', n=8)
    import random; r = random.Random(3); [p.tubo(catmull([(x,y,.36),(x*1.6,y*1.6,.75),(x*2.0+.02,y*2.0,1.10)],5), .022, 'madera', 8) for x, y in ((0,0),(.05,.03),(-.05,.02))]
    for k in range(15):
        a = 2*pi*k/15+r.uniform(-.15,.15); L = r.uniform(.42,.66); u = r.uniform(.25,.75); z0 = r.uniform(.95,1.18); d = Vector((cos(a),sin(a)*.62,0)); P = catmull([Vector((0,0,z0))+d*L*t+Vector((0,0,u*(t-1.25*t*t))) for t in (0,.3,.6,.85,1)], 4); p.tubo(P, .008, 'hoja', 6)
        lado = Vector((-d.y,d.x,0)).normalized()
        for i, q in enumerate(P[3:], 3):
            for s in (-1,1): w = .20*sin(pi*i/(len(P)+1)); e = q+lado*s*w+d*.07-Vector((0,0,w*.55)); p.tubo([q,(q+e)/2+Vector((0,0,.015)),e], [.010,.013,.002], 'hoja', 5, esc=(1.6,.25))
def archivadores():
    p = Pieza('archivadores')
    for x in (-.50,0,.50):
        p.caja((x,0,.66), (.48,.50,1.32), 'jade', .012)
        for k in range(4): z = .18+k*.32; p.caja((x,-.255,z), (.42,.02,.285), 'chapa_verde', .010); p.caja((x,-.272,z+.05), (.12,.012,.06), 'marfil', .003); p.tubo([(x-.055,-.268,z-.05),(x-.05,-.30,z-.05),(x+.05,-.30,z-.05),(x+.055,-.268,z-.05)], .008, 'bronce', 8)
    p.caja((0,0,1.335), (1.52,.54,.03), 'marmol_negro', .006); p.caja((-.45,0,1.40), (.34,.28,.10), 'papel', .006, (0,0,.15)); p.caja((-.42,.01,1.49), (.32,.26,.08), 'madera_clara', .006, (0,0,-.1))
def trofeo():
    """Vendedor del siglo: una mano de hueso dorada que ofrece un folleto, sobre pedestal escalonado"""
    p = Pieza('trofeo'); [p.caja((0,0,z), (w,w,h), m, .012) for w, z, h, m in ((.46,.04,.08,'marmol_negro'),(.38,.12,.08,'marmol_negro'),(.30,.58,.84,'marmol_negro'),(.36,1.02,.05,'bronce'),(.24,1.08,.07,'marmol_negro'))]; [p.caja((x,-.152,.58), (.014,.01,.76), 'bronce', .003) for x in (-.09,0,.09)]
    p.torno([(.075,0),(.06,.02),(.042,.05),(.040,.13),(.052,.16)], 'bronce', (0,0,1.11), n=20); p.bola((0,0,1.31), (.060,.030,.062), 'bronce', 18, 10)
    for x, l, t in ((-.045,.11,-.12),(-.015,.135,-.03),(.017,.13,.05),(.046,.10,.16)): p.tubo([(x,0,1.35),(x+t*.05,-.012,1.35+l*.5),(x+t*.11,-.004,1.35+l)], [.012,.013,.009], 'bronce', 10)
    p.tubo([(-.055,0,1.29),(-.095,-.025,1.33),(-.085,-.045,1.39)], [.013,.014,.010], 'bronce', 10); p.caja((-.015,-.035,1.43), (.115,.006,.155), 'marfil', .002, (.12,0,.08))
def columna_garaje():
    """Columna de hormigon de 4,5 m con cabeza de hongo escalonada"""
    p = Pieza('columna'); p.torno([(.27,0),(.27,1.15),(.255,1.17),(.255,3.62),(.34,3.64),(.34,3.86),(.46,3.88),(.46,4.12),(.60,4.14),(.60,4.5)], 'hormigon', n=8, rot=(0,0,pi/8)); p.torno([(.276,.42),(.280,.43),(.280,1.02),(.276,1.03)], 'mostaza', n=8, rot=(0,0,pi/8)); [p.torno([(.283,z),(.286,z+.01),(.286,z+.09),(.283,z+.10)], 'negro', n=8, rot=(0,0,pi/8)) for z in (.52,.70,.88)]
def luz(c, e, t, p, m):
    d = bpy.data.lights.new('l', 'AREA'); d.color = c; d.energy = e; d.size = t; o = bpy.data.objects.new('l', d); o.location = p; bpy.context.scene.collection.objects.link(o); o.rotation_euler = (Vector(m)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
def fotografiar(archivo, w, h, picado, giro, transparente):
    sc = bpy.context.scene; pts = [o.matrix_world@v.co for o in bpy.data.objects if o.type == 'MESH' for v in o.data.vertices]; lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)]); c = (lo+hi)/2; R = (hi-lo).length
    d = Vector((sin(rad(giro))*cos(rad(picado)), -cos(rad(giro))*cos(rad(picado)), sin(rad(picado)))); cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; o = bpy.data.objects.new('c', cd); o.location = c+d*R*3; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o; bpy.context.view_layer.update()
    I = o.matrix_world.inverted(); q = [I@p for p in pts]; dx, dy = max(p.x for p in q)-min(p.x for p in q), max(p.y for p in q)-min(p.y for p in q); cd.ortho_scale = max(dy, dx*h/w)*1.16; o.location += o.matrix_world.to_3x3()@Vector(((max(p.x for p in q)+min(p.x for p in q))/2, (max(p.y for p in q)+min(p.y for p in q))/2, 0)); cd.clip_end = R*20
    luz((1,.84,.62), 26*R*R, R*1.0, c+Vector((-1.3,-1.6,1.7))*R, c); luz((.55,.72,1), 14*R*R, R*.8, c+Vector((1.7,.3,.8))*R, c); luz((1,.95,.85), 6*R*R, R*2, c+Vector((.4,-2.2,.1))*R, c)
    w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = srgb('B8B0A4'); w_.node_tree.nodes['Background'].inputs[1].default_value = 1.1; sc.world = w_
    sc.render.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = 24; sc.render.film_transparent = transparente; sc.render.resolution_x, sc.render.resolution_y = w, h; f = sc.render.image_settings; f.file_format = 'WEBP' if archivo.endswith('webp') else 'PNG'; f.color_mode = 'RGBA'; sc.render.filepath = os.path.abspath(archivo); sc.view_settings.view_transform = 'Standard'; bpy.ops.render.render(write_still=True)

os.makedirs(f'{PUB}/objetos2', exist_ok=True)
for nombre in PEDIDOS:
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); PIEZAS.clear(); globals()[nombre](); obs = [p.hacer() for p in PIEZAS]
    for p in PIEZAS: p.o.location = p.eje
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=f'{PUB}/objetos2/{nombre}.glb', export_format='GLB', export_yup=True, export_animations=False)
    print('LISTO', nombre, len(obs), sum(len(o.data.polygons) for o in obs))
    if ICONOS:
        for n, e in (('pimienta',.12),('vidrio_luz',.45)):
            if n in MATS: next(x for x in MATS[n].node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = e
    if ICONOS and nombre in ICONO: fotografiar(f'{PUB}/inventario/{nombre}.webp', 600, 800, ICONO[nombre][0], -24, True)
    elif PRUEBA: 
        for o in bpy.data.objects: o.hide_render = o.name in ('cafetera_puesta','panel') and nombre == 'limusina'
        fotografiar(f'{PRUEBA}/{nombre}.png', 760, 520, 14, 28 if nombre == 'limusina' else -26, False)
