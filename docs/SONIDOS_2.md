# Sonidos del Capítulo 2

`[x]` grabado · `[ ]` todavía sintetizado

Hoy todos los sonidos del capítulo 2 se sintetizan en el navegador (`juego/src/capitulo2/sonidos.js`): sirven para probar, pero suenan a juguete. Esta es la lista para reemplazarlos.

## Cómo conseguirlos

Igual que en el [capítulo 1](SONIDOS.md): cada bloque es un prompt para **ElevenLabs › Sound Effects**, o se busca en Pixabay o Freesound y se anota de dónde salió, para los créditos.

1. Descargar en **MP3**, cortos: de medio segundo a tres.
2. Dejarlos en una carpeta `sonidos` en la raíz del proyecto con el nombre exacto, por ejemplo `clank.mp3`.
3. Al integrarlos se copian a `juego/public/sonidos/` y se agregan a `ARCHIVOS` en `juego/src/capitulo2/sonidos.js`: el grabado reemplaza solo al sintetizado del mismo nombre.

**Prioridad:** `clank`, `puerta`, `taza`, `reja` y `altavoz`, que son los que más suenan.

Los que quedan sintetizados a propósito: `motivo`, `tarareo` y `chispa` son las notas de la melodía del motor, y tienen que sonar afinadas.

## Oficinas y despacho (Manny)

- [x] `papel`: Hojas que se toman, se doblan o se dejan sobre el escritorio. Usa `papel_agarrar.mp3`, el del capítulo 1, en los capítulos 2 a 4 y en los videos.

```text
Single sheet of paper picked up and folded once, crisp dry paper, close, no room echo
```

- [ ] `rodillo.mp3`: El bastón pasado como rodillo sobre la lista, el carbón y el folleto.

```text
Wooden cane rolled slowly back and forth over sheets of paper on a desk, soft rumbling roll with paper rustle, four passes
```

- [ ] `retrato.mp3`: El retrato torcido que se corre de la pared.

```text
Heavy framed painting slid sideways along a plaster wall, short wooden scrape
```

- [ ] `caja.mp3`: La caja fuerte que se abre después de la combinación.

```text
Small wall safe dial clicking through numbers, then a heavy steel door unlatching and swinging open with a low creak
```

- [ ] `manija_no.mp3`: La manija de una puerta cerrada que no cede.

```text
Locked brass door handle rattled twice, the latch does not give
```

- [ ] `puerta.mp3`: Puertas de oficina que se abren y se cierran.

```text
Old wooden office door with frosted glass opening and closing, brass latch click, gentle
```

- [ ] `portazo.mp3`: Domino que sale apurado y da un portazo.

```text
Wooden door slammed hard, glass pane rattles in its frame
```

- [ ] `altavoz.mp3`: Don Copal por el altavoz: el chasquido antes y después de hablar.

```text
Old 1930s intercom speaker switching on, short crackle and hum, then a click off
```

- [ ] `reja.mp3`: La reja plegable del montacargas.

```text
Metal accordion gate of an old freight elevator dragged closed, rattling steel, ends with a latch clank
```

- [ ] `montacargas.mp3`: El montacargas que baja o sube.

```text
Old freight elevator motor descending, low electric hum and cables creaking, steady for three seconds
```

- [ ] `pesado.mp3`: Algo muy pesado entra al montacargas y el piso cruje.

```text
Very heavy footsteps stepping onto a wooden freight elevator floor, deep thuds and creaking planks
```

- [ ] `elevador.mp3`: El ascensor de las oficinas que intenta arrancar.

```text
Old elevator machinery trying to start, rising ratchet clicks and electric motor strain
```

- [ ] `apagon.mp3`: Se corta la luz del edificio.

```text
Electrical power cut, a loud spark pop followed by a descending electric hum dying out
```

- [ ] `zumbido.mp3`: Tubos de luz que zumban.

