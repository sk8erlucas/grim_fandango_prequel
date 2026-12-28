# Voces de los videos para ElevenLabs

Las 21 líneas de los cinco videos. Cada bloque es una línea: se copia entero, se genera y se descarga con el nombre que figura arriba.

1. Modelo: **Eleven v3**, español neutro, una línea por audio, en MP3. Lo que está entre corchetes es la actuación y no se lee.
2. Manny y Glottis usan **las mismas voces que en el juego**, para que suenen igual en los videos y en los capítulos.
3. Dejar los MP3 en `juego/arte/videos/voces/` con el nombre exacto y correr `python sonido.py <video>` desde `juego/arte/videos/`. La voz entra en el segundo que dice cada línea, y la música baja sola debajo de ella.
4. Si una voz dura más que su subtítulo, el script avisa: hay que corregir la duración en `juego/src/videos.js`.

`[x]` ya está en el video · `[ ]` falta generarla

## Voces

| Personaje | Voz en ElevenLabs | Líneas |
|---|---|---|
| Manny | `NDcVpQJv7Naa7ZKrqtEk` (la misma del juego) | 8 |
| Glottis | la nueva, la misma del juego (muestra en `recursos/voces_muestra/glottis.mp3`) | 6 |
| La Parca | a elegir: grave, ceremoniosa, sin apuro | 3 |
| El Callado | la del capítulo 2: casi un susurro | 1 |
| LeMans | a elegir: profunda, cálida, demasiado amable | 3 |

## Intro: Vuelva seco

Video: `intro.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md). La intro no pasa por `sonido.py`: estas voces se ponen al editarla.

- [ ] `vi_pa_felicitaciones.mp3` · **La Parca** · clip `intro_1`, segundo 0,8: «Felicitaciones, señor Calavera. Se murió. Esa era la parte fácil.»

```text
[grave, ceremonious] Felicitaciones, señor Calavera. [pause] Se murió. [dry] Esa era la parte fácil.
```

- [x] `vi_ma_cuanto.mp3` · **Manny** · clip `intro_2`, segundo 1,2: «¿Cuánto papeleo?»

```text
[tired, polite] ¿Cuánto papeleo?
```

- [ ] `vi_pa_depende.mp3` · **La Parca** · clip `intro_2`, segundo 3: «Depende de su deuda.»

```text
[flat] Depende de su deuda.
```

- [x] `vi_ma_deuda.mp3` · **Manny** · clip `intro_2`, segundo 5,2: «¿Qué deuda? Si acabo de llegar.»

```text
[deadpan] ¿Qué deuda? [pause] Si acabo de llegar.
```

- [ ] `vi_pa_formulario.mp3` · **La Parca** · clip `intro_3`, segundo 0,6: «Todos llegan debiendo algo. Entregue este formulario: firmado, sellado y, sobre todo, seco.»

```text
[bureaucratic, slow] Todos llegan debiendo algo. [pause] Entregue este formulario: firmado, sellado... [leaning in] y, sobre todo, seco.
```

- [x] `vi_ma_seco.mp3` · **Manny** · clip `intro_4`, segundo 3,4: «Seco. ¿Qué podría salir mal?»

```text
[thoughtful] Seco. [long pause, deadpan] ¿Qué podría salir mal?
```

- [x] `vi_ma_impecable.mp3` · **Manny** · clip `intro_5`, segundo 4,2: «Impecable.»

```text
[satisfied, quiet] Impecable.
```

- [x] `vi_ma_todo.mp3` · **Manny** · clip `intro_6`, segundo 5,6: «Todo. Podía salir mal todo.»

```text
[flat, dripping] Todo. [pause] Podía salir mal todo.
```

## Capítulo 1 → 2: Un año de fila

Video: `cap1_cap2.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [x] `v12_ma_morirse.mp3` · **Manny** · clip `cap1_cap2_1`, segundo 2,2: «Pensé que lo peor de morirse era la parte de morirse.»

```text
[tired sigh] Pensé que lo peor de morirse... [deadpan] era la parte de morirse.
```

- [ ] `v12_gl_arruga.mp3` · **Glottis** · clip `cap1_cap2_4`, segundo 3,4: «Un año, y ni una arruga. Ojalá yo.»

```text
[tender, admiring] Un año... y ni una arruga. [wistful] Ojalá yo.
```

- [ ] `v12_gl_ruedas.mp3` · **Glottis** · clip `cap1_cap2_5b`, segundo 0,2: «¿Con ruedas? ¿Mío?»

```text
[hopeful whisper] ¿Con ruedas? [voice breaking with joy] ¿Mío?
```

- [ ] `v12_gl_tres.mp3` · **Glottis** · clip `cap1_cap2_6b`, segundo 0,2: «Tiene tres. ¡Una más que una moto!»

```text
[counting, amazed] Tiene tres. [bursting with joy] ¡Una más que una moto!
```

## Capítulo 2 → 3: Un folleto cambia de manos

Video: `cap2_cap3.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [ ] `v23_le_vendio.mp3` · **LeMans** · clip `cap2_cap3_3`, segundo 0,8: «¿Y vendió el bastón?»

```text
[deep, warm, unhurried] ¿Y vendió el bastón?
```

- [x] `v23_ca_pared.mp3` · **El Callado** · clip `cap2_cap3_3`, segundo 3,5: «Rompió una pared.»

```text
[almost a whisper] Rompió una pared.
```

- [ ] `v23_le_suerte.mp3` · **LeMans** · clip `cap2_cap3_4`, segundo 1: «Un hombre con suerte. Hay que darle trabajo antes de que se dé cuenta.»

```text
[amused, kind] Un hombre con suerte. [pause, colder] Hay que darle trabajo... antes de que se dé cuenta.
```

- [ ] `v23_gl_auto.mp3` · **Glottis** · clip `cap2_cap3_6`, segundo 4,3: «Le falta un auto alrededor.»

```text
[thinking hard] Mmm... [very serious] Le falta un auto alrededor.
```

## Capítulo 3 → 4: La caja llega

Video: `cap3_cap4.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [ ] `v34_le_jardin.mp3` · **LeMans** · clip `cap3_cap4_3`, segundo 2,4: «Todo negocio necesita un jardín.»

```text
[warm, satisfied] Todo negocio... necesita un jardín.
```

- [ ] `v34_gl_tarjeta.mp3` · **Glottis** · clip `cap3_cap4_5`, segundo 0,7: «Mecánico oficial. Tengo tarjeta. La tarjeta es más chica que mi dedo.»

```text
[solemn] Mecánico oficial. [proud] Tengo tarjeta. [confidential] La tarjeta es más chica que mi dedo.
```

- [x] `v34_ma_ascenso.mp3` · **Manny** · clip `cap3_cap4_6`, segundo 3,4: «Mi primer ascenso.»

```text
[proud, then resigned] Mi primer ascenso.
```

## Final: La mañana siguiente

Video: `final.mp4`. Guion de cada clip en [GUION_VIDEOS.md](GUION_VIDEOS.md).

- [ ] `vf_gl_escuchando.mp3` · **Glottis** · clip `final_3`, segundo 4,3: «¡Estaba escuchando!»

```text
[startled, waking up] ¡Estaba escuchando!
```

- [x] `vf_ma_conozco.mp3` · **Manny** · clip `final_5`, segundo 3,6: «Qué raro. Esa la conozco.»

```text
[curious, soft] Qué raro. [pause] Esa... la conozco.
```
