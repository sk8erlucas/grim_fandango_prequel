# Intro: Vuelva seco

**`intro.mp4` · 48 segundos · 6 clips**

Manny llega, recibe un formulario seco y lo pierde en la vereda. Termina donde empieza el capítulo 1: «Un auto me salpicó en la puerta».

> **Sobre el diálogo.** Es el de la intro que ya está en el juego: una línea por clip. Las de La Parca quedan; las de Manny son nuevas.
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
| 2 | 0:08 | 8 s | ¿Cuánto dinero? | Corte | Corte |
| 3 | 0:16 | 8 s | De lunes a viernes | Corte | Corte |
| 4 | 0:24 | 8 s | Mejores prestaciones | Corte | Fundido a negro |
| 5 | 0:32 | 8 s | La calle | Abre de negro | Continúa sin corte en el clip 6 |
| 6 | 0:40 | 8 s | El charco | Continúa del clip 5 | Corte a negro y empieza el capítulo 1 |

## Qué falta

**Nada: la intro ya está en el juego.** Esta lista es solo por si algún día se rehace por clips.

- [ ] Música: `musica/intro.mp3`
- [ ] `intro_1.mp4`: La Parca da la bienvenida · voces: `vi_pa_pecados`
- [ ] `intro_2.mp4`: ¿Cuánto dinero? · voces: `vi_ma_pagar`
- [ ] `intro_3.mp4`: De lunes a viernes · voces: `vi_pa_trabajo`
- [ ] `intro_4.mp4`: Mejores prestaciones · voces: `vi_ma_sabados`
- [ ] `intro_5.mp4`: La calle · voces: `vi_ma_descanse`
- [ ] `intro_6.mp4`: El charco · voces: `vi_ma_cuidado`

Las voces ya están todas.

## Notas de las voces

Video: `intro.mp4`. Es el diálogo que ya se oye en el video. Las dos líneas de La Parca quedan como están; las cuatro de Manny son nuevas y tapan a las del video. La intro no pasa por `sonido.py`: las pone `python intro_voces.py`, desde `juego/arte/musica/`. Los segundos son los del video entero, y el máximo es lo que hay hasta la línea o el corte siguiente. Los subtítulos están en `juego/src/capitulo1/intro.js`.

En inglés la intro es otro archivo, `intro_musica_en.mp4`, con las seis líneas grabadas de nuevo. Las genera `python fish.py intro en`, desde `juego/arte/voces/`, en `juego/arte/videos/voces/en/`, y las pone `python intro_voces.py en`. La Parca es «Demon» [`2d090a8535794b70bc1a237d2d249b98`](https://fish.audio/m/2d090a8535794b70bc1a237d2d249b98), de la propia Fish Audio: la primera línea lleva una capa más grave y eco de cripta, y la segunda va seca y relajada. Manny tiene la misma voz inglesa que en los capítulos.

## Clip 1: La Parca da la bienvenida

**Archivo:** `intro_1.mp4` · **Generar:** 8 s · **En el video:** 0:00 a 0:08

- [ ] Clip: `recursos/videos/intro_1.mp4`
- [x] Voz: `vi_pa_pecados.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](cuadros/intro_1_inicial.webp) | ![Final](cuadros/intro_1_final.webp) |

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

- `vi_pa_pecados.mp3` · **La Parca**, en el segundo 1,6: «Tuviste una vida llena de pecados, y deberás pagar por todo lo que hiciste.»  
  Boca: se ve de frente: hay que sincronizarla.

  ```text
  [grave, ceremonious] Tuviste una vida llena de pecados, y deberás pagar por todo lo que hiciste.
  ```

**Música:** entra un contrabajo solo, muy bajo. Dos notas y silencio.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | old office room tone, slow ceiling fan, distant typewriters |
| 2 s | heavy cloth robe moving, wooden staff creak |

**Ojo:** Si cambias este primer cuadro, hay que cambiar también `juego/public/menu/fondo.jpg`: al tocar Jugar, el menú se funde sobre esa imagen.

## Clip 2: ¿Cuánto dinero?

**Archivo:** `intro_2.mp4` · **Generar:** 8 s · **En el video:** 0:08 a 0:16

- [ ] Clip: `recursos/videos/intro_2.mp4`
- [x] Voz: `vi_ma_pagar.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](cuadros/intro_2_inicial.webp) | ![Final](cuadros/intro_2_final.webp) |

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