```text
Old fluorescent light buzzing, steady electrical hum with slight flicker
```

## Café (Manny)

- [ ] `taza.mp3`: Tazas y platitos en la mesa.

```text
Porcelain coffee cup set down on a saucer, small clink
```

- [ ] `sorbo.mp3`: Domino que bebe el café con pimienta.

```text
Short sip of hot coffee from a small cup, one gulp, close, dry
```

- [ ] `liquido.mp3`: Café que se sirve o se derrama.

```text
Hot coffee poured from a pot into a porcelain cup, short pour
```

- [ ] `tos.mp3`: Domino que tose con el café picante.

```text
Man coughing hard three times after a spicy drink, dry raspy cough
```

- [ ] `trueno.mp3`: El trueno que hace temblar el café.

```text
Distant rolling thunder getting closer, deep rumble, rain on windows
```

- [ ] `campana.mp3`: La campanita de la puerta del café.

```text
Small brass shop bell above a door ringing as the door opens
```

- [ ] `alcantarilla.mp3`: Domino que cae a la alcantarilla.

```text
Man falling into an open sewer manhole, cartoonish drop with a splash at the bottom and echo
```

- [ ] `desague.mp3`: Agua que se va por el desagüe.

```text
Water draining down a metal street drain, gurgling
```

## Garaje (Glottis)

- [ ] `clank.mp3`: Herramientas y metal en general: el sonido que más se repite.

```text
Heavy steel wrench dropped onto a concrete floor, single metallic clank with ring
```

- [ ] `caida.mp3`: Algo de metal que cae y rebota.

```text
Small metal part falling on concrete, bounces twice
```

- [ ] `tornillo.mp3`: Los tornillos del carburador.

```text
Screwdriver turning a rusty bolt, ratcheting squeaks, the bolt drops onto metal
```

- [ ] `traba.mp3`: El carburador que se traba si se saca el tornillo equivocado.

```text
Metal mechanism jamming, harsh grinding crunch and a stuck clunk
```

- [ ] `palanca.mp3`: La palanca del elevador del garaje.

```text
Large iron lever pulled down, heavy mechanical clunk
```

- [ ] `empujar.mp3`: Glottis empuja la limusina.

```text
Big heavy car pushed slowly on concrete, tires rolling and creaking suspension, effort
```

- [ ] `rueda.mp3`: El triciclo que rueda.

```text
Old tricycle wheel rolling, squeaky axle, a single short squeak
```

- [ ] `trapo.mp3`: Glottis frota con el trapo.

```text
Cloth rag rubbing metal, quick wiping strokes
```

- [ ] `quema.mp3`: La bombilla del montacargas, que quema.

```text
Hand touching a hot light bulb, quick sizzle
```

- [ ] `porton.mp3`: El portón del garaje.

```text
Big metal garage roller door rising, rattling steel slats
```

- [ ] `pared.mp3`: La pared que se rompe.

```text
Brick wall smashed, bricks crumbling and falling, dust
```

- [ ] `tosemotor.mp3`: El motor que tose antes de arrancar.

```text
Old 1930s car engine trying to start, coughing and sputtering, does not start
```

- [ ] `trueque.mp3`: Un objeto que pasa de mano en mano.

```text
Small object handed over, a soft cloth rustle and a light click
```

## Videos

Los efectos de los videos se sintetizan en `juego/arte/videos/sonido.py`. El **tic tac del reloj** de «Un año de fila» ya se rehízo: ahora es un reloj de pared, con el clic del escape y la caja de madera, alternando tic y tac. Si se consigue uno grabado mejor, se deja en `juego/public/sonidos/` y se usa con `grabado('nombre')`, como el fuego.

- [ ] `reloj_pared.mp3`: un solo tic de reloj de pared, para el time-lapse (se repite cada vez más rápido).

```text
Single tick of an old wooden pendulum wall clock, close, dry, very short, no echo
```
