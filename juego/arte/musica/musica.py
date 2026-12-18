"""Musica de fondo: vals ranchero original, sintetizado por codigo, en bucle.
Uso: python musica.py ../../public/audio/musica.mp3   (necesita numpy, scipy y ffmpeg)"""
import sys, subprocess, numpy as np
from scipy.signal import lfilter, butter
SR, BPM = 44100, 112; T = 60/BPM; rng = np.random.default_rng(7)
ACORDES = 'Am Am E7 E7 E7 E7 Am Am A7 A7 Dm Dm Am E7 Am Am G7 G7 C C G7 G7 C C Dm Dm Am Am E7 E7 Am Am'.split()
NOTAS = {'Am':(45,40,[57,60,64]), 'E7':(40,47,[56,62,64]), 'A7':(45,40,[55,61,64]), 'Dm':(38,45,[57,62,65]), 'G7':(43,38,[55,59,65]), 'C':(48,43,[55,60,64])}
# melodia: (tiempos, nota midi o 0 = silencio); la segunda voz va una tercera (o cuarta) abajo
MEL = [(1,64),(1,69),(1,71), (2,72),(1,69), (2,71),(1,68), (3,64), (1,64),(1,68),(1,71), (2,74),(1,71), (3,72), (3,0),
       (1,69),(1,73),(1,76), (2,79),(1,76), (2,77),(1,74), (3,69), (1,72),(1,71),(1,69), (2,68),(1,71), (3,69), (3,0),
       (1,71),(1,74),(1,77), (2,77),(1,74), (2,76),(1,72), (3,67), (1,71),(1,74),(1,77), (1,79),(1,77),(1,74), (3,76), (3,0),
       (2,77),(1,74), (1,77),(1,76),(1,74), (2,76),(1,72), (3,69), (1,68),(1,71),(1,74), (2,71),(1,68), (3,69), (3,0)]
N = int(len(ACORDES)*3*T*SR); pistas = {k: np.zeros((N, 2)) for k in ('bajo', 'guitarra', 'trompeta')}
hz = lambda m: 440*2**((m-69)/12)
def poner(pista, t, x, vol, pan):
    i = (int(t*SR)+np.arange(len(x))) % N                 # las colas vuelven al comienzo: el bucle no tiene corte
    pistas[pista][i, 0] += x*vol*np.sqrt(1-pan); pistas[pista][i, 1] += x*vol*np.sqrt(pan)
def cuerda(m, dur, brillo, decae):
    """Karplus-Strong afinado con retardo fraccionario"""
    P = SR/hz(m)-.5; L = int(P); fr = P-L; n = int(dur*SR); e = np.zeros(n)
    r = lfilter([brillo], [1, brillo-1], rng.uniform(-1, 1, L)); e[:L] = r-r.mean()
    a = np.zeros(L+3); a[0] = 1; g = 10**(-3/(decae*hz(m)))
    for k, v in ((0, .5*(1-fr)), (1, .5*(1-fr)+.5*fr), (2, .5*fr)): a[L+k] -= g*v
    x = lfilter([1], a, e); f = int(.04*SR); x[-f:] *= np.linspace(1, 0, f); return x/np.abs(x).max()
def trompeta(m, dur):
    n = int(dur*SR); t = np.arange(n)/SR; vib = .004*np.sin(2*np.pi*5.2*t)*np.clip((t-.2)/.3, 0, 1)
    fase = 2*np.pi*np.cumsum(hz(m)*(1+vib))/SR; env = np.clip(t/.045, 0, 1)*np.clip((dur-t)/.09, 0, 1)*(.8+.2*np.exp(-t*4))
    return env*sum(np.sin(k*fase)*env**(k*.35)/k**1.35 for k in range(1, 9))/2
for c, a in enumerate(ACORDES):
    b1, b2, ac = NOTAS[a]; t0 = c*3*T
    poner('bajo', t0, cuerda((b1, b2)[c % 2], 2.6*T, .25, 1.6), .5, .45)
    for p in (1, 2):
        for j, m in enumerate(ac): poner('guitarra', t0+p*T+j*.014+rng.uniform(0, .006), cuerda(m, .75*T, .55, .9), .17-.03*(p == 2), .62)
def tercera(m, acorde):
    tonos = {x % 12 for x in (*NOTAS[acorde][2], NOTAS[acorde][0])}
    return next(m-d for d in (3, 4, 5, 2, 6) if (m-d) % 12 in tonos)
pos = 0
for d, m in MEL:
    if m:
        t = pos*T+rng.uniform(0, .012); poner('trompeta', t, trompeta(m, d*T*.93), .15, .42)
        poner('trompeta', t+.008, trompeta(tercera(m, ACORDES[pos//3]), d*T*.93), .095, .3)
    pos += d
assert pos == len(ACORDES)*3, pos
b, a = butter(2, 2600/(SR/2)); circ = lambda x: lfilter(b, a, np.concatenate([x[-SR:], x]), axis=0)[SR:]
pistas['trompeta'] = circ(pistas['trompeta'])
seco = sum(pistas.values()); mix = seco.copy()             # sala pequena, tambien circular
for ms, g in ((31, .16), (47, .13), (73, .10), (109, .07), (163, .045)): mix += g*np.roll(seco[:, ::-1], int(ms*SR/1000), axis=0)
mix *= .8/np.abs(mix).max()
p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '128k', sys.argv[1]], input=mix.astype('<f4').tobytes())
print('segundos', round(N/SR, 2), 'salto en el bucle', float(np.abs(mix[0]-mix[-1]).max())); sys.exit(p.returncode)
