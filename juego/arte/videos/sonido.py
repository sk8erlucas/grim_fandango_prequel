"""Une los planos de cada video y les pone música, efectos y voces. Deja el resultado en public/video/.

    python sonido.py [cap1_cap2 cap2_cap3 cap3_cap4 final]

- Cada plano sale de recursos/videos/<video>_<plano>.mp4 (en la raíz del repo, suelto o en una subcarpeta) o de clips/<video>_<plano>.mp4 (o _5a y _5b si está partido); de un clip se pueden dejar versiones (_1_b, _1_c): se usa la última. Si no hay, de tomas/, lo que dejó filmar.mjs; y si no, del video que ya está en el juego.
  El guion para generar los clips está en docs/videos/.
- La música es provisoria y se sintetiza acá. Si existe musica/<video>.mp3, se usa esa.
- Las voces son voces/<id>.mp3 (ids en src/videos.js). Las que faltan quedan en silencio, con su subtítulo.
"""
import json, shutil, subprocess, sys, wave
from pathlib import Path
import numpy as np

AQUI = Path(__file__).resolve().parent; JUEGO = AQUI.parents[1]; SALIDA = JUEGO / 'public/video'; SONIDOS = JUEGO / 'public/sonidos'; MEZCLA = AQUI / 'mezcla'; RECURSOS = AQUI.parents[2] / 'recursos/videos'  # donde el usuario deja los clips generados
SR = 44100; AZAR = np.random.default_rng(7); LA3 = 220.0
NOTA = {n: i for i, n in enumerate(['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'])}
def f(n): k = NOTA[n[:-1]]; o = int(n[-1]); return LA3 * 2 ** ((k + 12 * (o - 3 - (k >= 3))) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-t / d)
def orilla(x, a=.02, b=.05): n = len(x); u = np.arange(n) / SR; return x * np.minimum(1, u / a) * np.minimum(1, (n / SR - u) / b).clip(0)
def filtro(x, lo=0, hi=20000):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (q / hi) ** 6) * (1 / np.sqrt(1 + (lo / np.maximum(q, 1)) ** 6)), len(x))
def ruido(d, lo=0, hi=20000): x = filtro(AZAR.standard_normal(int(d * SR)), lo, hi); return x / np.abs(x).max()

# ---- instrumentos ----
def cuerda(n, d, brillo=.5, cae=.996):  # Karplus-Strong: guitarra y contrabajo
    N = int(SR / f(n)); b = AZAR.uniform(-1, 1, N); b = filtro(b, 0, 1200 + 7000 * brillo); L = int(d * SR); y = np.empty(L + N); y[:N] = b / np.abs(b).max()
    for i in range(N, L + N, N):
        p = y[i - N:i]; q = cae * .5 * (p + np.roll(p, 1)); m = min(N, L + N - i); y[i:i + m] = q[:m]
    return orilla(y[:L], .002, .08)
def bajo(n, d): t = T(d); return orilla(cuerda(n, d, .12, .992) * .7 + np.sin(2 * np.pi * f(n) * t) * np.exp(-t * 3) * .7, .004, .06)
def lamina(n, d=2.2, madera=False):  # vibráfono o marimba
    t = T(.7 if madera else d); w = 2 * np.pi * f(n); c = .22 if madera else 1.0
    return orilla((np.sin(w * t) * np.exp(-t / c) + .35 * np.sin(w * 4 * t) * np.exp(-t / c * 4) + .08 * np.sin(w * 9.2 * t) * np.exp(-t * 40)) * (1 if madera else 1 + .18 * np.sin(t * 34)), .002, .1)
def soplo(n, d, armonicos=9, vib=5.2, sordina=1800, ataque=.07):  # trompeta con sordina
    t = T(d); v = 1 + .006 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t / .5); fase = 2 * np.pi * f(n) * np.cumsum(v) / SR
    return orilla(filtro(sum(np.sin(fase * k) / k ** .75 for k in range(1, armonicos + 1)) + .05 * ruido(d, 800, 4000), 250, sordina), ataque, .18) * .3
