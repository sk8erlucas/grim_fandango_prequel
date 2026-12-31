"""Voces del capítulo 4. Es lo mismo que arte/voces/voces.py, pero con su propia carpeta y su propio índice, para no mezclarlas con las de los otros capítulos:
toma los mp3 de /voices4, los guarda en voces/es/, los deja todos al mismo volumen en public/voces/es y anota en voces4.json el texto de cada uno.
Uso: python voces4.py [línea regrabada...]   (necesita node y ffmpeg)
Las que están en inglés siguen el mismo camino: de /voices4_en a voces/en y public/voces/en. Para anotar una regrabada en inglés: python voces4.py en [línea...]
     python voces4.py --lista                rehace docs/VOCES_4.md, la lista para grabar (solo necesita node)"""
import json, re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).resolve().parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/voces'; VOLUMEN = -15  # LUFS
textos = raiz/'juego/src/capitulo4/textos.js'; fuente = textos.read_text('utf8')
lineas = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"const {{ LINEAS }} = await import({json.dumps(textos.as_uri())}); process.stdout.write(JSON.stringify(LINEAS))"], capture_output=True, check=True).stdout.decode('utf8'))
indice_viejo = json.loads((destino/'voces4.json').read_text('utf8')).get('es', {}) if (destino/'voces4.json').exists() else {}

VOZ = {  # nombre, voz de ElevenLabs, cómo habla, actuación por defecto
    'evaristo': ('Manny', '`4d6c580e2b8a4a0b84e5bb5b5ef35e33` en Fish Audio, la misma del capítulo 1 (se genera con `arte/voces/fish.py`)', 'Seco, cansado y educado. Hace los chistes sin reírse.', 'deadpan'),
    'tizon': ('Glottis', '`6b8f322b2db84aae9c9be74b089658ce` en Fish Audio, la misma del capítulo 1 (se genera con `arte/voces/fish.py`)', 'Enorme, tierno y entusiasta. Todo motor le parece una persona.', 'excited'),
    'eva': ('Eva', '[`db7db8ac290d4b3d8936127e632dbb7d`](https://fish.audio/m/db7db8ac290d4b3d8936127e632dbb7d) en Fish Audio, «Lucía Narrativa Serena» (se genera con `arte/voces/fish.py`)', 'Más despierta que todo el edificio junto. Habla sin levantar la vista de la novela.', 'dry, unimpressed'),
    'alma': ('Alma Buendía', '[`d132ab8294a04dd0abc596d35627c58c`](https://fish.audio/m/d132ab8294a04dd0abc596d35627c58c) en Fish Audio, «Calm Reflective female», la misma del inglés (se genera con `arte/voces/fish.py`)', 'Maestra rural. Corrige con dulzura, pero corrige.', 'warm'),
    'domino': ('Domino Hurley', '`syjZiIvIUSwKREBfMpKZ` (la misma del capítulo 2)', 'Vendedor estrella. Sonríe hasta con la voz.', 'smug'),
    'copal': ('Don Copal', '`9TcPbUAhHnAV8mzFDAWU` (la misma del capítulo 2)', 'Siempre detrás de una puerta o de un intercomunicador: conviene que suene a parlante viejo.', 'shouting, irritated'),
    'maquina': ('La lustradora', '[`52f28d67f67543f7b8d8c875261d4643`](https://fish.audio/m/52f28d67f67543f7b8d8c875261d4643) en Fish Audio, «Dea Delia», la misma del inglés (se genera con `arte/voces/fish.py`)', 'Grabación de feria, alegre y sin piedad.', 'cheerful announcer'),
}
ACTUA = {  # líneas con su propia actuación; las palabras son las de textos.js
    'c4_do_cancele': '[smug] ¿Mañana, campeón? Vi tu nombre en la bandeja de Eva. [mock sympathy] No. [cheerful] Mañana salgo yo. Cancelé tu turno.',
    'c4_do_permiso': '[smug] Con el que me doy yo. [chuckles] Es más rápido.',
    'c4_do_pagan': '[smug] Yo también. [condescending] Por eso me pagan más.',
    'c4_do_juez': '[amused] ¿A quién? ¿Al juez? [laughing] ¡Al juez! [sighs, amused] Ay, Calavera. Esa la cuento en la fiesta.',
    'c4_do_noche': '[condescending, generous] Una noche, Calavera. Te regalo una noche.',
    'c4_do_quema': '[smug] Y esto me lo quedo. [quietly, threatening] Los papeles viejos se incendian solos, ¿sabías?',
    'c4_do_fiesta': '[cheerful, loud] ¡Calavera! Primera clase, treinta boletos esta semana. [mock sympathy] Te invitaría, pero es una fiesta de triunfadores.',
    'c4_do_insiste': '[cold, smug] Tu turno es mío, campeón. [challenging] ¿O tienes algo más que decir?',
    'c4_do_disfruta': '[smug] Disfruta tu noche. [pleased] Yo tengo música.',
    'c4_do_suben': '[pretending not to hear] ¿Más bajo? [shouting, cheerful] ¡Claro! ¡Suban eso!',
    'c4_do_discos': '[smug] ¿Buscas otro? Tengo cuarenta. [proud] Todos dedicados a mí.',
    'c4_do_mirando': '[warning] Las manos donde las vea, campeón. [boasting] Esa corneta es de oro. [clears throat] Bueno, dorada.',
    'c4_do_que': '[furious, shouting] ¿QUÉ? ¿Qué dijo? ¡Repítemelo en la cara, lata!',
    'c4_do_discute': '[furious, shouting] ¡Treinta boletos! ¡Treinta! [outraged] ¡Quiero hablar con tu encargado!',
    'c4_co_urgente': '[shouting, irritated] ¡Eva! No firmo nada que no sea urgente.',
    'c4_co_ronca': '[snoring, asleep] Zzz... ggghhh... [mumbling] firmo... [snoring] zzz...',
    'c4_co_nofirmo': '[waking up, shouting] ¿Qué es ese escándalo? ¡No firmo nada! [falling asleep, snoring] ... zzz...',
    'c4_co_despierta': '[startled, shouting] ¡URGENTE! ¡QUE ALGUIEN FIRME ESO!',
}
def actuada(i, tag):
    """La línea con su actuación propia, o con la del personaje si no tiene o si el texto cambió."""
    limpia = lambda t: ' '.join(re.sub(r'\[[^\]]*\]', '', t).split()); propia = ACTUA.get(i, ''); es = lineas[i]['es']
    return propia if propia and limpia(propia) == limpia(es) else f'[{tag}] {es}'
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
            s += [f"- [{'x' if i in al_dia else ' '}] `{i}.mp3`", '', '```text', actuada(i, tag), '```', '']
    (raiz/'docs/VOCES_4.md').write_text('\n'.join(s), 'utf8'); print('docs/VOCES_4.md:', len(lineas), 'líneas,', len(al_dia), 'grabadas')
