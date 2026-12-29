"""Monta el tráiler de los capítulos 1 y 2, en español y en inglés, con el mismo montaje.

    python montar.py <carpeta de trabajo> [es] [en]

En la carpeta de trabajo tienen que estar tomas_es/ y tomas_en/ (filmar.mjs) y carteles/ (carteles.mjs). Deja trailer_<idioma>.mp4 y los subtítulos .srt, también en los dos idiomas.
La música es «Dark Bar», la del garaje del capítulo 2: su golpe más fuerte cae en CLIMAX y los cuatro de antes, en los carteles."""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
AQUI = Path(__file__).resolve().parent; JUEGO = AQUI.parents[1]; sys.path.insert(0, str(AQUI.parent / 'videos')); sys.dont_write_bytecode = True
import sonido as s
SR, FPS, CLIMAX = s.SR, 24, 52.0; DESDE = 78.25 - CLIMAX  # segundo de la música en que empieza el tráiler
V = JUEGO / 'public/video'; NEGRO = None
# Planos seguidos: [hasta qué segundo, de dónde, desde qué segundo del original, segundos de fundido al entrar y al salir]. De los videos solo se usan los planos generados, no los provisorios.
PLANOS = [
    (6.0, 'cap1_cap2', .4, 1.2, 0), (9.2, 'intro_musica', 2.2, 0, .5), (11.4, NEGRO, 0, 0, 0), (14.4, 'intro_musica', 40.2, .3, 0),
    (17.0, 'llegada', 0, 0, 0), (19.6, 'mojado', .1, 0, 0), (21.7, 'nota', 2.25, 0, 0), (27.4, 'caldera', 0, 0, 0), (30.0, 'nota', 9.5, 0, 0),
    (33.0, 'cap1_cap2', 8.3, 0, 0), (36.0, 'escritorio', 2.8, 0, 0), (37.75, 'final2', 1.7, 0, .3),
    (39.3, NEGRO, 0, 0, 0), (41.15, 'sello', 2.6, .2, .2), (42.7, NEGRO, 0, 0, 0), (44.35, 'final2', 41.5, .2, .2), (45.8, 'escritorio', 6, .1, .1), (47.25, 'caldera', 7.2, .1, .1),
    (48.5, NEGRO, 0, 0, 0), (CLIMAX, 'motor', .16, 0, 0),
    (53.8, 'elevador', 2.9, 0, 0), (54.9, 'ruge', .9, 0, 0), (56.3, 'nota', 7.72, 0, 0), (57.9, 'limusina', 2.2, 0, 0), (59.6, 'limusina', 7, 0, 0), (60.7, 'brindis', 5.0, 0, 0), (62.4, 'brindis', 6.6, 0, 0), (63.6, 'brindis', 12.9, 0, 0), (64.5, 'ruge', 13.1, 0, 0),
    (66.0, 'brindis', 16.2, 0, 0), (67.4, 'sello', 8, 0, 0), (69.0, 'final2', 14.6, 0, 0), (70.5, 'oficina', 1, 0, 0), (72.0, 'bar', 3, 0, 0),
    (78.2, NEGRO, 0, 0, 0), (86.0, 'apuro', .1, .4, 0), (87.4, NEGRO, 0, 0, 0)]
