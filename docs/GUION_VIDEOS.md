# Guion de producción de los videos

Todo lo que hay que generar para los cinco videos del juego, partido en **38 clips de 8 segundos o menos**. Cada clip trae el prompt del cuadro inicial, el del cuadro final, el del movimiento, la cámara, las voces, la música y los sonidos.

| Video | Archivo | Clips | Dura |
|---|---|---|---|
| [Intro: Vuelva seco](#intro) | `intro.mp4` | 6 | 48 s |
| [Capítulo 1 → 2: Un año de fila](#cap1_cap2) | `cap1_cap2.mp4` | 9 | 48 s |
| [Capítulo 2 → 3: Un folleto cambia de manos](#cap2_cap3) | `cap2_cap3.mp4` | 8 | 50 s |
| [Capítulo 3 → 4: La caja llega](#cap3_cap4) | `cap3_cap4.mp4` | 9 | 55 s |
| [Final: La mañana siguiente](#final) | `final.mp4` | 6 | 40 s |

La idea de cada video y sus reglas están en [VIDEOS.md](VIDEOS.md). Acá está cómo hacerlos.

**Lo que ya hay.** Los cuatro videos entre capítulos existen en versión provisoria, filmados con el motor del juego. Las imágenes de este documento son sus cuadros: sirven para ver el encuadre y como referencia de composición para el generador. Si la imagen y el prompt no coinciden en un detalle, vale el prompt. Puedes reemplazarlos de a un clip o todos juntos (ver [Cómo reemplazarlos](#cómo-reemplazarlos)).

---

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
| Manny | `juego/public/retratos/evaristo.webp` | `NDcVpQJv7Naa7ZKrqtEk` |
| Glottis | `juego/public/retratos/tizon.webp` | `QQmx4Nv0jTzoEFw0Y993` |
| La Parca | Un cuadro de la intro actual (abajo) | a elegir: grave, ceremoniosa, sin apuro |
| El Callado | `juego/public/retratos/callado.webp` | la que elijas para el capítulo 2: casi un susurro |
| LeMans | No se le ve la cara: solo un guante blanco, humo y un cigarro | a elegir: profunda, cálida, demasiado amable (la misma para el resto del juego) |
| Domino | `juego/public/retratos/domino.webp` | No habla |

**Ajustes de voz:** modelo Eleven v3, español, una línea por archivo, en MP3. Todo en español neutro. Lo que va entre corchetes es la actuación y no se lee.

### Tres reglas que no se rompen

1. Manny y Glottis **nunca** en el mismo plano.
2. A LeMans **no se le ve la cara**.
3. **Nada de texto** hecho por el generador. Carteles, sellos y nombres se agregan en la edición.

---

<a id="intro"></a>

## Intro: Vuelva seco

**`intro.mp4` · 48 segundos · 6 clips**

Manny llega, recibe un formulario seco y lo pierde en la vereda. Termina donde empieza el capítulo 1: «Un auto me salpicó en la puerta».

> **Sobre el diálogo.** La intro que ya está en el juego tiene voces, pero no tengo forma de escucharlas. Los planos de abajo son los de tu video, con sus mismos cortes; **el texto es una propuesta nueva**, escrita para que termine donde empieza el capítulo 1. Si prefieres el diálogo que ya tienes, quédate con él y usa solo los prompts.
>
> Las imágenes son cuadros de la intro actual.

**Música.** Un solo tema para todo el video: `juego/arte/videos/musica/intro.mp3`.

```text
Slow dark noir jazz, 84 bpm, A minor, starts with solo upright bass, brushed snare enters at 0:13, walking bass at 0:16, full stop at 0:27 with one vibraphone note, calm muted trumpet from 0:32, sudden dead stop at 0:42, one last low bass note, 48 seconds, instrumental
```

Si vas a usar el tema que ya elegiste, los tres momentos que hay que respetar son: entrada suave, silencio en 0:27 y corte seco con el charco en 0:42.

**Montaje**

| Clip | Entra en | Dura | Qué se ve | Entra con | Sale con |
|---|---|---|---|---|---|
| 1 | 0:00 | 8 s | La Parca da la bienvenida | Abre desde el menú | Corte |
| 2 | 0:08 | 8 s | ¿Qué deuda? | Corte | Corte |
| 3 | 0:16 | 8 s | Firmado, sellado y seco | Corte | Corte |
| 4 | 0:24 | 8 s | ¿Qué podría salir mal? | Corte | Fundido a negro |
| 5 | 0:32 | 8 s | La calle | Abre de negro | Continúa sin corte en el clip 6 |
| 6 | 0:40 | 8 s | El charco | Continúa del clip 5 | Corte a negro y empieza el capítulo 1 |

### Intro · Clip 1: La Parca da la bienvenida

**Archivo:** `intro_1.mp4` · **Generar:** 8 s · **En el video:** 0:00 a 0:08

- [ ] Clip: `recursos/videos/intro_1.mp4`
- [ ] Voz: `vi_pa_felicitaciones.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/intro_1_inicial.webp) | ![Final](guion_videos/intro_1_final.webp) |

- **Entra:** Abre desde el menú: el primer cuadro **es** la imagen de fondo del menú
- **Sale:** Corte
- **Cámara:** Contrapicado. Avanza despacio hasta la cara. No gira ni sube

**Cuadro inicial**

```text
Low angle medium shot inside a 1930s art deco office with ochre walls, green carved cornice, stamped tin ceiling and green filing cabinets. A very tall figure in a heavy black hooded robe, painted sugar-skull face, holding a long scythe stands slightly right of center, looking down at the camera. Left third of the image dark and empty. Warm lamplight from below. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same office, same character, same light. The camera is now much closer: the painted skull face fills the right half of the frame, leaning down towards the viewer, one hand raised
```

**Movimiento**

```text
The hooded figure leans slowly towards the camera while talking with calm authority, jaw moving, robe swaying a little, the scythe stays still. Slow dolly in from low angle. No cuts. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vi_pa_felicitaciones.mp3` · **La Parca**, en el segundo 0,8: «Felicitaciones, señor Calavera. Se murió. Esa era la parte fácil.»  
  Boca: se ve de frente: hay que sincronizarla.

  ```text
  [grave, ceremonious] Felicitaciones, señor Calavera. [pause] Se murió. [dry] Esa era la parte fácil.
  ```

**Música:** entra un contrabajo solo, muy bajo. Dos notas y silencio.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | old office room tone, slow ceiling fan, distant typewriters |
| 2 s | heavy cloth robe moving, wooden staff creak |

**Ojo:** Si cambias este primer cuadro, hay que cambiar también `juego/public/menu/fondo.jpg`: al tocar Jugar, el menú se funde sobre esa imagen.

### Intro · Clip 2: ¿Qué deuda?

**Archivo:** `intro_2.mp4` · **Generar:** 8 s · **En el video:** 0:08 a 0:16

- [ ] Clip: `recursos/videos/intro_2.mp4`
- [x] Voz: `vi_ma_cuanto.mp3`
- [ ] Voz: `vi_pa_depende.mp3`
- [x] Voz: `vi_ma_deuda.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/intro_2_inicial.webp) | ![Final](guion_videos/intro_2_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Plano general. Se acerca muy poco, sin cambiar de eje

**Cuadro inicial**

```text
Wide shot of the same office. The very tall figure in a heavy black hooded robe, painted sugar-skull face, holding a long scythe stands at the left by a bright window with blinds. A thin skeleton man with a tall white rectangular skull, plain light-grey suit sits on a wooden chair at the right, in front of a desk full of files, green filing cabinets behind him. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same wide shot, slightly closer to both characters. The seated skeleton now holds both palms up in confusion, looking up at the hooded figure
```

**Movimiento**

```text
The seated skeleton asks a question with small tired hand gestures, then opens both palms in disbelief. The hooded figure turns its head slowly down to him. Very slow dolly in. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vi_ma_cuanto.mp3` · **Manny**, en el segundo 1,2: «¿Cuánto papeleo?»  
  Boca: se ve chica: alcanza con que se mueva.

  ```text
  [tired, polite] ¿Cuánto papeleo?
  ```

- `vi_pa_depende.mp3` · **La Parca**, en el segundo 3: «Depende de su deuda.»  
  Boca: casi de perfil.

  ```text
  [flat] Depende de su deuda.
  ```

- `vi_ma_deuda.mp3` · **Manny**, en el segundo 5,2: «¿Qué deuda? Si acabo de llegar.»  
  Boca: se ve chica.

  ```text
  [deadpan] ¿Qué deuda? [pause] Si acabo de llegar.
  ```

**Música:** sigue el contrabajo. Una escobilla entra con «deuda».

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | old office room tone, slow ceiling fan |
| 5 s | wooden chair creaking |

### Intro · Clip 3: Firmado, sellado y seco

**Archivo:** `intro_3.mp4` · **Generar:** 8 s · **En el video:** 0:16 a 0:24

- [ ] Clip: `recursos/videos/intro_3.mp4`
- [ ] Voz: `vi_pa_formulario.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/intro_3_inicial.webp) | ![Final](guion_videos/intro_3_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Fija, a la altura del pecho

**Cuadro inicial**

```text
Frontal medium shot of the very tall figure in a heavy black hooded robe, painted sugar-skull face, holding a long scythe behind a desk, blinds glowing behind it, a messy folder overflowing with paper forms at the right side of the desk, a typewriter at the left. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. The hooded figure now holds a single old paper form towards the camera with a bony hand
```

**Movimiento**

```text
The hooded figure counts slowly on its bony fingers, one, two, three, then takes one paper form from the overflowing folder and offers it to the camera. Camera locked. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vi_pa_formulario.mp3` · **La Parca**, en el segundo 0,6: «Todos llegan debiendo algo. Entregue este formulario: firmado, sellado y, sobre todo, seco.»  
  Boca: de frente: sincronizar. Los tres dedos caen en «firmado», «sellado», «seco».

  ```text
  [bureaucratic, slow] Todos llegan debiendo algo. [pause] Entregue este formulario: firmado, sellado... [leaning in] y, sobre todo, seco.
  ```

**Música:** el contrabajo empieza a caminar.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 5,5 s | single sheet of old paper pulled from a pile |
| todo | old office room tone |

**Ojo:** Que el formulario no tenga letras legibles: crema, con una calavera chica arriba, como `juego/public/inventario/formulario_mojado.webp` pero seco.

### Intro · Clip 4: ¿Qué podría salir mal?

**Archivo:** `intro_4.mp4` · **Generar:** 8 s · **En el video:** 0:24 a 0:32

- [ ] Clip: `recursos/videos/intro_4.mp4`
- [x] Voz: `vi_ma_seco.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/intro_4_inicial.webp) | ![Final](guion_videos/intro_4_final.webp) |

- **Entra:** Corte. Es el mismo ángulo del clip 2: usa **el cuadro final del clip 2** como referencia
- **Sale:** Fundido a negro (medio segundo, en la edición)
- **Cámara:** Avanza hacia Manny y lo deja solo en el cuadro

**Cuadro inicial**

```text
Same angle as clip 2, a bit closer. The thin skeleton man with a tall white rectangular skull, plain light-grey suit sits holding a cream paper form with both hands, looking at it. The very tall figure in a heavy black hooded robe, painted sugar-skull face, holding a long scythe is a dark shape in the left foreground. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame, closer to the seated skeleton. He has one hand on his chin, the other holding the paper, looking straight ahead, unconvinced
```

**Movimiento**

```text
The seated skeleton reads the paper, brings one hand to his chin, thinks, and slowly looks up. The hooded figure walks out of frame on the left. Slow dolly in on the seated skeleton. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vi_ma_seco.mp3` · **Manny**, en el segundo 3,4: «Seco. ¿Qué podría salir mal?»  
  Boca: de tres cuartos: sincronizar.

  ```text
  [thoughtful] Seco. [long pause, deadpan] ¿Qué podría salir mal?
  ```

**Música:** la música se calla antes de la línea. Una sola nota de vibráfono después.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,5 s | heavy robe and staff walking away on carpet |
| 7,5 s | low thunder far away, starts before the picture goes black |

**Ojo:** El trueno se adelanta al corte: es lo que une la oficina con la calle.

### Intro · Clip 5: La calle

**Archivo:** `intro_5.mp4` · **Generar:** 8 s · **En el video:** 0:32 a 0:40

- [ ] Clip: `recursos/videos/intro_5.mp4`
- [x] Voz: `vi_ma_impecable.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/intro_5_inicial.webp) | ![Final](guion_videos/intro_5_final.webp) |

- **Entra:** Abre de negro
- **Sale:** **Continúa sin corte** en el clip 6
- **Cámara:** Fija. No se mueve nada: hace falta para que el clip 6 empalme

**Cuadro inicial**

```text
Wide shot of a rainy street at dusk, monumental stone art deco building with a large golden arched entrance and revolving door at the left, wall lanterns lit, wet cobblestones with reflections, a big dark puddle in the foreground by the curb. The thin skeleton man with a tall white rectangular skull, black hollow eyes, blue-grey double-breasted suit and black bow tie stands small in front of the door holding a cream paper form. Blank facade without any sign or lettering. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same wide shot. The skeleton stands at the edge of the curb, form under his arm, looking at the building. Two tiny headlights are visible far away at the end of the street on the right
```

**Movimiento**

```text
The skeleton walks out of the shadow to the curb, carefully shakes one drop of water off the paper form and tucks it under his arm, proud. Rain falls lightly. At the end two small headlights appear far away. Camera locked on a tripod. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vi_ma_impecable.mp3` · **Manny**, en el segundo 4,2: «Impecable.»  
  Boca: se ve lejos.

  ```text
  [satisfied, quiet] Impecable.
  ```

**Música:** entra la trompeta con sordina, tranquila, casi alegre.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | steady light rain on cobblestones, distant city at night |
| 1–4 s | leather shoes walking on wet stone |
| 6,5 s | car engine approaching from far away |

**Ojo:** El edificio de la intro actual dice «LE MAN…» en el arco. Conviene sacarlo: LeMans todavía no existe para el jugador.

### Intro · Clip 6: El charco

**Archivo:** `intro_6.mp4` · **Generar:** 8 s · **En el video:** 0:40 a 0:48

- [ ] Clip: `recursos/videos/intro_6.mp4`
- [x] Voz: `vi_ma_todo.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/intro_6_inicial.webp) | ![Final](guion_videos/intro_6_final.webp) |

- **Entra:** **Continúa del clip 5**: el cuadro inicial es su último cuadro, exportado tal cual
- **Sale:** Corte a negro y empieza el capítulo 1
- **Cámara:** Fija, idéntica a la del clip 5

**Cuadro inicial**

```text
Use the last frame of clip 5, exported as an image. Do not generate a new one
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same wide shot, empty street again. The skeleton is completely soaked, suit dripping, holding up the wrinkled wet paper form by one corner. Ripples in the puddle
```

**Movimiento**

```text
A black 1930s car speeds from the background to the foreground, hits the puddle and throws a huge wave of water over the skeleton, then exits frame at the bottom right. The skeleton stands frozen, dripping, then lifts the ruined form by one corner. Camera locked on a tripod. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vi_ma_todo.mp3` · **Manny**, en el segundo 5,6: «Todo. Podía salir mal todo.»  
  Boca: se ve lejos.

  ```text
  [flat, dripping] Todo. [pause] Podía salir mal todo.
  ```

**Música:** la trompeta se corta en seco con el agua. Después, solo una nota de contrabajo.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0–2 s | vintage car speeding closer on wet cobblestones, doppler pass |
| 2,2 s | huge water splash hitting a person |
| 3–8 s | dripping water, light rain |
| 7,6 s | one comic trombone-like low bass note |

**Ojo:** El auto cruza **antes de los 2,5 s**: si llega más tarde, no queda tiempo para la línea.

---

<a id="cap1_cap2"></a>

## Capítulo 1 → 2: Un año de fila

**`cap1_cap2.mp4` · 48 segundos · 9 clips**

Manny hace fila un año arriba; abajo Glottis asciende. Los une el papel que no se rompe.

**Música.** Un solo tema para todo el video: `juego/arte/videos/musica/cap1_cap2.mp3`.

```text
Playful ticking office waltz, 100 bpm, A minor, silence for the first 8 seconds, then pizzicato strings, typewriter percussion and clarinet, speeding up from 0:15 to 0:23, warm nylon guitar from 0:23, small pause at 0:36, full ensemble from 0:38, ends abruptly on a single desk bell at 0:47, 48 seconds, instrumental
```

**Montaje**

| Clip | Entra en | Dura | Qué se ve | Entra con | Sale con |
|---|---|---|---|---|---|
| 1 | 0:00 | 8 s | La deuda no se termina | Abre de negro | Corte |
| 2 | 0:08 | 7 s | La fila | Corte | Corte |
| 3 | 0:15 | 8 s | Un año en siete segundos | Corte | Corte |
| 4 | 0:23 | 7 s | Ni una arruga | Corte | Corte |
| 5A | 0:30 | 3 s | La gorra | Corte | Corte |
| 5B | 0:33 | 3 s | Sale a ver su vehículo | Corte | Corte |
| 6A | 0:36 | 2 s | El tornillo | Corte | Corte |
| 6B | 0:38 | 3 s | Tiene tres | Corte | Corte |
| 7 | 0:41 | 7 s | El escritorio | Corte | Corte a negro con la campanita |

### Capítulo 1 → 2 · Clip 1: La deuda no se termina

**Archivo:** `cap1_cap2_1.mp4` · **Generar:** 8 s · **En el video:** 0:00 a 0:08

- [x] Clip: `recursos/videos/cap1_cap2_1.mp4`
- [x] Voz: `v12_ma_morirse.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_1_inicial.webp) | ![Final](guion_videos/cap1_cap2_1_final.webp) |

- **Entra:** Abre de negro
- **Sale:** Corte
- **Cámara:** Fija, cenital

**Cuadro inicial**

```text
Top-down close-up of two thin white skeleton hands in blue-grey suit sleeves with white cuffs holding an open cardboard folder, a stack of identical cream paper sheets inside, dark star-patterned art deco floor far below, warm desk lamp light from the left. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same top-down frame. The folder is almost empty, one last sheet left. The floor is covered with dozens of identical sheets
```

**Movimiento**

```text
Paper sheets slide out of the folder one by one, float down swaying and land on the floor. The hands stay almost still and tremble slightly. Camera locked, top-down. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v12_ma_morirse.mp3` · **Manny**, en el segundo 2,2: «Pensé que lo peor de morirse era la parte de morirse.»  
  Boca: no se ve.

  ```text
  [tired sigh] Pensé que lo peor de morirse... [deadpan] era la parte de morirse.
  ```

**Música:** todavía no hay. Solo papel.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | single paper sheets sliding and falling, one every half second |
| todo | large empty hall room tone |

**Ojo:** El sello rojo «DEUDA» se agrega en la edición: el generador lo escribe mal.

### Capítulo 1 → 2 · Clip 2: La fila

**Archivo:** `cap1_cap2_2.mp4` · **Generar:** 7 s · **En el video:** 0:08 a 0:15

- [x] Clip: `recursos/videos/cap1_cap2_2.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_2_inicial.webp) | ![Final](guion_videos/cap1_cap2_2_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Retrocede y sube despacio (grúa). Termina arriba y lejos

**Cuadro inicial**

```text
Over-the-shoulder shot from behind a thin skeleton man with a tall white rectangular skull, black hollow eyes, blue-grey double-breasted suit and black bow tie standing in a vast 1930s art deco government hall with black columns, gold and green Mesoamerican frieze, star-patterned dark floor, tall windows, an endless queue of skeleton people in worn 1930s coats and hats seen from behind in front of him. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same hall seen from higher and farther back. The queue goes on for hundreds of meters until a tiny glowing ticket window at the vanishing point. The skeleton in the blue-grey suit is small, last in line
```

**Movimiento**

```text
He slowly raises his head from the papers and sees the queue. The camera pulls back and rises, revealing how absurdly long the queue is. People shift their weight. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** entra el vals de oficina: pizzicato, máquina de escribir y clarinete.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | murmur of a waiting crowd in a huge marble hall |
| desde 2 s | big wall clock ticking |

### Capítulo 1 → 2 · Clip 3: Un año en siete segundos

**Archivo:** `cap1_cap2_3.mp4` · **Generar:** 8 s · **En el video:** 0:15 a 0:23

- [x] Clip: `recursos/videos/cap1_cap2_3.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_3_inicial.webp) | ![Final](guion_videos/cap1_cap2_3_final.webp) |

- **Entra:** Corte
- **Sale:** Corte. **Bucle**: el cuadro final es casi igual al inicial
- **Cámara:** Fija. Todo lo que se mueve es la luz

**Cuadro inicial**

```text
Side view of the same queue in the same hall, daylight from the tall windows at the left. The thin skeleton man with a tall white rectangular skull, black hollow eyes, blue-grey double-breasted suit and black bow tie in the middle, upright, between an old lady in a purple shawl and an old skeleton in a brown coat with a hat. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Exactly the same frame at night, blue moonlight. The skeleton in the suit leans sideways, exhausted. The old skeleton with the hat is covered with cobwebs from his hat to his shoulders
```

**Movimiento**

```text
Time-lapse of a whole year: daylight and moonlight sweep across the hall again and again, faster and faster, shadows spin on the floor. The people stay in their places and jitter from pose to pose, cobwebs grow on the old man. Camera locked. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** el vals se acelera medio tono con cada mes.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | clock ticking that accelerates |
| todo | rubber stamp hits, more and more frequent, twelve in total |

**Ojo:** Si el generador no logra el time-lapse, genera el clip normal a la luz del día y otro de noche, y altérnalos en la edición cada vez más rápido.

### Capítulo 1 → 2 · Clip 4: Ni una arruga

**Archivo:** `cap1_cap2_4.mp4` · **Generar:** 7 s · **En el video:** 0:23 a 0:30

- [ ] Clip: `recursos/videos/cap1_cap2_4.mp4`
- [x] Voz: `v12_gl_arruga.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_4_inicial.webp) | ![Final](guion_videos/cap1_cap2_4_final.webp) |

- **Entra:** Corte (cambia de mundo: abajo, naranja)
- **Sale:** Corte
- **Cámara:** Avanza en diagonal, de Glottis al papel

**Cuadro inicial**

```text
Dark basement boiler room with orange fire glow. The huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers seen from behind, lovingly polishing a giant round riveted iron boiler with a rag. Copper pipes at the right. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same basement. Close-up of a copper pipe with a cream official paper form wrapped tightly around it as a patch, perfectly smooth, small wisps of steam around it. The orange shape of the demon is out of focus at the left edge
```

**Movimiento**

```text
The demon polishes the boiler in small circles, swaying happily. The camera moves past him towards the pipe on the right until the paper form fills the frame. Steam puffs softly. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v12_gl_arruga.mp3` · **Glottis**, en el segundo 3,4: «Un año, y ni una arruga. Ojalá yo.»  
  Boca: está de espaldas o fuera de cuadro.

  ```text
  [tender, admiring] Un año... y ni una arruga. [wistful] Ojalá yo.
  ```

**Música:** el mismo vals, ahora en guitarra.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | large coal boiler, low rumbling fire |
| 0–6 s | rag rubbing on metal in circles |
| 4,4 s | short soft steam hiss |

**Ojo:** El papel es el **mismo formulario** de la intro y del capítulo 1.

### Capítulo 1 → 2 · Clip 5A: La gorra

**Archivo:** `cap1_cap2_5a.mp4` · **Generar:** 4 s · **Usar:** 3 s · **En el video:** 0:30 a 0:33

- [ ] Clip: `recursos/videos/cap1_cap2_5a.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_5a_inicial.webp) | ![Final](guion_videos/cap1_cap2_5a_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Casi fija

**Cuadro inicial**

```text
Medium close-up of the huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers in a concrete garage, looking with crossed eyes at a ridiculously small black chauffeur cap that he holds between two fingers in front of his nose. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. The tiny cap sits on top of his head between his ears. He grins with all his teeth, eyes looking up at it
```

**Movimiento**

```text
He lifts the tiny cap with great care, places it on his head and holds his breath so it does not fall. Then he smiles. Camera locked, very slight dolly in. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** el vals sigue, más juguetón.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 1,7 s | soft pat on a felt hat |
| todo | concrete garage room tone, water drip |

**Ojo:** En la edición se usan 3 s.

### Capítulo 1 → 2 · Clip 5B: Sale a ver su vehículo

**Archivo:** `cap1_cap2_5b.mp4` · **Generar:** 4 s · **Usar:** 3 s · **En el video:** 0:33 a 0:36

- [ ] Clip: `recursos/videos/cap1_cap2_5b.mp4`
- [x] Voz: `v12_gl_ruedas.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_5b_inicial.webp) | ![Final](guion_videos/cap1_cap2_5b_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Lo sigue de atrás y se va quedando

**Cuadro inicial**

```text
The huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers seen from behind wearing the tiny chauffeur cap, in a long concrete garage with a dark red 1930s limousine parked at the right, an open door full of white light far ahead. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same garage, he is farther away, a dark silhouette in front of the bright door
```

**Movimiento**

```text
He walks away from the camera towards the light with heavy, excited steps, the cap wobbling. The camera follows behind him and slows down, letting him go. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v12_gl_ruedas.mp3` · **Glottis**, en el segundo 0,2: «¿Con ruedas? ¿Mío?»  
  Boca: está de espaldas.

  ```text
  [hopeful whisper] ¿Con ruedas? [voice breaking with joy] ¿Mío?
  ```

**Música:** sube una trompeta con la melodía de Glottis.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | heavy boots walking on concrete, echo |

**Ojo:** En la edición se usan 3 s. Cruza el corte con la voz.

### Capítulo 1 → 2 · Clip 6A: El tornillo

**Archivo:** `cap1_cap2_6a.mp4` · **Generar:** 4 s · **Usar:** 2 s · **En el video:** 0:36 a 0:38

- [ ] Clip: `recursos/videos/cap1_cap2_6a.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_6a_inicial.webp) | ![Final](guion_videos/cap1_cap2_6a_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Baja de golpe hasta el piso

**Cuadro inicial**

```text
Wide shot of a rusty old cargo tricycle with a wooden box, alone under a single spotlight in a dark concrete garage. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Extreme low angle close-up of the floor: one small brass screw lying next to the front wheel of the same tricycle
```

**Movimiento**

```text
A small brass screw falls from the tricycle, bounces twice on the floor and rolls to a stop. The camera drops quickly from the tricycle to the screw. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** silencio: la música espera.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,9 s | small metal screw dropping on concrete, three bounces |

**Ojo:** En la edición se usan 2 s. Empieza el tornillo enseguida.

### Capítulo 1 → 2 · Clip 6B: Tiene tres

**Archivo:** `cap1_cap2_6b.mp4` · **Generar:** 4 s · **Usar:** 3 s · **En el video:** 0:38 a 0:41

- [ ] Clip: `recursos/videos/cap1_cap2_6b.mp4`
- [x] Voz: `v12_gl_tres.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_6b_inicial.webp) | ![Final](guion_videos/cap1_cap2_6b_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Avanza apenas

**Cuadro inicial**

```text
Medium shot of the huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers with the tiny chauffeur cap standing behind the same rusty tricycle, hands on his cheeks, in love. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. He is hugging the whole tricycle with both arms, cheek against the seat, eyes closed
```

**Movimiento**

```text
He bends down and hugs the tricycle, rocking it gently from side to side. The tricycle squeaks. Camera moves slightly closer. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v12_gl_tres.mp3` · **Glottis**, en el segundo 0,2: «Tiene tres. ¡Una más que una moto!»  
  Boca: se ve de frente: sincronizar.

  ```text
  [counting, amazed] Tiene tres. [bursting with joy] ¡Una más que una moto!
  ```

**Música:** vuelve el vals con todo.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,8 s | rusty metal squeaking gently |

**Ojo:** En la edición se usan 3 s.

### Capítulo 1 → 2 · Clip 7: El escritorio

**Archivo:** `cap1_cap2_7.mp4` · **Generar:** 7 s · **En el video:** 0:41 a 0:48

- [ ] Clip: `recursos/videos/cap1_cap2_7.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap1_cap2_7_inicial.webp) | ![Final](guion_videos/cap1_cap2_7_final.webp) |

- **Entra:** Corte (vuelve arriba, frío)
- **Sale:** **Corte a negro con la campanita**
- **Cámara:** Retrocede y sube, larguísima. Es el chiste: tiene que tardar

**Cuadro inicial**

```text
Three-quarter back view of a thin skeleton man with a tall white rectangular skull, black hollow eyes, blue-grey double-breasted suit and black bow tie sitting at a ridiculously small wooden desk that faces a blank wall, knees almost at his chest, a brass desk bell in front of him, dark hall. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. High and very far wide shot of the same hall: hundreds of identical tiny desks in perfect rows, all empty except his, lit by one small lamp against the wall
```

**Movimiento**

```text
He straightens his jacket and slowly reaches for the bell. The camera pulls back and rises a long way, revealing row after row of identical empty desks. He taps the bell at the very end. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** el vals llega a su última nota y **se corta con la campanita**.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,2 s | small wooden chair creak |
| 5,9 s | one bright hotel desk bell ding |
| después | two seconds of silence |

---

<a id="cap2_cap3"></a>

## Capítulo 2 → 3: Un folleto cambia de manos

**`cap2_cap3.mp4` · 50 segundos · 8 clips**

El folleto viaja de la mesa a la rodilla de LeMans, y de ahí a los faros detrás de Manny. En el medio, el único respiro es Glottis.

**Música.** Un solo tema para todo el video: `juego/arte/videos/musica/cap2_cap3.mp3`.

```text
Slow menacing noir, 60 bpm, A minor, silence for the first 6 seconds, low bass clarinet and upright bass, distant muted trumpet at 0:12, single vibraphone notes fading out completely by 0:29, tender nylon guitar melody from 0:30, joyful small jazz band from 0:37 to 0:43, then only one long held muted trumpet note until 0:50, hard cut, instrumental
```

**Montaje**

| Clip | Entra en | Dura | Qué se ve | Entra con | Sale con |
|---|---|---|---|---|---|
| 1 | 0:00 | 6 s | El folleto | Abre de negro | Corte |
| 2 | 0:06 | 6 s | El auto que espera | Corte | Corte |
| 3 | 0:12 | 6 s | Tres dedos | Corte | Corte |
| 4 | 0:18 | 6 s | Un hombre con suerte | Corte | Corte |
| 5 | 0:24 | 6 s | El escarabajo | Corte | Corte |
| 6 | 0:30 | 7 s | Le falta un auto alrededor | Corte | Corte |
| 7 | 0:37 | 6 s | Feliz bajo la lluvia | Corte | Corte |
| 8 | 0:43 | 7 s | Dos faros | Corte | Corte a negro antes de que se dé vuelta |

### Capítulo 2 → 3 · Clip 1: El folleto

**Archivo:** `cap2_cap3_1.mp4` · **Generar:** 6 s · **En el video:** 0:00 a 0:06

- [ ] Clip: `recursos/videos/cap2_cap3_1.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_1_inicial.webp) | ![Final](guion_videos/cap2_cap3_1_final.webp) |

- **Entra:** Abre de negro
- **Sale:** Corte
- **Cámara:** Fija, desde arriba

**Cuadro inicial**

```text
High angle close-up of a round café table at night in a closed bar, small white lamp, an empty coffee cup, a green and orange travel brochure with a sun drawing. A bony hand with a heavy gold ring and a dark coat sleeve rests on it. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same table. The brochure is folded in a small square, held between two bony fingers, the hand is leaving the frame at the right
```

**Movimiento**

```text
The bony hand folds the brochure in half, then again, pressing each fold slowly with one finger, then takes it away. Camera locked. Neon light flickers. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** todavía no hay.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | buzzing neon sign in an empty bar |
| 1,1 s y 2,4 s | thick paper folded slowly, close microphone |
| 4,5 s | paper sliding on a table |

**Ojo:** Es el folleto que dice «Calavera»: el nombre se agrega en la edición.

### Capítulo 2 → 3 · Clip 2: El auto que espera

**Archivo:** `cap2_cap3_2.mp4` · **Generar:** 6 s · **En el video:** 0:06 a 0:12

- [ ] Clip: `recursos/videos/cap2_cap3_2.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_2_inicial.webp) | ![Final](guion_videos/cap2_cap3_2_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Travelling lateral, a su paso

**Cuadro inicial**

```text
Side view of a broad-shouldered silent skeleton in a long dark grey coat, black scarf covering his jaw and a bowler hat walking on a rainy cobblestone street at night, flower cart with striped awning and warm windows behind him, the front of a black 1930s limousine at the left edge. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same street. He stops next to the rear door of an endless black limousine with its headlights on, its hood fills the left half of the frame
```

**Movimiento**

```text
He walks at a steady pace without looking around while the rain starts to fall. The camera tracks sideways with him until the enormous black limousine enters the frame and he stops. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** entra el contrabajo, lento, con cello grave.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | rain on cobblestones |
| 0–5 s | slow heavy footsteps on wet stone |
| todo | big idle car engine, getting closer |

### Capítulo 2 → 3 · Clip 3: Tres dedos

**Archivo:** `cap2_cap3_3.mp4` · **Generar:** 6 s · **En el video:** 0:12 a 0:18

- [ ] Clip: `recursos/videos/cap2_cap3_3.mp4`
- [ ] Voz: `v23_le_vendio.mp3`
- [x] Voz: `v23_ca_pared.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_3_inicial.webp) | ![Final](guion_videos/cap2_cap3_3_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Avanza hacia la ranura. **Adentro no se ve a nadie**

**Cuadro inicial**

```text
Close-up of the rear side window of a black 1930s limousine in the rain, closed, rain drops on polished black metal, street lights reflected on the glass. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same window lowered by just a few centimeters, thick cigar smoke pouring out of the gap, red interior glow. Nobody visible inside
```

**Movimiento**

```text
The window lowers a few centimeters and cigar smoke comes out. A bony hand passes a folded brochure through the gap; a white glove takes it from inside. The camera moves slowly closer to the gap. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v23_le_vendio.mp3` · **LeMans**, en el segundo 0,8: «¿Y vendió el bastón?»  
  Boca: no se ve nunca.

  ```text
  [deep, warm, unhurried] ¿Y vendió el bastón?
  ```

- `v23_ca_pared.mp3` · **El Callado**, en el segundo 3,5: «Rompió una pared.»  
  Boca: fuera de cuadro.

  ```text
  [almost a whisper] Rompió una pared.
  ```

**Música:** trompeta con sordina, muy lejos.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,2 s | electric car window lowering, old mechanism |
| todo | rain on a car roof, idle engine |

### Capítulo 2 → 3 · Clip 4: Un hombre con suerte

**Archivo:** `cap2_cap3_4.mp4` · **Generar:** 6 s · **En el video:** 0:18 a 0:24

- [ ] Clip: `recursos/videos/cap2_cap3_4.mp4`
- [ ] Voz: `v23_le_suerte.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_4_inicial.webp) | ![Final](guion_videos/cap2_cap3_4_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Baja del guante al brote

**Cuadro inicial**

```text
Dark luxurious car interior, red leather, a white-gloved hand smoothing a green travel brochure on a knee in black trousers, a small clay pot with one pale green sprout and a white flower beside it, everything else in black shadow. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same interior, closer to the clay pot: the small pale flower fills the center of the frame, beautiful and slightly unsettling, the glove out of focus at the left
```

**Movimiento**

```text
The gloved hand smooths the brochure twice. The camera drifts from the glove to the little flower, which opens slightly. Cigar smoke crosses the light. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v23_le_suerte.mp3` · **LeMans**, en el segundo 1: «Un hombre con suerte. Hay que darle trabajo antes de que se dé cuenta.»  
  Boca: no se ve: **la cara nunca aparece**.

  ```text
  [amused, kind] Un hombre con suerte. [pause, colder] Hay que darle trabajo... antes de que se dé cuenta.
  ```

**Música:** un acorde de vibráfono que no resuelve.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,5 s y 2 s | leather glove smoothing paper |
| todo | muffled rain heard from inside a car |

### Capítulo 2 → 3 · Clip 5: El escarabajo

**Archivo:** `cap2_cap3_5.mp4` · **Generar:** 6 s · **En el video:** 0:24 a 0:30

- [ ] Clip: `recursos/videos/cap2_cap3_5.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_5_inicial.webp) | ![Final](guion_videos/cap2_cap3_5_final.webp) |

- **Entra:** Corte
- **Sale:** Corte. Un segundo entero de silencio antes
- **Cámara:** Fija, muy cerca. **No mostrar nada más**

**Cuadro inicial**

```text
Macro shot of a small wind-up beetle made of carved white bone with a brass key on its back, walking on dark red velvet, black background. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same macro shot. The beetle is frozen. One single perfect white flower grows from its back
```

**Movimiento**

```text
The wind-up beetle walks slower and slower and stops. A thin green stem grows from its back and one white flower opens. Camera locked, extremely close. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** se apaga nota por nota.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0–4 s | small wind-up toy ticking, slowing down until it stops |
| 5 s | tiny organic crackle |
| 5,3 s | silence |

**Ojo:** Es lo único que da miedo de todo el juego. Si queda exagerado, menos.

### Capítulo 2 → 3 · Clip 6: Le falta un auto alrededor

**Archivo:** `cap2_cap3_6.mp4` · **Generar:** 7 s · **En el video:** 0:30 a 0:37

- [ ] Clip: `recursos/videos/cap2_cap3_6.mp4`
- [x] Voz: `v23_gl_auto.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_6_inicial.webp) | ![Final](guion_videos/cap2_cap3_6_final.webp) |

- **Entra:** Corte (vuelve el calor)
- **Sale:** Corte
- **Cámara:** Retrocede con el dibujo y corre hacia la derecha

**Cuadro inicial**

```text
Concrete garage at night, one hanging green lamp. The huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers from behind, close, starting to draw the tail fin of a car with white chalk on the wall. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Very wide shot of the same wall completely covered with one impossibly long chalk car with six wheels, flames and eight exhaust pipes. The demon is small at the far right corner, where the wall ends, chalk in hand, turning to the camera
```

**Movimiento**

```text
He walks along the wall drawing a car that never ends, humming. The camera pulls back to keep the drawing in frame, and it keeps growing until he bumps into the corner. He turns around, thoughtful. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v23_gl_auto.mp3` · **Glottis**, en el segundo 4,3: «Le falta un auto alrededor.»  
  Boca: se ve chica, dándose vuelta.

  ```text
  [thinking hard] Mmm... [very serious] Le falta un auto alrededor.
  ```

**Música:** la melodía de Glottis (La, Mi, Re, Si) en guitarra; él la tararea.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | chalk drawing long lines on a concrete wall |
| 0–4 s | deep friendly voice humming |

**Ojo:** Si el dibujo se deforma, genera el cuadro final primero y pide el clip **al revés** (de final a inicial); después lo inviertes en la edición.

### Capítulo 2 → 3 · Clip 7: Feliz bajo la lluvia

**Archivo:** `cap2_cap3_7.mp4` · **Generar:** 6 s · **En el video:** 0:37 a 0:43

- [ ] Clip: `recursos/videos/cap2_cap3_7.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_7_inicial.webp) | ![Final](guion_videos/cap2_cap3_7_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Contrapicado. Gira para seguirlo cuando pasa

**Cuadro inicial**

```text
Low angle of the huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers walking up a steep wet cobblestone street at night in the rain, a brass carburetor under his left arm and a wooden cane in his right hand, colorful paper garlands above, yellow street lamps. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same low angle. He has passed the camera and is seen from three-quarter back, walking away uphill, swinging the cane like a dancer
```

**Movimiento**

```text
He walks uphill splashing in the puddles on purpose, swinging the cane, mouth open humming with joy. The camera stays low and pans to follow him as he passes. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** la misma melodía, con banda completa y más rápida.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | rain on cobblestones |
| cada 0,6 s | heavy happy footsteps splashing in puddles |
| todo | deep voice humming a four-note tune |

### Capítulo 2 → 3 · Clip 8: Dos faros

**Archivo:** `cap2_cap3_8.mp4` · **Generar:** 7 s · **En el video:** 0:43 a 0:50

- [ ] Clip: `recursos/videos/cap2_cap3_8.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap2_cap3_8_inicial.webp) | ![Final](guion_videos/cap2_cap3_8_final.webp) |

- **Entra:** Corte
- **Sale:** **Corte a negro** antes de que se dé vuelta
- **Cámara:** Fija. La que se mueve es la sombra

**Cuadro inicial**

```text
Another street, rain. The thin skeleton man with a tall white rectangular skull, black hollow eyes, blue-grey double-breasted suit and black bow tie walks alone at the left, collar turned up, next to a red phone box. A big blank white wall at the right, dim light. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame flooded with hard white light from two headlights off screen behind him. He stands still, seen from the side. His shadow on the white wall is enormous and fills the right half of the frame
```

**Movimiento**

```text
He walks slowly with his head down. Two headlights turn on behind him. He stops. His shadow grows on the white wall as the car creeps closer. He starts to turn his head and the shot ends. Camera locked. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** la trompeta sostiene **una sola nota** hasta el corte.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | light rain |
| 0–4 s | lonely footsteps on wet stone, then they stop |
| 2,6 s | heavy electric switch, headlights on |
| desde 2,6 s | large car engine creeping closer |

**Ojo:** El capítulo 3 empieza justo ahí: «Usted es el del bastón de acero».

---

<a id="cap3_cap4"></a>

## Capítulo 3 → 4: La caja llega

**`cap3_cap4.mp4` · 55 segundos · 9 clips**

De la oscuridad a la calidez: primero qué había en la caja; después, un año de trabajo honesto.

**Música.** Un solo tema para todo el video: `juego/arte/videos/musica/cap3_cap4.mp3`.

```text
Dark sea atmosphere with solo low cello, 60 bpm, A minor, distant ship bell, one ominous low chord at 0:12, at 0:19 everything changes into a tender solo nylon guitar melody, soft marimba joins at 0:37, warmest and fullest at 0:43, guitar alone at 0:49, ends unresolved, 55 seconds, instrumental
```

**Montaje**

| Clip | Entra en | Dura | Qué se ve | Entra con | Sale con |
|---|---|---|---|---|---|
| 1 | 0:00 | 6 s | El barco | Abre de negro | Corte |
| 2 | 0:06 | 6 s | La ranura | Corte | Corte |
| 3 | 0:12 | 6 s | El invernadero | Corte | Corte |
| 4 | 0:18 | 7 s | El auto en el fondo | Encadenado de 0,5 s | Corte, desde la claridad |
| 5 | 0:25 | 6 s | Mecánico oficial | Corte | Corte |
| 6 | 0:31 | 6 s | Mi primer ascenso | Corte | Corte |
| 7 | 0:37 | 6 s | Las dos puertas | Corte | Corte |
| 8 | 0:43 | 6 s | Velas | Corte | Corte |
| 9 | 0:49 | 6 s | Las dos luces | Corte | Fundido a negro de un segundo |

### Capítulo 3 → 4 · Clip 1: El barco

**Archivo:** `cap3_cap4_1.mp4` · **Generar:** 6 s · **En el video:** 0:00 a 0:06

- [ ] Clip: `recursos/videos/cap3_cap4_1.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_1_inicial.webp) | ![Final](guion_videos/cap3_cap4_1_final.webp) |

- **Entra:** Abre de negro
- **Sale:** Corte
- **Cámara:** Aérea, baja muy lento

**Cuadro inicial**

```text
High aerial view of a small old red and black steamship on a completely black sea at night, one tiny red wooden crate on its deck, moonlight shimmering on the water at the right. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same aerial view, a little closer, the ship has advanced leaving a thin wake behind it
```

**Movimiento**

```text
The little ship moves slowly to the right, its smokestack puffing. The camera descends very slowly. Calm black waves. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** cello grave, solo.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | calm open sea at night, distant |
| 0,8 s y 3,4 s | slow ship bell |

### Capítulo 3 → 4 · Clip 2: La ranura

**Archivo:** `cap3_cap4_2.mp4` · **Generar:** 6 s · **En el video:** 0:06 a 0:12

- [ ] Clip: `recursos/videos/cap3_cap4_2.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_2_inicial.webp) | ![Final](guion_videos/cap3_cap4_2_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Avanza hacia la ranura

**Cuadro inicial**

```text
Wooden ship deck at night, lantern on the floor. A red wooden crate with slits; tiny pale green sprouts growing out of the gaps. A skeleton sailor with a mustard knit cap and blue coat stands next to it, looking at it. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Closer to the crate: a green stem as thick as a finger has come out of a slit and holds one open white flower. The sailor has stepped back, frightened, half out of frame
```

**Movimiento**

```text
A green stem grows out of the slit, climbs along the red wood and opens a white flower. The sailor leans in, then steps back in fear. The camera moves in towards the slit. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** el cello sube medio tono.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,5 s y 2,6 s | old wood creaking under pressure |
| 4,6 s | one step back on wooden deck |
| todo | sea against a hull |

### Capítulo 3 → 4 · Clip 3: El invernadero

**Archivo:** `cap3_cap4_3.mp4` · **Generar:** 6 s · **En el video:** 0:12 a 0:18

- [ ] Clip: `recursos/videos/cap3_cap4_3.mp4`
- [ ] Voz: `v34_le_jardin.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_3_inicial.webp) | ![Final](guion_videos/cap3_cap4_3_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Casi fija: el que entra es el barco

**Cuadro inicial**

```text
Rocky island at night with one enormous glowing pale green glass greenhouse, tall flower silhouettes pressed against the glass up to the ceiling, black sea with green and white reflections. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same view. The small steamship has entered the frame at the left and is approaching the island
```

**Movimiento**

```text
The small ship slowly enters from the left towards the island. The green light inside the greenhouse pulses softly, as if breathing. Camera almost still. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v34_le_jardin.mp3` · **LeMans**, en el segundo 2,4: «Todo negocio necesita un jardín.»  
  Boca: en off: no aparece.

  ```text
  [warm, satisfied] Todo negocio... necesita un jardín.
  ```

**Música:** cello y un acorde grave. Termina acá la parte oscura.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,5 s | distant rolling thunder |
| todo | calm sea at night |

### Capítulo 3 → 4 · Clip 4: El auto en el fondo

**Archivo:** `cap3_cap4_4.mp4` · **Generar:** 7 s · **En el video:** 0:18 a 0:25

- [ ] Clip: `recursos/videos/cap3_cap4_4.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_4_inicial.webp) | ![Final](guion_videos/cap3_cap4_4_final.webp) |

- **Entra:** Encadenado de 0,5 s: del agua negra al agua verde
- **Sale:** Corte, desde la claridad
- **Cámara:** Quieta tres segundos y medio; después sube hacia la luz

**Cuadro inicial**

```text
Underwater, dark teal. A homemade car built from an old hearse with four different wheels rests on the sea floor, light rays from above, small bubbles. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Looking up from the sea floor: only teal water, light rays and bubbles rising towards the bright surface. The car is no longer in frame
```

**Movimiento**

```text
A small fish made of bones swims through the windshield of the sunken car. One headlight turns on green for a second, flickers and goes off. Then the camera rises slowly towards the surface following the bubbles. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** **Cambia todo:** empieza la guitarra con la melodía de Glottis.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | deep underwater ambience with bubbles |
| 2,6 s | weak electric buzz, one second |

### Capítulo 3 → 4 · Clip 5: Mecánico oficial

**Archivo:** `cap3_cap4_5.mp4` · **Generar:** 6 s · **En el video:** 0:25 a 0:31

- [ ] Clip: `recursos/videos/cap3_cap4_5.mp4`
- [x] Voz: `v34_gl_tarjeta.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_5_inicial.webp) | ![Final](guion_videos/cap3_cap4_5_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Fija

**Cuadro inicial**

```text
Garage with a concrete wall. The huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers seen from behind pinning a paper drawing of a very long car on the wall, half of a grey necktie tied around his left wrist. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. He has turned to the camera, chest out, enormous proud smile, holding a tiny white business card between two fingers. The drawing hangs crooked behind him
```

**Movimiento**

```text
He presses the drawing to the wall with his palm, steps back, turns to the camera and proudly shows a tiny card between two huge fingers, squinting to read it. Camera locked. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v34_gl_tarjeta.mp3` · **Glottis**, en el segundo 0,7: «Mecánico oficial. Tengo tarjeta. La tarjeta es más chica que mi dedo.»  
  Boca: de frente desde el segundo 2: sincronizar.

  ```text
  [solemn] Mecánico oficial. [proud] Tengo tarjeta. [confidential] La tarjeta es más chica que mi dedo.
  ```

**Música:** guitarra sola.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,1 s | paper pressed against a wall |
| todo | quiet workshop ambience |

### Capítulo 3 → 4 · Clip 6: Mi primer ascenso

**Archivo:** `cap3_cap4_6.mp4` · **Generar:** 6 s · **En el video:** 0:31 a 0:37

- [ ] Clip: `recursos/videos/cap3_cap4_6.mp4`
- [x] Voz: `v34_ma_ascenso.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_6_inicial.webp) | ![Final](guion_videos/cap3_cap4_6_final.webp) |

