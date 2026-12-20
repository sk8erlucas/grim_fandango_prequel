"""Optimiza la malla de un personaje descargada de Meshy: menos triángulos y texturas en .jpg (formato `liviano` de cargarMalla).
Uso: blender -b --factory-startup -P mallas.py -- <carpeta de la descarga> <public/personajes/<nombre>/malla> [triángulos] [lado del color]   (necesita ffmpeg)"""
import bpy, glob, os, subprocess, sys
descarga, destino, *resto = sys.argv[sys.argv.index('--') + 1:]
triangulos = int(resto[0]) if resto else 24000
lado = int(resto[1]) if len(resto) > 1 else 2048       # el color va grande: en primer plano se nota
fbx, = glob.glob(f'{descarga}/*.fbx'); os.makedirs(destino, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=fbx)
mallas = [x for x in bpy.data.objects if x.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
for o in mallas: o.select_set(True)
bpy.context.view_layer.objects.active = mallas[0]
if len(mallas) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.data.materials.clear()
antes = sum(len(p.vertices) - 2 for p in o.data.polygons)
if antes > triangulos:
    d = o.modifiers.new('menos', 'DECIMATE'); d.ratio = triangulos / antes; bpy.ops.object.modifier_apply(modifier='menos')
for c in o.data.uv_layers.active.data: c.uv.y = 1 - c.uv.y   # el juego carga las texturas sueltas, con el eje vertical al revés que glTF
bpy.ops.export_scene.gltf(filepath=f'{destino}/modelo.glb', export_format='GLB', export_yup=True, export_materials='NONE', export_animations=False)
for sufijo, mapa, l in (('', 'color', lado), ('_normal', 'normal', 1024), ('_roughness', 'roughness', 1024), ('_metallic', 'metallic', 512)):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', fbx[:-4] + sufijo + '.png', '-vf', f'scale={l}:{l}:flags=lanczos', '-q:v', '2', f'{destino}/{mapa}.jpg'], check=True)
print('LISTO', antes, '->', sum(len(p.vertices) - 2 for p in o.data.polygons), 'triángulos', [round(v, 3) for v in o.dimensions])
