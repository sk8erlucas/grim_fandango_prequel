"""Música original para el video de introducción, compuesta y sintetizada por código (no usa grabaciones ni temas ajenos).
Sigue los tramos del video: la oficina (0 a 32 s, se oscurece al final), la calle con lluvia (32 s) y el salpicón del auto (42,2 s).
Uso: python intro.py <salida.wav>   Después, intro_video.sh la mezcla en una copia del video."""
import sys, numpy as np
from scipy.signal import fftconvolve, lfilter
SR = 44100; DUR = 47.94; BPM = 84; T = 60 / BPM
rng = np.random.default_rng(7)
mix = np.zeros((int(SR * DUR) + SR, 2))
nota = lambda n: 440 * 2 ** ((n - 69) / 12)   # número MIDI a Hz

def env(n, a, d, s=0.0, r=0.05, largo=None):
    """Envolvente ADSR de n muestras: ataque a, caída d hasta s, relajación r (segundos)."""
    t = np.arange(n) / SR; largo = largo or n / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    return e * np.clip((largo - t) / r, 0, 1)

def poner(x, t0, vol=1.0, pan=0.0):
    i = int(t0 * SR); x = x[: len(mix) - i]
    mix[i:i + len(x), 0] += x * vol * (1 - pan) / 2 ** .5 * 1.4; mix[i:i + len(x), 1] += x * vol * (1 + pan) / 2 ** .5 * 1.4

def paso_bajo(f):   # pluck redondo, como de contrabajo
    x = 1 / (1 + 6 * np.exp(-np.arange(int(SR * .1)) / 400.0)); y = np.exp(-np.arange(int(SR * .1)) / 220.0)
    n = int(SR * T * .95); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)
    return s * env(n, .006, .35, .25, .06)

def vibrafono(f, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 9)
    return s * env(n, .004, 1.1, 0, .2) * (1 + .25 * np.sin(2 * np.pi * 5.5 * t))

def clarinete(f, dur, vib=5.2):
    n = int(SR * dur); t = np.arange(n) / SR; fase = 2 * np.pi * f * t + .004 * f / vib * np.sin(2 * np.pi * vib * t) * np.clip(t / .4, 0, 1) * 6
    s = sum(a * np.sin(k * fase) for k, a in ((1, 1), (3, .45), (5, .22), (7, .1), (9, .05)))
    return s * env(n, .07, .4, .7, .15)

def colchon(fs, dur, brillo=.15):
    n = int(SR * dur); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        for d in (-.004, .004): s += (2 * ((f * (1 + d) * t) % 1) - 1)
    s = lfilter([brillo], [1, brillo - 1], s)   # pasa bajos de un polo
    return s / len(fs) * env(n, 1.2, 2, 1, 1.4)

def escobilla(dur=.18):
    n = int(SR * dur); s = rng.standard_normal(n); s = s - lfilter([.2], [1, -.8], s)
    return s * env(n, .02, .08, 0, .03) * .5

def bronce(fs, dur):   # golpe de metales para el salpicón
    n = int(SR * dur); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs: s += 2 * ((f * t + .3 * np.sin(2 * np.pi * 5 * t) * t) % 1) - 1
    corte = .05 + .5 * np.exp(-t * 3); y = np.zeros(n); z = 0.0
    for i in range(n): z += corte[i] * (s[i] - z); y[i] = z
    return y / len(fs) * env(n, .015, .5, .3, .2)

def trombon(f0, f1, dur):   # bajada cómica con sordina
    n = int(SR * dur); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur)
    fase = 2 * np.pi * np.cumsum(f) / SR; s = sum(a * np.sin(k * fase) for k, a in ((1, 1), (2, .6), (3, .4), (4, .25)))
    return s * env(n, .03, .3, .8, .15) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 3 * t)))   # la sordina abre y cierra

# ---- 0 a 8 s: entrada. Re grave sostenido y un motivo de vibráfono que pregunta ----
poner(colchon([nota(38), nota(45)], 8.4, .08), 0, .55)
for t0, n in ((.6, 62), (1.3, 65), (2.0, 69), (3.4, 68), (5.0, 62), (5.7, 65), (6.4, 70), (7.2, 69)):
    poner(vibrafono(nota(n), 1.6), t0, .32, .25)

# ---- 8 a 23,4 s: la oficina. Bajo caminando, escobillas y acordes cortos, por debajo de las voces ----
acordes = [(50, [62, 65, 69, 72]), (55, [62, 65, 67, 70]), (57, [61, 64, 67, 70]), (50, [62, 65, 69, 72])]   # Rem9, Solm, La7, Rem
caminos = [[50, 53, 55, 57], [55, 53, 52, 50], [57, 55, 53, 52], [50, 52, 53, 56]]
t0 = 8.0; c = 0
while t0 < 23.2:
    raiz, voces = acordes[c % 4]
    for k, n in enumerate(caminos[c % 4]):
        if t0 + k * T < 23.4: poner(paso_bajo(nota(n - 12)), t0 + k * T, .5)
        if k in (1, 3) and t0 + k * T < 23.4: poner(escobilla(), t0 + k * T, .18, -.3)
    for v in voces: poner(vibrafono(nota(v), 2.2), t0 + T * .5, .09, .2)
    t0 += 4 * T; c += 1

# ---- 23,4 a 32 s: la tensión crece y se apaga con la imagen ----
for i, f in enumerate([[50, 57, 63, 68], [49, 56, 62, 67]]):   # acordes disminuidos sostenidos
    poner(colchon([nota(n) for n in f], 4.4, .12), 23.4 + i * 4.2, .4)
for k in range(10): poner(paso_bajo(nota(38)), 23.4 + k * T * .75, .3 * (1 - k / 12))

# ---- 32 a 42,2 s: la calle con lluvia. Clarinete melancólico sobre un colchón ----
poner(colchon([nota(n) for n in (50, 57, 62, 65)], 10.4, .1), 32.0, .4)
frase = [(69, 1.2), (67, .6), (65, .6), (64, 1.2), (62, 1.8), (65, .9), (64, .45), (62, .45), (61, 1.8)]
t0 = 32.8
for n, d in frase:
    if t0 < 42.1: poner(clarinete(nota(n), min(d, 42.1 - t0)), t0, .22, -.15)
    t0 += d
for k in range(6): poner(paso_bajo(nota(38 if k % 2 == 0 else 45)), 32.0 + k * 1.7, .35)

# ---- 42,2 s: el salpicón. Golpe de metales y una bajada de trombón ----
poner(bronce([nota(n) for n in (58, 62, 65, 68)], 1.0), 42.2, .5)
poner(escobilla(.5), 42.2, .5)
poner(trombon(nota(58), nota(46), 1.6), 42.9, .35, .1)

# ---- 44,6 a 48 s: cierre. Manny se sacude y sigue: dos notas de vibráfono y el Re del principio ----
for t0, n in ((44.8, 69), (45.6, 62), (46.4, 50)): poner(vibrafono(nota(n), 1.6), t0, .3, .2)

# ---- sala: una reverberación corta, como de club chico ----
n = int(SR * 1.6); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 4.2)[:, None]; ir[0] = 1
seca = mix[: int(SR * DUR)]; humeda = np.stack([fftconvolve(seca[:, k], ir[:, k])[: len(seca)] for k in (0, 1)], 1)
out = seca * .8 + humeda * .05
out *= np.clip((DUR - np.arange(len(out)) / SR) / .6, 0, 1)[:, None]   # fundido final
out *= .89 / np.abs(out).max()
from scipy.io import wavfile
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16))
print('listo', sys.argv[1], round(len(out) / SR, 2), 's')
