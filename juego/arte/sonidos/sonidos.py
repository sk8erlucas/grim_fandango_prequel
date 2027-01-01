"""Toma los sonidos de la carpeta sonidos/ de la raíz del proyecto (o los que ya están acá), los guarda en esta carpeta y los deja en public/sonidos
con un volumen parejo y alto, para que se oigan por encima de la música. Los pasos van más fuertes porque son cortos.
Uso: python sonidos.py [nombre...]   (necesita ffmpeg). Los de bibliotecas se anotan en los créditos (ver CREDITOS.md)."""
import re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/sonidos'; destino.mkdir(parents=True, exist_ok=True)
VOLUMEN = {'paso': -11, 'amb': -17, 'fuego': -15, 'rejilla': -15, 'menu': -24, 'inventario': -24, 'gota': -26, 'cajon': -20, 'timbre': -23, 'sello': -18, 'viaje': -22, 'papel': -20, 'firma': -20, 'tos': -18, 'golpe': -18, 'reloj': -24, 'objeto': -26, 'trapo': -20, 'tostada': -22, 'puerta': -20}   # LUFS según el prefijo del nombre
# Los efectos de los cuatro capítulos, por nombre entero: [LUFS, sonidos]. Salen en mono y a 96k, que alcanza para golpes cortos. Los golpes fuertes, arriba; lo que se hace con los dedos, abajo.
EFECTOS = {n: v for v, ns in [
    (-14, 'bocinazo'), (-16, 'rayo pared portazo chapuzon arranca trueno'), (-18, 'frenada pesado porton alcantarilla estornudo bocina sirena rebote caja elevador apagon'),
    (-20, 'clank palanca traba caida empujar reja tosemotor tos_domino campanada aire llega protesta cuac golpellave vacia quema cadena montacargas'),
    (-22, 'puerta altavoz campana tornillo desague rodillo manija_no liquido agua rasga chispa fosforo vuela golpecito ding mirilla'),
    (-24, 'trapo rueda retrato soga jabon chirrido aceite olas burbujas frota zumbido sorbo llave boton taza'), (-26, 'trueque pagina reloj_pared')] for n in ns.split()}
RECORTE = {'tos': (.35, 3.95), 'firma_pluma': (.5, 2.4), 'parche_fuga': (0, 1.8), 'golpe_conducto': (.5, 1.2), 'puerta_batiente': (0, 1.2),
           'papel_cae': (.4, 1.2), 'papel_aterriza': (2.85, 3.3), 'papel_mojado': (0, 1.15), 'golpe_papel': (0, .45), 'tostada_quemada': (0, 1.35), 'sello_chirria': (0, 1.5), 'trapo_balde': (0, 2.5)}   # segundos que se usan de las tomas largas; el original queda entero acá
for f in [*(raiz/'sonidos').glob('*.mp3'), *(raiz/'sonidos').glob('*.wav')]: shutil.move(f, aqui/f.name)
SIN_USO = {'paso_ventanillero', 'puerta_recepcion'}   # todavía no suena en el juego
for f in sorted([*aqui.glob('*.mp3'), *aqui.glob('*.wav')]):
    if f.stem in SIN_USO or (sys.argv[1:] and f.stem not in sys.argv[1:]): continue
    efecto = f.stem in EFECTOS; meta = EFECTOS[f.stem] if efecto else VOLUMEN.get(f.stem.split('_')[0], -14)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
    medido = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
    a, b = RECORTE.get(f.stem, (0, None)); corte = ['-ss', str(a)] + (['-t', str(b - a)] if b else []); fundido = f',afade=t=out:st={b - a - .15:.2f}:d=0.15' if b else ''
    if b: medido = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', *corte, '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr)[-1])
    if medido < -60:   # muy corto para medir la sonoridad (hace falta casi medio segundo): se lleva el pico a -6 dB
        pico = float(re.findall(r'max_volume: (-?[\d.]+) dB', subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr)[-1]); medido = meta + pico + 6
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *corte, '-i', f, '-af', f'volume={meta - medido}dB,alimiter=limit=.97:level=0{fundido}', '-ac', '1' if efecto or f.stem.startswith('paso') else '2', '-b:a', '96k' if efecto else '128k', destino/(f.stem + '.mp3')], check=True)
    print(f.name, f'{medido:.1f} -> {meta} LUFS')
