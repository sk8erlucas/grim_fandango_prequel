# Organización de los assets

- `arte/`: originales y generadores. No se incluyen en el juego.
  - `evaristo/`: `.blend`, script y `meshy_original/` (FBX y texturas tal como se descargaron).
  - `nilda/`: `.blend` y script.
  - `musica/`: script que genera la música del menú y la aldea, y el original de la canción del capítulo 1.
- `public/`: lo que carga el juego.
  - `personajes/<nombre>/`: `<nombre>.glb` (esqueleto y animaciones) y `<nombre>.json` (velocidades).
  - `personajes/evaristo/malla/`: modelo y texturas de Manny (`modelo.fbx`, `color.png`, `normal.png`, `roughness.png`, `metallic.png`).
  - `personajes/tizon/malla/`: lo mismo para Glottis, que usa el esqueleto y las animaciones de Manny (ver `TIZON` en `src/personajes.js`).
  - `objetos/<nombre>/`: objetos del escenario, optimizados: `modelo.glb` y las cuatro texturas en `.jpg`. Se cargan con `cargarObjeto` (`src/objetos.js`).
  - `audio/`: `musica.mp3` (menú y aldea) y `capitulo1.mp3`.
  - `video/intro.mp4`: se ve al tocar Jugar, mientras carga el capítulo. Para actualizarlo, reemplazar el archivo.
  - `menu/`: imágenes del menú (ver `docs/IMAGENES.md`).
  - `fuentes/`: Limelight, con su licencia.

Para regenerar, desde la carpeta de cada script:

    blender -b --factory-startup -P evaristo.py -- ../../public/personajes/evaristo
    python musica.py ../../public/audio/musica.mp3
