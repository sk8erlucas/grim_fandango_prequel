"""Saca los íconos de los celofanes amarillo, naranja y violeta del capítulo 3 a partir del azul: gira solo el color del celofán y deja como está el tubo de bronce.
Uso: python celofanes.py   (desde juego/arte/imagenes/; necesita Pillow y numpy)"""
from pathlib import Path
import numpy as np
from PIL import Image
inv = Path(__file__).resolve().parents[2]/'public/inventario'
def hacer(a, tono, brillo=1, satur=1):
    im = Image.open(inv/'papel_azul.webp').convert('RGBA'); alfa = im.getchannel('A'); h, s, v = [np.asarray(c, float) for c in im.convert('RGB').convert('HSV').split()]
    m = np.clip((h-105)/18, 0, 1)*np.clip((235-h)/12, 0, 1); h2 = (tono+(h-146)*.35)%256
    pasar = lambda *c: np.asarray(Image.merge('HSV', [Image.fromarray(np.clip(x, 0, 255).astype('uint8')) for x in c]).convert('RGB'), float)
    r = pasar(h, s, v)*(1-m[..., None])+pasar(h2, s*satur, 255*(v/255)**(1/brillo))*m[..., None]
    o = Image.fromarray(r.astype('uint8')).convert('RGBA'); o.putalpha(alfa); o.save(inv/f'papel_{a}.webp', quality=88)
hacer('violeta', 196); hacer('amarillo', 33, 1.9, 1.05); hacer('naranja', 17, 1.5, 1.15)
