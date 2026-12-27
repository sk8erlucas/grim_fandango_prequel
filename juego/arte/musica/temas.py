"""Prepara los temas que dejó el usuario (original/): los empalma en bucle, los recorta y los nivela.
Uso, desde esta carpeta: python temas.py [nombre...]   (necesita numpy y ffmpeg). Los de los videos quedan en ../videos/musica y se mezclan con ../videos/sonido.py."""
import subprocess, sys
from pathlib import Path
import numpy as np
AQUI = Path(__file__).resolve().parent; ORIG = AQUI / 'original'; AUDIO = AQUI.parents[1] / 'public/audio'; VIDEO = AQUI.parent / 'videos/musica'; SR = 44100
s = lambda t: int(round(t * SR))
def leer(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ORIG / f'{n}.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def nivelar(x, db):
    """Volumen parejo entre temas: RMS en `db`, con los picos contenidos."""
    x = x * 10 ** (db / 20) / np.sqrt((x ** 2).mean()); return np.where(np.abs(x) > .7, np.sign(x) * (.7 + .28 * np.tanh((np.abs(x) - .7) / .28)), x)
def fundir(x, entra=0, sale=0):
    x = x.copy(); n, m = s(entra), s(sale)
    if n: x[:n] *= np.linspace(0, 1, n)[:, None]
    if m: x[-m:] *= np.linspace(1, 0, m)[:, None] ** 1.5
    return x
def rasgos(x, salto=.02):
    """Energía por bandas cada 20 ms: sirve para comparar dos momentos de un tema."""
    n = s(salto); m = x.mean(1); v = np.hanning(4096); q = np.fft.rfftfreq(4096, 1 / SR); lim = np.geomspace(60, 9000, 41); W = np.array([(q >= a) & (q < max(b, a + 12)) for a, b in zip(lim, lim[1:])], float)
    return np.array([np.log1p(300 * W @ (np.abs(np.fft.rfft(m[i:i + 4096] * v)) / 1000)) for i in range(0, len(m) - 4096, n)])
def bucle(x, desde, hasta, inicio=30, f=.35, ventana=6):
    """Busca un comienzo (en los primeros `inicio` segundos) y un final (entre `desde` y `hasta`) que se parezcan lo más posible, y empalma ahí con un fundido corto."""
    x = x[np.argmax(np.abs(x).max(1) > .01):]; R = rasgos(x[:s(hasta + ventana + 1)]); R = R - R.mean(0); R /= np.linalg.norm(R, axis=1, keepdims=True) + 1e-9; k = int(ventana / .02); B = R[int(desde / .02):]; mejor = (-1, 0, 0)
    for a in range(int(f / .02) + 1, int(inicio / .02), 2):
        A = R[a:a + k]; n = min(int((hasta - desde) / .02), len(B) - k); v = sum(np.correlate(B[:n + k, j], A[:, j], 'valid')[:n] for j in range(R.shape[1])) / k; i = int(v.argmax()); mejor = max(mejor, (float(v[i]), a, i + int(desde / .02)))
    p, a, b = mejor; a, b, n = s(a * .02), s(b * .02), s(f); u = np.linspace(0, np.pi / 2, n)[:, None]; y = x[a:b].copy(); y[-n:] = x[b - n:b] * np.cos(u) + x[a - n:a] * np.sin(u)
    print(f'   bucle de {a / SR:.2f} a {b / SR:.2f} s, parecido {p:.2f}'); return y
def pegar(x, tramos, f=.03):
    """Une tramos [desde, hasta] de un tema con fundidos cortos, justo antes de cada tiempo."""
    n = s(f); u = np.linspace(0, 1, n)[:, None]; y = x[s(tramos[0][0]):s(tramos[0][1])].copy()
    for a, b in tramos[1:]: y[-n:] = y[-n:] * (1 - u) + x[s(a) - n:s(a)] * u; y = np.vstack([y, x[s(a):s(b)]])
    return y
def pizzicato():
    """Un año de fila: el tema termina en un golpe final, que tiene que caer junto con la campanilla del mostrador (46,92 s). Adentro se repiten dos frases; el silencio del medio no entra."""
    y = pegar(leer('freesound_community-short-pizzicato-song-27358'), [(0, 17.79), (34.09, 40.01), (5.94, 11.84), (17.79, 28.2)]); golpe = 17.79 + 5.92 + 5.90 + 8.87
    return np.vstack([np.zeros((s(46.92 - golpe), 2)), fundir(y, 0, .8)])
TEMAS = {  # nombre: (carpeta, volumen, función)
    'capitulo3': (AUDIO, -17, lambda: bucle(leer('capitulo3'), 150, 198, f=2.5)), 'capitulo4': (AUDIO, -20, lambda: bucle(leer('capitulo4'), 90, 128)),
    'gramofono_domino': (AUDIO, -18, lambda: bucle(leer('gramofono_domino'), 60, 108)), 'radio_garaje': (AUDIO, -18, lambda: bucle(leer('radio_garaje'), 60, 106, f=.8)),
    'persecucion': (AUDIO, -15, lambda: fundir(leer('persecucion')[:s(16)], 0, 1)), 'sproutella': (AUDIO, -20, lambda: fundir(leer('sproutella')[:s(8.5)], .05, 3)), 'tema_final': (AUDIO, -17, lambda: fundir(leer('tema_final'), 0, .5)),
    'cap1_cap2': (VIDEO, -17, pizzicato), 'cap2_cap3': (VIDEO, -17, lambda: fundir(leer('video_2_3')[s(47.3):s(97.3)], 1.2, .3)), 'final': (VIDEO, -17, lambda: fundir(leer('tema_final')[:s(40)], 0, 2.5)),
}
for n in sys.argv[1:] or TEMAS:
    carpeta, db, f = TEMAS[n]; print(n); y = f(); hay = np.abs(y).max(1) > 1e-6; z = y[np.argmax(hay):]; y = np.vstack([y[:np.argmax(hay)], nivelar(z, db)]); carpeta.mkdir(exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k' if carpeta is AUDIO else '192k', str(carpeta / f'{n}.mp3')], input=y.astype(np.float32).tobytes(), check=True); print(f'   {len(y) / SR:.2f} s')