- `vi_ma_pagar.mp3` · **Manny**, en el segundo 1,2: «¿Pagar? Oiga, espere, ¿y de cuánto dinero estamos hablando?»  
  Boca: se ve chica: alcanza con que se mueva.

  ```text
  [surprised] ¿Pagar? [polite] Oiga, espere... [pause, worried] ¿y de cuánto dinero estamos hablando?
  ```

**Música:** sigue el contrabajo. Una escobilla entra con «¿Pagar?».

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | old office room tone, slow ceiling fan |
| 5 s | wooden chair creaking |

## Clip 3: De lunes a viernes

**Archivo:** `intro_3.mp4` · **Generar:** 8 s · **En el video:** 0:16 a 0:24

- [ ] Clip: `recursos/videos/intro_3.mp4`
- [x] Voz: `vi_pa_trabajo.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](cuadros/intro_3_inicial.webp) | ![Final](cuadros/intro_3_final.webp) |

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

- `vi_pa_trabajo.mp3` · **La Parca**, en el segundo 0,7: «No, no, dinero no, solo trabajo, lo normal, de lunes a viernes, de 9 a 5, dos sábados al mes.»  
  Boca: de frente: sincronizar.

  ```text
  [bureaucratic, casual] No, no, dinero no, solo trabajo, lo normal, de lunes a viernes, de nueve a cinco, dos sábados al mes.
  ```

**Música:** el contrabajo empieza a caminar.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 5,5 s | single sheet of old paper pulled from a pile |
| todo | old office room tone |

**Ojo:** Que el formulario no tenga letras legibles: crema, con una calavera chica arriba, como `juego/public/inventario/formulario_mojado.webp` pero seco.

## Clip 4: Mejores prestaciones

**Archivo:** `intro_4.mp4` · **Generar:** 8 s · **En el video:** 0:24 a 0:32

- [ ] Clip: `recursos/videos/intro_4.mp4`
- [x] Voz: `vi_ma_sabados.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](cuadros/intro_4_inicial.webp) | ![Final](cuadros/intro_4_final.webp) |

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

- `vi_ma_sabados.mp3` · **Manny**, en el segundo 0,9: «¿Sábados y domingos? Pensé que el infierno al menos tenía mejores prestaciones.»  
  Boca: de tres cuartos: sincronizar.

  ```text
  [incredulous] ¿Sábados y domingos? [pause, deadpan] Pensé que el infierno al menos tenía mejores prestaciones.
  ```

**Música:** la música se calla antes de la línea. Una sola nota de vibráfono después.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| 0,5 s | heavy robe and staff walking away on carpet |
| 7,5 s | low thunder far away, starts before the picture goes black |

**Ojo:** El trueno se adelanta al corte: es lo que une la oficina con la calle.

## Clip 5: La calle

**Archivo:** `intro_5.mp4` · **Generar:** 8 s · **En el video:** 0:32 a 0:40

- [ ] Clip: `recursos/videos/intro_5.mp4`
- [x] Voz: `vi_ma_descanse.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](cuadros/intro_5_inicial.webp) | ![Final](cuadros/intro_5_final.webp) |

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

- `vi_ma_descanse.mp3` · **Manny**, en el segundo 1,4: «Bueno, ¿y qué pasó con el que en paz descanse? ¿O es que en este lugar tampoco se puede descansar?»  
  Boca: se ve lejos.

  ```text
  [sighs] Bueno... [deadpan] ¿y qué pasó con el que en paz descanse? [pause, tired] ¿O es que en este lugar tampoco se puede descansar?
  ```

**Música:** entra la trompeta con sordina, tranquila, casi alegre.

**Sonidos**

| Cuándo | Prompt |
|---|---|
| todo | steady light rain on cobblestones, distant city at night |
| 1–4 s | leather shoes walking on wet stone |
| 6,5 s | car engine approaching from far away |

**Ojo:** El edificio de la intro actual dice «LE MAN…» en el arco. Conviene sacarlo: LeMans todavía no existe para el jugador.

## Clip 6: El charco

**Archivo:** `intro_6.mp4` · **Generar:** 8 s · **En el video:** 0:40 a 0:48

- [ ] Clip: `recursos/videos/intro_6.mp4`
- [x] Voz: `vi_ma_cuidado.mp3`

| Cuadro inicial | Cuadro final |
|---|---|
| ![Inicial](cuadros/intro_6_inicial.webp) | ![Final](cuadros/intro_6_final.webp) |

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

- `vi_ma_cuidado.mp3` · **Manny**, en el segundo 3,9: «¡Oye! ¡Cuidado!»  
  Boca: se ve lejos.

  ```text
  [shouting, angry] ¡Oye! ¡Cuidado!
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
