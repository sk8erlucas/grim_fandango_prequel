"""Recorta los objetos del inventario, que llegan sobre un fondo gris claro liso, y los deja transparentes en public/inventario/<id>.webp (600 x 800).
Saca el fondo desde los bordes y también el que se ve por los huecos cerrados (HUECOS: área mínima, en píxeles). En el vidrio no se buscan huecos.
Uso: python iconos.py <id>...   (originales en esta carpeta: <id>.jpeg o .png; necesita numpy, scipy y Pillow)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQUI = Path(__file__).resolve().parent; SALIDA = AQUI.parents[1]/'public/inventario'; W, H, MARGEN = 600, 800, 26
HUECOS = {'pimienta': None}; TOLERANCIA = 13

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
    o = next(p for e in ('jpeg', 'jpg', 'png') if (p := AQUI/f'{id}.{e}').exists()); r = recortar(Image.open(o), HUECOS.get(id, 35)); r = r.crop(r.getchannel('A').point(lambda v: 255*(v > 40)).getbbox())
    k = min((W-2*MARGEN)/r.width, (H-2*MARGEN)/r.height); t = (round(r.width*k), round(r.height*k)); p = np.asarray(r, float)/255; m = np.dstack([p[..., :3]*p[..., 3:], p[..., 3:]])  # se escala con el color premultiplicado: sin halo
    m = np.dstack([np.asarray(Image.fromarray(m[..., j].astype('float32')).resize(t, Image.LANCZOS)) for j in range(4)]).clip(0, 1); q = np.dstack([m[..., :3]/np.maximum(m[..., 3:], 1e-3), m[..., 3:]]).clip(0, 1)
    h = Image.new('RGBA', (W, H)); h.paste(Image.fromarray((q*255).round().astype('uint8'), 'RGBA'), ((W-t[0])//2, (H-t[1])//2)); h.save(SALIDA/f'{id}.webp', quality=88, method=6); print(id, t, (SALIDA/f'{id}.webp').stat().st_size//1024, 'KB')