if '--lista' in sys.argv: lista(); sys.exit()

de = 'en' if 'en' in sys.argv[1:2] else 'es'; nombradas = set(sys.argv[2 if de == 'en' else 1:])
anotadas = json.loads((destino/'voces4.json').read_text('utf8')) if (destino/'voces4.json').exists() else {}; indice = {}
for k in ('es', 'en'):
    bandeja = raiz/('voices4' if k == 'es' else 'voices4_en'); propia = aqui/'voces'/k; viejo = anotadas.get(k, {}); indice[k] = {}
    propia.mkdir(parents=True, exist_ok=True); (destino/k).mkdir(parents=True, exist_ok=True)
    nuevas = {f.stem for f in bandeja.glob('*.mp3')} | (nombradas if k == de else set())
    for f in bandeja.glob('*.mp3'): shutil.move(f, propia/f.name)
    nuevas |= {f.stem for f in propia.glob('*.mp3') if f.stem not in viejo}
    for f in sorted(propia.glob('*.mp3')):
        if f.stem not in lineas: print('SIN LÍNEA en textos.js:', f.name); continue
        if f.stem in nuevas or not (destino/k/f.name).exists():
            r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f"volume={VOLUMEN-float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])}dB,alimiter=limit=.95:level=0", '-b:a', '96k', destino/k/f.name], check=True)
        indice[k][f.stem] = lineas[f.stem][k] if f.stem in nuevas else viejo[f.stem]   # el texto que se grabó
    print(k + ':', sum(lineas[i][k] == t for i, t in indice[k].items()), 'de', len(lineas), 'al día')
(destino/'voces4.json').write_text(json.dumps(indice, ensure_ascii=False, indent=0), 'utf8'); indice_viejo = indice['es']; lista()
