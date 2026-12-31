# AGENTS.md

Guía para agentes de código (Claude, Codex, etc.) que trabajen en este repositorio.

## Qué es

Aventura gráfica 3D para navegador, en español, hecha por fans y sin fines de lucro. Usa Three.js y Vite, y el código está en `juego/`. La historia y el diseño están en `docs/`: empezar por [README.md](README.md), [docs/historia/HISTORIA.md](docs/historia/HISTORIA.md) y [docs/historia/CAPITULO_1.md](docs/historia/CAPITULO_1.md).

## Cómo correrlo

    cd juego
    npm install
    npm run dev      # http://localhost:5173/
    npx vite build   # para comprobar que compila

No hay tests automáticos. Para probar, abrir `capitulo1.html` en el navegador. Con `?intro` se ve el video del comienzo. En desarrollo, `window.__cap1` permite manejar el capítulo desde la consola: `estado`, `ir(quien, x, z)`, `enMano(id)`, `pantalla(id)`, `edificio` y otros.

## Mapa del código

| Archivo | Qué hace |
|---|---|
| `juego/src/capitulo1/main.js` | Estado del capítulo, puntos que se pueden tocar (`PUNTOS`), puzles, cámaras, cambio de personaje, controles |
| `juego/src/capitulo1/edificio.js` | Escenario (pasillo arriba, taller abajo), cámaras fijas por tramo (`SALAS`), objetos animados |
| `juego/src/capitulo1/textos.js` | Todas las líneas de diálogo (`LINEAS`) y la interfaz (`UI`), por id |
| `juego/src/capitulo1/dialogos.js` | Subtítulos, voces, retratos y boca que sigue la voz |
| `juego/src/capitulo1/papeles.js` | Papeles e íconos del inventario, dibujados por código o cargados de `public/inventario/` |
| `juego/src/personajes.js`, `juego/src/adaptador.js` | Carga de personajes. El adaptador viste el esqueleto de Manny con las mallas de Meshy y arma la boca |
| `juego/src/objetos.js` | `cargarObjeto(nombre, { alto })` para los objetos de `public/objetos/` |
| `juego/src/paso.js` | Por dónde se puede caminar: contorno de cada protagonista contra las `cajas` de `SALAS` y camino entre muebles, para los cuatro capítulos. Un mueble nuevo lleva su caja |
| `juego/src/pelicula.js` | Grano y bordes oscuros sobre la imagen |
| `juego/src/dialogos.js`, `juego/src/rendimiento.js` | Diálogos, reparto de sombras y nitidez automática de los capítulos 2 a 4 |
| `juego/video.html`, `juego/src/video.js`, `juego/src/videos.js` | Videos entre capítulos: reproductor, tiempos y subtítulos |
| `juego/cine.html`, `juego/src/cine/` | Estudio que filma los videos provisorios. Solo en desarrollo |
| `juego/index.html`, `juego/src/menu.js` | Menú y créditos |
| `juego/arte/` | Originales y scripts que generan lo de `public/` (ver [juego/arte/LEEME.md](juego/arte/LEEME.md)) |

En el código y en los archivos, Manny es `evaristo` y Glottis es `tizon`.

## Documentos

- `docs/PENDIENTES.md`: lo único que lista lo que falta conseguir (música, objetos, personajes, sonidos y clips). Cuando algo llega y queda puesto, se borra de ahí.
- `docs/historia/`: la historia y el diseño de cada capítulo.
- `docs/videos/`: un guion por video, y `LEEME.md` con cómo se arman.
- El resto de `docs/` son catálogos de lo que ya está en el juego.

## Convenciones

