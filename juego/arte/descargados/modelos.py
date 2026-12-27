"""Lleva los modelos descargados (original/, ver docs/ASSETS_DESCARGADOS.md) a la medida, la orientación y las piezas que usa el juego.
Uso, desde esta carpeta: blender -b --factory-startup -P modelos.py -- ../../public [nombre...] [--iconos] [--prueba carpeta]
Escribe public/descargados/<nombre>.glb. El frente mira a -Y (en el juego, +z), apoyado en z=0. Metros. Los materiales se llaman foto_*: el juego los usa tal cual.
Cuando un objeto reemplaza a uno hecho por código, conserva el nombre de sus piezas y, si hace falta, trae alguna del modelo anterior con `viejo`."""
import bpy, bmesh, math, os, sys
import numpy as np
from pathlib import Path
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index('--')+1:]; PUB = A[0]; ICONOS = '--iconos' in A; PRUEBA = A[A.index('--prueba')+1] if '--prueba' in A else None; PEDIDOS = [a for a in A[1:] if not a.startswith('--') and a != PRUEBA]
ORIG = Path('original'); rad = math.radians

def abrir(archivo, si=lambda o: True):
    """Importa y devuelve las mallas sueltas que cumplen `si`, con la geometría ya en metros del mundo."""
    antes = set(bpy.data.objects); (bpy.ops.import_scene.gltf if str(archivo).endswith('glb') else bpy.ops.import_scene.fbx)(filepath=str(archivo)); bpy.context.view_layer.update(); nuevos = [o for o in bpy.data.objects if o not in antes]; mallas = []
    for o in nuevos:
        if o.type != 'MESH' or not si(o): continue
        if o.data.users > 1: o.data = o.data.copy()
        o.data.transform(o.matrix_world); mallas.append(o)
    for o in mallas: o.parent = None; o.matrix_world = Matrix.Identity(4)
    for o in nuevos:
        if o not in mallas: bpy.data.objects.remove(o)
    return mallas
def viejo(ruta, *piezas):
    """Piezas del modelo hecho por código, con su origen."""
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PUB}/{ruta}.glb'); bpy.context.view_layer.update(); r = []
    for o in [o for o in bpy.data.objects if o not in antes]:
        n = o.name.split('.')[0]
        if n in piezas and o.type == 'MESH': m = o.matrix_world.copy(); o.parent = None; o.matrix_world = m; o.name = n; r.append(o)
        else: bpy.data.objects.remove(o)
    return sorted(r, key=lambda o: piezas.index(o.name))
def unir(obs, nombre):
    obs = list(obs); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    obs[0].name = nombre; return obs[0]
def caja(obs): P = np.vstack([np.array([v.co for v in o.data.vertices]) for o in (obs if isinstance(obs, list) else [obs])]); return P.min(0), P.max(0)
def mover(obs, M): [o.data.transform(M) for o in (obs if isinstance(obs, list) else [obs])]
def encajar(obs, giro=0, alto=None, ancho=None, en=(0,0,0), escala=None):
    """Gira alrededor de z, escala (por alto, por ancho, o los tres ejes) y apoya centrado en `en`. Devuelve la matriz, por si otra pieza la necesita."""
    R = Matrix.Rotation(rad(giro), 4, 'Z'); mover(obs, R); a, b = caja(obs); d = b-a; k = [alto/d[2]]*3 if alto else [ancho/d[0]]*3 if ancho else [e/q for e, q in zip(escala, d)]
    M = Matrix.Translation(en) @ Matrix.Diagonal((*k, 1)) @ Matrix.Translation((-(a[0]+b[0])/2, -(a[1]+b[1])/2, -a[2])); mover(obs, M); return M @ R
