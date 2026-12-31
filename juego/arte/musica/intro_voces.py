"""Arma public/video/intro_musica.mp4: el video original (intro.mp4, que no se toca) con las voces de Manny de arte/videos/voces/vi_ma_*.mp3 en lugar de las que trae, y la música de intro.py por debajo.
El video viene con todo mezclado: donde hablaba Manny se tapa el sonido con ambiente tomado del propio video, y encima va la voz nueva. Las de La Parca quedan como están.
Cada línea va partida en sus pausas, para que cada frase caiga donde se mueve la boca: si se regraba una, hay que revisar CORTES. Los subtítulos están en src/capitulo1/intro.js.
Con `en` arma intro_musica_en.mp4, la versión en inglés: se tapan todas las voces, también las de La Parca, y van las de arte/videos/voces/en (las genera arte/voces/fish.py intro en).
Uso: python intro_voces.py [en]   (necesita ffmpeg)"""
import subprocess, sys, numpy as np
from pathlib import Path
AQUI = Path(__file__).resolve().parent; JUEGO = AQUI.parents[1]; VIDEO = JUEGO / 'public/video'; VOCES = JUEGO / 'arte/videos/voces'; SR = 48000
CORTES = {  # línea: [(desde, hasta) dentro del mp3, segundo del video en que entra]
    'vi_ma_pagar': [((0, .9), 9.2), ((.98, 2.6), 10.3), ((2.75, 5.59), 12.3)],
    'vi_ma_sabados': [((0, 1.85), 24.75), ((2.05, 6.24), 26.95)],
    'vi_ma_descanse': [((0, 1.95), 32.45), ((2.1, 4.5), 34.4), ((4.55, 7.78), 37.3)],
    'vi_ma_cuidado': [((0, 1.93), 43.9)],
}
INGLES = {  # lo mismo, para la versión en inglés
    'vi_pa_pecados': [((0, 3.02), 1.25), ((3.53, 4.5), 4.4), ((4.54, 5.35), 5.37), ((5.45, 6.69), 6.2), ((6.75, 7.5), 7.45)],
    'vi_pa_trabajo': [((0, 1.95), 15.7), ((2.29, 3.27), 17.85), ((4.72, 6.09), 19.2), ((6.17, 7.33), 20.65), ((7.64, 9.16), 21.95)],   # sin «the usual», que no entra en el plano; arranca antes del corte
    'vi_ma_pagar': [((0, .42), 9.2), ((.8, 1.6), 10.3), ((1.97, 3.6), 12.3)],
    'vi_ma_sabados': [((0, 1.6), 24.75), ((2.57, 5.2), 26.95)],
    'vi_ma_descanse': [((0, 1.2), 32.45), ((1.73, 3.62), 34.4), ((4.46, 6.82), 37.3)],
    'vi_ma_cuidado': [((0, 1.3), 43.9)],
}
EN = 'en' in sys.argv[1:]; SALE = 'intro_musica_en.mp4' if EN else 'intro_musica.mp4'
OFICINA, CALLE = (14.75, 16.45), (46.3, 47.8)   # ambiente limpio, sin voces
TAPAR = [(9.0, 14.75, OFICINA, 0), (24.6, 30.75, OFICINA, 0), (33.25, 40.1, CALLE, 0), (43.72, 46.2, CALLE, 14)]   # desde, hasta, con qué, decibeles de más al entrar (la cola del salpicón, que se apaga)
if EN: CORTES = INGLES; VOCES = VOCES / 'en'; TAPAR = [(1.2, 8.3, OFICINA, 0), (16.45, 23.75, OFICINA, 0)] + TAPAR
def leer(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, 2).astype(float)
def fuerza(x):   # volumen de lo que se oye, sin contar las pausas
    h = SR // 20; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); return np.sqrt((e[e > e.max() / 6] ** 2).mean())
def bordes(n, s): r = max(1, int(s * SR)); e = np.ones(n); e[:r] = np.linspace(0, 1, r); e[-r:] = np.minimum(e[-r:], np.linspace(1, 0, r)); return e[:, None]
def ambiente(x, largo):   # repite el pedazo con fundidos cruzados, uno al derecho y otro al revés, para que no se note la vuelta
    c = int(.25 * SR); y = np.zeros((largo + len(x), 2)); i = k = 0; v = np.sin(np.linspace(0, np.pi / 2, c))[:, None]; p = x.copy(); p[:c] *= v; p[-c:] *= v[::-1]
    while i < largo: q = p[::-1] if k % 2 else p; m = min(len(q), len(y) - i); y[i:i + m] += q[:m]; i += len(p) - c; k += 1
    return y[:largo]
def ultratumba(x):   # una capa más grave por debajo y el eco de una cripta
    n = len(x)
    g = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'asetrate={int(SR * .75)},aresample={SR},atempo={1 / .75:.5f},lowpass=f=900', '-f', 'f32le', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout
    g = np.frombuffer(g, '<f4').reshape(-1, 2).astype(float)[:n]; seca = x.copy(); seca[:len(g)] += g * .45
    t = np.arange(int(1.9 * SR)) / SR; azar = np.random.default_rng(3).standard_normal((len(t), 2)) * np.exp(-t / .5)[:, None]; azar[:int(.028 * SR)] = 0
    k = 24; azar = np.stack([np.convolve(azar[:, i], np.ones(k) / k, 'same') for i in (0, 1)], 1); azar /= np.sqrt((azar ** 2).sum(0)); m = n + len(t); y = np.zeros((m, 2)); y[:n] = seca
    y += np.fft.irfft(np.fft.rfft(seca, m, axis=0) * np.fft.rfft(azar, m, axis=0), m, axis=0) * .42; return y * fuerza(x) / fuerza(y) * 1.12   # sin que el eco la haga sonar más fuerte
base = leer(VIDEO / 'intro.mp4'); y = base.copy(); seg = lambda a, b: slice(int(a * SR), int(b * SR))
for a, b, (p, q), mas in TAPAR:
    s = seg(a, b); n = s.stop - s.start; m = bordes(n, .12); y[s] = base[s] * (1 - m) + ambiente(base[seg(p, q)], n) * 10 ** (mas * np.exp(-np.arange(n) / SR / .7) / 20)[:, None] * m
nivel = np.median([fuerza(base[seg(a, b)]) for a, b in ((9.2, 14.6), (24.8, 30.3), (33.4, 39.8))])   # al volumen que tenía Manny
parca = fuerza(base[seg(1.6, 7.9)])   # y al que tenía La Parca
for i, partes in CORTES.items():
    x = leer(VOCES / f'{i}.mp3'); x *= (parca if i.startswith('vi_pa') else nivel) / fuerza(x) * (1.25 if i == 'vi_ma_cuidado' else 1)
    for (a, b), t in partes: z = x[seg(a, min(b, len(x) / SR))]; z = z * bordes(len(z), .02); z = ultratumba(z) if i == 'vi_pa_pecados' else z; j = int(t * SR); y[j:j + len(z)] += z
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(VIDEO / 'intro_musica.mp4'), '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-i', str(AQUI / 'intro.mp3'), '-filter_complex', '[2:a]volume=-11dB[m];[1:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.95:level=0[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', str(VIDEO / 'intro_nueva.mp4')], input=y.astype('<f4').tobytes(), check=True)
(VIDEO / 'intro_nueva.mp4').replace(VIDEO / SALE); print('listo:', SALE)