def arco(n, d): t = T(d); fase = 2 * np.pi * f(n) * np.cumsum(1 + .004 * np.sin(2 * np.pi * 4.8 * t)) / SR; return orilla(filtro(sum(np.sin(fase * k + k) / k for k in range(1, 16)), 40, 1100), .5, .6) * .4
def piano(n, d=2.4): t = T(d); return orilla(sum(np.sin(2 * np.pi * f(n) * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1 + k * .8)) / k ** 1.3 for k in range(1, 8)), .003, .1) * .6
def tarareo(n, d): t = T(d); fase = 2 * np.pi * f(n) / 2 * np.cumsum(1 + .012 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .3)) / SR; return orilla(filtro(sum(np.sin(fase * k) / k for k in range(1, 12)), 60, 520), .06, .12) * .55
def silbido(n, d): t = T(d); return orilla(np.sin(2 * np.pi * f(n) * 4 * np.cumsum(1 + .008 * np.sin(2 * np.pi * 5.5 * t)) / SR) + .03 * ruido(d, 1500, 5000), .05, .08) * .3
def escobilla(d=.28): t = T(d); return ruido(d, 2500, 9000) * np.minimum(1, t / .03) * np.exp(-t * 14)

# ---- efectos sintetizados ----
def campana(q=2100, d=2.6): t = T(d); return sum(np.sin(2 * np.pi * q * k * t) * np.exp(-t * c) * a for k, c, a in [(1, 1.8, 1), (2.76, 3.5, .4), (5.4, 7, .25), (.5, 1.5, .2)]) * .6
def tic(q=1800): t = T(.05); return (np.sin(2 * np.pi * q * t) + .6 * ruido(.05, 1500, 8000)) * np.exp(-t * 120)
def reloj(tac=False):  # reloj de pared: el clic del escape y la caja de madera que resuena; el «tac» es más grave
    t = T(.12); k = .88 if tac else 1; caja = sum(np.sin(2 * np.pi * q * k * t) * np.exp(-t * c) * a for q, c, a in [(1150, 70, 1), (2350, 110, .5), (3900, 160, .3), (520, 45, .35)])
    return (caja + filtro(ruido(.12, 2500, 9000), 2500, 9000) * np.exp(-t * 400) * .8) * .7
def golpe(q=80, d=.3): t = T(d); return np.sin(2 * np.pi * q * t * (1 - t * .6)) * np.exp(-t * 16) + ruido(d, 60, 900) * np.exp(-t * 40) * .5
def crujido(d=1.0): t = T(d); return filtro(np.sign(np.sin(2 * np.pi * np.cumsum(28 + 22 * np.sin(t * 5) + 8 * AZAR.standard_normal(len(t))) / SR)), 220, 1500) * np.sin(np.pi * t / d) * .5
def vapor(d): t = T(d); return ruido(d, 2500, 9000) * np.sin(np.pi * t / d) ** .5
def lluvia(d): t = T(d); x = ruido(d, 900, 9000) * .35; g = np.zeros(len(t)); g[AZAR.integers(0, len(t), int(d * 90))] = AZAR.uniform(.2, 1, int(d * 90)); return x + filtro(g, 1500, 6000) * 9 * .35
def mar(d): t = T(d); return ruido(d, 60, 900) * (.55 + .45 * np.sin(2 * np.pi * t / 5.3))
def viento(d): t = T(d); return ruido(d, 150, 700) * (.6 + .4 * np.sin(t * 1.1))
def motor(d, q=38): t = T(d); return filtro(np.sign(np.sin(2 * np.pi * q * t + .6 * np.sin(t * 11))) + .4 * AZAR.standard_normal(len(t)), 30, 260) * .7
def burbujas(d): 
    y = np.zeros(int(d * SR))
    for a in AZAR.uniform(0, d - .15, int(d * 7)): t = T(.1); q = AZAR.uniform(350, 1100); b = np.sin(2 * np.pi * (q * t + q * 5 * t * t)) * np.exp(-t * 40); i = int(a * SR); y[i:i + len(b)] += b * AZAR.uniform(.2, .8)
    return y + ruido(d, 40, 220) * .5
