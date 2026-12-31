# Voces de los videos para ElevenLabs

Las 19 líneas de los cinco videos. Cada bloque es una línea: se copia entero, se genera y se descarga con el nombre que figura arriba.

1. Modelo: **Eleven v3**, español neutro, una línea por audio, en MP3. Lo que está entre corchetes es la actuación y no se lee.
2. Manny y Glottis usan **las mismas voces que en el juego**, para que suenen igual en los videos y en los capítulos.
3. Dejar los MP3 en `juego/arte/videos/voces/` con el nombre exacto y correr `python sonido.py <video>` desde `juego/arte/videos/`. La voz entra en el segundo que dice cada línea, y la música baja sola debajo de ella.
4. Si una voz dura más que su subtítulo, el script avisa: hay que corregir la duración en `juego/src/videos.js`.

`[x]` ya está en el video · `[ ]` falta generarla

## Voces

| Personaje | Voz en ElevenLabs | Líneas |
|---|---|---|
| Manny | la nueva, la misma del juego | 7 |
| Glottis | `6b8f322b2db84aae9c9be74b089658ce` en Fish Audio, la misma del juego | 6 |
| La Parca | la que ya tiene en la intro | 2 |
| El Callado | la del capítulo 2: casi un susurro | 1 |
| LeMans | [`53ac6dc4ad314fed88aa28732ad9c87d`](https://fish.audio/m/53ac6dc4ad314fed88aa28732ad9c87d) en Fish Audio, «GABRIEL VO», la misma del capítulo 3 | 3 |

## Intro

Video: `intro.mp4`. Es el diálogo que ya se oye en el video. Las dos líneas de La Parca quedan como están; las cuatro de Manny son nuevas y tapan a las del video. La intro no pasa por `sonido.py`: las pone `python intro_voces.py`, desde `juego/arte/musica/`. Los segundos son los del video entero, y el máximo es lo que hay hasta la línea o el corte siguiente. Los subtítulos están en `juego/src/capitulo1/intro.js`.

En inglés la intro es otro archivo, `intro_musica_en.mp4`, con las seis líneas grabadas de nuevo. Las genera `python fish.py intro en`, desde `juego/arte/voces/`, en `juego/arte/videos/voces/en/`, y las pone `python intro_voces.py en`. La Parca es «Demon» [`2d090a8535794b70bc1a237d2d249b98`](https://fish.audio/m/2d090a8535794b70bc1a237d2d249b98), de la propia Fish Audio: la primera línea lleva una capa más grave y eco de cripta, y la segunda va seca y relajada. Manny tiene la misma voz inglesa que en los capítulos.

- [x] `vi_pa_pecados.mp3` · **La Parca** · plano 1, segundo 1,6 (ya está en el video): «Tuviste una vida llena de pecados, y deberás pagar por todo lo que hiciste.»

```text
[grave, ceremonious] Tuviste una vida llena de pecados, y deberás pagar por todo lo que hiciste.
```

- [x] `vi_ma_pagar.mp3` · **Manny** · plano 2, segundo 9,2, máximo 5,5 s: «¿Pagar? Oiga, espere, ¿y de cuánto dinero estamos hablando?»

```text
[surprised] ¿Pagar? [polite] Oiga, espere... [pause, worried] ¿y de cuánto dinero estamos hablando?
```

- [x] `vi_pa_trabajo.mp3` · **La Parca** · plano 3, segundo 16,7 (ya está en el video): «No, no, dinero no, solo trabajo, lo normal, de lunes a viernes, de 9 a 5, dos sábados al mes.»

```text
[bureaucratic, casual] No, no, dinero no, solo trabajo, lo normal, de lunes a viernes, de nueve a cinco, dos sábados al mes.
```

- [x] `vi_ma_sabados.mp3` · **Manny** · plano 4, segundo 24,9, máximo 5,8 s: «¿Sábados y domingos? Pensé que el infierno al menos tenía mejores prestaciones.»

```text
[incredulous] ¿Sábados y domingos? [pause, deadpan] Pensé que el infierno al menos tenía mejores prestaciones.
```

- [x] `vi_ma_descanse.mp3` · **Manny** · plano 5, segundo 33,4, máximo 7 s: «Bueno, ¿y qué pasó con el que en paz descanse? ¿O es que en este lugar tampoco se puede descansar?»

```text
[sighs] Bueno... [deadpan] ¿y qué pasó con el que en paz descanse? [pause, tired] ¿O es que en este lugar tampoco se puede descansar?
```

- [x] `vi_ma_cuidado.mp3` · **Manny** · plano 6, segundo 43,9, máximo 2,5 s: «¡Oye! ¡Cuidado!»

```text
[shouting, angry] ¡Oye! ¡Cuidado!
```

## Capítulo 1 → 2: Un año de fila

Video: `cap1_cap2.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [x] `v12_ma_morirse.mp3` · **Manny** · clip `cap1_cap2_1`, segundo 1,6: «Pensé que lo peor de morirse era la parte de morirse.»

```text
[tired sigh] Pensé que lo peor de morirse... [deadpan] era la parte de morirse.
```

- [x] `v12_gl_arruga.mp3` · **Glottis** · clip `cap1_cap2_4`, segundo 3,4: «Un año, y ni una arruga. Ojalá yo.»

```text
[tender, admiring] Un año... y ni una arruga. [wistful] Ojalá yo.
```

- [x] `v12_gl_ruedas.mp3` · **Glottis** · clip `cap1_cap2_5b`, segundo 0,2: «¿Con ruedas? ¿Mío?»

```text
[hopeful whisper] ¿Con ruedas? [voice breaking with joy] ¿Mío?
```

- [x] `v12_gl_tres.mp3` · **Glottis** · clip `cap1_cap2_6b`, segundo 0,2: «Tiene tres. ¡Una más que una moto!»

```text
[counting, amazed] Tiene tres. [bursting with joy] ¡Una más que una moto!
```

## Capítulo 2 → 3: Un folleto cambia de manos

Video: `cap2_cap3.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [x] `v23_le_vendio.mp3` · **LeMans** · clip `cap2_cap3_3`, segundo 0,8: «¿Y vendió el bastón?»

```text
[deep, warm, unhurried] ¿Y vendió el bastón?
```

- [x] `v23_ca_pared.mp3` · **El Callado** · clip `cap2_cap3_3`, segundo 3,5: «Rompió una pared.»

```text
[almost a whisper] Rompió una pared.
```

- [x] `v23_le_suerte.mp3` · **LeMans** · clip `cap2_cap3_4`, segundo 1: «Un hombre con suerte. Hay que darle trabajo antes de que se dé cuenta.»

```text
[amused, kind] Un hombre con suerte. [pause, colder] Hay que darle trabajo... antes de que se dé cuenta.
```

- [x] `v23_gl_auto.mp3` · **Glottis** · clip `cap2_cap3_6`, segundo 4,3: «Le falta un auto alrededor.»

```text
[thinking hard] Mmm... [very serious] Le falta un auto alrededor.
```

## Capítulo 3 → 4: La caja llega

Video: `cap3_cap4.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [x] `v34_le_jardin.mp3` · **LeMans** · clip `cap3_cap4_3`, segundo 2,4: «Todo negocio necesita un jardín.»

```text
[warm, satisfied] Todo negocio... necesita un jardín.
```

- [x] `v34_gl_tarjeta.mp3` · **Glottis** · clip `cap3_cap4_5`, segundo 0,2: «Mecánico oficial. Tengo tarjeta. La tarjeta es más chica que mi dedo.»

```text
[solemn] Mecánico oficial. [proud] Tengo tarjeta. [confidential] La tarjeta es más chica que mi dedo.
```

- [x] `v34_ma_ascenso.mp3` · **Manny** · clip `cap3_cap4_6`, segundo 3,4: «Mi primer ascenso.»

```text
[proud, then resigned] Mi primer ascenso.
```

## Final: La mañana siguiente

Video: `final.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [x] `vf_gl_escuchando.mp3` · **Glottis** · clip `final_3`, segundo 4,3: «¡Estaba escuchando!»

```text
[startled, waking up] ¡Estaba escuchando!
```

- [x] `vf_ma_conozco.mp3` · **Manny** · clip `final_5`, segundo 3,6: «Qué raro. Esa la conozco.»

```text
[curious, soft] Qué raro. [pause] Esa... la conozco.
```
