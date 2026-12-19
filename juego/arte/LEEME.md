# Organización de los assets

- `arte/`: originales y generadores. No se incluyen en el juego.
  - `evaristo/`: `.blend`, script y `meshy_original/` (FBX y texturas tal como se descargaron).
  - `nilda/`: `.blend` y script.
  - `musica/`: script que genera la música.
- `public/`: lo que carga el juego.
  - `personajes/<nombre>/`: `<nombre>.glb` (esqueleto y animaciones) y `<nombre>.json` (velocidades).
  - `personajes/evaristo/malla/`: modelo y texturas de Manny (`modelo.fbx`, `color.png`, `normal.png`, `roughness.png`, `metallic.png`).
  - `personajes/tizon/malla/`: lo mismo para Glottis, que usa el esqueleto y las animaciones de Manny (ver `TIZON` en `src/personajes.js`).
  - `audio/`: música.

Para regenerar, desde la carpeta de cada script:

    blender -b --factory-startup -P evaristo.py -- ../../public/personajes/evaristo
    python musica.py ../../public/audio/musica.mp3