- **Entra:** Corte: **el mismo gesto** que Glottis, colgar algo
- **Sale:** Corte
- **Cámara:** Avanza despacio

**Cuadro inicial**

```text
Cream office wall with gold moldings. A thin white skeleton hand in a blue-grey sleeve holds a small dark wooden frame with the cut half of a grey necktie inside, about to hang it on a nail. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same wall, closer. The frame hangs alone on the wall, clearly crooked. No hand in frame
```

**Movimiento**

```text
The hand hangs the frame: crooked. It straightens it: now crooked to the other side. It tries once more, gives up and leaves the frame. The frame slowly tilts again on its own. Camera moves in slowly. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `v34_ma_ascenso.mp3` · **Manny**, en el segundo 3,4: «Mi primer ascenso.»  
  Boca: no se ve.

  ```text
  [proud, then resigned] Mi primer ascenso.
  ```

**Música:** la guitarra repite la frase del clip 5: es la misma.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,3 s | small hammer, two hits on a nail |
| 1,2 s, 2,1 s y 3,6 s | small picture frame scraping on a wall |

**Ojo:** La media corbata es la **otra mitad** de la que lleva Glottis en el clip 5. En los dos cuadros tiene que ser del mismo color.

### Capítulo 3 → 4 · Clip 7: Las dos puertas

**Archivo:** `cap3_cap4_7.mp4` · **Generar:** 6 s · **En el video:** 0:37 a 0:43

- [ ] Clip: `recursos/videos/cap3_cap4_7.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_7_inicial.webp) | ![Final](guion_videos/cap3_cap4_7_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Fija y simétrica

**Cuadro inicial**

```text
Symmetrical wide shot of an art deco corridor with two office doors side by side, dark star-patterned floor. The left door glows pink with party lights and a smiling skeleton in a mustard suit and top hat greets people. The right door is dim and empty. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. Rich skeletons in fur coats are entering the left door. At the right door one single poor skeleton with a cap waits holding a suitcase tied with string
```

**Movimiento**

```text
Elegant skeletons in fur coats walk in through the left door, laughing. One poor skeleton with a cap and a suitcase tied with string walks slowly to the right door and waits. Camera locked. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** guitarra, con marimba muy suave.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo, a la izquierda | muffled elegant party, laughter and glasses |
| todo, a la derecha | one pair of slow footsteps, silence |

**Ojo:** En la mezcla, la fiesta va toda al parlante izquierdo.

### Capítulo 3 → 4 · Clip 8: Velas

**Archivo:** `cap3_cap4_8.mp4` · **Generar:** 6 s · **En el video:** 0:43 a 0:49

- [ ] Clip: `recursos/videos/cap3_cap4_8.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_8_inicial.webp) | ![Final](guion_videos/cap3_cap4_8_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Aérea, sube

**Cuadro inicial**

```text
Aerial view of a crooked art deco city at dusk, dark blue buildings, no lights in the windows, a big moon. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same aerial view from higher up: hundreds of candles glow in the windows all the way to the horizon, orange marigold garlands between the roofs
```

**Movimiento**

```text
Candles light up in the windows one by one, then by tens, spreading like a wave to the horizon. The camera rises slowly. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** marimba con la guitarra. Es el momento más cálido.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | soft night wind over a city |
| 0,5 s | one match being struck |
| 4 s | distant church bell |

### Capítulo 3 → 4 · Clip 9: Las dos luces

**Archivo:** `cap3_cap4_9.mp4` · **Generar:** 6 s · **En el video:** 0:49 a 0:55

- [ ] Clip: `recursos/videos/cap3_cap4_9.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/cap3_cap4_9_inicial.webp) | ![Final](guion_videos/cap3_cap4_9_final.webp) |

