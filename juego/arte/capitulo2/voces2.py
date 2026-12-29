"""Voces del capítulo 2. Es lo mismo que arte/voces/voces.py, pero con su propia carpeta y su propio índice, para no mezclarlas con las del capítulo 1:
toma los mp3 de /voices2, los guarda en voces/es/, los deja todos al mismo volumen en public/voces/es y anota en voces2.json el texto de cada uno.
Uso: python voces2.py [línea regrabada...]   (necesita node y ffmpeg)
Las que están en inglés siguen el mismo camino: de /voices2_en a voces/en y public/voces/en. Para anotar una regrabada en inglés: python voces2.py en [línea...]
     python voces2.py --lista                rehace docs/VOCES_2.md, la lista para grabar (solo necesita node)"""
import json, re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).resolve().parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/voces'; VOLUMEN = -15  # LUFS
textos = raiz/'juego/src/capitulo2/textos.js'; fuente = textos.read_text('utf8')
lineas = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"const {{ LINEAS }} = await import({json.dumps(textos.as_uri())}); process.stdout.write(JSON.stringify(LINEAS))"], capture_output=True, check=True).stdout.decode('utf8'))
indice_viejo = json.loads((destino/'voces2.json').read_text('utf8')).get('es', {}) if (destino/'voces2.json').exists() else {}
REGRABAR = aqui/'voces/regrabar.json'; pendientes = set(json.loads(REGRABAR.read_text('utf8')))  # suenan en el juego con una voz anterior del personaje: la lista las pide de nuevo hasta que llegan

VOZ = {  # nombre, voz de ElevenLabs, cómo habla, actuación por defecto
    'evaristo': ('Manny', '`4d6c580e2b8a4a0b84e5bb5b5ef35e33` en Fish Audio, la misma del capítulo 1 (se genera con `arte/voces/fish.py`)', 'Seco, cansado y educado. Hace los chistes sin reírse.', 'deadpan'),
    'tizon': ('Glottis', '`6b8f322b2db84aae9c9be74b089658ce` en Fish Audio, la misma del capítulo 1 (se genera con `arte/voces/fish.py`)', 'Enorme, tierno y entusiasta. Todo motor le parece una persona.', 'excited'),
    'domino': ('Domino Hurley', '`syjZiIvIUSwKREBfMpKZ`', 'Vendedor estrella. Sonríe con la voz, incluso cuando se ahoga.', 'smug'),
    'tacio': ('Don Tacio Ahorra', 'a elegir', 'Viejo, tacaño y desconfiado. Cada palabra le cuesta plata.', 'suspicious'),
    'remedios': ('Remedios', '`2fzSNSOmb5nntInhUtfm`', 'Cantinera con sello de goma. Amable, pero el reglamento es el reglamento.', 'dry'),
    'cuna': ('Cuña', 'wfTWLJ20rcMqvU8gIiAB', 'Matón locuaz, de voz grave. Amenaza como quien da el pronóstico.', 'low voice'),
    'callado': ('El Callado', 'oqO5cdAzjE5Ik5xWIZRL', 'Casi un susurro. Habla dos veces en todo el capítulo, y pesa.', 'whispers'),
    'copal': ('Don Copal, el jefe (altavoz)', '`9TcPbUAhHnAV8mzFDAWU` (el Faraón)', 'Solo se lo oye por el altavoz. Apurado, seco, siempre molesto.', 'annoyed'),
}
def lista():
    paso = {}; actual = ''
    for r in fuente.splitlines():
        if m := re.match(r'  // (.+)', r): actual = m[1]
        elif m := re.match(r'  (c2_\w+):', r): paso[m[1]] = actual
    al_dia = {i for i, t in indice_viejo.items() if i in lineas and lineas[i]['es'] == t and i not in pendientes}
    s = ['# Voces del Capítulo 2 para ElevenLabs', '', 'Funciona igual que [VOCES.md](VOCES.md): cada bloque es una línea, se genera por separado y se descarga con el nombre que figura arriba.', '',
         '1. Modelo: **Eleven v3**, idioma español. Lo que está entre corchetes es la actuación. Es una sugerencia por personaje: se puede cambiar en cada línea.', '2. **Español neutro**, sin voseo. Una línea por audio, en MP3.',
         '3. Dejar los MP3 en una carpeta `voices2` en la raíz del proyecto y correr `python voces2.py` desde `juego/arte/capitulo2/`.', '4. Esta lista se rehace con `python voces2.py --lista`. No conviene editarla a mano.', '', '`[x]` ya está en el juego · `[ ]` falta generarla', '']
    for q, (nombre, voz, tono, tag) in VOZ.items():
        suyas = [i for i, l in lineas.items() if l['quien'] == q and re.search(r'\w', l['es'])]; s += [f'## {nombre} ({len(suyas)} líneas)', '', f'Voz: {voz}', '', tono, '']; antes = None
        for i in suyas:
            if paso[i] != antes: antes = paso[i]; s += ['### ' + antes[0].upper() + antes[1:], '']
            s += [f"- [{'x' if i in al_dia else ' '}] `{i}.mp3`", '', '```text', f"[{tag}] {lineas[i]['es']}", '```', '']
    (raiz/'docs/VOCES_2.md').write_text('\n'.join(s), 'utf8'); print('docs/VOCES_2.md:', len(lineas), 'líneas,', len(al_dia), 'grabadas')
if '--lista' in sys.argv: lista(); sys.exit()

de = 'en' if 'en' in sys.argv[1:2] else 'es'; nombradas = set(sys.argv[2 if de == 'en' else 1:])
anotadas = json.loads((destino/'voces2.json').read_text('utf8')) if (destino/'voces2.json').exists() else {}; indice = {}
for k in ('es', 'en'):
    bandeja = raiz/('voices2' if k == 'es' else 'voices2_en'); propia = aqui/'voces'/k; viejo = anotadas.get(k, {}); indice[k] = {}
    propia.mkdir(parents=True, exist_ok=True); (destino/k).mkdir(parents=True, exist_ok=True)
    nuevas = {f.stem for f in bandeja.glob('*.mp3')} | (nombradas if k == de else set())
    if k == 'es': pendientes -= nuevas; REGRABAR.write_text(json.dumps(sorted(pendientes), indent=0)+'\n', 'utf8')
    for f in bandeja.glob('*.mp3'): shutil.move(f, propia/f.name)
    nuevas |= {f.stem for f in propia.glob('*.mp3') if f.stem not in viejo}
    for f in sorted(propia.glob('*.mp3')):
        if f.stem not in lineas: print('SIN LÍNEA en textos.js:', f.name); continue
        if f.stem in nuevas or not (destino/k/f.name).exists():
            r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f"volume={VOLUMEN-float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])}dB,alimiter=limit=.95:level=0", '-b:a', '96k', destino/k/f.name], check=True)
        indice[k][f.stem] = lineas[f.stem][k] if f.stem in nuevas else viejo[f.stem]   # el texto que se grabó
    print(k + ':', sum(lineas[i][k] == t for i, t in indice[k].items()), 'de', len(lineas), 'al día')
(destino/'voces2.json').write_text(json.dumps(indice, ensure_ascii=False, indent=0), 'utf8'); indice_viejo = indice['es']; lista()
