# Grim Fandango - La precuela

Proyecto fan-made: una aventura gráfica 3D para navegador, en español, pensada como **tributo** a *Grim Fandango* (LucasArts, 1998).

> **Tributo sin fines de lucro.** Este es un proyecto de fans, hecho por gusto. No se vende, no tiene publicidad y no acepta donaciones.
> No es un producto oficial ni está afiliado, patrocinado o aprobado por Lucasfilm, Disney, Double Fine ni ningún otro titular de derechos.
> *Grim Fandango*, sus personajes y sus marcas pertenecen a sus respectivos dueños.
> El repositorio no incluye archivos del juego original.

## La idea

Dos personajes trabajan en el mismo edificio, siempre a dos metros de distancia, y nunca llegan a verse. Cada puzle que resuelve uno le arregla o le arruina el día al otro.

- [Historia completa](docs/historia/HISTORIA.md) (contiene spoilers)
- [Diseño de cada capítulo, empezando por el 1](docs/historia/CAPITULO_1.md) (contiene las soluciones)
- [Qué falta conseguir](docs/PENDIENTES.md)
- [Modelos 3D](docs/ASSETS_MESHY.md)
- [Imágenes](docs/IMAGENES.md)
- [Voces](docs/VOCES.md)
- [Sonidos](docs/SONIDOS.md)
- [Videos entre capítulos](docs/videos/LEEME.md)
- [Organización del arte](juego/arte/LEEME.md)

## Estado

Los cuatro capítulos se juegan de principio a fin, con voces y subtítulos en español y en inglés, y videos entre capítulos. Parte de los videos y de los sonidos es provisoria. Se maneja con WASD para caminar, el mouse para mirar y usar cosas, e I para el inventario.

## Cómo probarlo

Hace falta [Node.js](https://nodejs.org/).

    cd juego
    npm install
    npm run dev

Abrí `http://localhost:5173/`. Desde el menú se puede jugar desde el principio, elegir capítulo o ver los créditos. El simulador (la aldea, con el personaje que elijas) sigue en `/simulador.html`.

Controles del simulador:

| Tecla | Acción |
|---|---|
| WASD o flechas | Moverse |
| Shift | Correr |
| E | Saludar |
| C | Cambiar de cámara |
| P | Cambiar de personaje |
| M | Música sí / no |
| Esc | Volver al menú |

## Tecnología

[Three.js](https://threejs.org/) y [Vite](https://vite.dev/).

## Créditos

- Modelos 3D y texturas de Manny, Glottis, el ventanillero y los objetos del escenario: generados con [Meshy](https://www.meshy.ai/) y adaptados para el juego.
- Título, papeles, forros del inventario y afiches: imágenes generadas con IA.
- Voces: generadas con [ElevenLabs](https://elevenlabs.io/).
- Música del menú: "Jazz", de lnplusmusic (Pixabay).
- Música del Capítulo 1: "Cool Jazz", de [aurec](https://pixabay.com/es/users/aurec-54643893/) (Pixabay).
- Sonidos (ambientes, pasos, fuego y aire): [Pixabay](https://pixabay.com/).
- Tipografía del menú: [Limelight](https://fonts.google.com/specimen/Limelight), licencia SIL Open Font.
- Los próximos modelos hechos con Meshy se sumarán a esta lista.