def pivote(o, p): o.data.transform(Matrix.Translation(-Vector(p))); o.location = p; return o
def islas(o):
    """Partes sueltas: [(índices de las caras, mínimo, máximo)]. Une los vértices que solo están separados por la textura."""
    P = np.array([v.co for v in o.data.vertices]); _, g = np.unique(np.round(P/(np.ptp(P, 0).max()*1e-5)).astype(np.int64), axis=0, return_inverse=True); g = g.ravel(); padre = list(range(g.max()+1))
    def raiz(i):
        while padre[i] != i: padre[i] = padre[padre[i]]; i = padre[i]
        return i
    for p in o.data.polygons:
        r = raiz(g[p.vertices[0]])
        for v in p.vertices[1:]: padre[raiz(g[v])] = r
    F = {}; [F.setdefault(raiz(g[p.vertices[0]]), []).append(p.index) for p in o.data.polygons]; r = []
    for fs in F.values(): q = P[sorted({v for i in fs for v in o.data.polygons[i].vertices})]; r.append((fs, q.min(0), q.max(0)))
    return r
def separar(o, nombre, si):
    """Pasa a un objeto nuevo las partes sueltas que cumplen `si(minimo, maximo)`."""
    I = islas(o); fs = {i for f, a, b in I if si(a, b) for i in f}; assert 0 < len(fs) < len(o.data.polygons), (nombre, len(fs)); n = o.copy(); n.data = o.data.copy(); bpy.context.scene.collection.objects.link(n); n.name = nombre
    for x, sobra in ((o, lambda i: i in fs), (n, lambda i: i not in fs)): m = bmesh.new(); m.from_mesh(x.data); m.faces.ensure_lookup_table(); bmesh.ops.delete(m, geom=[m.faces[i] for i in range(len(m.faces)) if sobra(i)], context='FACES'); m.to_mesh(x.data); m.free()
    return n
def aliviar(o, caras):
    n = sum(len(p.vertices)-2 for p in o.data.polygons)
    if n > caras: bpy.context.view_layer.objects.active = o; d = o.modifiers.new('m', 'DECIMATE'); d.ratio = caras/n; bpy.ops.object.modifier_apply(modifier='m')
    return o
def texturas(lado, tinte=None, chicas=(), quitar=()):
    """Achica las imágenes y nombra los materiales foto_*. `tinte` multiplica el color. `quitar`: entradas del material que no van."""
    color = set()
    for m in bpy.data.materials:
        if not m.users or not m.node_tree or not m.name.startswith('foto_'): continue
        for x in m.node_tree.nodes:
            if x.type == 'BSDF_PRINCIPLED':
                x.inputs['IOR'].default_value = 1.5   # los que vienen con brillo especular lo traen en 1000 y se ven de vidrio
                if 'Emission Color' in quitar: x.inputs['Emission Strength'].default_value = 0
                for n in ('Specular Tint', 'Transmission Weight', *quitar):
                    for l in list(x.inputs[n].links): m.node_tree.links.remove(l)
                    if n == 'Transmission Weight': x.inputs[n].default_value = 0
                    if n == 'Specular Tint': x.inputs[n].default_value = (1, 1, 1, 1)
                    if n == 'Alpha': x.inputs[n].default_value = 1; m.blend_method = 'OPAQUE'
                for l in x.inputs['Base Color'].links:
                    if l.from_node.type == 'TEX_IMAGE': color.add(l.from_node.image)
                    else: color |= {q.image for q in m.node_tree.nodes if q.type == 'TEX_IMAGE' and q.image and any(k.to_node == l.from_node for k in q.outputs[0].links)}
    for i in bpy.data.images:
        if not i.size[0]: continue
        if i.size[0] > lado: i.scale(lado, lado)
        if tinte and i in color: p = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(p); p = p.reshape(-1, 4); g = p[:, :3].mean(1, keepdims=True); p[:, :3] = (p[:, :3]*(1-tinte[3])+g*tinte[3])*tinte[:3]; i.pixels.foreach_set(p.ravel()); i.update()