def trueno(d=3.4): t = T(d); return ruido(d, 25, 170) * np.minimum(1, t / .25) * np.exp(-t * 1.1) * (.7 + .3 * np.sin(t * 13))
def zumbido(d): t = T(d); return filtro(np.sign(np.sin(2 * np.pi * 100 * t)), 90, 1400) * (.6 + .4 * (np.sin(t * 7) > -.8)) * .5
def murmullo(d): t = T(d); return sum(filtro(AZAR.standard_normal(len(t)), q * .8, q * 1.25) * (.5 + .5 * np.sin(t * AZAR.uniform(3, 9) + q)) for q in (180, 260, 420, 640, 900)) * 3
def fiesta(d): x = murmullo(d); [suma(x, tic(AZAR.uniform(2600, 4200)) * .5, a) for a in AZAR.uniform(0, d - .2, int(d * 2))]; return x
def pajaros(d):
    y = np.zeros(int(d * SR))
    for a in AZAR.uniform(.2, d - .5, int(d * 1.6)): t = T(.16); q = AZAR.uniform(2600, 4200); suma(y, np.sin(2 * np.pi * (q * t + 500 * np.sin(t * 70) / 70)) * np.sin(np.pi * t / .16) * AZAR.uniform(.2, .7), a)
    return y
def tiza(d=.35): t = T(d); return ruido(d, 2200, 6500) * (.6 + .4 * np.sin(t * 160)) * np.sin(np.pi * t / d) ** .6
def ronquido(d=1.6): t = T(d); return filtro(np.sign(np.sin(2 * np.pi * (34 * t + 3 * np.sin(t * 2)))) + AZAR.standard_normal(len(t)), 70, 620) * np.sin(np.pi * t / d) ** 2 * .7
def suma(y, x, a, v=1):
    i = int(a * SR); j = min(len(y), i + len(x))
    if j > i >= 0: y[i:j] += x[:j - i] * v

def leer(ruta):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ruta), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).astype(float)
def grabado(n): return lambda *_: leer(SONIDOS / f'{n}.mp3')

# ---- partituras: (instrumento, nota, segundo, volumen, paneo, duración) ----
MELODIA = ['A3', 'E4', 'D4', 'B3']
def melodia(inst, a, paso, v, pan=0, dur=None, oct=0): return [(inst, m[0] + str(int(m[1]) + oct), a + i * paso, v, pan, (dur or paso * 1.1) * (1.8 if i == 3 else 1)) for i, m in enumerate(MELODIA)]
def caminata(a, b, paso, v=.5, base=('A1', 'C2', 'E2', 'D2', 'B1', 'D2', 'E2', 'G#1')): return [(bajo, base[i % len(base)], a + i * paso, v, -.1, paso * 1.05) for i in range(int((b - a) / paso))]
def escobillas(a, b, paso, v=.10): return [(lambda n, d: escobilla(), 'A3', a + i * paso, v * (1 if i % 2 else .55), .25, .3) for i in range(int((b - a) / paso))]
NOMBRES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def nn(m): return NOMBRES[m % 12] + str(m // 12 - 1)  # número MIDI a nombre (60 = C4)
def pizz(n, d): return cuerda(n, min(d, .4), .3, .982) * 1.2
def clarinete(n, d):  # armónicos impares, poco vibrato
    t = T(d); fase = 2 * np.pi * f(n) * np.cumsum(1 + .004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .4)) / SR
    return orilla(filtro(sum(np.sin(fase * k) / k ** 1.1 * (1 if k % 2 else .12) for k in range(1, 12)) + .03 * ruido(d, 1200, 5000), 120, 2600), .04, .12) * .32
