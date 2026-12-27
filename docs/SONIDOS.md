# Sonidos del Capítulo 1

`[x]` ya está en el juego · `[ ]` falta conseguirlo

Los del capítulo 2 y los de los videos están en [SONIDOS_2.md](SONIDOS_2.md).

## Cómo conseguirlos

Cada bloque es un prompt para **ElevenLabs › Sound Effects**: se copia entero y se genera. Si alguno sale mejor de una biblioteca, como [Pixabay](https://pixabay.com/sound-effects/) o [Freesound](https://freesound.org/), también sirve: anotar de dónde salió para los créditos.

1. Descargar en **MP3**.
2. Si dice **Loop**, activar esa opción antes de generar, para que el final empalme con el principio.
3. Dejar los archivos en una carpeta `sonidos` en la raíz del proyecto, con el nombre exacto, por ejemplo `amb_pasillo.mp3`. Al integrarlos se ajustan los volúmenes.

**Prioridad:** ya están todos los del primer puzle. Los que bajaste de Pixabay dicen de dónde salieron, para los créditos.

## Ambiente (en bucle)

Se repiten sin corte mientras estás en la sala. Generarlos de **20 a 30 segundos**, con la opción **Loop** activada.

- [x] `amb_pasillo.mp3`: Pasillo: oficina vieja de noche.

```text
Quiet old office corridor at night, faint electrical hum of lamps, distant muffled typewriter far away, old building creaks, very subtle, no voices, seamless loop
```

- [x] `amb_taller.mp3`: Taller: la caldera trabajando.

```text
Industrial boiler room ambience, deep low rumble of a coal boiler, soft roaring fire behind an iron door, occasional metal pipe ticks and gurgles, seamless loop
```

- [x] `reloj.mp3`: Reloj del pasillo, detenido a las doce menos cinco: el tic-tac suena pero se traba. Pixabay: «Old Clock Ticking», de Universfield (352288). No se traba.

```text
Old wall clock ticking slowly, one tick every second, wooden echo, occasionally the tick stutters as if the mechanism is stuck, seamless loop
```

- [x] `rejilla_aire.mp3`: Aire caliente que sube por la rejilla. Suena solo cerca.

```text
Warm air blowing softly up through a metal floor vent, gentle steady whoosh with a faint low hum, seamless loop
```

- [x] `fuego.mp3`: Fuego dentro de la caldera. Suena solo cerca.

```text
Coal fire crackling inside a closed iron furnace, muffled roar, small pops and embers, seamless loop
```

## Pasos

Un paso por archivo, **0,3 a 0,5 segundos**. Generar **cuatro variantes** de cada uno (`_1` a `_4`) para que no suenen siempre iguales.

- [x] `paso_manny_baldosa.mp3`: Manny en el piso de baldosas del pasillo.

```text
Single footstep of a dress shoe on a tiled floor, light and dry, with a tiny bony clack, close, no reverb tail
```

- [x] `paso_glottis_cemento.mp3`: Glottis en el cemento del taller: pesado y grande.

```text
Single heavy footstep of a large clumsy creature in work boots on a concrete floor, deep thud, close
```

- [ ] `paso_ventanillero.mp3`: Por si alguna vez sale de la ventanilla. Pixabay: «Footsteps, Rug, Slippers, Slow Pace», de SpliceSound (73912). Todavía no suena en el juego.

```text
Single slow shuffling footstep of an old man in slippers on a wooden floor, close
```

## Acciones

Cortos, de **0,5 a 2 segundos**, salvo que diga otra cosa.

- [x] `papel_agarrar.mp3`: Sacar o guardar un papel.

```text
Picking up a sheet of paper, short crisp rustle, close
```

- [x] `papel_mojado.mp3`: El formulario empapado al moverlo. Pixabay: «Wet Squelch Impact», de Universfield (352302). Es un chapoteo más que un papel.

```text
Handling a soaking wet sheet of paper, soft soggy peel and drip, close
```

- [x] `papel_cae.mp3`: El papel que se cuela por la rejilla y cae por el conducto (unos 2 segundos). Pixabay: «Paper Falling», de freesound_community (43334). Quizás le falte el eco del conducto.

```text
A sheet of paper sliding through a metal floor grate and fluttering down a long metal air duct, papery flaps echoing in the duct, about two seconds
```

- [x] `papel_aterriza.mp3`: El papel cae al piso del taller. Pixabay: «Paper landing», de freesound_community (42033).

```text
A single sheet of paper landing softly on a concrete floor
```

- [x] `cajon_abrir.mp3`: El cajón metálico del archivador.

```text
Old metal filing cabinet drawer sliding open on rusty rails, heavy rumble ending in a clunk
```

- [x] `cajon_cerrar.mp3`

```text
Old metal filing cabinet drawer slammed shut, metallic bang with a short rattle
```

- [x] `timbre.mp3`: El timbre de la ventanilla.

```text
Single ding of a brass service desk bell, clear, short ring out
```

- [x] `sello_golpe.mp3`: Para cuando haya sellos.

```text
Heavy rubber stamp pressed hard on paper on a wooden desk, firm thump
```

- [x] `parche_fuga.mp3`: Glottis tapa la fuga con el papel.

```text
Pressing a wet sheet of paper onto a leaking oil pipe, squelch followed by a short metal creak
```

- [x] `gota_aceite.mp3`: Cada gota del caño al caer en el charco.

```text
Single thick drop of oil falling into a small oil puddle, dull viscous plip
```

- [x] `gota_agua.mp3`: La gotera del pasillo.

```text
Single water drop falling into a small puddle on a tiled floor, clear plink
```

- [ ] `puerta_recepcion.mp3`: Por si se abre la puerta de recepción. Pixabay: «Old Door Creak», de Alex_Jauk (202546). Todavía no suena en el juego.

```text
Old wooden office door with frosted glass opening, creaky hinge and glass rattle
```

## El conducto y el cambio de personaje

- [x] `golpe_conducto.mp3`: Algo pasó del otro lado: hoy es un sonido hecho por código.

```text
Two dull knocks echoing inside a long metal ventilation duct, hollow and resonant
```

- [x] `viaje_conducto.mp3`: La cámara viaja por el conducto al cambiar de personaje (1,5 segundos).

```text
Fast whoosh traveling through a metal air duct, rising then falling, hollow metallic resonance, about one and a half seconds
```

## Interfaz

Muy cortos y suaves, **menos de medio segundo**.

- [x] `menu_pasar.mp3`: Pasar por una opción del menú.

```text
Very soft short tick of a wooden piano key, subtle UI hover sound
```

- [x] `menu_elegir.mp3`: Elegir una opción.

```text
Short warm click of an old brass typewriter key, satisfying UI confirm sound
```

- [x] `inventario_abrir.mp3`: Abrir el inventario: el saco.

```text
Fabric rustle of opening a suit jacket, short, close
```

- [x] `inventario_cerrar.mp3`: Cerrar el inventario.

```text
Fabric rustle of closing a suit jacket and a soft pat, short, close
```

- [x] `objeto_no.mp3`: Usar algo donde no va. Pixabay: «Wooden Thud (Mono)», de freesound_community (6244).

```text
Short low muted wooden thud, gentle negative UI sound
```

## Pasos 6 a 8: la firma, el sello caliente y el cruce

Los que faltan están hechos por código con `sonar()` en `main.js`. Cuando lleguen, se cambian por los grabados. Las tomas largas se recortan en `RECORTE` de `juego/arte/sonidos/sonidos.py`.

- [x] `tos.mp3`: La secretaria tose detrás del humo, tres golpes secos.

```text
Middle-aged woman coughing three times behind a cloud of smoke, dry and annoyed, muffled, short
```

- [x] `firma_pluma.mp3`: La secretaria firma con pluma, rápido y con un rulo al final.

```text
Fountain pen signing paper quickly, scratchy nib, one long flourish at the end, close
```

- [x] `trapo_balde.mp3`: Glottis moja el trapo en el balde y lo escurre. Pixabay: «Wringing wet cloth onto paving», de freesound_community (96523).

```text
Dunking a cloth rag into a metal bucket of water and wringing it out, splashes and drips
```

- [x] `sello_chirria.mp3`: El trapo mojado toca el sello al rojo. Pixabay: «Pouring water on hot frying pan», de AudioPapkin (325674).

```text
Wet cloth touching red hot metal, sharp loud sizzle and hiss of steam, 1.5 seconds
```

- [x] `puerta_batiente.mp3`: La puerta batiente del taller se abre de golpe.

```text
Heavy swinging metal door slammed open with force, loud bang, hinges rattling, then swinging back and forth
```

- [x] `golpe_papel.mp3`: La puerta le estampa el sello en el papel a Manny. Pixabay: «Rolled paper, slapping 10», de freesound_community (90805).

```text
Heavy bronze stamp slapping hard onto a sheet of paper held in the air, comic thwack, short
```

- [x] `tostada_quemada.mp3`: Del otro lado de la puerta, una tostada que se quema. Pixabay: «Match Sizzle 02», de squareal (104778). Suena cuando saltan las tostadas de carbón.

```text
Toast burning and crackling on hot coals, small flare of fire, smoke hiss, short
```