def foto(nombre, obs=None):
    """Marca los materiales de lo descargado: foto_<nombre>, foto_<nombre>_2…"""
    ms = []; [ms.append(s.material) for o in obs for s in o.material_slots if s.material and s.material not in ms]
    for k, m in enumerate(ms): m.name = f'foto_{nombre}' + (f'_{k+1}' if k else '')
    return obs
def color(nombre, rgb, rug=.6, metal=0, alfa=1):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; b.inputs['Alpha'].default_value = alfa
    if alfa < 1: m.blend_method = 'BLEND'
    return m
def pintar(o, m): o.data.materials.clear(); o.data.materials.append(m); [setattr(p, 'material_index', 0) for p in o.data.polygons]; return o
def dentro(a, b, x=(-9e9,9e9), y=(-9e9,9e9), z=(-9e9,9e9)): return all(a[i] >= q[0] and b[i] <= q[1] for i, q in enumerate((x, y, z)))

# ================= capítulo 1 =================
def escritorio_antiguo(): encajar([unir(foto('escritorio', abrir(ORIG/'antique_wooden_desk.glb')), 'escritorio')], -90, escala=(1.5,.70,.805)); texturas(1024)
def maquina_escribir(): encajar([aliviar(unir(foto('maquina', abrir(ORIG/'typewriter.glb')), 'maquina'), 9000)], -90, ancho=.40); texturas(1024)
def balde(): encajar([unir(foto('balde', abrir(ORIG/'rusty_metal_bucket.glb')), 'balde')], alto=.50); texturas(512)
def caja_herramientas(): encajar([aliviar(unir(foto('herramientas', abrir(ORIG/'metal_toolbox_1k.fbx/metal_toolbox_1k.fbx')), 'caja'), 6000)], ancho=.46); texturas(512)
def banco_pintado(): encajar([unir(foto('banco', abrir(ORIG/'painted_wooden_bench_1k.fbx/painted_wooden_bench_1k.fbx')), 'banco')], ancho=1.17); texturas(1024)
def carro_correo():
    o = unir(abrir(ORIG/'mail_cart.glb'), 'carro')   # viene sin texturas: se pinta como los muebles del edificio
    e = max(islas(o), key=lambda i: sum(o.data.polygons[k].area for k in i[0])); P = np.array([o.data.vertices[v].co for k in e[0] for v in o.data.polygons[k].vertices]); w = np.linalg.eigh(np.cov((P-P.mean(0)).T))[1]; x, z = Vector(w[:, 2]), Vector(w[:, 0]); z = z*(1 if z.z > 0 else -1); mover(o, Matrix((x, z.cross(x), z)).to_4x4()); encajar([o], alto=1.0);   # derecho según el estante, que viene torcido
    pintar(o, color('foto_carro', (.10,.20,.16), .45, .5))

# ================= capítulo 2 =================
def gramola():
    o = foto('gramola', abrir(ORIG/'jukebox.glb')); g = next(x for x in o if len(x.data.polygons) < 50); encajar(o, alto=1.636); pintar(g, color('foto_vidrio', (.75,.85,.85), .08, 0, .22)); unir(o, 'gramola'); texturas(1024)
def sillon(): encajar([unir(foto('sillon', abrir(ORIG/'old_armchair.glb')), 'sillon')], alto=1.13); texturas(1024)
def perchero(): o = aliviar(unir(foto('perchero', abrir(ORIG/'coat_rack.glb')), 'perchero'), 5000); encajar([o], alto=1.795); texturas(512)
def callejon():
    alc, caj, tac = viejo('objetos2/callejon', 'alcantarilla', 'cajones', 'tachos'); pc, pt = caj.location.copy(), tac.location.copy(); [bpy.data.objects.remove(o) for o in (caj, tac)]
    a = foto('cajon', abrir(ORIG/'wooden_crate.glb')); b = a[0].copy(); b.data = a[0].data.copy(); bpy.context.scene.collection.objects.link(b)
    encajar(a, 4, escala=(.56,.95,.36), en=(-1.90,.45,0)); encajar([b], -9, escala=(.56,.95,.36), en=(-1.88,.46,.33)); pivote(unir([a[0], b], 'cajones'), pc)
    t = foto('tacho', abrir(ORIG/'metal_trash_can_1k.fbx/metal_trash_can_1k.fbx')); r = [o for o in t if 'rust' in o.name]; s = [o for o in t if o not in r]; encajar(s, 15, alto=.86, en=(2.16,.55,0)); encajar(r, 160, alto=.86, en=(2.84,.50,0)); pivote(aliviar(unir(s+r, 'tachos'), 6500), pt); texturas(512)
