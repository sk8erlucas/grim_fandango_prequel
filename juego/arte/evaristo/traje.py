"""Pinta de gris el traje de Manny. Saco y cráneo comparten color en la textura: se distinguen por su lugar en el cuerpo.
Uso: blender -b --factory-startup -P traje.py -- ../../public/personajes/evaristo/malla/color.png   (necesita python con numpy, scipy y pillow)"""
import glob, os, subprocess, sys, tempfile
import numpy as np
aqui = os.path.dirname(os.path.abspath(__file__)); original, = glob.glob(aqui+'/meshy_original/*-texture.fbx')
SACO, PANTALON, ZAPATOS = (124, 126, 133), (112, 114, 121), (84, 50, 34); N = 2048

def mapa():
    """Posición en el cuerpo (en fracciones de la altura; z hacia arriba, y hacia atrás) de cada punto de la textura."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=original); T, U = [], []
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        me = o.data; me.calc_loop_triangles(); uv = me.uv_layers.active.data
        for t in me.loop_triangles: T.append([o.matrix_world@me.vertices[v].co for v in t.vertices]); U.append([uv[l].uv[:] for l in t.loops])
    T, U = np.array(T, float), np.array(U); a, b = T.min((0, 1)), T.max((0, 1)); T = (T-[(a[0]+b[0])/2, (a[1]+b[1])/2, a[2]])/(b[2]-a[2])
    P = np.full((N, N, 3), np.nan, 'f4')
    for t, u in zip(T, U):
        x, y = u[:, 0]*N-.5, (1-u[:, 1])*N-.5; X, Y = np.meshgrid(np.arange(max(0, int(x.min())), min(N, int(x.max())+2)), np.arange(max(0, int(y.min())), min(N, int(y.max())+2)))
        d = (y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(d) < 1e-9: continue
        l0 = ((y[1]-y[2])*(X-x[2])+(x[2]-x[1])*(Y-y[2]))/d; l1 = ((y[2]-y[0])*(X-x[2])+(x[0]-x[2])*(Y-y[2]))/d; l2 = 1-l0-l1
        k = (l0 >= -.02) & (l1 >= -.02) & (l2 >= -.02); P[Y[k], X[k]] = l0[k, None]*t[0]+l1[k, None]*t[1]+l2[k, None]*t[2]
    return P

def pintar(P, salida):
    from PIL import Image
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    hay = np.isfinite(P[..., 0]); i = distance_transform_edt(~hay, return_indices=True)[1]; x, y, z = np.moveaxis(P[i[0], i[1]], -1, 0) # el sangrado entre piezas copia a la más cercana
    C = np.asarray(Image.open(original[:-4]+'.png').convert('RGB')).astype(float); luz = C.mean(-1); claro = luz > 95; ax = abs(x)
    camisa = (y < .05) & (z > .585) & (ax < .05) & (C[..., 0]-C[..., 2] < 21)
    cuello = (z > .742) & (np.hypot(x, y-.018) < .024); craneo = z > .757+(y+.087)*.2; mano = (ax > .127) & (z < np.where(C[..., 0]-C[..., 2] < 13, .38, .366))
    saco = claro & (z > .32) & ~craneo & ~camisa & ~cuello & ~mano
    zapato = ~claro & (z < .037); pantalon = ~claro & (z >= .037) & (z < .4)
    for donde, color, ref in ((saco, SACO, 222), (pantalon, PANTALON, 0), (zapato, ZAPATOS, 0)):
        m = gaussian_filter(donde.astype(float), .7)[..., None]
        tono = (luz/ref).clip(0, 1.1)**1.5 if ref else 1+(luz-np.median(luz[donde])).clip(-12, 25)/90        # conserva pliegues y costuras
        C = C*(1-m)+tono[..., None]*np.array(color)*m
    Image.fromarray(C.clip(0, 255).astype('u1')).save(salida, optimize=True)

if sys.argv[1] == '--pintar': pintar(np.load(sys.argv[2]), sys.argv[3])
else:
    with tempfile.TemporaryDirectory() as d: np.save(d+'/mapa.npy', mapa()); subprocess.run(['python', os.path.abspath(__file__), '--pintar', d+'/mapa.npy', os.path.abspath(sys.argv[-1])], check=True)
