"""Voces del capítulo 4. Es lo mismo que arte/voces/voces.py, pero con su propia carpeta y su propio índice, para no mezclarlas con las de los otros capítulos:
toma los mp3 de /voices4, los guarda en voces/es/, los deja todos al mismo volumen en public/voces/es y anota en voces4.json el texto de cada uno.
Uso: python voces4.py [línea regrabada...]   (necesita node y ffmpeg)
     python voces4.py --lista                rehace docs/VOCES_4.md, la lista para grabar (solo necesita node)"""
import json, re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).resolve().parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/voces'; VOLUMEN = -15  # LUFS
textos = raiz/'juego/src/capitulo4/textos.js'; fuente = textos.read_text('utf8')
lineas = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"const {{ LINEAS }} = await import({json.dumps(textos.as_uri())}); process.stdout.write(JSON.stringify(LINEAS))"], capture_output=True, check=True).stdout.decode('utf8'))
indice_viejo = json.loads((destino/'voces4.json').read_text('utf8')).get('es', {}) if (destino/'voces4.json').exists() else {}

VOZ = {  # nombre, voz de ElevenLabs, cómo habla, actuación por defecto
    'evaristo': ('Manny', '`NDcVpQJv7Naa7ZKrqtEk` (la misma del capítulo 1)', 'Seco, cansado y educado. Hace los chistes sin reírse.', 'deadpan'),
    'tizon': ('Glottis', 'la nueva, la misma del capítulo 1 (muestra en `recursos/voces_muestra/glottis.mp3`)', 'Enorme, tierno y entusiasta. Todo motor le parece una persona.', 'excited'),
    'eva': ('Eva', 'a elegir', 'Más despierta que todo el edificio junto. Habla sin levantar la vista de la novela.', 'dry, unimpressed'),
    'alma': ('Alma Buendía', 'a elegir', 'Maestra rural. Corrige con dulzura, pero corrige.', 'warm'),
    'domino': ('Domino Hurley', '(la misma del capítulo 2)', 'Vendedor estrella. Sonríe hasta con la voz.', 'smug'),
    'copal': ('Don Copal', '`9TcPbUAhHnAV8mzFDAWU` (la misma del capítulo 2)', 'Siempre detrás de una puerta o de un intercomunicador: conviene que suene a parlante viejo.', 'shouting, irritated'),
    'maquina': ('La lustradora', 'a elegir', 'Grabación de feria, alegre y sin piedad.', 'cheerful announcer'),
}
def lista():
    paso = {}; actual = ''
    for r in fuente.splitlines():
        if m := re.match(r'  // (.+)', r): actual = m[1]
        elif m := re.match(r'  (c4_\w+):', r): paso[m[1]] = actual
    al_dia = {i for i, t in indice_viejo.items() if i in lineas and lineas[i]['es'] == t}
    s = ['# Voces del Capítulo 4 para ElevenLabs', '', 'Funciona igual que [VOCES.md](VOCES.md): cada bloque es una línea, se genera por separado y se descarga con el nombre que figura arriba.', '',
         '1. Modelo: **Eleven v3**, idioma español. Lo que está entre corchetes es la actuación. Es una sugerencia por personaje: se puede cambiar en cada línea.', '2. **Español neutro**, sin voseo. Una línea por audio, en MP3.',
         '3. Dejar los MP3 en una carpeta `voices4` en la raíz del proyecto y correr `python voces4.py` desde `juego/arte/capitulo4/`.', '4. Esta lista se rehace con `python voces4.py --lista`. No conviene editarla a mano.', '', '`[x]` ya está en el juego · `[ ]` falta generarla', '']
    for q, (nombre, voz, tono, tag) in VOZ.items():
        suyas = [i for i, l in lineas.items() if l['quien'] == q and re.search(r'\w', l['es'])]; s += [f'## {nombre} ({len(suyas)} líneas)', '', f'Voz: {voz}', '', tono, '']; antes = None
        for i in suyas:
            if paso[i] != antes: antes = paso[i]; s += ['### ' + antes[0].upper() + antes[1:], '']
            s += [f"- [{'x' if i in al_dia else ' '}] `{i}.mp3`", '', '```text', f"[{tag}] {lineas[i]['es']}", '```', '']
    (raiz/'docs/VOCES_4.md').write_text('\n'.join(s), 'utf8'); print('docs/VOCES_4.md:', len(lineas), 'líneas,', len(al_dia), 'grabadas')
if '--lista' in sys.argv: lista(); sys.exit()

(aqui/'voces/es').mkdir(parents=True, exist_ok=True)
nuevas = {f.stem for f in (raiz/'voices4').glob('*.mp3')} | set(sys.argv[1:]); indice = {}
for f in (raiz/'voices4').glob('*.mp3'): shutil.move(f, aqui/'voces/es'/f.name)
nuevas |= {f.stem for f in (aqui/'voces/es').glob('*.mp3') if f.stem not in indice_viejo}; (destino/'es').mkdir(parents=True, exist_ok=True)
for f in sorted((aqui/'voces/es').glob('*.mp3')):
    if f.stem not in lineas: print('SIN LÍNEA en textos.js:', f.name); continue
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f"volume={VOLUMEN-float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])}dB,alimiter=limit=.95:level=0", '-b:a', '96k', destino/'es'/f.name], check=True)
    indice[f.stem] = lineas[f.stem]['es'] if f.stem in nuevas else indice_viejo[f.stem]   # el texto que se grabó
(destino/'voces4.json').write_text(json.dumps({'es': indice}, ensure_ascii=False, indent=0), 'utf8'); indice_viejo = indice; lista()