def espresso(): encajar([aliviar(unir(foto('espresso', abrir(ORIG/'willoughsby_espresso_machine.glb')), 'maquina'), 14000)], 90, alto=1.12); texturas(1024, quitar=('Alpha',))
def cosas_escritorio():
    viejo('objetos2/cosas_escritorio', 'lampara', 'telefono', 'campana', 'ficha'); m = viejo('objetos2/cosas_escritorio', 'maquina')[0]; p = m.location.copy(); bpy.data.objects.remove(m)
    o = aliviar(unir(foto('maquina', abrir(ORIG/'typewriter.glb')), 'maquina'), 9000); encajar([o], -90, ancho=.42, en=(.12,.05,.78)); pivote(o, p); texturas(1024)

# ================= capítulo 3 =================
def cabina():
    viejo('objetos3/cabina', 'tubo'); o = foto('cabina', abrir(ORIG/'telephone_booth.glb', lambda x: 'Posters' not in x.name)); v = next(x for x in o if 'Panes' in x.name); encajar(o, alto=2.53); pintar(v, color('foto_vidrio', (.75,.85,.85), .08, 0, .22)); unir(o, 'cabina'); texturas(1024, quitar=('Emission Color',))
def banera(): viejo('objetos3/banera', 'agua'); encajar([unir(foto('banera', abrir(ORIG/'low_poly_clawfoot_bathtub.glb')), 'banera')], escala=(1.71,.88,.84)); texturas(1024)
def heladera():
    c, p = sorted(foto('heladera', abrir(ORIG/'ussr_old_refrigerator.glb')), key=lambda o: -len(o.data.polygons)); mover([c, p], Matrix.Scale(1/np.ptp([v.co.z for v in c.data.vertices]), 4))
    # la puerta viene abierta: se gira sobre su bisagra, que está en el borde más cercano al cuerpo, hasta quedar paralela al frente (+x)
    P = np.array([v.co for v in p.data.vertices]); a, b = caja(c); q = P[:, :2]; w = np.linalg.eigh(np.cov(q.T))[1][:, 1]; w = w*np.sign(w[0]); bis = q[np.argsort(q@w)[:40]].mean(0); g = -90-math.degrees(math.atan2(w[1], w[0]))
    mover(p, Matrix.Translation((*bis, 0)) @ Matrix.Rotation(rad(g), 4, 'Z') @ Matrix.Translation((-bis[0], -bis[1], 0))); d, e = caja(p); print('PUERTA', a, b, d, e); mover(p, Matrix.Translation((0, (a[1]+b[1])/2-(d[1]+e[1])/2, 0))); encajar([aliviar(unir([c, p], 'heladera'), 7000)], -90, alto=1.35); texturas(1024)
