"""Optimiza los objetos de Meshy: menos triángulos y texturas en .jpg.
Uso: blender -b --factory-startup -P objetos.py -- <carpeta con las descargas> <public/objetos> [nombre...]   (necesita ffmpeg)"""
import bpy, bmesh, glob, math, mathutils, os, subprocess, sys
# nombre: (parte del nombre de la descarga, triángulos, lado de las texturas)
OBJETOS = {'archivador': ('Vintage_Filing_Cabinet', 6000, 1024), 'lampara_pared': ('Wall_Lamp', 4000, 512),
           'rejilla': ('Floor_Grate', 9000, 1024), 'banco_trabajo': ('Workbench', 10000, 1024),
           'tostadora': ('toaster_3d', 6000, 1024), 'lampara_techo': ('lampara_techo', 4000, 512),
           'tolva': ('Chute_Hatch', 9000, 1024),
           'aceitera': ('Copper_Oil_Can', 3000, 512), 'sello': ('Bronze_Moth_Stamp', 3000, 512)}
descargas, salida, *pedidos = sys.argv[sys.argv.index('--') + 1:]

def abrir_rejilla(o):
    """Saca la tapa de atrás, para que se vea a través, y la acuesta con el dibujo hacia arriba."""
    m = bmesh.new(); m.from_mesh(o.data); bmesh.ops.delete(m, geom=[f for f in m.faces if f.calc_center_median().y > .03], context='FACES')
    for v in m.verts: v.co = (v.co.x, v.co.z, -v.co.y)
    m.normal_update(); m.to_mesh(o.data); m.free()

def cerrar_cajon(o):
    """Copia del archivador con el cajón abierto empujado hacia adentro."""
    c = o.copy(); c.data = o.data.copy(); c.name = 'cerrado'; o.name = 'abierto'; bpy.context.scene.collection.objects.link(c)
    frente = min(v.co.y for v in o.data.vertices if v.co.z > .45)       # manijas de los cajones cerrados
    corre = frente - min(v.co.y for v in o.data.vertices)
    for v in c.data.vertices:
        if v.co.y < frente + .01 and -.5 < v.co.z < .1 or (v.co.y < frente + .03 and -.45 < v.co.z < .02 and abs(v.co.x) < .22): v.co.y += corre

def separar_manivela(o):
    """Corta la manivela derecha de la tolva y la deja como pieza aparte, con el origen en su eje, para poder girarla."""
    eje, punta, corte = (-.153, .153), (-.339, -.126), .69; m = bmesh.new(); m.from_mesh(o.data)
    def cerca(v):   # a menos de 13 cm del brazo, que va del eje a la punta
        a, b = mathutils.Vector(eje), mathutils.Vector(punta); q, d = mathutils.Vector((v.y, v.z)) - a, b - a
        return v.x > .55 and (q - d * min(1, max(0, q.dot(d) / d.dot(d)))).length < .13
    caras = [f for f in m.faces if cerca(f.calc_center_median())]; geom = caras + list({e for f in caras for e in f.edges}) + list({v for f in caras for v in f.verts})
    bmesh.ops.bisect_plane(m, geom=geom, plane_co=(corte, 0, 0), plane_no=(1, 0, 0)); m.to_mesh(o.data)
    g = o.copy(); g.data = o.data.copy(); g.name = 'manivela'; o.name = 'cuerpo'; bpy.context.scene.collection.objects.link(g)
    es = lambda f: cerca(f.calc_center_median()) and f.calc_center_median().x > corte
    for x, saca in ((o, es), (g, lambda f: not es(f))):
        m.clear(); m.from_mesh(x.data); bmesh.ops.delete(m, geom=[f for f in m.faces if saca(f)], context='FACES')
        if x is g:
            for v in m.verts: v.co -= mathutils.Vector((corte, *eje))
        m.to_mesh(x.data)
    g.location = (corte, *eje); m.free()

for nombre in pedidos or OBJETOS:
    patron, triangulos, lado = OBJETOS[nombre]; fbx, = glob.glob(f'{descargas}/Meshy_AI_*{patron}*/*.fbx'); destino = f'{salida}/{nombre}'; os.makedirs(destino, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=fbx)
    o, = [x for x in bpy.data.objects if x.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.data.materials.clear()
    if nombre == 'rejilla': abrir_rejilla(o)
    d = o.modifiers.new('menos', 'DECIMATE'); d.ratio = triangulos / sum(len(p.vertices) - 2 for p in o.data.polygons); bpy.ops.object.modifier_apply(modifier='menos')
    for c in o.data.uv_layers.active.data: c.uv.y = 1 - c.uv.y   # el juego carga las texturas sueltas, con el eje vertical al revés que glTF
    if nombre == 'archivador': cerrar_cajon(o)
    if nombre == 'tolva': separar_manivela(o)
    bpy.ops.export_scene.gltf(filepath=f'{destino}/modelo.glb', export_format='GLB', export_yup=True, export_materials='NONE', export_animations=False)
    for sufijo, mapa in (('', 'color'), ('_normal', 'normal'), ('_roughness', 'roughness'), ('_metallic', 'metallic')):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', fbx[:-4] + sufijo + '.png', '-vf', f'scale={lado}:{lado}:flags=lanczos', '-q:v', '3', f'{destino}/{mapa}.jpg'], check=True)
    print('LISTO', nombre, [(x.name, len(x.data.polygons), [round(v, 3) for v in x.dimensions]) for x in bpy.data.objects if x.type == 'MESH'])
