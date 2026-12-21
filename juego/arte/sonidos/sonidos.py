"""Toma los sonidos de la raíz del proyecto (o los que ya están acá), los guarda en esta carpeta y los deja en public/sonidos
con un volumen parejo y alto, para que se oigan por encima de la música. Los pasos van más fuertes porque son cortos.
Uso: python sonidos.py   (necesita ffmpeg). Sonidos de Pixabay: anotarlos en los créditos."""
import re, shutil, subprocess
from pathlib import Path
aqui = Path(__file__).parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/sonidos'; destino.mkdir(parents=True, exist_ok=True)
VOLUMEN = {'paso': -11, 'amb': -17, 'fuego': -15, 'rejilla': -15, 'menu': -24, 'inventario': -24, 'gota': -26, 'cajon': -20, 'timbre': -23, 'sello': -18, 'viaje': -22}   # LUFS según el prefijo del nombre
for f in raiz.glob('*.mp3'):
    if f.stem.split('_')[0] in VOLUMEN: shutil.move(f, aqui/f.name)
SIN_USO = {'paso_ventanillero'}   # todavía no suena en el juego
for f in sorted(aqui.glob('*.mp3')):
    if f.stem in SIN_USO: continue
    meta = VOLUMEN.get(f.stem.split('_')[0], -14)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
    medido = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'volume={meta - medido}dB,alimiter=limit=.97:level=0', '-ac', '1' if f.stem.startswith('paso') else '2', '-b:a', '128k', destino/f.name], check=True)
    print(f.name, f'{medido:.1f} -> {meta} LUFS')