def chatarra():
    """Las tres pilas de chatarra, armadas con las mismas piezas. Cada una es un objeto de la raíz."""
    M = {o.name: o for o in abrir(ORIG/'junk_and_scraps_package.glb', lambda o: 'Plane' not in o.name)}; foto('chatarra', list(M.values()))
    for o in M.values(): a, b = caja(o); mover(o, Matrix.Translation((-(a[0]+b[0])/2, -(a[1]+b[1])/2, -a[2])))
    busca = lambda n: next(o for k, o in M.items() if k.startswith(n)); r = np.random.default_rng(4)
    P = {'armario': 'Rusted_Metals_locker', 'barril': 'Rusted_Barrel', 'rueda': 'Old_Tire', 'mesa': 'OldTable', 'silla': 'BrokenChair', 'tarima': 'WoodPlatform', 'placa': 'RustedMetalPlate', 'chapa': 'MetalPlate_02', 'barras': 'Baznat.000', 'barras2': 'Baznat.001', 'marco': 'OldWindowFrame', 'bloque': 'ConcreteBlock', 'listones': 'WoodBarBroken', 'tapa': 'ToiletSeat'}
    PILAS = {'monton_a': [('armario',-.35,.25,0,10,0),('barril',.75,.30,0,0,0),('rueda',.35,-.35,0,20,0),('rueda',.42,-.30,.30,70,8),('tarima',-.45,-.30,.02,30,-14),('chapa',-.30,.10,.70,80,14),('placa',.95,-.30,0,40,20),('silla',.10,.15,.62,60,30),('barras',-.95,-.45,0,100,0),('bloque',.75,-.62,0,15,0)],
             'monton_b': [('armario',-.85,.15,0,-12,0),('mesa',.55,.15,0,85,0),('barril',1.30,.10,0,0,0),('barril',.10,.30,0,40,0),('rueda',-.05,-.40,0,0,0),('rueda',-.02,-.36,.30,40,-6),('rueda',.90,-.35,.0,0,62),('chapa',.20,.15,.98,8,-7),('marco',-.90,-.45,.10,20,-62),('silla',.95,.10,1.02,20,20),('listones',-1.2,-.40,.02,70,0),('barras2',.40,-.55,.02,10,0),('tapa',1.35,-.45,0,30,0)],
             'monton_c': [('barril',-.45,.15,.34,30,90),('rueda',.35,.10,0,10,0),('rueda',.30,.06,.30,60,9),('tarima',.0,-.05,.0,15,0),('placa',.62,-.30,.02,70,18),('bloque',-.55,-.42,0,70,0),('listones',.10,-.40,.10,95,6),('tapa',.38,.10,.62,40,10)]}
    for n, L in PILAS.items():
        obs = []
        for q, x, y, z, gz, gx in L: s = busca(P[q]); o = s.copy(); o.data = s.data.copy(); bpy.context.scene.collection.objects.link(o); o.data.transform(Matrix.Translation((x,y,z)) @ Matrix.Rotation(rad(gz), 4, 'Z') @ Matrix.Rotation(rad(gx), 4, 'X')); a, b = caja(o); o.data.transform(Matrix.Translation((0,0,max(0,-a[2])))); obs.append(o)
        print('PILA', n, *(np.round(q, 2) for q in caja(unir(obs, n))))
    for o in M.values(): bpy.data.objects.remove(o)
    texturas(512)

# ================= capítulo 4 =================
def trompa_de(o):
    """Endereza la corneta del gramófono: la rosca en el origen, abierta hacia +z y de 48 cm de largo."""
    P = np.array([v.co for v in o.data.vertices]); c = P.mean(0); a = np.array([0,.19,-.06]); boca = P[P[:, 1] < P[:, 1].min()+.03].mean(0); eje = Vector(boca-a).normalized(); mover(o, eje.rotation_difference(Vector((0,0,1))).to_matrix().to_4x4() @ Matrix.Translation(-Vector(a)))
    Q = np.array([v.co for v in o.data.vertices]); k = .485/(Q[:, 2].max()-Q[:, 2].min()); r = Q[Q[:, 2] < Q[:, 2].min()+.03]; mover(o, Matrix.Scale(k, 4) @ Matrix.Translation((-r[:, 0].mean(), -r[:, 1].mean(), -Q[:, 2].min()))); return o
