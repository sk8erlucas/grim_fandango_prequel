# Videos: cómo se arman

Un archivo por video. Cada uno tiene qué falta, el libreto, el montaje y los prompts de cada clip.

| Video | Dura | Clips tuyos | Falta |
|---|---|---|---|
| [Intro: Vuelva seco](0_intro.md) | 48 s | ya está en el juego | Nada. El guion por clips queda por si algún día se rehace |
| [Capítulo 1 → 2: Un año de fila](1_cap1_cap2.md) | 48 s | 4 de 7 | 3 clips |
| [Capítulo 2 → 3: Un folleto cambia de manos](2_cap2_cap3.md) | 50 s | 0 de 8 | 8 clips |
| [Capítulo 3 → 4: La caja llega](3_cap3_cap4.md) | 55 s | 0 de 9 | 9 clips y un tema a medida (suena uno provisorio) |
| [Final: La mañana siguiente](4_final.md) | 40 s | 0 de 6 | 6 clips |

Los planos que faltan se ven igual en el juego, en versión provisoria: filmados con el motor. Se pueden reemplazar de a uno.

## Reglas

1. **Manny y Glottis nunca están en el mismo plano**, y ninguno sabe que el otro existe. Pueden verse las consecuencias de uno en el plano del otro.
2. **Cada video repite un objeto** en las dos mitades. Es lo que los une: el papel, el folleto, la media corbata.
3. **A LeMans no se le ve la cara.** Un guante, humo, un cigarro. Nada más.
4. Todos los que mueren en esta historia ya están muertos. Lo que da miedo es **florecer**, y se muestra poco.
5. **Pocas palabras.** Si el plano se entiende sin la línea, sacar la línea.
6. Diálogos en español neutro. Sin carteles escritos por el generador, porque salen mal: los textos se agregan en la edición.

## Lo que enseñaron los primeros clips

- **Los papeles, en blanco.** Si el prompt dice «official form», el generador inventa palabras. Pedir *blank cream paper, no writing, no printed letters*.
- **Decir la ropa de las manos.** En primera persona, si no se aclara *blue-grey suit sleeves*, las mangas salen blancas.
- **La cámara, quieta o en un solo sentido.** Cuando baja y vuelve a subir, los carteles cambian entre la ida y la vuelta.
- **Un clip largo antes que dos cortos.** Dos acciones seguidas del mismo personaje entran en un solo clip de 6 a 8 segundos: hay menos que generar y no cambia la cara en el corte.
- **Personas en time-lapse, no.** Aparecen y desaparecen. Que cambie la luz y la gente quede fuera de cuadro o desenfocada.

## Cómo se genera cada clip

1. **Cuadro inicial.** Generar la imagen con el prompt «Cuadro inicial» (ya trae el estilo común), subiendo la referencia del personaje. También conviene subir la imagen de este documento y pedir: *same composition and camera angle as the reference image*.
2. **Cuadro final.** No generarlo de cero. **Editar el cuadro inicial** ya aprobado con el prompt «Cuadro final». Así no cambian la cara, la ropa ni el lugar.
3. **Video.** Subir los dos cuadros como *first frame* y *last frame*, y pegar «Movimiento» + el **negativo**. Un solo movimiento de cámara por clip.
4. **Voz aparte**, en ElevenLabs. Pedir el video sin diálogo ni música. Si el generador agrega sonido, se borra.
5. **Revisar** antes de seguir: que la cara sea la misma en los dos cuadros, que no haya letras inventadas y que los dedos estén bien.

### Cortes y empalmes

| Qué dice el clip | Qué hacer con los cuadros |
|---|---|
| **Corte** | El clip arranca con una imagen nueva. No se parece a la anterior, y está bien: cambia el lugar o el ángulo |
| **Continúa** | El cuadro inicial es el **último cuadro del clip anterior**, exportado como PNG. No se genera otro. La cámara tiene que estar quieta en el empalme |
| **Mismo ángulo** | Se usa como referencia el cuadro del clip que se nombra, para que el lugar no cambie |
| **Encadenado o fundido** | Se hace en la edición, no en el generador. Genera el clip completo |
| **Corte a negro** | También en la edición: se corta en seco y se deja el negro 1 segundo |

Para exportar el último cuadro de un clip:

    ffmpeg -sseof -0.05 -i intro_5.mp4 -frames:v 1 intro_6_inicial.png

Si tu generador **no acepta cuadro final**, usa solo el inicial y agrega al final del movimiento: *The shot ends with:* seguido del prompt «Cuadro final».

### Para pegar siempre

**Estilo común** (ya está en cada cuadro inicial; sirve si escribes un prompt nuevo):