def maquina(n, d): return tic(2600) * .6 + golpe(260, .05) * .35  # tecla de máquina de escribir
# Vals de oficina en La menor, 3/4: bajo en el 1, pizzicato en el 2 y el 3, la melodía arriba. Cada compás: (bajo, acorde, melodía en [(nota, tiempos)]).
VALS = [(45, [57, 60, 64], [(76, 2), (72, 1)]), (38, [57, 62, 65], [(74, 1), (77, 1), (69, 1)]), (40, [56, 59, 62], [(68, 2), (71, 1)]), (45, [57, 60, 64], [(69, 3)]),
        (41, [57, 60, 65], [(72, 1), (69, 1), (77, 1)]), (38, [57, 62, 65], [(76, 1), (74, 1), (77, 1)]), (40, [56, 59, 62, 64], [(76, 1), (74, 1), (71, 1)]), (45, [57, 60, 64], [(69, 3)])]
def compas(a, b, k, s=0, mel=((clarinete, 0, .34, -.25),), acomp=pizz, v=1, maq=.0, esc=.0):  # b: segundos por tiempo; s: semitonos; mel: (instrumento, octava, volumen, pan)
    bj, ac, ml = VALS[k % 8]; e = [(bajo, nn(bj + s), a, .5 * v, -.1, b * 1.6)] + [(acomp, nn(m + s), a + b * j + .012 * i, .16 * v, .3 - .2 * i, b * .9) for j in (1, 2) for i, m in enumerate(ac)]
    for inst, o, vol, pan in mel:
        x = a
        for m, q in ml: e.append((inst, nn(m + s + 12 * o), x, vol * v, pan, b * q * .96)); x += b * q
    e += [(maquina, 'A3', a + b * j, maq * (1.3 if j == 0 else 1), .35, .1) for j in range(3) if maq] + [(lambda n, d: escobilla(), 'A3', a + b * j, esc * (1 if j else .6), .25, .3) for j in range(3) if esc]
    return e
def vals():  # cap1_cap2, con planos de 8, 7, 7, 8, 6 (3 + 3), 5 (2 + 3) y 7 segundos
    e, b = [], .6  # 100 por minuto
    for i in range(4): e += compas(8 + i * 3 * b, b, i, mel=((clarinete, 0, .3, -.25),) if i else (), maq=.10)  # la fila: entra el vals
    r = .2 ** (1 / 11); q = 7 / 3 * (1 - r) / (1 - r ** 12); x = 15.0  # un año: doce compases cada vez más cortos, medio tono más arriba cada mes
    for i in range(12): e += compas(x, q * r ** i, i, i - 12, mel=((lambda n, d: lamina(n, d, True), 0, .3, .2),), v=.8 + i * .02, maq=.12); x += 3 * q * r ** i
    for i in range(8): e += compas(22 + i * 3 * b, b, i, -12 if i < 4 else -12, mel=((lambda n, d: cuerda(n, d * 1.4, .45, .997), 1, .42, .15),), acomp=lambda n, d: cuerda(n, d, .3, .99) * .9, esc=.09)  # abajo: guitarra tibia
    e += [(pizz, 'E3', 37.3, .2, .2, .3), (pizz, 'G#3', 37.6, .2, .2, .3)]  # la pausa del tornillo y la anacrusa
    b = .55; t = [(clarinete, 0, .3, -.25), (lambda n, d: cuerda(n, d * 1.4, .45, .997), -1, .3, .2), (lambda n, d: lamina(n, d), 0, .12, .35)]
    for i, k in enumerate([0, 1, 4, 5, 6]): e += compas(38 + i * 3 * b, b, k, mel=t, maq=.10, esc=.08)  # todos juntos
    bj, ac, _ = VALS[7]; x = 38 + 15 * b; return e + [(bajo, nn(bj), x, .55, -.1, .35)] + [(pizz, nn(m), x, .2, .2, .3) for m in ac] + [(clarinete, nn(69), x, .3, -.25, .3)]  # golpe final; después, la campanita