es_trompa = lambda a, b: b[0]-a[0] > .5
def una_trompa(): o = unir(foto('gramofono', abrir(ORIG/'gramophone.glb')), 'todo'); t = separar(o, 'corneta', es_trompa); bpy.data.objects.remove(o); return trompa_de(t)
def gramofono():
    viejo('objetos4/gramofono', 'mesa'); o = unir(foto('gramofono', abrir(ORIG/'gramophone.glb')), 'caja'); t = separar(o, 'corneta', es_trompa); d = separar(o, 'disco', lambda a, b: abs(a[0]+b[0]) < .02 and abs((a[1]+b[1])/2-.027) < .01 and .15 < b[0]-a[0] < .3 and -.215 < a[2] and b[2] < -.2)
    mover([o, t, d], Matrix.Translation((0,0,1.10))); pivote(d, (0,.027,.892)); pivote(t, (0,.19,1.04)); texturas(1024)
def corneta(): o = una_trompa(); o.data.transform(Matrix.Translation((0,0,.02)) @ Matrix.Rotation(rad(16), 4, 'Y') @ Matrix.Rotation(rad(24), 4, 'X')); texturas(1024)
def bocina(*p):
    viejo('objetos4/bocina', *(p or ('pie', 'pera', 'union'))); o = una_trompa(); o.data.transform(Matrix.Translation((.10,0,.20)) @ Matrix.Rotation(rad(90), 4, 'Y')); texturas(1024)
def bocina_armada(): bocina('pera', 'union')
def compresor():
    o = foto('compresor', abrir(ORIG/'old_military_compressor_1k.fbx/old_military_compressor_1k.fbx'))[0]; v = separar(o, 'polea', lambda a, b: a[0] > .2 and abs((a[1]+b[1])/2-.238) < .012 and b[1]-a[1] > .37); aliviar(o, 15000)
    a, b = caja([o, v]); K = Matrix.Translation((.14,0,0)) @ Matrix.Scale(.84, 4) @ Matrix.Rotation(rad(90), 4, 'Z'); mover([o, v], K); o.name = 'tanque'; q, r = caja(v); pivote(v, (q+r)/2); print('POLEA', q, r, 'TANQUE', *caja(o))
    # el manómetro descargado, al frente del tanque; la aguja gira aparte
    m = foto('manometro', abrir(ORIG/'pressure_gauge.glb')); g = next(x for x in m if len(x.data.polygons) < 80); P = np.array([p.co for p in g.data.vertices]); c = P.mean(0); n = np.linalg.eigh(np.cov((P-c).T))[1][:, 0]; n = n*(-1 if n[1] > 0 else 1); cu = next(x for x in m if x is not g)
    R = Matrix.Scale(.10, 4) @ Vector(n).rotation_difference(Vector((0,-1,0))).to_matrix().to_4x4() @ Matrix.Translation(-Vector(c)); mover(m, R); bpy.data.objects.remove(g)
    T = Matrix.Translation((.18,-.255,.56)); ag = separar(cu, 'aguja', lambda a, b: max(b-a) < .13); I = islas(ag); print('AGUJA', [(len(f), np.round(a, 3), np.round(b, 3)) for f, a, b in I]); eje = min(I, key=lambda i: max(i[2]-i[1])); eje = (eje[1]+eje[2])/2; mover([cu, ag], T); unir([o, cu], 'tanque'); pivote(ag, T @ Vector(eje))
    w = viejo('objetos4/compresor', 'volante')[0]; w.location = (.50,0,.60); texturas(1024, quitar=('Alpha',))
def radio():
    d = viejo('objetos4/radio', 'dial')[0]; luz = d.data.materials[0]; bpy.data.objects.remove(d); o = aliviar(unir(foto('radio', abrir(ORIG/'cathedral_radio.glb')), 'caja'), 6000); M = encajar([o], ancho=.375)
    q = [M @ Vector(p) for p in ((-.031,-.142,.146),(.031,-.142,.146),(.031,-.142,.176),(-.031,-.142,.176))]; me = bpy.data.meshes.new('dial'); me.from_pydata(q, [], [(0,1,2,3)]); me.materials.append(luz); x = bpy.data.objects.new('dial', me); bpy.context.scene.collection.objects.link(x); texturas(1024)