- **Entra:** Corte
- **Sale:** **Fundido a negro** de un segundo
- **Cámara:** Se aleja despacio

**Cuadro inicial**

```text
Tall art deco office tower at night seen from the street, low angle, most windows lit. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same tower from farther away, everything dark except one single window at the very top and a glowing iron grate at street level at the very bottom
```

**Movimiento**

```text
The windows of the tower switch off one after another, floor by floor, until only one at the very top and the basement grate at the bottom stay lit. The camera pulls back slowly. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** la guitarra queda sola y termina la melodía sin la última nota.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | soft night wind |
| cada 0,5 s | old light switches, soft clicks |

**Ojo:** Son Manny y Glottis, y es lo más cerca que llegan. La última nota se guarda para el final.

---

<a id="final"></a>

## Final: La mañana siguiente

**`final.mp4` · 40 segundos · 6 clips**

El momento en que se van a conocer, cortado un segundo antes. Es opcional: va antes de los créditos.

**Música.** Un solo tema para todo el video: `juego/arte/videos/musica/final.mp3`.

```text
Hopeful quiet morning jazz, 80 bpm, A minor turning into A major, distant whistled four-note melody for 6 seconds, soft piano and brushes from 0:06, pause from 0:12 to 0:18, piano melody with finger snaps at 0:19, muffled humming at 0:27, three notes of the melody at 0:34 and the fourth one resolving on a bright bell at 0:39, 41 seconds, instrumental
```

**Montaje**

| Clip | Entra en | Dura | Qué se ve | Entra con | Sale con |
|---|---|---|---|---|---|
| 1 | 0:00 | 6 s | Amanece | Abre de negro | Corte |
| 2 | 0:06 | 6 s | Zapatos | Corte | Corte |
| 3 | 0:12 | 7 s | ¡Estaba escuchando! | Corte | Corte |
| 4 | 0:19 | 7 s | El ascensor | Corte | Corte |
| 5 | 0:26 | 7 s | Esa la conozco | Corte | Corte |
| 6 | 0:33 | 7 s | Un segundo antes | Corte | Corte a negro con la campanita |

### Final · Clip 1: Amanece

**Archivo:** `final_1.mp4` · **Generar:** 6 s · **En el video:** 0:00 a 0:06

- [ ] Clip: `recursos/videos/final_1.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/final_1_inicial.webp) | ![Final](guion_videos/final_1_final.webp) |