- Código y comentarios en español, en el estilo denso que ya tienen los archivos. Hay que respetar el formato de cada archivo: los finales de línea (algunos usan CRLF) y la indentación.
- Los textos del juego van en **español neutro, sin voseo** ("acércate", no "acercate"). Los documentos de `docs/` sí pueden tener voseo.
- Nunca aparecen los dos protagonistas en el mismo plano (`mostrar()` en `main.js`). Ninguno sabe que el otro existe.
- Los objetivos del HUD dicen la meta, no cómo resolverla.
- Cualquier cambio de diseño del capítulo se anota también en su archivo de `docs/historia/` (`CAPITULO_1.md` a `CAPITULO_4.md`).
- El contenido tiene que ser propio: no se usan archivos, textos, música ni arte del juego original.

## Assets

- **Objetos de Meshy:** la descarga va a la raíz del repo y se agrega a `OBJETOS` en `juego/arte/objetos/objetos.py`. Después, desde `juego/arte/objetos/`:
  `blender -b --factory-startup -P objetos.py -- ../../.. ../../public/objetos <nombre>`
  Lo que se agrega se anota en `docs/ASSETS_MESHY.md`.
- **Objetos de otros autores:** el original va en `juego/arte/descargados/original/`, se adapta con `modelos.py` y se carga con `juego/src/descargados.js`. Autor y licencia se anotan en `docs/ASSETS_DESCARGADOS.md`, en los créditos del menú y en `itchio/PAGINA_ITCHIO.md`.
- **Música:** el original va en `juego/arte/musica/original/` y se prepara con `python temas.py` desde `juego/arte/musica/` (ver `docs/MUSICA.md`).
- **Personajes de Meshy:** `juego/arte/personajes/mallas.py`. Después se agregan a `MALLAS`, en `juego/src/personajes.js`, con su altura y su boca; en las calaveras, la mandíbula entera (`quijada`).
- **Voces:** el usuario deja los mp3 en `juego/arte/voces/es/` con el id de la línea como nombre. Después, desde `juego/arte/voces/`, se corre `python voces.py`. Las de los capítulos 2 a 4 van en `juego/arte/capituloN/voces/es/` y se procesan con `python vocesN.py` desde `juego/arte/capituloN/`. Con la API de Fish Audio las genera `juego/arte/voces/fish.py` (`en` para el inglés); la clave va en `FISH_API_KEY`, nunca en un archivo. Al compilar, `vite.config.js` junta las voces en paquetes (`voces/<idioma>/*.bin`). Una voz se usa solo si su texto en `public/voces/voces.json` coincide con el de `textos.js`: si se cambia una línea, hay que volver a grabarla. Cada línea nueva se agrega a `docs/VOCES.md`, y las que ya están en el juego se marcan con `[x]`.
- **Íconos del inventario:** `public/inventario/<id>.webp`, de 600 × 800 y con fondo transparente. Los originales van en `juego/arte/imagenes/`.
- **Retratos de los subtítulos:** `public/retratos/<quien>.webp`, y el personaje se agrega a `RETRATOS` en `dialogos.js`. Los de personajes con malla de Meshy los saca `node retratos.mjs <nombre>` desde `juego/arte/personajes/`, con `npm run dev` andando.
- **Videos:** hay un guion por video en `docs/videos/`. Los clips del usuario van en `recursos/videos/` (una toma nueva se agrega con `_b`, `_c`… y se usa la última); las voces y la música, en `juego/arte/videos/{voces,musica}/`, y se arman con `python sonido.py <video>` desde `juego/arte/videos/`.
- **Tráiler:** ya está publicado. Se filma el juego y se monta desde `juego/arte/trailer/` (ver `juego/arte/LEEME.md`).
- **Sonidos:** ver `docs/SONIDOS.md` y `juego/src/capitulo1/sonidos.js`. Los que todavía no están grabados se sintetizan con `sonar()` en `main.js`.

Blender 5.3 y ffmpeg se usan desde la línea de comandos. No se borra nada de la raíz que haya dejado el usuario sin preguntar antes. Lo ya procesado se puede mover a `juego/arte/`.

## Git

- Se trabaja sobre `main`. Solo se hace commit o push cuando el usuario lo pide.
- `docs/MIS_TAREAS.md` es la lista de pendientes del usuario: se lee, pero no se reescribe.
