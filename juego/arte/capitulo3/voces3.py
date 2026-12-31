"""Voces del capítulo 3. Es lo mismo que arte/voces/voces.py, pero con su propia carpeta y su propio índice, para no mezclarlas con las de los otros capítulos:
toma los mp3 de /voices3, los guarda en voces/es/, los deja todos al mismo volumen en public/voces/es y anota en voces3.json el texto de cada uno.
Uso: python voces3.py [línea regrabada...]   (necesita node y ffmpeg)
Las que están en inglés siguen el mismo camino: de /voices3_en a voces/en y public/voces/en. Para anotar una regrabada en inglés: python voces3.py en [línea...]
     python voces3.py --lista                rehace docs/VOCES_3.md, la lista para grabar (solo necesita node)"""
import json, re, shutil, subprocess, sys
from pathlib import Path
aqui = Path(__file__).resolve().parent; raiz = aqui.parents[2]; destino = raiz/'juego/public/voces'; VOLUMEN = -15  # LUFS
textos = raiz/'juego/src/capitulo3/textos.js'; fuente = textos.read_text('utf8')
lineas = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"const {{ LINEAS }} = await import({json.dumps(textos.as_uri())}); process.stdout.write(JSON.stringify(LINEAS))"], capture_output=True, check=True).stdout.decode('utf8'))
indice_viejo = json.loads((destino/'voces3.json').read_text('utf8')).get('es', {}) if (destino/'voces3.json').exists() else {}

VOZ = {  # nombre, voz de ElevenLabs, cómo habla, actuación por defecto
    'evaristo': ('Manny', '`4d6c580e2b8a4a0b84e5bb5b5ef35e33` en Fish Audio, la misma del capítulo 1 (se genera con `arte/voces/fish.py`)', 'Seco, cansado y educado. Hace los chistes sin reírse.', 'deadpan'),
    'tizon': ('Glottis', '`6b8f322b2db84aae9c9be74b089658ce` en Fish Audio, la misma del capítulo 1 (se genera con `arte/voces/fish.py`)', 'Enorme, tierno y entusiasta. Todo motor le parece una persona.', 'excited'),
    'lemans': ('La voz del auto', '[`53ac6dc4ad314fed88aa28732ad9c87d`](https://fish.audio/m/53ac6dc4ad314fed88aa28732ad9c87d) en Fish Audio, «GABRIEL VO» (se genera con `arte/voces/fish.py`)', 'Amable. Demasiado. Nunca levanta la voz: no le hace falta.', 'soft, polite'),
    'florian': ('Florián', '[`2d177c284e074f768acbe350f6da809a`](https://fish.audio/m/2d177c284e074f768acbe350f6da809a) en Fish Audio, «CLAUDIO» (se genera con `arte/voces/fish.py`)', 'Guardia y aprendiz de poeta. Todo le tiembla un poco, sobre todo las metáforas.', 'dramatic'),
    'tuerca': ('Doña Tuerca', '[`dea300cd22d74bcebb2ab2e0e50636e2`](https://fish.audio/m/dea300cd22d74bcebb2ab2e0e50636e2) en Fish Audio, «Akene», la misma del inglés (se genera con `arte/voces/fish.py`)', 'Vieja comerciante de chatarra. Pone precio hasta a las pausas.', 'gruff'),
    'taxista': ('El taxista', '[`35baa16dda644e90b9fd5d199e3a7f91`](https://fish.audio/m/35baa16dda644e90b9fd5d199e3a7f91) en Fish Audio, «Mateo Relajado» (se genera con `arte/voces/fish.py`)', 'Supersticioso y nervioso. Trabaja de noche para no ver a los pasajeros.', 'nervous'),
    'olmedo': ('Juez Olmedo', '[`f40c5dc43e7e4e3ba641b6e8b53ad7c2`](https://fish.audio/m/f40c5dc43e7e4e3ba641b6e8b53ad7c2) en Fish Audio, «BRIAN» (se genera con `arte/voces/fish.py`)', 'Voz de tribunal, bolsillos de feria.', 'pompous'),
}
ACTUA = {  # líneas con su propia actuación; las palabras son las de textos.js
    'c3_fl_contrasena': '[whispering, dramatic] ¿Contraseña?',
    'c3_fl_hablan': '[dreamy, theatrical] Las flores hablan, caballero. [curious] ¿Qué dicen las suyas?',
    'c3_fl_una_por_una': '[fussy] En orden, por favor. [solemn] La poesía sin orden es un accidente.',
    'c3_fl_mal': '[moved] Hermoso, pero no es la contraseña. [dry] Es una carta de alguien que bebió.',
    'c3_fl_divorcio': '[reading aloud] Amor, suegra, no lo sé... [offended] Eso no es una contraseña. [voice breaking] Eso es mi divorcio.',
    'c3_fl_bien': '[savoring each word] Silencio, deuda, paciencia. [amazed] ¡Qué verso! [voice breaking] Qué verso tan triste. [resigned] Pase.',
    'c3_fl_estornudo': '[delighted] ¿Puedo olerlo? [inhaling] Ah... [sneezing] ¡AH-CHÍS! [offended] Tómelo de vuelta. La belleza me da alergia.',
    'c3_fl_deposito': '[melancholic] Su caja está arriba, con las otras. La lluvia lavó las etiquetas, como lava la memoria. [humble] Yo solo cuido la puerta.',
    'c3_fl_no_azul': '[doubtful] No creo que sea esa, caballero. [poetic] Está tibia, y su papel habla de frío.',
    'c3_fl_no_verde': '[doubtful] No creo que sea esa. [melancholic] Gotea. Llora de noche, y llorando adelgaza.',
    'c3_fl_no_gris': '[doubtful] No creo que sea esa. [wistful] La araña teje ahí hace años, y nunca le brotó ni un verso.',
    'c3_fl_afuera': '[solemn] Se la dejo en la puerta. Con guantes. [dreamy] Las cosas bellas se cargan con guantes.',
    'c3_fl_jabon': '[mysterious] ¿Jabón de la caja azul? Tal vez. [desperate] Pero antes, ayúdeme: me falta un verso.',
    'c3_fl_verso': '[reciting poetry, theatrical] «Bajo la lluvia, la noche se cierra...» [anxious] ¿Y después? [desperate, shouting] ¡No me sale el después!',
    'c3_fl_no_rima': '[disappointed] No rima. [sighs] Ni con lluvia, ni con noche, ni conmigo.',
    'c3_fl_rima': '[ecstatic] ¡Tierra! ¡Cierra! [trembling voice] Me tiembla la gorra. Tome el jabón. [holding back tears] Tómelo antes de que llore.',
    'c3_fl_charla': '[melancholic, poetic] La noche es una puerta, caballero. [wistful] Y yo, que cuido puertas, nunca vi la noche.',
}
def actuada(i, tag):
    """La línea con su actuación propia, o con la del personaje si no tiene o si el texto cambió."""
    limpia = lambda t: ' '.join(re.sub(r'\[[^\]]*\]', '', t).split()); propia = ACTUA.get(i, ''); es = lineas[i]['es']
    return propia if propia and limpia(propia) == limpia(es) else f'[{tag}] {es}'