- **Entra:** Abre de negro
- **Sale:** Corte
- **Cámara:** Aérea, baja hacia la avenida

**Cuadro inicial**

```text
Aerial view at sunrise over a crooked art deco city, hundreds of candles still lit in the windows, long empty avenue covered with orange marigold petals leading to the sun. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Lower and closer: the avenue from above the rooftops, candles are out, thin smoke rising from the windows, one tall office tower ahead in golden light
```

**Movimiento**

```text
The candles go out one by one leaving thin threads of smoke. Marigold petals blow along the empty avenue. The camera glides down between the buildings. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** un silbido lejano con las cuatro notas.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | early morning birds, empty city |
| 1,2 s | someone whistling a four-note tune far away |

### Final · Clip 2: Zapatos

**Archivo:** `final_2.mp4` · **Generar:** 6 s · **En el video:** 0:06 a 0:12

- [ ] Clip: `recursos/videos/final_2.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/final_2_inicial.webp) | ![Final](guion_videos/final_2_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** A la altura del piso, lo acompaña. **Nunca sube a la cara**

**Cuadro inicial**

```text
Floor-level shot of an art deco lobby with a polished dark floor. Very shiny brown shoes and blue-grey trousers walking from the left. A folded scythe lies in the foreground, reflected on the floor. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same floor-level shot, the shoes are now at the right, heading to an elevator, the scythe has just been picked up and swings next to them
```

**Movimiento**

```text
The shoes walk across the polished floor with a calm rhythm, a bony hand picks up the folded scythe without stopping. The camera follows at floor level. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** piano y escobillas, al ritmo de los pasos.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| cada 0,58 s | clean leather shoes on marble, echo |
| 2,5 s | metal scythe folded with a click |

### Final · Clip 3: ¡Estaba escuchando!

**Archivo:** `final_3.mp4` · **Generar:** 7 s · **En el video:** 0:12 a 0:19

- [ ] Clip: `recursos/videos/final_3.mp4`
- [x] Voz: `vf_gl_escuchando.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/final_3_inicial.webp) | ![Final](guion_videos/final_3_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Fija

**Cuadro inicial**

```text
Garage in the morning, light from a grate. The huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers asleep sitting on the front of a dark green old car, hugging a big wrench like a teddy bear, half of a grey necktie around his wrist, mouth open. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. He is awake, very straight, eyes wide open, pretending to be alert, adjusting the half necktie on his wrist
```

**Movimiento**

```text
He snores, chest rising and falling. The wrench slips and he wakes up with a jump, looks to both sides, and adjusts the half necktie with dignity. Camera locked. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vf_gl_escuchando.mp3` · **Glottis**, en el segundo 4,3: «¡Estaba escuchando!»  
  Boca: de frente: sincronizar.

  ```text
  [startled, waking up] ¡Estaba escuchando!
  ```

**Música:** se detiene. Solo ronquidos.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,2 s y 2,2 s | big creature snoring peacefully |
| 4,2 s | heavy wrench hitting a car hood |

### Final · Clip 4: El ascensor

**Archivo:** `final_4.mp4` · **Generar:** 7 s · **En el video:** 0:19 a 0:26

- [ ] Clip: `recursos/videos/final_4.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/final_4_inicial.webp) | ![Final](guion_videos/final_4_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Sube de los zapatos a la flecha en un solo movimiento

**Cuadro inicial**

```text
Low angle of brown shoes and blue-grey trousers from behind, standing in front of golden elevator doors, dark marble floor. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Close-up of the brass half-moon floor indicator above the same golden elevator doors, arrow pointing down
```

**Movimiento**

```text
One shoe taps the floor impatiently in a four-beat rhythm. The camera tilts up along the back of the suit, past the head seen only from behind, up to the brass arrow, which moves down floor by floor. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** la melodía en piano, marcada por el golpeteo del zapato.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| desde 0,4 s | shoe tapping on marble, four taps, pause, four taps |
| todo | old elevator motor far away |
| 5,8 s | small mechanical click |

### Final · Clip 5: Esa la conozco

**Archivo:** `final_5.mp4` · **Generar:** 7 s · **En el video:** 0:26 a 0:33

- [ ] Clip: `recursos/videos/final_5.mp4`
- [x] Voz: `vf_ma_conozco.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/final_5_inicial.webp) | ![Final](guion_videos/final_5_final.webp) |

- **Entra:** Corte
- **Sale:** Corte
- **Cámara:** Avanza hacia la reja

**Cuadro inicial**

```text
Inside an old elevator, brass scissor gate closed in front of the camera, warm light on the shaft wall sliding upwards behind it. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same view, closer. A thin white skeleton hand in a blue-grey sleeve holds the brass gate handle, light coming through the gaps
```

**Movimiento**

```text
The elevator goes down, floors sliding up behind the gate. The hand enters from the left and rests on the gate, then stops, listening. The camera moves slowly towards the gate. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces**

- `vf_ma_conozco.mp3` · **Manny**, en el segundo 3,6: «Qué raro. Esa la conozco.»  
  Boca: no se ve.

  ```text
  [curious, soft] Qué raro. [pause] Esa... la conozco.
  ```

**Música:** se oye a Glottis tararear la melodía detrás de la puerta. Solo tres notas.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | old elevator going down, cables |
| 1 s | deep muffled humming behind a door |
| 2,6 s | brass scissor gate touched |

### Final · Clip 6: Un segundo antes

**Archivo:** `final_6.mp4` · **Generar:** 7 s · **En el video:** 0:33 a 0:40

- [ ] Clip: `recursos/videos/final_6.mp4`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](guion_videos/final_6_inicial.webp) | ![Final](guion_videos/final_6_final.webp) |