CARTELES = [(9.3, 11.4, 'facil'), (14.6, 16.8, 'arriba'), (19.7, 21.6, 'abajo'), (37.75, 39.3, 'dos'), (41.15, 42.7, 'uno'), (47.25, 48.5, 'nunca'), (72.0, 78.1, 'final')]
VOCES = [(.9, 'ev_deuda'), (17.42, 've_mojado'), (22.03, 'ti_caldera'), (30.2, 'c2_ma_inicio'), (48.55, 'c2_gl_ruge'), (78.5, 'ev_apuro'), (80.6, 've_apuro')]
G = s.grabado
EFECTOS = [(0, lambda: s.lluvia(14.4), .06, 0), (12.0, lambda: s.orilla(s.motor(2.2, 60), .6, .5), .35, .3), (12.75, lambda: s.vapor(1.1), .4, -.2), (12.8, lambda: s.golpe(90, .3), .4, 0)] + \
          [(1.2 + i * .7, G('papel_agarrar'), .10, .2 * (-1) ** i) for i in range(6)] + \
          [(19.6, lambda: s.vapor(2.4), .16, .3), (22.2, G('fuego'), .25, -.3), (27.5, lambda: s.vapor(2.2), .22, -.3), (36.0, lambda: s.lluvia(1.8), .18, 0), (39.4, G('paso_manny_baldosa'), .3, .1), (40.0, G('paso_manny_baldosa'), .3, .1), (40.6, G('paso_manny_baldosa'), .3, .1)] + \
          [(t, lambda: s.trueno(2.6), .35, 0) for t in (37.75, 41.15, 44.35, 47.25)] + [(CLIMAX, lambda: s.trueno(3.4), .7, 0), (CLIMAX, lambda: s.golpe(60, .6), .7, 0), (CLIMAX, lambda: s.motor(1.6, 44), .25, 0)] + \
          [(54.9, lambda: s.vapor(1.3), .25, 0), (67.9, G('sello_golpe'), .8, 0), (67.9, lambda: s.golpe(80, .4), .4, 0), (69.0 - .75, lambda: s.trueno(1.6), .6, 0), (57.9, lambda: s.orilla(s.motor(1.8, 52), .1, .4), .4, -.2), (72.0, lambda: s.trueno(3.4), .6, 0)] + \
          [(78.2, G('amb_pasillo'), .30, 0)] + [(78.4 + i, lambda k=i % 2: s.reloj(k), .16, .25) for i in range(8)] + [(86.02, G('sello_golpe'), .7, 0)]
def voces(i): return json.loads((JUEGO / 'public/voces/voces.json').read_text(encoding='utf-8'))[i] | json.loads((JUEGO / 'public/voces/voces2.json').read_text(encoding='utf-8'))[i]
def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True)
CINE = 'vignette=PI/8,noise=alls=3:allf=t,drawbox=0:0:iw:92:black:fill,drawbox=0:ih-92:iw:92:black:fill'
def plano(W, i, n):
    """Un plano terminado: color, fundidos, grano, franjas y su cartel, si le toca uno."""
    hasta, origen, desde, entra, sale = PLANOS[n]; ini = PLANOS[n - 1][0] if n else 0; k = round(hasta * FPS) - round(ini * FPS); d = k / FPS; fin = W / f'partes_{i}/{n:02}.mp4'
    video = origen and (V / f'{origen}.mp4').exists(); entrada = ['-f', 'lavfi', '-i', f'color=0x070404:1920x1080:r={FPS}'] if origen is NEGRO else ['-ss', desde, '-i', V / f'{origen}.mp4' if video else W / f'tomas_{i}/{origen}.mp4']
    color = 'in_range=tv:in_color_matrix=bt709' if video or origen is NEGRO else 'in_range=pc:in_color_matrix=bt601'  # las tomas salen de JPG; todo termina en bt709 y rango de tele
    f = f'[0:v]fps={FPS},scale=1920:1080:flags=lanczos:{color}:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1' + (',unsharp=5:5:.5' if video else ',eq=contrast=1.03:saturation=1.05:gamma=1.12' if origen else '')
    if entra: f += f',fade=t=in:d={entra}'
    if sale: f += f',fade=t=out:st={d - sale:.3f}:d={sale}'
    f += f',{CINE}[b]'; ult = 'b'
    for a, b, c in CARTELES:
        if a >= ini - .01 and b <= hasta + .01: e = .5 if c in ('final', 'facil') else .12; entrada += ['-loop', 1, '-framerate', FPS, '-t', f'{d:.3f}', '-i', W / f'carteles/{i}/{c}.png']; f += f';[1:v]format=rgba,fade=t=in:st={a - ini:.3f}:d={e}:alpha=1,fade=t=out:st={b - ini - .25:.3f}:d=0.25:alpha=1[c];[b][c]overlay=y={290 if c in ("arriba", "abajo") else 0}:eof_action=pass:format=yuv420[o]'; ult = 'o'
    ff(*entrada, '-filter_complex', f + f';[{ult}]format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709[v]', '-map', '[v]', '-frames:v', k, '-c:v', 'libx264', '-preset', 'fast', '-crf', 18, '-maxrate', '24M', '-bufsize', '36M', '-r', FPS, '-video_track_timescale', 24000, fin); return fin