def pila_trapos(): encajar([unir(foto('trapos', abrir(ORIG/'cc0_-_pile_of_clothes_2.glb')), 'pila')], alto=.42); texturas(512, tinte=(.62,.52,.42,.55))
def canasto():
    o = foto('cajon', abrir(ORIG/'wooden_crate.glb')); encajar(o, 90, escala=(.92,.58,.38)); unir(o, 'canasto'); texturas(512); p = color('paja', (.58,.38,.10), .95); r = np.random.default_rng(6); bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=10, radius=1, location=(0,0,0)); s = bpy.context.object; s.name = 'relleno'
    for v in s.data.vertices: v.co = (v.co.x*.41, v.co.y*.24, .20+v.co.z*.09+r.normal(0,.007))
    pintar(s, p)
    for k in range(60): x, y = r.uniform(-.36,.36), r.uniform(-.20,.20); bpy.ops.mesh.primitive_cylinder_add(vertices=4, radius=.0035, depth=r.uniform(.12,.24), location=(x,y,.29+r.uniform(-.02,.03)), rotation=(r.uniform(1.0,2.1),0,r.uniform(0,6.28))); q = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True); pintar(q, p); q.name = 'paja'
    unir([s]+[x for x in bpy.data.objects if x.name.startswith('paja')], 'relleno')

ICONO = {'corneta': (10,0), 'bocina_armada': (16,0)}; HECHOS = ['escritorio_antiguo', 'maquina_escribir', 'balde', 'caja_herramientas', 'banco_pintado', 'carro_correo', 'gramola', 'sillon', 'perchero', 'callejon', 'espresso', 'cosas_escritorio', 'cabina', 'banera', 'heladera', 'chatarra', 'gramofono', 'corneta', 'bocina', 'bocina_armada', 'compresor', 'radio', 'pila_trapos', 'canasto']
if ICONOS or PRUEBA:   # la cámara de los íconos es la de ../capitulo2/modelos.py
    from math import cos, pi, sin
    t = (Path(__file__).resolve().parent.parent/'capitulo2/modelos.py').read_text('utf8'); exec(t[t.index('def srgb('):].split('\n', 1)[0] if t[t.index('def srgb('):].split('\n', 1)[0].rstrip()[-1] != ':' else '\n'.join(t[t.index('def srgb('):].split('\n')[:3])); exec(t[t.index('def luz('):t.index("\nos.makedirs(")])
os.makedirs(f'{PUB}/descargados', exist_ok=True)
for nombre in PEDIDOS or HECHOS:
    bpy.ops.wm.read_factory_settings(use_empty=True); globals()[nombre](); obs = [o for o in bpy.data.objects if o.type == 'MESH']; bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=f'{PUB}/descargados/{nombre}.glb', export_format='GLB', export_yup=True, export_animations=False, export_image_format='JPEG', export_image_quality=82)
    P = [o.matrix_world@v.co for o in obs for v in o.data.vertices]; print('LISTO', nombre, [o.name for o in obs], sum(len(o.data.polygons) for o in obs), [[round(min(p[i] for p in P),2), round(max(p[i] for p in P),2)] for i in range(3)], f"{os.path.getsize(f'{PUB}/descargados/{nombre}.glb')/1e6:.2f} MB")
    if ICONOS and nombre in ICONO: fotografiar(f'{PUB}/inventario/{nombre}.webp', 600, 800, ICONO[nombre][0], -24, True)
    elif PRUEBA: fotografiar(f'{PRUEBA}/{nombre}.png', 560, 460, 14, -26, False)
