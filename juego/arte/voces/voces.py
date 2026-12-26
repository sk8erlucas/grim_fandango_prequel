"""Toma las voces nuevas de /voices, las guarda en es/, las deja todas al mismo volumen en public/voces/es y anota en voces.json
el texto de cada una. Si después cambia el texto, el juego deja de usarla hasta que se vuelva a grabar.
Si se regrabó una directamente en es/ (sin pasar por /voices), nombrarla para que se anote con el texto actual.
Uso: python voces.py [línea regrabada...]   (necesita ffmpeg)"""
import json, re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/voces'; VOLUMEN = -15  # LUFS
lineas = dict(re.findall(r"^  (\w+): \{ quien: '\w+', es: '(.*?)'(?:, en: '.*')? \},$", (raiz/'juego/src/capitulo1/textos.js').read_text('utf8'), re.M))
viejo = json.loads((destino/'voces.json').read_text('utf8')) if (destino/'voces.json').exists() else {}; viejo = {k: v for k, v in viejo.get('es', {}).items()} if isinstance(viejo.get('es'), dict) else {}
nuevas = {f.stem for f in (raiz/'voices').glob('*.mp3')} | set(sys.argv[1:]); indice = {'es': {}}
for f in (raiz/'voices').glob('*.mp3'): shutil.move(f, aqui/'es'/f.name)
nuevas |= {f.stem for f in (aqui/'es').glob('*.mp3') if f.stem not in viejo}
(destino/'es').mkdir(parents=True, exist_ok=True)
for f in sorted((aqui/'es').glob('*.mp3')):
    if f.stem not in lineas: print('SIN LÍNEA en textos.js:', f.name); continue
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f"volume={VOLUMEN-float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])}dB,alimiter=limit=.95:level=0", '-b:a', '96k', destino/'es'/f.name], check=True)
    indice['es'][f.stem] = lineas[f.stem] if f.stem in nuevas or f.stem not in viejo else viejo[f.stem]   # el texto que se grabó
(destino/'voces.json').write_text(json.dumps(indice, ensure_ascii=False, indent=0), 'utf8')
al_dia = [i for i, t in indice['es'].items() if lineas.get(i) == t]
print(len(al_dia), 'de', len(lineas), 'voces al día · para regrabar:', *sorted(set(indice['es']) - set(al_dia)), '· faltan:', *sorted(set(lineas) - set(indice['es'])))
