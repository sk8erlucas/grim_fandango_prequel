"""Toma las voces nuevas de /voices, las guarda en es/, las deja todas al mismo volumen en public/voces/es y anota en voces.json
el texto de cada una. Si después cambia el texto, el juego deja de usarla hasta que se vuelva a grabar.
Si se regrabó una directamente en es/ (sin pasar por /voices), nombrarla para que se anote con el texto actual.
Las que están en inglés siguen el mismo camino: de /voices_en a en/ y public/voces/en.
Uso: python voces.py [en] [línea regrabada...]   (con «en», las líneas nombradas son las de inglés; necesita ffmpeg)"""
import json, re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/voces'; VOLUMEN = -15  # LUFS
fuente = (raiz/'juego/src/capitulo1/textos.js').read_text('utf8'); lineas = {'es': {}, 'en': {}}
for i, es, en in re.findall(r"^  (\w+): \{ quien: '\w+', es: '(.*?)'(?:, en: '(.*)')? \},$", fuente, re.M): lineas['es'][i] = es; lineas['en'][i] = en
anotadas = json.loads((destino/'voces.json').read_text('utf8')) if (destino/'voces.json').exists() else {}; indice = {}
de = 'en' if 'en' in sys.argv[1:2] else 'es'; nombradas = set(sys.argv[2 if de == 'en' else 1:])
for k in ('es', 'en'):
    bandeja = raiz/('voices' if k == 'es' else 'voices_en'); propia = aqui/k; viejo = anotadas.get(k, {}); indice[k] = {}
    propia.mkdir(exist_ok=True); (destino/k).mkdir(parents=True, exist_ok=True)
    nuevas = {f.stem for f in bandeja.glob('*.mp3')} | (nombradas if k == de else set())
    for f in bandeja.glob('*.mp3'): shutil.move(f, propia/f.name)
    nuevas |= {f.stem for f in propia.glob('*.mp3') if f.stem not in viejo}
    for f in sorted(propia.glob('*.mp3')):
        if f.stem not in lineas[k]: print('SIN LÍNEA en textos.js:', f.name); continue
        if f.stem in nuevas or not (destino/k/f.name).exists():
            r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f"volume={VOLUMEN-float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])}dB,alimiter=limit=.95:level=0", '-b:a', '96k', destino/k/f.name], check=True)
        indice[k][f.stem] = lineas[k][f.stem] if f.stem in nuevas else viejo[f.stem]   # el texto que se grabó
    al_dia = [i for i, t in indice[k].items() if lineas[k].get(i) == t]
    print(k + ':', len(al_dia), 'de', len(lineas[k]), 'voces al día · para regrabar:', *sorted(set(indice[k]) - set(al_dia)), '· faltan:', *sorted(set(lineas[k]) - set(indice[k])))
(destino/'voces.json').write_text(json.dumps(indice, ensure_ascii=False, indent=0), 'utf8')