def lista():
    paso = {}; actual = ''
    for r in fuente.splitlines():
        if m := re.match(r'  // (.+)', r): actual = m[1]
        elif m := re.match(r'  (c3_\w+):', r): paso[m[1]] = actual
    al_dia = {i for i, t in indice_viejo.items() if i in lineas and lineas[i]['es'] == t}
    s = ['# Voces del Capítulo 3 para ElevenLabs', '', 'Funciona igual que [VOCES.md](VOCES.md): cada bloque es una línea, se genera por separado y se descarga con el nombre que figura arriba.', '',
         '1. Modelo: **Eleven v3**, idioma español. Lo que está entre corchetes es la actuación. Es una sugerencia por personaje: se puede cambiar en cada línea.', '2. **Español neutro**, sin voseo. Una línea por audio, en MP3.',
         '3. Dejar los MP3 en una carpeta `voices3` en la raíz del proyecto y correr `python voces3.py` desde `juego/arte/capitulo3/`.', '4. Esta lista se rehace con `python voces3.py --lista`. No conviene editarla a mano.', '', '`[x]` ya está en el juego · `[ ]` falta generarla', '']
    for q, (nombre, voz, tono, tag) in VOZ.items():
        suyas = [i for i, l in lineas.items() if l['quien'] == q and re.search(r'\w', l['es'])]; s += [f'## {nombre} ({len(suyas)} líneas)', '', f'Voz: {voz}', '', tono, '']; antes = None
        for i in suyas:
            if paso[i] != antes: antes = paso[i]; s += ['### ' + antes[0].upper() + antes[1:], '']
            s += [f"- [{'x' if i in al_dia else ' '}] `{i}.mp3`", '', '```text', actuada(i, tag), '```', '']
    (raiz/'docs/VOCES_3.md').write_text('\n'.join(s), 'utf8'); print('docs/VOCES_3.md:', len(lineas), 'líneas,', len(al_dia), 'grabadas')
if '--lista' in sys.argv: lista(); sys.exit()

de = 'en' if 'en' in sys.argv[1:2] else 'es'; nombradas = set(sys.argv[2 if de == 'en' else 1:])
anotadas = json.loads((destino/'voces3.json').read_text('utf8')) if (destino/'voces3.json').exists() else {}; indice = {}
for k in ('es', 'en'):
    bandeja = raiz/('voices3' if k == 'es' else 'voices3_en'); propia = aqui/'voces'/k; viejo = anotadas.get(k, {}); indice[k] = {}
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
(destino/'voces3.json').write_text(json.dumps(indice, ensure_ascii=False, indent=0), 'utf8'); indice_viejo = indice['es']; lista()