- **Entra:** Corte
- **Sale:** **Corte a negro** con la campanita. Después, los créditos
- **Cámara:** Fija

**Cuadro inicial**

```text
Dark garage. The huge friendly orange demon with small round ears, wide toothy grin, blue short-sleeved shirt, red tie and dark trousers at the left with his back to a golden elevator door in the background, the door closed. Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark
```

**Cuadro final** (editar el inicial)

```text
Edit this image, keep the same characters, clothes, place and style. Same frame. The elevator door is open just a crack; one blade of warm light crosses the whole floor and reaches his feet. He has turned his head to the light, starting to smile
```

**Movimiento**

```text
The elevator door begins to open and a thin blade of warm light grows across the floor until it touches his shoes. He looks down at the light, turns around and begins to smile. Camera locked. The shot ends before anyone is visible in the door. Smooth, natural speed, one continuous shot, no dialogue audio, no music
```

**Voces:** ninguna.

**Música:** **La cuarta nota**: la melodía se completa con el negro.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | quiet garage |
| 1,6 s | elevator doors sliding open slowly |
| 6 s | elevator bell, one ding |

**Ojo:** **Manny no aparece**, ni su mano ni su sombra. Es la regla del juego hasta el último cuadro.

---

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

## Lista

Los clips se dejan en `recursos/videos/` (en la raíz del repo), sueltos o en una subcarpeta, con el nombre de la lista. Marcado: lo que ya está. Las voces de los videos, con su actuación, están en [VOCES_VIDEOS.md](VOCES_VIDEOS.md).

