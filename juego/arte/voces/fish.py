"""Genera con la API de fish.audio las voces en español que figuran con [ ] en docs/VOCES*.md y las deja en /voices, /voices2, /voices3 o /voices4,
listas para voces.py y vocesN.py (las de los videos, en /voices_videos, para copiar a arte/videos/voces). Lo que está entre corchetes en la lista va como indicación de actuación. No vuelve a pedir las que ya están en la carpeta.
La clave no se guarda en ningún archivo: va en la variable de entorno FISH_API_KEY. El modelo gratuito alcanza para esto; con crédito de API se puede poner s3-pro (15 USD por millón de bytes de texto).
En inglés hace las de todos los personajes: el texto sale de textos.js, la actuación de la misma lista y quedan en /voices_en, /voices2_en...
La introducción en inglés: python fish.py intro en, que las deja en arte/videos/voces/en.
Uso: python fish.py <capítulo | videos | intro> [en] [línea...]   (con líneas, genera solo esas, aunque ya estén marcadas)"""
import json, os, re, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
raiz = Path(__file__).resolve().parents[3]; VOZ = {'Manny': '4d6c580e2b8a4a0b84e5bb5b5ef35e33', 'Glottis': '6b8f322b2db84aae9c9be74b089658ce',
    'La voz del auto': '53ac6dc4ad314fed88aa28732ad9c87d', 'LeMans': '53ac6dc4ad314fed88aa28732ad9c87d', 'El taxista': '35baa16dda644e90b9fd5d199e3a7f91', 'Juez Olmedo': 'f40c5dc43e7e4e3ba641b6e8b53ad7c2', 'Eva': 'db7db8ac290d4b3d8936127e632dbb7d', 'Florián': '2d177c284e074f768acbe350f6da809a',   # de la biblioteca, en español y con licencia
    'Doña Tuerca': 'dea300cd22d74bcebb2ab2e0e50636e2', 'Alma Buendía': 'd132ab8294a04dd0abc596d35627c58c', 'La lustradora': '52f28d67f67543f7b8d8c875261d4643'}   # las mismas de su versión en inglés
# Domino y Don Copal no están: su voz en español es de ElevenLabs y no se cambia.
MODELO = 's3-pro-free'; A_LA_VEZ = 12  # el plan gratuito admite hasta 50, pero cada una tarda más de un minuto
INGLES = {'evaristo': VOZ['Manny'], 'tizon': VOZ['Glottis'],   # las demás son voces de la biblioteca de Fish Audio, todas con licencia (`licensed`) o publicadas por la propia Fish Audio: nada de copias de famosos ni de otros juegos
    'ventanillero': 'c5faad83b90e47b9af64c8073f83afc9', 'secretaria': '67a870d2cdc347878f363224d2abaf9c', 'domino': 'e1d59471098b4d5f80f4e2ba1d0bca69', 'tacio': '9f5aabf3ac92443e821e2dc9c7914684',
    'remedios': 'e3cd384158934cc9a01029cd7d278634', 'cuna': 'f09bb6b7e2404b39849082708a3d0b75', 'callado': 'bf322df2096a46f18c579d0baa36f41d', 'copal': '79d0bd3e4e5444b18f7b6d89b5927bf1',
    'lemans': '38a25223299e4a439c352c4335fbb709', 'florian': '5221ebea09ab4d4a82b3030a345c65a8', 'tuerca': 'dea300cd22d74bcebb2ab2e0e50636e2', 'taxista': 'a754ca8729d642d9a918a42b5b6a77d1', 'olmedo': '8924018e63db4937a53c90b1d944caec',
    'eva': '57bdc0132f1d4e658a3e0f418d4d939d', 'alma': 'd132ab8294a04dd0abc596d35627c58c', 'maquina': '52f28d67f67543f7b8d8c875261d4643'}   # Eva y la secretaria del capítulo 1 son dos personajes distintos: cada una con su voz
A_MANO = {'c2_do_brindis': '[smug] To first-class clients, gentlemen. And to those who know... [struggling] to those... [choking] AGH!', 'c2_do_tos': '[choking] AGH!', 'c2_do_seda': '[horrified, shouting] This is silk!',
    'c2_do_bano': '[mortified, shouting] Nobody touch anything. Nobody look at me!', 'c2_do_apagon': '[annoyed] No coffee? With my guests on their way? [smug] I’m moving the meeting to the café.',
    'c3_fl_estornudo': '[dramatic] May I smell it? Ah... [sneezing] AH-CHOO! [offended] Take it back. Beauty gives me allergies.', 'c4_co_ronca': '[snoring, sleepy, mumbling] Zzz... I’ll sign... zzz...',
    'c4_co_nofirmo': '[shouting, irritated] What’s all that racket? I’m not signing anything! [sleepy, mumbling] Zzz...', 'c4_do_que': '[furious, shouting] WHAT? What did it say? Say that to my face, tin can!',
    'c4_do_discute': '[furious, shouting] Thirty tickets! Thirty! I want to speak to your manager!'}   # líneas en inglés con su propia actuación