```text
Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Negativo** (en el video):

```text
text, letters, subtitles, logo, watermark, extra fingers, extra limbs, extra characters, skin, flesh, hair on skulls, blood, gore, face morphing, changing clothes, changing room layout, cuts, camera shake, fast zoom, modern objects, photorealistic humans
```

### Referencias de los personajes

Subirlas siempre. El generador no los conoce: por eso los prompts los describen y no los nombran.

| Personaje | Referencia | Voz en ElevenLabs |
|---|---|---|
| Manny | `juego/public/retratos/evaristo.webp` | la nueva (ver [VOCES.md](../VOCES.md)) |
| Glottis | `juego/public/retratos/tizon.webp` | la nueva (muestra en `recursos/voces_muestra/glottis.mp3`) |
| La Parca | Un cuadro de la intro actual (abajo) | a elegir: grave, ceremoniosa, sin apuro |
| El Callado | `juego/public/retratos/callado.webp` | la que elijas para el capítulo 2: casi un susurro |
| LeMans | No se le ve la cara: solo un guante blanco, humo y un cigarro | [`53ac6dc4ad314fed88aa28732ad9c87d`](https://fish.audio/m/53ac6dc4ad314fed88aa28732ad9c87d) en Fish Audio, «GABRIEL VO», la misma del capítulo 3 |
| Domino | `juego/public/retratos/domino.webp` | No habla |

**Ajustes de voz:** modelo Eleven v3, español, una línea por archivo, en MP3. Todo en español neutro. Lo que va entre corchetes es la actuación y no se lee.

### Tres reglas que no se rompen

1. Manny y Glottis **nunca** en el mismo plano.
2. A LeMans **no se le ve la cara**.
3. **Nada de texto** hecho por el generador. Carteles, sellos y nombres se agregan en la edición.

## Cómo reemplazarlos

**El video entero.** Editarlo en cualquier programa y guardarlo en `juego/public/video/` con el mismo nombre (`cap1_cap2.mp4`, por ejemplo). MP4 H.264, 1280 × 720, 24 cuadros, menos de 15 MB. El juego lo toma solo. Si los tiempos cambian, hay que corregir los subtítulos en `juego/src/videos.js`.

**De a un clip.** Los clips, las voces y la música también se pueden ir dejando sueltos, y el script arma el video con lo que haya:

| Qué | Dónde | Nombre |
|---|---|---|
| Clip | `recursos/videos/` (o `juego/arte/videos/clips/`) | El que dice cada clip: `cap1_cap2_4.mp4`, `cap1_cap2_5a.mp4` |
| Voz | `juego/arte/videos/voces/` | El id de la línea: `v12_gl_arruga.mp3` |
| Música | `juego/arte/videos/musica/` | El del video: `cap1_cap2.mp3` |

    cd juego/arte/videos
    python sonido.py cap1_cap2

Lo recorta a su duración, lo lleva a 1280 × 720 y 24 cuadros, baja la música debajo de las voces y deja el resultado en `juego/public/video/`. Lo que falte queda como está ahora: el plano provisorio, la música provisoria o solo el subtítulo. Necesita Python con NumPy, Node y ffmpeg.

La **intro** no pasa por el script: se edita entera y reemplaza a `intro.mp4`.

**Versiones.** Para probar otra toma no hace falta borrar la anterior: se agrega `_b`, `_c`… después de un guion bajo (`cap1_cap2_1_b.mp4`) y se usa la última. No confundir con `5a` y `5b`, sin guion bajo, que son las dos mitades de un plano partido.

**Duración.** Un clip más largo que su plano se recorta al final. Si tiene que entrar entero, se anota el plano en `enteros`, en `juego/src/videos.js`, y se acelera.

## Cómo están conectados

`/video.html?v=<video>` reproduce un video con sus subtítulos, deja saltarlo (Espacio, Enter o Escape) y sigue con el capítulo siguiente.

| Después de | Video | Estado |
|---|---|---|
| Capítulo 1 | `/video.html?v=cap1_cap2` | Conectado |
| Capítulo 2 | `/video.html?v=cap2_cap3` | Conectado, botón «Seguir» |
| Capítulo 3 | `/video.html?v=cap3_cap4` | Conectado, botón «Seguir» |
| Capítulo 4 | `/video.html?v=final` | Conectado, enlace «Ver la mañana siguiente». Al terminar abre los créditos |

Desde el menú, los capítulos 2 a 4 también empiezan con el video que va antes (`ANTES` en `juego/src/menu.js`).

- `juego/src/videos.js`: duración de cada plano, subtítulos y a dónde sigue. Es lo único que hay que tocar si cambian los tiempos.
- `juego/src/video.js`: el reproductor.
- `juego/src/cine/` y `juego/cine.html`: el estudio que filmó los provisorios. No va en el juego publicado.
- `juego/arte/videos/`: `prueba.mjs` (hoja de contactos), `filmar.mjs` (filma los planos) y `sonido.py` (une planos, música, efectos y voces).

**Nada de manos sueltas.** Una mano en cuadro sale siempre de un personaje entero, acomodado con `acomodar()` (`src/postura.js`), aunque el resto del cuerpo quede afuera o en sombra. El objeto `mano` del capítulo 3 no se usa en los videos: se le ve la manga cortada.

**La cámara** (`revelar` en `src/cine/estudio.js`) promedia 16 muestras por cuadro: de ahí salen el foco, el movimiento barrido y los bordes limpios. Cada plano la ajusta con `s.lente({ abertura, foco, obturador, resplandor, tono, luz })`. Filma a 24 cuadros.

Para volver a filmar un plano, con `npm run dev` andando y Playwright instalado, desde `juego/arte/videos/`:

    GPU=1 node filmar.mjs cap2_cap3 3    # con la placa de video; sin GPU=1 anda igual, pero tarda muchísimo más
    python sonido.py cap1_cap2
