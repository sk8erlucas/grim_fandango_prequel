# Organización de los assets

- `arte/`: originales y generadores. No se incluyen en el juego.
  - `evaristo/`: `.blend`, script y `meshy_original/` (FBX y texturas tal como se descargaron).
  - `nilda/`: `.blend` y script.
  - `musica/`: script que genera la música de la aldea, y los originales de las canciones del menú (`lnplusmusic-jazz-…`) y del capítulo 1 (`cool-jazz`). `softsuicide-dark-bar-7386` es la anterior del capítulo 1 y ya no se usa.
  - `objetos/`: script que optimiza los objetos descargados de Meshy.
- `public/`: lo que carga el juego.
  - `personajes/<nombre>/`: `<nombre>.glb` (esqueleto y animaciones) y `<nombre>.json` (velocidades).
  - `personajes/evaristo/malla/`: modelo y texturas de Manny (`modelo.fbx`, `color.png`, `normal.png`, `roughness.png`, `metallic.png`).
  - `personajes/tizon/malla/`: lo mismo para Glottis, que usa el esqueleto y las animaciones de Manny (ver `TIZON` en `src/personajes.js`).
  - `objetos/<nombre>/`: objetos del escenario, optimizados: `modelo.glb` y las cuatro texturas en `.jpg`. Se cargan con `cargarObjeto` (`src/objetos.js`).
  - `audio/`: `menu.mp3`, `musica.mp3` (aldea) y `capitulo1.mp3`.
  - `video/intro.mp4`: se ve al tocar Jugar, mientras carga el capítulo. Para actualizarlo, reemplazar el archivo y volver a sacar `menu/fondo.jpg` de su primer cuadro.
  - `menu/`: imágenes del menú (ver `docs/IMAGENES.md`).
  - `fuentes/`: Limelight, con su licencia.

Para regenerar, desde la carpeta de cada script:

    blender -b --factory-startup -P evaristo.py -- ../../public/personajes/evaristo
    python musica.py ../../public/audio/musica.mp3
    blender -b --factory-startup -P objetos.py -- ../../.. ../../public/objetos