INTRO = {  # la introducción en inglés: python fish.py intro en. Las palabras son las de src/capitulo1/intro.js; las pone arte/musica/intro_voces.py
    'vi_pa_pecados': ('2d090a8535794b70bc1a237d2d249b98', '[deep, ominous, resonant, slow, voice from beyond the grave] You led a life full of sin... [solemn, thunderous] and you shall pay for everything you did.'),   # «Demon», de la propia Fish Audio
    'vi_pa_trabajo': ('2d090a8535794b70bc1a237d2d249b98', '[relaxed, casual] No, no, not money. Just work, the usual: Monday to Friday, nine to five, two Saturdays a month.'),
    'vi_ma_pagar': (VOZ['Manny'], '[surprised] Pay? [polite] Hey, wait... [worried] how much money are we talking about?'),
    'vi_ma_sabados': (VOZ['Manny'], '[incredulous] Saturdays and Sundays? [long-break] [deadpan] I thought hell would at least have better benefits.'),
    'vi_ma_descanse': (VOZ['Manny'], '[sighs] So... [deadpan] what happened to "rest in peace"? [long-break] [tired] Or can\'t you get any rest in this place either?'),
    'vi_ma_cuidado': (VOZ['Manny'], '[shouting, angry] Hey! Watch it!')}
ingles = 'en' in sys.argv[2:3]; cap, pedidas = sys.argv[1], set(sys.argv[3 if ingles else 2:]); n = '' if cap == '1' else cap; intro = cap == 'intro'
lista = '' if intro else (raiz/f"docs/VOCES{n and '_'+n.upper()}.md").read_text('utf8'); carpeta = raiz/'juego/arte/videos/voces/en' if intro else raiz/f"voices{'_' if cap == 'videos' else ''}{n}"; carpeta.mkdir(exist_ok=True)
DE = {'ev': 'Manny', 'ti': 'Glottis'}   # por el comienzo del id, solo en el capítulo 1; en los demás, por la sección de la lista
seccion = {i: s.split('\n', 1)[0] for s in re.split(r'^## ', lista, flags=re.M) for i in re.findall(r'`(\w+)\.mp3`', s)}
def quien(i, resto):
    if cap == '1': return DE.get(i.split('_')[0])
    donde = resto if cap == 'videos' else seccion[i]
    return next((q for q in VOZ if (f'**{q}**' in donde if cap == 'videos' else donde.startswith(q+' '))), None)
lineas = {}; voz = {}
for x, i, resto, t in re.findall(r'^- \[(.)\] `(\w+)\.mp3`(.*)\n\n```text\n(.*?)\n```', lista, re.M):
    if (q := quien(i, resto)) and (i in pedidas if pedidas else x == ' '): lineas[i] = t; voz[i] = VOZ[q]
def partes(t): return re.findall(r'(?:\[[^\]]*\]\s*)*[^.!?…]+(?:[.!?…]+[»”"]?|$)', t)
def actuar(es, en):
    """Pasa las indicaciones de la línea en español a la misma oración de la línea en inglés. Si no tienen las mismas oraciones, solo la primera."""
    a, b = partes(es), partes(en); marca = lambda s: ' '.join(re.findall(r'\[[^\]]*\]', s))
    if len(a) != len(b): return f'{marca(a[0]) if a else ""} {en}'.strip()
    return ' '.join(f'{marca(x)} {y.strip()}'.strip() for x, y in zip(a, b))
if intro: lineas = {i: t for i, (_, t) in INTRO.items() if not pedidas or i in pedidas}; voz = {i: v for i, (v, _) in INTRO.items()}; ingles = True
elif ingles:
    carpeta = raiz/f'voices{n}_en'; carpeta.mkdir(exist_ok=True); actuacion = dict(re.findall(r'^- \[.\] `(\w+)\.mp3`.*\n\n```text\n(.*?)\n```', lista, re.M)); lineas = {}; voz = {}
    textos = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"const {{ LINEAS }} = await import({json.dumps((raiz/f'juego/src/capitulo{cap}/textos.js').as_uri())}); process.stdout.write(JSON.stringify(LINEAS))"], capture_output=True, check=True).stdout.decode('utf8'))
    hechas = json.loads((raiz/f'juego/public/voces/voces{n}.json').read_text('utf8')).get('en', {})
    for i, l in textos.items():
        if re.search(r'\w', l['en']) and (i in pedidas if pedidas else hechas.get(i) != l['en']): lineas[i] = A_MANO.get(i) or actuar(actuacion.get(i, ''), l['en']); voz[i] = INGLES[l['quien']]
if falta := pedidas - set(lineas): sys.exit(f'No están en la lista: {falta}')

def generar(i):
    destino = carpeta/f'{i}.mp3'
    if destino.exists(): return
    cuerpo = json.dumps({'text': lineas[i], 'reference_id': voz[i], 'format': 'mp3', 'mp3_bitrate': 128, 'latency': 'normal', 'language': 'en' if ingles else 'es'}).encode()
    for intento in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request('https://api.fish.audio/v1/tts', cuerpo, {'Authorization': 'Bearer '+os.environ['FISH_API_KEY'], 'Content-Type': 'application/json', 'model': MODELO}), timeout=420) as r: audio = r.read()
            if len(audio) < 4000: raise OSError(f'audio vacío ({len(audio)} bytes)')
            destino.write_bytes(audio); return
        except urllib.error.HTTPError as e:
            error = f'{e.code} {e.read()[:200]}'
            if e.code != 429 and e.code < 500: break
        except OSError as e: error = str(e)
        time.sleep(2**intento)
    return f'{i}: {error}'
with ThreadPoolExecutor(A_LA_VEZ) as grupo: errores = [e for e in grupo.map(generar, lineas) if e]
print(len(lineas)-len(errores), 'de', len(lineas), 'en', carpeta.name); print(*errores, sep='\n')
