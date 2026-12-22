# Organización de los assets

- `arte/`: originales y generadores. No se incluyen en el juego.
  - `evaristo/`: `.blend`, script y `meshy_original/` (FBX y texturas tal como se descargaron).
    `evaristo.py` genera el esqueleto y los movimientos (caminar, agacharse, alcanzar, entregar, pensar, susto, hablar), que también usan Glottis y el ventanillero. `traje.py` pinta el traje de gris.
  - `nilda/`: `.blend` y script.
  - `musica/`: `intro.py`, que compone la música original del video de introducción (`intro.mp3`); script que genera la música de la aldea, y los originales de las canciones del menú (`lnplusmusic-jazz-…`) y del capítulo 1 (`cool-jazz`). `softsuicide-dark-bar-7386` es la anterior del capítulo 1 y ya no se usa.
  - `voces/`: originales de ElevenLabs y `voces.py`, que las prepara para el juego (ver `docs/VOCES.md`).
  - `menu/`: original del título.
  - `imagenes/`: originales de los papeles, los forros del inventario y los afiches.
  - `objetos/`: script que optimiza los objetos descargados de Meshy.
  - `personajes/`: `mallas.py`, que optimiza la malla de un personaje descargada de Meshy (`modelo.glb` y texturas `.jpg`).
- `public/`: lo que carga el juego.
  - `personajes/<nombre>/`: `<nombre>.glb` (esqueleto y animaciones) y `<nombre>.json` (velocidades).
  - `personajes/evaristo/malla/`: modelo y texturas de Manny (`modelo.fbx`, `color.png`, `normal.png`, `roughness.png`, `metallic.png`).
  - `personajes/tizon/malla/`, `personajes/ventanillero/malla/` y `personajes/secretaria/malla/`: versión optimizada (`modelo.glb` y texturas `.jpg`, ver `arte/personajes/mallas.py`). Glottis y el ventanillero usan el esqueleto y las animaciones de Manny (ver `TIZON` en `src/personajes.js`).
  - `objetos/<nombre>/`: objetos del escenario, optimizados: `modelo.glb` y las cuatro texturas en `.jpg`. Se cargan con `cargarObjeto` (`src/objetos.js`).
  - `audio/`: `menu.mp3`, `musica.mp3` (aldea) y `capitulo1.mp3`.
  - `retratos/`: caras que acompañan los subtítulos (`<personaje>.webp`).
  - `inventario/`: papeles (`formulario`, `duplicado`) y fondos del inventario (`bolsillo_<personaje>`).
  - `afiches/`: afiches del pasillo.
  - `voces/<idioma>/`: una por línea de diálogo. `voces.json` guarda el texto con que se grabó cada una: si el texto cambia, esa voz se deja de usar.
  - `video/intro.mp4`: el video original, sin tocar. `video/intro_musica.mp4` es una copia con la música de `arte/musica/intro.py` mezclada debajo: es la que se ve al tocar Jugar, mientras carga el capítulo. Para actualizarlo, reemplazar `intro.mp4`, volver a generar la copia (ver abajo) y volver a sacar `menu/fondo.jpg` de su primer cuadro.
  - `menu/`: imágenes del menú (ver `docs/IMAGENES.md`).
  - `fuentes/`: Limelight, con su licencia.

Para regenerar, desde la carpeta de cada script:

    blender -b --factory-startup -P evaristo.py -- ../../public/personajes/evaristo
    blender -b --factory-startup -P traje.py -- ../../public/personajes/evaristo/malla/color.png
    python voces.py
    python musica.py ../../public/audio/musica.mp3
    python intro.py intro.wav   # y después, desde juego/:
    ffmpeg -i public/video/intro.mp4 -i arte/musica/intro.wav -filter_complex "[1:a]volume=-11dB[m];[0:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.95:level=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k -movflags +faststart public/video/intro_musica.mp4
    blender -b --factory-startup -P objetos.py -- ../../.. ../../public/objetos
    blender -b --factory-startup -P mallas.py -- <carpeta de la descarga de Meshy> ../../public/personajes/tizon/malla
