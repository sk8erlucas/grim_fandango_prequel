# Tráiler de los capítulos 1 y 2

Dos videos con el mismo montaje, uno en español y otro en inglés: 1920 × 1080, 24 cuadros por segundo, 1 minuto 27. La versión en inglés usa las voces en inglés y el juego filmado en inglés. Los videos intermedios no tienen voz en inglés, así que todas las frases salen de los capítulos.

Los terminados están en `itchio/trailer/`, con sus subtítulos `.srt`. Los `.mp4` no van a git por el peso (96 MB cada uno).

## Cómo rehacerlo

Desde `juego/arte/trailer/`, con `npm run dev` andando, Playwright y ffmpeg. `<trabajo>` es cualquier carpeta fuera del repo.

    IDIOMA=es node filmar.mjs <trabajo>/tomas_es <tomas...>    # y lo mismo con en
    node carteles.mjs <trabajo>/carteles
    python montar.py <trabajo>

- `tomas.mjs`: qué se filma y con qué cámara. `PRUEBA=1` saca una hoja de contactos en vez del video.
- `montar.py`: el orden de los planos, los carteles, las voces y los sonidos. La música es la del garaje del capítulo 2; su golpe más fuerte cae en el segundo 52.
- De los videos entre capítulos se usan solo los planos generados (la oficina, la calle, los papeles y la fila), no los provisorios.

## Textos para YouTube

### Español

**Título:** Grim Fandango: La precuela | Tráiler (juego de fans, capítulos 1 y 2)

> Morirse fue la parte fácil. Arriba, Manny intenta entregar un formulario en la única ventanilla de la oficina. Abajo, Glottis pelea con una caldera de mal carácter. Trabajan en el mismo edificio y nunca se van a ver, pero cada puzle que resuelve uno le arregla o le arruina el día al otro.
>
> Aventura gráfica 3D, gratis, para jugar en el navegador. Capítulos 1 y 2, en español y en inglés.
>
> Proyecto de fans, sin fines de lucro. No es un producto oficial ni está afiliado, patrocinado o aprobado por Lucasfilm, Disney o Double Fine. Grim Fandango y sus personajes pertenecen a sus dueños.
>
> Música: «Dark Bar», de softsuicide (Pixabay). Voces generadas con ElevenLabs y Fish Audio. Hay imágenes generadas con IA.

### Inglés

**Título:** Grim Fandango: The Prequel | Trailer (fan game, chapters 1 & 2)

> Dying was the easy part. Upstairs, Manny is trying to hand in a form at the office's only service window. Downstairs, Glottis is wrestling with a bad-tempered boiler. They work in the same building and they will never meet, but every puzzle one of them solves makes or ruins the other's day.
>
> A free 3D graphic adventure you can play in your browser. Chapters 1 and 2, in English and Spanish.
>
> Non-profit fan project. Not an official product, nor affiliated with, sponsored or endorsed by Lucasfilm, Disney or Double Fine. Grim Fandango and its characters belong to their respective owners.
>
> Music: "Dark Bar" by softsuicide (Pixabay). Voices generated with ElevenLabs and Fish Audio. Contains AI-generated images.
