# Grim Fandango Prequel

Proyecto fan-made: una aventura gráfica 3D para navegador, en español, pensada como **tributo** a *Grim Fandango* (LucasArts, 1998).

> **Tributo sin fines de lucro.** Este es un proyecto de fans, hecho por gusto. No se vende, no tiene publicidad y no acepta donaciones.
> No es un producto oficial ni está afiliado, patrocinado o aprobado por Lucasfilm, Disney, Double Fine ni ningún otro titular de derechos.
> *Grim Fandango*, sus personajes y sus marcas pertenecen a sus respectivos dueños.
> El repositorio no incluye archivos del juego original.

## La idea

Dos personajes trabajan en el mismo edificio, siempre a dos metros de distancia, y nunca llegan a verse. Cada puzle que resuelve uno le arregla o le arruina el día al otro.

- [Historia completa](docs/HISTORIA.md) (contiene spoilers)
- [Diseño del Capítulo 1](docs/CAPITULO_1.md) (contiene las soluciones)
- [Assets del Capítulo 1](docs/ASSETS_MESHY.md)
- [Organización del arte](juego/arte/LEEME.md)

## Estado

Prototipo temprano: un pueblo nocturno para recorrer, con dos personajes originales, cámaras fijas y música. Del Capítulo 1 hay un primer tramo jugable con cajas grises: el cambio entre personajes y los tres primeros puzles.

**Meta de idiomas:** voces y subtítulos en español e inglés. Por ahora hay solo subtítulos en español.

## Cómo probarlo

Hace falta [Node.js](https://nodejs.org/).

    cd juego
    npm install
    npm run dev

- Pueblo: `http://localhost:5173/`
- Capítulo 1: `http://localhost:5173/capitulo1.html` (los controles aparecen en pantalla)

Controles del pueblo:

| Tecla | Acción |
|---|---|
| WASD o flechas | Moverse |
| Shift | Correr |
| E | Saludar |
| C | Cambiar de cámara |
| P | Cambiar de personaje |
| M | Música sí / no |

## Tecnología

[Three.js](https://threejs.org/) y [Vite](https://vite.dev/).

## Créditos

- Modelo 3D y texturas de Evaristo Luna: generados con [Meshy](https://www.meshy.ai/) y adaptados para el juego.
- Los próximos modelos hechos con Meshy se sumarán a esta lista.