**Intro: Vuelva seco**

- [ ] Música: `musica/intro.mp3`
- [ ] `intro_1.mp4`: La Parca da la bienvenida · voces: `vi_pa_felicitaciones`
- [ ] `intro_2.mp4`: ¿Qué deuda? · voces: `vi_ma_cuanto`, `vi_pa_depende`, `vi_ma_deuda`
- [ ] `intro_3.mp4`: Firmado, sellado y seco · voces: `vi_pa_formulario`
- [ ] `intro_4.mp4`: ¿Qué podría salir mal? · voces: `vi_ma_seco`
- [ ] `intro_5.mp4`: La calle · voces: `vi_ma_impecable`
- [ ] `intro_6.mp4`: El charco · voces: `vi_ma_todo`

**Capítulo 1 → 2: Un año de fila**

- [ ] Música: `musica/cap1_cap2.mp3`
- [x] `cap1_cap2_1.mp4`: La deuda no se termina · voces: `v12_ma_morirse`
- [x] `cap1_cap2_2.mp4`: La fila
- [x] `cap1_cap2_3.mp4`: Un año en siete segundos
- [ ] `cap1_cap2_4.mp4`: Ni una arruga · voces: `v12_gl_arruga`
- [ ] `cap1_cap2_5a.mp4`: La gorra
- [ ] `cap1_cap2_5b.mp4`: Sale a ver su vehículo · voces: `v12_gl_ruedas`
- [ ] `cap1_cap2_6a.mp4`: El tornillo
- [ ] `cap1_cap2_6b.mp4`: Tiene tres · voces: `v12_gl_tres`
- [ ] `cap1_cap2_7.mp4`: El escritorio