MUSICA = {
    # la fila: vals de oficina, cada vez más apurado, que corta con la campanita
    'cap1_cap2': vals,
    # la lista: contrabajo solo, trompeta lejana; el respiro de Glottis en guitarra; una nota larga al final
    'cap2_cap3': lambda: [(arco, n, a, .20, -.2, d) for n, a, d in [('A2', 5, 7), ('E2', 11, 7), ('F2', 17, 7), ('E2', 23, 7), ('A1', 43, 7)]] + caminata(6, 23, 1.0, .5) + escobillas(6.5, 23, 1.0, .08) + melodia(soplo, 8, 1.8, .22, .4) + [(lamina, n, a, .16, .3, 3) for n, a in [('D#4', 18), ('A4', 19.5), ('G#4', 21), ('D4', 24.5), ('G#4', 27.4)]] + melodia(cuerda, 30.6, .8, .42, -.2, 1.2) + melodia(cuerda, 34.4, .8, .36, -.2, 1.2) + caminata(36.5, 43, .55, .5) + escobillas(36.8, 43, .55, .09) + melodia(cuerda, 37, .55, .42, .2, 1) + melodia(lamina, 40, .55, .22, .2) + [(soplo, 'E4', 45.4, .36, 0, 4.3), (bajo, 'A1', 43.2, .5, 0, 1.6), (bajo, 'A1', 45.4, .5, 0, 1.6), (bajo, 'G#1', 47.6, .5, 0, 1.6)],
    # la caja: cello y mar; desde el fondo del mar, guitarra y marimba, cada vez más cálido
    'cap3_cap4': lambda: [(arco, n, a, v, p, d) for n, a, v, p, d in [('A1', .3, .3, 0, 7), ('E2', 5, .24, -.2, 7), ('A#1', 10.8, .30, .1, 7.4), ('F2', 12, .2, -.3, 6)]] + melodia(cuerda, 19.5, 1.35, .36, 0, 2.4) + [(cuerda, n, 25 + i * .5, .24, -.2 + .1 * (i % 4), 1.4) for i, n in enumerate(['A2', 'E3', 'A3', 'C4', 'E3', 'A3', 'D3', 'F3', 'A3', 'D4', 'F3', 'A3', 'E3', 'G#3', 'B3', 'E4', 'G#3', 'B3', 'A2', 'E3', 'A3', 'C4', 'E3', 'A3', 'F2', 'C3', 'F3', 'A3', 'C3', 'F3', 'E2', 'B2', 'E3', 'G#3', 'B2', 'E3'])] + melodia(lambda n, d: lamina(n, d, True), 31.2, 1, .4, .3, oct=1) + [(lambda n, d: lamina(n, d, True), n, 43.2 + i * .25, .32, .3 * np.sin(i), .7) for i, n in enumerate(['A3', 'C4', 'E4', 'A4', 'E4', 'C4', 'F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'D3', 'F3', 'A3', 'D4', 'A3', 'F3', 'E3', 'G#3', 'B3', 'E4'])] + melodia(cuerda, 49.2, 1.15, .42, 0, 2.6) + [(cuerda, 'A2', 53.4, .3, 0, 1.6)],
    # la mañana: silbido, pasos y, al final, la melodía completa
    'final': lambda: melodia(silbido, 1.2, .62, .5, .2) + [(piano, n, 6.2 + i * .75, .22, -.2 + .1 * (i % 4), 2) for i, n in enumerate(['A2', 'E3', 'C4', 'E3', 'F2', 'C3', 'A3', 'C3', 'D3', 'A3', 'F3', 'A3', 'E2', 'B2', 'G#3', 'B2'])] + melodia(piano, 19.4, 1.4, .32, 0) + [(arco, 'A2', 19, .12, -.2, 7), (arco, 'E2', 26, .12, -.2, 7)] + melodia(tarareo, 27, .8, .34, .45) + melodia(cuerda, 34, .9, .30, -.1, 1.8) + [(cuerda, 'A2', 38.2, .4, 0, 1.7), (piano, 'A3', 38.2, .3, 0, 1.7), (piano, 'C4', 38.2, .2, .2, 1.7), (lamina, 'A4', 38.2, .2, .2, 1.7)],
}
cada = lambda fn, p, a, b, paso, v, pan=0: [(p, a + i * paso, fn, v, pan) for i in range(int((b - a) / paso + 1e-6))]
pasoM, pasoG, sello, timbre = grabado('paso_manny_baldosa'), grabado('paso_glottis_cemento'), grabado('sello_golpe'), grabado('timbre')
# ---- efectos: (plano, segundo, sonido, volumen, paneo) ----
EFECTOS = {
    'cap1_cap2': [(1, 0, lambda: murmullo(8), .06, 0), (1, 1.95, grabado('papel_agarrar'), .2, 0), (1, 3.85, lambda: golpe(95, .35), .6, 0), (1, 3.87, grabado('papel_aterriza'), .45, 0), (1, 4.1, grabado('papel_cae'), .3, .25), (1, 4.6, grabado('papel_agarrar'), .12, -.3)] + [(2, 0, lambda: murmullo(7), .10, 0), (3, 0, lambda: murmullo(7), .07, 0)] + [(2, .5 + i, lambda tac=i % 2: reloj(tac), .3, .15) for i in range(7)] + [(3, 7 * (1 - (1 - i / 34) ** 1.0) ** .62, lambda tac=i % 2: reloj(tac), .3, .15) for i in range(34)] + [(3, 7 * (1 - .2 ** (i / 11)) / (1 - .2 ** (12 / 11)) - .02, sello, .5, -.2) for i in range(1, 13)] + [(4, 0, grabado('fuego'), .35, -.3), (4, 2.4, lambda: vapor(2.2), .16, .3), (4, 5.2, lambda: vapor(2.4), .16, .2)] + cada(lambda: tiza(.3) * .5, 4, .2, 6.6, .6, .18, -.3) + [(5, 1.72, lambda: golpe(140, .15), .4, 0), (5, 1.8, lambda: tic(2600), .25, 0)] + cada(pasoG, 5, 3.1, 6, .55, .7) + [(6, .92, lambda: tic(4200), .6, .1), (6, 1.42, lambda: tic(4600), .4, .1), (6, 1.72, lambda: tic(4900), .25, .1), (6, 2.7, lambda: crujido(.8), .25, 0), (7, .2, lambda: crujido(.5), .3, 0), (7, 5.92, campana, .85, 0)],
    'cap2_cap3': [(1, 0, lambda: zumbido(6), .07, .3), (1, 1.1, grabado('papel_agarrar'), .3, 0), (1, 2.4, grabado('papel_agarrar'), .27, 0), (1, 3.7, grabado('papel_agarrar'), .2, .2)] + [(p, 0, lambda: lluvia(6), v, 0) for p, v in ((2, .32), (3, .22), (7, .32))] + [(8, 0, lambda: lluvia(7), .26, 0), (4, 0, lambda: filtro(lluvia(6), 0, 700), .3, 0)] + cada(pasoM, 2, .3, 5.6, .62, .45) + [(2, 0, lambda: motor(6), .16, -.5), (3, 0, lambda: motor(6), .22, 0), (4, 0, lambda: motor(6, 34), .13, 0), (3, .2, lambda: orilla(filtro(motor(1.1, 90), 200, 900), .05, .1), .25, 0), (4, .5, grabado('papel_agarrar'), .18, 0), (4, 2.0, grabado('papel_agarrar'), .15, 0)] + [(5, .2 + sum(.075 * 1.045 ** j for j in range(i)), lambda: tic(3000), .35, 0) for i in range(28)] + [(5, 5.0, lambda: crujido(.35), .2, 0)] + cada(tiza, 6, .3, 5.6, .42, .28, -.1) + [(6, .6 + i * .55, lambda n=MELODIA[i % 4]: tarareo(n, .5), .5, -.1) for i in range(6)] + cada(pasoG, 7, .2, 5.8, .6, .7) + [(7, .4 + i * .6, lambda n=MELODIA[i % 4]: tarareo(n, .55), .5, 0) for i in range(8)] + cada(pasoM, 8, .3, 4.1, .72, .4, .2) + [(8, 2.55, lambda: motor(4.3), .30, -.4), (8, 2.6, lambda: golpe(120, .12), .3, -.4)],
    'cap3_cap4': [(1, 0, lambda: mar(6), .35, 0), (2, 0, lambda: mar(6), .28, 0), (3, 0, lambda: mar(6), .3, 0), (1, .8, lambda: campana(620, 4), .35, .2), (1, 3.4, lambda: campana(620, 4), .22, .2), (2, .5, lambda: crujido(1.3), .4, -.2), (2, 2.6, lambda: crujido(1.0), .4, 0), (2, 4.6, lambda: golpe(90), .5, -.4), (3, .5, trueno, .55, .3), (4, 0, lambda: burbujas(7), .4, 0), (4, 2.6, lambda: zumbido(1.0), .2, .2), (5, .1, grabado('papel_agarrar'), .2, 0), (5, 0, grabado('amb_taller'), .22, 0), (6, .25, lambda: golpe(420, .1), .5, 0), (6, .6, lambda: golpe(420, .1), .55, 0), (6, 1.2, lambda: crujido(.4), .2, 0), (6, 2.1, lambda: crujido(.4), .2, 0), (6, 3.6, lambda: crujido(.3), .25, 0), (7, 0, lambda: fiesta(6), .22, -.6), (8, 0, lambda: viento(6), .16, 0), (9, 0, lambda: viento(6), .14, 0)] + cada(pasoM, 7, .3, 5.4, .8, .3, .5) + [(9, .5 + i * .45, lambda: tic(900), .14, 0) for i in range(9)],
    'final': [(1, 0, lambda: pajaros(6), .28, 0), (1, 0, lambda: viento(6), .10, 0), (3, .2, ronquido, .6, 0), (3, 2.2, ronquido, .55, 0), (3, 4.2, lambda: golpe(160, .2), .5, 0), (3, 4.25, lambda: campana(1500, 1), .25, .2), (3, 0, grabado('amb_taller'), .22, 0), (4, 0, lambda: motor(7, 46), .10, 0), (5, 0, lambda: motor(7, 46), .12, 0), (5, 2.6, lambda: crujido(.5), .3, 0), (6, 0, grabado('amb_taller'), .22, 0), (6, 1.6, lambda: crujido(1.2), .25, .2), (6, 6.0, campana, .6, .1)] + cada(pasoM, 2, .25, 5.9, .58, .7) + [(4, .4 + r * 2.4 + j, lambda: golpe(300, .08), .35, 0) for r in range(3) for j in (0, .45, .9, 1.35)] + [(4, 5.8, lambda: tic(1500), .3, .2)],
}
def sala(x, d=1.6, k=.22):  # eco del salón, en estéreo
    n = len(x) + int(d * SR); q = np.arange(int(d * SR)) / SR; fuera = []
    for _ in range(2): ir = filtro(AZAR.standard_normal(len(q)), 150, 4500) * np.exp(-q * 4.2); ir /= np.sqrt((ir ** 2).sum()); fuera.append(np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:len(x)] * k)
    return np.array(fuera)
def mezclar(nombre, v):
    planos = v['planos']; ini = np.cumsum([0] + planos); total = int(ini[-1] * SR); musica, efectos, voces = np.zeros((2, total)), np.zeros((2, total)), np.zeros((2, total))
    def poner(b, x, a, vol, pan=0):
        i = int(a * SR); x = x[:total - i]
        if len(x): b[0, i:i + len(x)] += x * vol * min(1, 1 - pan); b[1, i:i + len(x)] += x * vol * min(1, 1 + pan)
    propia = AQUI / 'musica' / f'{nombre}.mp3'
    if propia.exists(): poner(musica, leer(propia), 0, .6)
    else:
        for inst, n, a, vol, pan, d in MUSICA[nombre](): poner(musica, inst(n, d), a, vol, pan)
    for p, a, fn, vol, pan in EFECTOS[nombre]:
        x = fn(); m = np.abs(x).max() or 1; quepa = int((planos[p - 1] - a) * SR); largo = len(x) > quepa and quepa > SR; x = orilla(x[:quepa], .001, .25) if largo else x; poner(efectos, x / m, ini[p - 1] + a, vol, pan)
    faltan = []
    for p, a, d, quien, idv, texto, *_ in v['lineas']:
        r = AQUI / 'voces' / f'{idv}.mp3'
        if r.exists():
            x = leer(r); x *= .85 / np.abs(x).max(); s = ini[p - 1] + a; poner(voces, x, s, 1); i, j = int(max(0, s - .15) * SR), int((s + len(x) / SR + .2) * SR); musica[:, i:j] *= .45
            if len(x) / SR > d + .4: print(f'  ojo: {idv} dura {len(x) / SR:.1f} s y en src/videos.js tiene {d} s')
        else: faltan.append(idv)
    y = musica + efectos * .8; y += sala(y.mean(0)); y += voces; y *= .89 / np.abs(y).max(); y[:, -int(.15 * SR):] *= np.linspace(1, 0, int(.15 * SR)); print(f'  voces que faltan: {", ".join(faltan) or "ninguna"}')
    ruta = MEZCLA / f'{nombre}.wav'
    with wave.open(str(ruta), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T * 32767).astype('<i2').tobytes())
    return ruta
def filtrar(entrada, d, salida, desde=0, entero=False):  # recorta (o acelera, si tiene que entrar entero) y lleva cualquier clip a 1280 × 720 y 24 cuadros; si es corto, repite el último cuadro
    k = d / float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', str(entrada)], capture_output=True, text=True, check=True).stdout) if entero else 1
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(desde), '-i', str(entrada), '-t', str(d), '-an', '-vf', f'setpts=PTS*{min(k, 1)},fps=24,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,tpad=stop_mode=clone:stop_duration={d}', '-frames:v', str(round(d * 24)), '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', str(salida)], check=True); return salida
def toma(n, i, v):
    seg, cortes = v['planos'][i], v.get('cortes', {}).get(str(i + 1)); clips = next((c for c in (RECURSOS, *sorted(d for d in RECURSOS.glob('*') if d.is_dir()), AQUI / 'clips') if list(c.glob(f'{n}_{i + 1}*.mp4'))), AQUI / 'clips'); entero, tomas = max(clips.glob(f'{n}_{i + 1}_[b-z].mp4'), default=clips / f'{n}_{i + 1}.mp4'), AQUI / 'tomas' / f'{n}_{i + 1}.mp4'
    if entero.exists(): return [filtrar(entero, seg, MEZCLA / f'{n}_{i + 1}.mp4', entero=i + 1 in v.get('enteros', []))], entero.stem[len(n) + 1:] + ' tuyo'
    previo = (tomas, 0) if tomas.exists() else (MEZCLA / f'{n}_antes.mp4', sum(v['planos'][:i]))
    partes = [clips / f'{n}_{i + 1}{q}.mp4' for q in 'ab'] if cortes else []
    if any(p.exists() for p in partes): return [filtrar(p if p.exists() else previo[0], d, MEZCLA / p.name, 0 if p.exists() else previo[1] + sum(cortes[:q])) for q, (p, d) in enumerate(zip(partes, cortes))], 'tuyo'
    return ([tomas] if tomas.exists() else [filtrar(previo[0], seg, MEZCLA / f'{n}_{i + 1}.mp4', previo[1])]), 'provisorio'
def main(cuales):
    MEZCLA.mkdir(exist_ok=True); datos = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ VIDEOS }} from {json.dumps((JUEGO / 'src/videos.js').as_uri())}; console.log(JSON.stringify(VIDEOS))"], capture_output=True, text=True, check=True).stdout)
    for n in cuales or datos:
        print(n); wav = mezclar(n, datos[n]); final = SALIDA / f'{n}.mp4'; nuevo = MEZCLA / f'{n}.mp4'
        if final.exists(): shutil.copy(final, MEZCLA / f'{n}_antes.mp4')
        tomas = [toma(n, i, datos[n]) for i in range(len(datos[n]['planos']))]; print('  planos:', ' '.join(f'{i + 1}={q}' for i, (_, q) in enumerate(tomas)))
        lista = MEZCLA / f'{n}.txt'; lista.write_text(''.join(f"file '{t.as_posix()}'\n" for ts, _ in tomas for t in ts))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lista), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-maxrate', '2200k', '-bufsize', '4400k', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-19:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', str(nuevo)], check=True); shutil.move(nuevo, final); print('  listo:', f'{final.stat().st_size / 1e6:.1f} MB')
if __name__ == '__main__': main(sys.argv[1:])
