"""Recorta los objetos del inventario, que llegan sobre un fondo gris claro liso, y los deja transparentes en public/inventario/<id>.webp (600 x 800).
Saca el fondo desde los bordes y también el que se ve por los huecos cerrados (HUECOS: área mínima, en píxeles). En el vidrio no se buscan huecos.
`icono` es el de la pestaña del navegador: sale cuadrado, de 256 x 256, en public/icono.png.
Uso: python iconos.py <id>...   (originales en esta carpeta: <id>.jpeg o .png; necesita numpy, scipy y Pillow)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQUI = Path(__file__).resolve().parent; SALIDA = AQUI.parents[1]/'public/inventario'
HUECOS = {'pimienta': None, 'bombilla': None, 'capsula': None, 'farol': 8, 'aceite_tibio': None}; TOLERANCIA = 13
# Retoques por zona (x0, y0, x1, y1, en fracción de la foto), para lo que el recorte por bordes no separa bien.
# 'color': queda solo lo que tiene color o es oscuro (pétalos con halo, flecos). 'pelusa': saca los hilitos blancos que rodean un cordón. 'humo': vapor y destellos, según cuánto se apartan del fondo. 'vidrio': lo que se parece al fondo queda translúcido.
RETOQUES = {'petalos': [('color', 0, 0, 1, 1)], 'bufanda': [('color', 0, .7, 1, 1)], 'bufanda_manchada': [('color', 0, .7, 1, 1)], 'lata_llena': [('humo', .1, .012, .9, .125)], 'bujia': [('humo', .42, .9, .535, .985)],
  'bombilla': [('vidrio', .15, .09, .85, .655)], 'capsula': [('vidrio', .24, .33, .77, .67)], 'farol': [('vidrio', .33, .47, .67, .72)],
  'aceite_tibio': [('vidrio', .26, .37, .74, .5), ('vidrio', .26, .835, .74, .93)], 'llave_armario': [('pelusa', .46, .25, .7, .5)], 'bocina_armada': [('vidrio', .33, .43, .6, .68)]}
def retocar(r, im, zonas):
    p = np.asarray(r).astype(float); c = np.asarray(im.convert('RGB'), float); H0, W0 = c.shape[:2]; fondo = np.median(np.concatenate([c[14:30].reshape(-1, 3), c[-30:-14].reshape(-1, 3)]), 0); s = lambda v, a, b: (t := np.clip((v-a)/(b-a), 0, 1))*t*(3-2*t)
    for modo, x0, y0, x1, y1 in zonas:
        z = np.s_[int(y0*H0):int(y1*H0), int(x0*W0):int(x1*W0)]; q = c[z]; a = p[z][..., 3]/255; croma = np.ptp(q, 2); lejos = np.abs(q-fondo).max(2)
        if modo == 'color': k = np.maximum(s(croma, 45, 85), s(150-q.max(2), 0, 50)); a = k if (x0, y0, x1, y1) == (0, 0, 1, 1) else np.minimum(a, k); color = p[z][..., :3]; color = np.where(k[..., None] > .02, np.clip((q-(1-k[..., None])*fondo)/np.maximum(k, .3)[..., None], 0, 255), color)
        elif modo == 'pelusa': a = np.minimum(a, np.maximum(s(croma, 14, 34), s(185-q.max(2), 0, 30))); color = p[z][..., :3]
        elif modo == 'humo': k = s(nd.gaussian_filter(lejos, .8), 5, 75); k = np.where(lejos > 90, 1, k); a = k; color = np.clip((q-(1-k[..., None])*fondo)/np.maximum(k, .25)[..., None], 0, 255)
        else: k = .3+.7*np.maximum.reduce([s(nd.gaussian_filter(lejos, .6), 12, 75), s(q.max(2)-fondo.max(), 6, 24), s(croma, 25, 70)]); a = a*k; color = np.clip((q-(1-k[..., None])*fondo*.92)/k[..., None], 0, 255)
        p[z] = np.dstack([color, a*255])
    return Image.fromarray(p.round().clip(0, 255).astype('uint8'), 'RGBA')

def ramo(r):
    """El librito del capítulo 3 habla de un crisantemo blanco y un clavel amarillo: la foto los trae naranja y blanco."""
    p = np.asarray(r); c = p[..., :3]/255.; H0, W0 = c.shape[:2]; y, x = np.mgrid[:H0, :W0]; x = x/W0; y = y/H0; croma = np.ptp(c, 2); luz = c@[.3, .59, .11]; suave = lambda m: nd.gaussian_filter(m.astype(float), 1)[..., None]
    cr = suave((((x-.37)/.175)**2+((y-.293)/.125)**2 < 1) & (c[..., 0]-c[..., 2] > .3) & (croma/np.maximum(c.max(2), .01) > .62)); v = np.clip((c.max(2)-.25)/.75, 0, 1)*.55+luz*.62; c = c*(1-cr)+cr*np.clip(v[..., None]*np.array([1.02, .98, .88]), 0, 1)
    cl = suave((((x-.587)/.145)**2+((y-.192)/.085)**2 < 1) & (croma < .24) & (luz > .42)); c = c*(1-cl)+cl*np.clip(luz[..., None]**np.array([.8, 1.15, 2.6])*np.array([1.02, .84, .36]), 0, 1)
    return Image.fromarray(np.dstack([(c*255).round().astype('uint8'), p[..., 3]]), 'RGBA')

def media_corbata(r):
    """La corbata cortada: la mitad de abajo, con el borde deshilachado."""
    p = np.asarray(r).copy(); H0, W0 = p.shape[:2]; azar = np.random.default_rng(4); x = np.arange(W0); hilo = azar.uniform(.003, .028, W0//6+1)[x//6]*np.abs(x % 6-2.5)/2.5; corte = (.5+hilo+np.linspace(.02, -.02, W0)+.006*np.sin(x/23))*H0; p[..., 3] = np.where(np.arange(H0)[:, None] < corte[None], 0, p[..., 3]); return Image.fromarray(p, 'RGBA')

def recortar(im, huecos=35):
    c = np.asarray(im.convert('RGB'), float); borde = np.concatenate([c[:12].reshape(-1, 3), c[-12:].reshape(-1, 3), c[:, :12].reshape(-1, 3), c[:, -12:].reshape(-1, 3)]); fondo = np.median(borde, 0)
    lejos = np.abs(nd.gaussian_filter(c, (.7, .7, 0))-fondo).max(2); zonas, n = nd.label(lejos < TOLERANCIA); orilla = np.unique(np.concatenate([zonas[0], zonas[-1], zonas[:, 0], zonas[:, -1]])); es = np.zeros(n+1, bool); es[orilla] = True
    if huecos:
        k = np.arange(1, n+1); area = nd.sum(np.ones_like(lejos), zonas, k); media = nd.mean(lejos, zonas, k); es[1:] |= (area >= huecos) & (media < 7)
    es[0] = False; vacio = es[zonas]; vacio[:14] = vacio[-14:] = vacio[:, :14] = vacio[:, -14:] = True  # la foto trae una línea en el borde
    objeto, n = nd.label(~vacio); area = nd.sum(~vacio, objeto, np.arange(1, n+1)); grande = objeto == 1+area.argmax(); cerca = np.unique(objeto[nd.distance_transform_edt(~grande) < 40]); vacio |= ~(np.isin(objeto, 1+np.flatnonzero(area >= 12)) & np.isin(objeto, cerca))  # motas sueltas
    # el borde: qué parte de cada pixel es objeto, comparando con el color del objeto más cercano, y se le quita el gris del fondo
    firme = nd.binary_erosion(~vacio, iterations=3) ; firme |= ~vacio & ~nd.binary_dilation(firme, iterations=4) & (lejos > 45)  # hilos y cordones finos
    i = nd.distance_transform_edt(~firme, return_distances=False, return_indices=True); F = c[tuple(i)]; d = F-fondo
    a = np.clip(((c-fondo)*d).sum(2)/np.maximum((d*d).sum(2), 1), 0, 1); a[firme] = 1; a[nd.binary_erosion(vacio, iterations=1, border_value=1)] = 0; a[a < .06] = 0
    color = np.clip((c-(1-a[..., None])*fondo)/np.maximum(a, .15)[..., None], 0, 255); color = np.where(a[..., None] < .5, F, color)
    return Image.fromarray(np.dstack([color, a*255]).round().astype('uint8'), 'RGBA')

for id in sys.argv[1:]:
    foto = 'corbata' if id == 'media_corbata' else id; im = Image.open(next(p for e in ('jpeg', 'jpg', 'png') if (p := AQUI/f'{foto}.{e}').exists()))
    r = recortar(im, HUECOS.get(id, 35)); r = retocar(r, im, RETOQUES[id]) if id in RETOQUES else media_corbata(r) if id == 'media_corbata' else ramo(r) if id == 'ramo' else r; r = r.crop(r.getchannel('A').point(lambda v: 255*(v > 40)).getbbox())
    W, H, MARGEN = (256, 256, 4) if id == 'icono' else (600, 800, 26); destino = SALIDA.parent/'icono.png' if id == 'icono' else SALIDA/f'{id}.webp'
    k = min((W-2*MARGEN)/r.width, (H-2*MARGEN)/r.height); t = (round(r.width*k), round(r.height*k)); p = np.asarray(r, float)/255; m = np.dstack([p[..., :3]*p[..., 3:], p[..., 3:]])  # se escala con el color premultiplicado: sin halo
    m = np.dstack([np.asarray(Image.fromarray(m[..., j].astype('float32')).resize(t, Image.LANCZOS)) for j in range(4)]).clip(0, 1); q = np.dstack([m[..., :3]/np.maximum(m[..., 3:], 1e-3), m[..., 3:]]).clip(0, 1)
    h = Image.new('RGBA', (W, H)); h.paste(Image.fromarray((q*255).round().astype('uint8'), 'RGBA'), ((W-t[0])//2, (H-t[1])//2)); h.save(destino, quality=88, method=6) if id != 'icono' else h.save(destino, optimize=True); print(id, t, destino.stat().st_size//1024, 'KB')