**Capítulo 2 → 3: Un folleto cambia de manos**

- [ ] Música: `musica/cap2_cap3.mp3`
- [ ] `cap2_cap3_1.mp4`: El folleto
- [ ] `cap2_cap3_2.mp4`: El auto que espera
- [ ] `cap2_cap3_3.mp4`: Tres dedos · voces: `v23_le_vendio`, `v23_ca_pared`
- [ ] `cap2_cap3_4.mp4`: Un hombre con suerte · voces: `v23_le_suerte`
- [ ] `cap2_cap3_5.mp4`: El escarabajo
- [ ] `cap2_cap3_6.mp4`: Le falta un auto alrededor · voces: `v23_gl_auto`
- [ ] `cap2_cap3_7.mp4`: Feliz bajo la lluvia
- [ ] `cap2_cap3_8.mp4`: Dos faros

**Capítulo 3 → 4: La caja llega**

- [ ] Música: `musica/cap3_cap4.mp3`
- [ ] `cap3_cap4_1.mp4`: El barco
- [ ] `cap3_cap4_2.mp4`: La ranura
- [ ] `cap3_cap4_3.mp4`: El invernadero · voces: `v34_le_jardin`
- [ ] `cap3_cap4_4.mp4`: El auto en el fondo
- [ ] `cap3_cap4_5.mp4`: Mecánico oficial · voces: `v34_gl_tarjeta`
- [ ] `cap3_cap4_6.mp4`: Mi primer ascenso · voces: `v34_ma_ascenso`
- [ ] `cap3_cap4_7.mp4`: Las dos puertas
- [ ] `cap3_cap4_8.mp4`: Velas
- [ ] `cap3_cap4_9.mp4`: Las dos luces

**Final: La mañana siguiente**

- [ ] Música: `musica/final.mp3`
- [ ] `final_1.mp4`: Amanece
- [ ] `final_2.mp4`: Zapatos
- [ ] `final_3.mp4`: ¡Estaba escuchando! · voces: `vf_gl_escuchando`
- [ ] `final_4.mp4`: El ascensor
- [ ] `final_5.mp4`: Esa la conozco · voces: `vf_ma_conozco`
- [ ] `final_6.mp4`: Un segundo antes
