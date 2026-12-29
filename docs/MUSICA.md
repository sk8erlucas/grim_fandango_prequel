# Música para conseguir

`[x]` ya está en el juego · `[ ]` falta conseguirla

Solo falta `video_3_4`: ese video sigue con la música sintetizada.

Los originales van en `juego/arte/musica/original/`. `juego/arte/musica/temas.py` corta cada tema, empalma los bucles y empareja el volumen (`python temas.py [nombre]`). Los de los videos quedan en `juego/arte/videos/musica/` y se mezclan con `sonido.py`.

## La melodía de Glottis

Une los cuatro capítulos. Glottis la tararea en el 2, el auto la ruge en el 3 y se completa en el final del 4. Son cuatro notas:

**La – Mi – Re – Si** (A3, E4, D4, B3; en La menor)

Si el generador acepta un audio de referencia, conviene grabarla con cualquier teclado y subirla. Si no la respeta, sirve igual: el juego ya toca las cuatro notas por su cuenta. En los temas marcados con ♪ es donde más vale la pena insistir.

## Cómo conseguirlas

- **Generadas:** Suno, Udio o ElevenLabs Music. Los prompts están en inglés; se copian enteros. Elegir siempre la opción **instrumental**.
- **De biblioteca:** [Pixabay Music](https://pixabay.com/music/) (de ahí salieron las actuales), [Free Music Archive](https://freemusicarchive.org/) o [Incompetech](https://incompetech.com/). Debajo de cada prompt hay palabras para buscar.
- **Licencia:** tiene que permitir usarla en un juego gratuito publicado en internet. En los generadores, revisar qué permite tu plan. Anotar siempre título, autor y enlace para los créditos.
- **Nada del juego original**, ni versiones ni imitaciones de sus temas.

## Cómo entregarlas

1. MP3 de 192 kbps o más, con el nombre de la lista, en una carpeta `musica` en la raíz del proyecto.
2. Los temas de capítulo van en **bucle**: el final tiene que empalmar con el principio, sin fundido. Se bajan solos cuando alguien habla: quedan unos 17 dB por debajo de la voz (`BAJO_VOZ` en `juego/src/musica.js`) y vuelven despacio.
3. Duración: la que dice cada uno. En bucle, cuanto más largo, menos cansa.

## Temas de capítulo (en bucle)

- [x] `menu.mp3` y `capitulo1.mp3`: ya están.
- [x] `capitulo2.mp3`: «Dark Bar», de softsuicide, en Pixabay.
- [x] `bar.mp3`: «City Lights Saxophone Groove», de StockTune. Suena en la cafetería del capítulo 2.
- [x] `noir.mp3`: «Tears In Minor Keys», de StockTune. Suena en las oficinas y el despacho del capítulo 2. `capitulo2.mp3` queda para el garaje.

- [x] `capitulo3.mp3` ♪: lluvia, faroles y un encargo raro. 2 a 3 minutos. Más oscuro que el 2, sin melodía que distraiga de los puzles.

```text
Slow dark noir jazz, 70 bpm, A minor, muted trumpet far away, upright bass walking slowly, brushed snare like rain on cobblestones, sparse vibraphone, a hint of bandoneon, tense and mysterious, lots of empty space, instrumental, seamless loop
```

  Buscar: *noir jazz, rainy, detective, dark lounge*

- [x] `capitulo4.mp3` ♪: madrugada en un edificio vacío. 2 a 3 minutos. Es el capítulo del silencio: tiene que poder bajarse casi a cero sin que se note.

```text
Very quiet melancholic solo piano with soft nylon guitar, 60 bpm, A minor, nostalgic night in an empty art deco office building, Day of the Dead eve, warm and lonely, a few distant marimba notes, minimal, instrumental, seamless loop
```

  Buscar: *melancholic piano, nostalgic, night, quiet guitar*

## Dentro de los capítulos

- [x] `gramofono_domino.mp3`: capítulo 4. La fiesta de Domino, que suena desde su oficina. 1 minuto, en bucle. Tiene que ser pegadiza y un poco insoportable.

```text
1930s big band swing, overly cheerful, brassy, bragging, fast foxtrot, old gramophone record sound with crackle and narrow frequency range, instrumental, seamless loop
```

  Buscar: *1930s swing, gramophone, charleston, vintage party*

- [x] `radio_garaje.mp3`: capítulo 4. La radio de Glottis. 1 minuto, en bucle.

```text
Cheerful Mexican bolero ranchero played through a tiny old tube radio, trumpets, guitar and guitarron, light static, warm, instrumental, seamless loop
```

  Buscar: *bolero, ranchera instrumental, mariachi, old radio*

- [x] `persecucion.mp3` ♪: capítulo 3. Los diez segundos cuesta abajo. 15 segundos, sin bucle, y termina de golpe.

```text
Frantic big band chase, 200 bpm, screaming trumpets, rolling drums, slapping upright bass, comedic and dangerous, 15 seconds, ends abruptly with a cymbal choke, instrumental
```

- [x] `sproutella.mp3`: cuando aparece algo florecido. 8 segundos, sin bucle.

```text
Eerie beautiful music box with reversed strings and a low cello drone, something lovely that is wrong, 8 seconds, fades into silence, instrumental
```

- [x] `tema_final.mp3` ♪: capítulo 4, última escena y créditos. 2 a 3 minutos, sin bucle. Empieza con la melodía casi tarareada y crece hasta la banda completa.

```text
Emotional finale, begins with a lone whistle and a soft hummed melody in A minor, nylon guitar joins, then trumpets, marimba and full Mexican jazz orchestra, bittersweet turning hopeful, two friends about to meet, warm ending, instrumental
```

  Buscar: *bittersweet, mariachi jazz, hopeful finale*

## Videos entre capítulos

Cada una dura lo mismo que su video. Por ahora suena una versión provisoria, sintetizada por `juego/arte/videos/sonido.py`. En [GUION_VIDEOS.md](GUION_VIDEOS.md) están los prompts con los momentos exactos de cada video, incluida la intro, y dónde dejar los archivos.

- [x] `video_1_2.mp3`: 45 s. La fila eterna.

```text
Playful ticking office waltz, pizzicato strings, typewriter percussion and clarinet, the same phrase repeating and speeding up as months go by, stops on a single desk bell, 45 seconds, instrumental
```

- [x] `video_2_3.mp3`: 50 s. La lista llega a su dueño.

```text
Slow menacing noir, low bass clarinet, upright bass, single piano notes, distant thunder, elegant and threatening, builds to one held muted trumpet note, 50 seconds, instrumental
```

- [ ] `video_3_4.mp3` ♪: 55 s. La caja viaja y pasa un año.

```text
Dark sea atmosphere with low cello and slow ship bell, then turning into a tender nylon guitar and marimba melody with candlelight warmth, 55 seconds, instrumental
```

- [x] `video_final.mp3`: usa los primeros 40 segundos de `tema_final`. No hace falta otra.

## Créditos

Completar al conseguir cada una, para pasarla al menú.

| Archivo | Título | Autor | Enlace y licencia |
|---|---|---|---|
| `capitulo2.mp3` | Dark Bar | softsuicide | Pixabay |
| `bar.mp3` | City Lights Saxophone Groove | StockTune | StockTune |
| `noir.mp3` | Tears In Minor Keys | StockTune | StockTune |
| `video_1_2` | Short Pizzicato Song | freesound_community | Pixabay |
| `capitulo3`, `capitulo4`, `gramofono_domino`, `radio_garaje`, `persecucion`, `sproutella`, `tema_final`, `video_2_3` | **falta anotar** | **falta anotar** | **falta anotar** |