def audio(W, i):
    total = int(PLANOS[-1][0] * SR); mus, efe, voz = np.zeros((2, total)), np.zeros((2, total)), np.zeros((2, total)); baja = np.ones(total)
    def poner(b, x, a, v, pan=0): p = int(a * SR); x = x[:total - p]; b[0, p:p + len(x)] += x * v * min(1, 1 - pan); b[1, p:p + len(x)] += x * v * min(1, 1 + pan)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(DESDE), '-i', str(JUEGO / 'public/audio/capitulo2.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; m = np.frombuffer(r, 'f4').reshape(-1, 2).T[:, :int(78 * SR)].astype(float)
    m[:, :SR] *= np.linspace(0, 1, SR); m[:, -2 * SR:] *= np.linspace(1, 0, 2 * SR); mus[:, :m.shape[1]] = m
    for a, fn, v, pan in EFECTOS: x = fn(); x = x[:int(7.8 * SR)] if a == 78.2 else x; x = x[:int(5.2 * SR)] if a == 22.2 else x; poner(efe, x / (np.abs(x).max() or 1), a, v, pan)
    for a, idv in VOCES:
        x = s.leer(JUEGO / f'public/voces/{i}/{idv}.mp3'); x = x * .11 / np.sqrt((x[np.abs(x) > .01] ** 2).mean()); poner(voz, x, a, 1); baja[int(max(0, a - .1) * SR):int((a + len(x) / SR + .1) * SR)] = .42
    n = int(.18 * SR); baja = np.convolve(np.pad(baja, n // 2, mode='edge'), np.ones(n) / n, 'same')[n // 2:n // 2 + total]
    y = mus * baja * .8 + efe * .45 + voz * 1.5; y = np.tanh(y * 1.1); ruta = W / f'sonido_{i}.wav'
    ff_p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(ruta)], stdin=subprocess.PIPE); ff_p.communicate(y.T.astype('f4').tobytes()); return ruta
def srt(W, i):
    t, cuando = voces(i), lambda x: f'{int(x // 3600):02}:{int(x // 60 % 60):02}:{int(x % 60):02},{int(x % 1 * 1000):03}'; r = []
    for n, (a, idv) in enumerate(VOCES, 1): d = len(s.leer(JUEGO / f'public/voces/{i}/{idv}.mp3')) / SR; r.append(f'{n}\n{cuando(a)} --> {cuando(a + d + .2)}\n{t[idv]}\n')
    (W / f'trailer_{i}.srt').write_text('\n'.join(r), encoding='utf-8')
def main(W, idiomas):
    for i in idiomas:
        (W / f'partes_{i}').mkdir(exist_ok=True)
        with ThreadPoolExecutor(4) as x: partes = list(x.map(lambda n: plano(W, i, n), range(len(PLANOS)))); wav = x.submit(audio, W, i).result()
        lista = W / f'partes_{i}.txt'; lista.write_text(''.join(f"file '{p.as_posix()}'\n" for p in partes))
        ff('-f', 'concat', '-safe', 0, '-i', lista, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', 48000, '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', W / f'trailer_{i}.mp4'); srt(W, i); print(i, 'listo')
if __name__ == '__main__': main(Path(sys.argv[1]).resolve(), sys.argv[2:] or ['es', 'en'])
