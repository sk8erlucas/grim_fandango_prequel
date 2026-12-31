# Pendientes: qué falta conseguir

Todo lo que falta, en un solo lugar. El juego ya funciona entero: esto lo mejora. Cuando algo llega y queda puesto, se borra de acá.

| Qué | Falta | Por dónde empezar |
|---|---|---|
| [Videos](#videos) | 26 clips | Los 3 de «Un año de fila» |
| [Música](#música) | 1 tema y los créditos de 8 | `cap3_cap4.mp3` |
| [Imágenes](#imágenes) | **Nada** | — |
| [Personajes](#personajes-3d) | 5 | `eva` |
| [Objetos](#objetos-3d) | 16 | `valvula` |
| [Sonidos](#sonidos) | 70 (hoy suenan, pero sintetizados) | `clank` y `puerta` |
| Voces | **Nada** | — |

**Dónde dejar las cosas**

| Qué | Dónde |
|---|---|
| Clips de video | `recursos/videos/capN/`, con el nombre que dice cada guion |
| Música | carpeta `musica` en la raíz |
| Sonidos | carpeta `sonidos` en la raíz, en MP3, con el nombre de la tabla |
| Personajes y objetos | la carpeta de Meshy, sin renombrar, en la raíz |

Si algo sale de una biblioteca (Pixabay, Freesound), hay que anotar título, autor y enlace para los créditos.

---

## Videos

Cada video tiene su archivo, con los prompts listos para copiar. Cómo se arman: [videos/LEEME.md](videos/LEEME.md).

| Orden | Video | Clips que faltan |
|---|---|---|
| 1 | [Capítulo 1 → 2: Un año de fila](videos/1_cap1_cap2.md) | **3:** 5, 6 y 7 |
| 2 | [Capítulo 2 → 3: Un folleto cambia de manos](videos/2_cap2_cap3.md) | 8 |
| 3 | [Capítulo 3 → 4: La caja llega](videos/3_cap3_cap4.md) | 9, y la música |
| 4 | [Final: La mañana siguiente](videos/4_final.md) | 6 |

## Música

- [ ] **`cap3_cap4.mp3`**: 55 segundos, para el video 3 → 4. Hoy suena una versión sintetizada. Generar **instrumental**, en Suno, Udio o ElevenLabs Music.

```text
Dark sea atmosphere with solo low cello, 60 bpm, A minor, distant ship bell, one ominous low chord at 0:12, at 0:19 everything changes into a tender solo nylon guitar melody, soft marimba joins at 0:37, warmest and fullest at 0:43, guitar alone at 0:49, ends unresolved, 55 seconds, instrumental
```

- [ ] **Créditos:** falta saber de dónde salieron ocho temas que ya suenan. Hacen falta título, autor o generador, y enlace: `capitulo3`, `capitulo4`, `gramofono_domino`, `radio_garaje`, `persecucion`, `sproutella`, `tema_final` y `video_2_3`. Se anotan en la tabla de [MUSICA.md](MUSICA.md).

## Imágenes

No falta ninguna. Las que hay, con sus prompts, están en [IMAGENES.md](IMAGENES.md).

## Personajes 3D

Ya están en el juego, pero hechos por código: lisos y sin texturas. Van por tiempo en pantalla. Subir como referencia `juego/public/retratos/<nombre>.webp`. Las reglas de exportación están en [ASSETS_MESHY.md](ASSETS_MESHY.md).

- [ ] **`eva`**: la secretaria de Don Copal. Está casi siempre sentada detrás del escritorio. Alto 1,77 m. No es la `secretaria` lechuza del capítulo 1 (Tanda 3): son dos personajes distintos, cada una con su modelo y su voz.
  > sharp witty 1940s secretary woman, short black wavy bob hair, red cat-eye glasses, pencil behind the ear, pearl necklace, emerald green fitted knee-length suit dress with cream lapels, leather belt, red camellia brooch
- [ ] **`olmedo`**: el juez del puerto. Alto 1,7 m.
  > pompous fat harbor judge, big white curled wig, golden pince-nez, ruffled white jabot, black robe to the knee with burgundy trim, bulging pockets with coins, gold chain
- [ ] **`alma`**: Alma Buendía, maestra rural. Alto 1,57 m.
  > gentle elderly rural schoolteacher woman, grey hair bun with a piece of chalk stuck in it, round gold glasses, plum knee-length wool dress, cream knitted shawl over the shoulders, red apple brooch, pocket with colored pencils
- [ ] **`taxista`**: supersticioso. Alto 1,63 m.
  > nervous night taxi driver, tired eye sockets with dark bags, flat cap with yellow and black checkered band, small moustache, olive knitted vest, yellow scarf, string of lucky charms across the chest
- [ ] **`marinero`**: sale solo en el epílogo. Alto 1,69 m.
  > broad old sailor, mustard wool beanie, grey bone-like beard, navy blue pea coat, striped shirt, heavy boots

Al final de cada prompt:

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

> full body humanoid skeleton character, stylized skull face with big dark eye sockets, closed teeth, A-pose, arms away from body, legs apart, empty hands, symmetrical

## Objetos 3D

También existen ya, hechos por código. Al final de cada prompt va el mismo estilo:

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

**Primero, los que se ven de cerca**

- [ ] **`valvula`**: hay que mantenerla cerrada con peso. Alto 0,5 m, 5.000 triángulos.
  > large brass steam escape valve with hinged flat lid and lever, mounted on short pipe
- [ ] **`manometro`**: la aguja se hace por código, para poder moverla. Ancho 0,6 m, 3.000 triángulos.
  > oversized round pressure gauge, blank dial face, brass rim, no needle
- [ ] **`lustradora`** (cap. 4): los cepillos van por código. Alto 1,85 m, 7.000 triángulos.
  > coin-operated shoe polishing machine cabinet, art deco, glossy red with brass trim, big golden star ringed by light bulbs, speaker grille, coin slot, open foot recess at the bottom without brushes
- [ ] **`ofrenda`** (cap. 4): ancho 1,1 m, 10.000 triángulos.
  > three-step day of the dead altar, papel picado trim, marigold flowers, candles, small framed portrait, scattered petals
- [ ] **`carrito_flores`** (cap. 3): el carro de la florista. Ancho 1,7 m, 8.000 triángulos.
  > old wooden florist street cart, two spoked wheels, striped awning, buckets of flowers, wrapping paper rolls
- [ ] **`puesto_juez`** (cap. 3): ancho 1,5 m, 8.000 triángulos.
  > improvised outdoor judge bench made of harbor crates and a pulpit, umbrella on top, scales of justice, stamps
- [ ] **`guadana`** (cap. 4): entera, sin plegar. Alto 1,75 m, 4.000 triángulos.
  > elegant long scythe, slightly crooked dark wooden handle, brass fittings, thin curved polished steel blade
- [ ] **`raton`** (cap. 3): primer plano. Largo 0,15 m, 4.000 triángulos.
  > tiny mouse skeleton curled up asleep, small pastel flowers blooming from its bones

**Después**

- [ ] **`trofeo`** (cap. 2): alto 1,7 m, 5.000 triángulos.
  > salesman of the century trophy, golden skeletal hand holding a travel brochure, stepped black marble pedestal
- [ ] **`palmera`** (caps. 2 y 4): alto 1,6 m, 5.000 triángulos.
  > neglected potted office palm, drooping leaves, stepped jade green art deco pot
- [ ] **`barco`** (cap. 3): se ve de lejos. Largo 8 m, 10.000 triángulos.
  > small old cargo ship, rusty dark hull, wheelhouse with lit windows, single funnel, crane boom
- [ ] **`regalo`** (cap. 4), sin la cinta, que se la lleva Manny. Ancho 0,4 m, 2.000 triángulos.
  > purple gift box with golden star pattern, closed lid, no ribbon
- [ ] **`mesa_fiesta`** (cap. 4): alto 1,1 m, 5.000 triángulos.
  > small round marble bar table with champagne bottle, three glasses and a little golden star trophy

**Detalles de ambiente del capítulo 1**: no están en el juego, serían un agregado

- [ ] **`pila_papeles`**: se repite. Alto 0,8 m, 3.000 triángulos.
  > tall leaning stack of old paper files tied with string
- [ ] **`carbon`**: ancho 1,2 m, 4.000 triángulos.
  > pile of coal with a shovel stuck in it
- [ ] **`planta_seca`**: alto 1 m, 4.000 triángulos.
  > dead office plant in a cracked ceramic pot, drooping dry leaves

## Sonidos

Hoy los sintetiza el navegador: sirven, pero suenan a juguete. Los prompts son para **ElevenLabs › Sound Effects**; también sirve buscarlos en [Pixabay](https://pixabay.com/sound-effects/) o [Freesound](https://freesound.org/). Cortos, de medio segundo a tres.

**Si solo haces diez:** `clank`, `puerta`, `taza`, `reja`, `altavoz`, `empujar`, `palanca`, `trapo`, `aire` y `bocinazo`. Los primeros ocho se repiten en varios capítulos o suenan muchas veces.

### En varios capítulos

| | Archivo `.mp3` | Dónde suena | Prompt |
|---|---|---|---|
| [ ] | `clank` | Herramientas y metal en general: el sonido que más se repite. | Heavy steel wrench dropped onto a concrete floor, single metallic clank with ring |
| [ ] | `puerta` | Puertas de oficina que se abren y se cierran. | Old wooden office door with frosted glass opening and closing, brass latch click, gentle |
| [ ] | `palanca` | La palanca del elevador del garaje. | Large iron lever pulled down, heavy mechanical clunk |
| [ ] | `trapo` | Glottis frota con el trapo. | Cloth rag rubbing metal, quick wiping strokes |
| [ ] | `tornillo` | Los tornillos del carburador. | Screwdriver turning a rusty bolt, ratcheting squeaks, the bolt drops onto metal |
| [ ] | `traba` | El carburador que se traba si se saca el tornillo equivocado. | Metal mechanism jamming, harsh grinding crunch and a stuck clunk |
| [ ] | `caida` | Algo de metal que cae y rebota. | Small metal part falling on concrete, bounces twice |
| [ ] | `empujar` | Glottis empuja la limusina. | Big heavy car pushed slowly on concrete, tires rolling and creaking suspension, effort |
| [ ] | `rueda` | El triciclo que rueda. | Old tricycle wheel rolling, squeaky axle, a single short squeak |
| [ ] | `reja` | La reja plegable del montacargas. | Metal accordion gate of an old freight elevator dragged closed, rattling steel, ends with a latch clank |
| [ ] | `portazo` | Domino que sale apurado y da un portazo. | Wooden door slammed hard, glass pane rattles in its frame |
| [ ] | `retrato` | El retrato torcido que se corre de la pared. | Heavy framed painting slid sideways along a plaster wall, short wooden scrape |
| [ ] | `liquido` | Café que se sirve o se derrama. | Hot coffee poured from a pot into a porcelain cup, short pour |
| [ ] | `trueno` | El trueno que hace temblar el café. | Distant rolling thunder getting closer, deep rumble, rain on windows |
| [ ] | `tosemotor` | El motor que tose antes de arrancar. | Old 1930s car engine trying to start, coughing and sputtering, does not start |

### Capítulo 2

| | Archivo `.mp3` | Dónde suena | Prompt |
|---|---|---|---|
| [ ] | `taza` | Tazas y platitos en la mesa. | Porcelain coffee cup set down on a saucer, small clink |
| [ ] | `sorbo` | Domino que bebe el café con pimienta. | Short sip of hot coffee from a small cup, one gulp, close, dry |
| [ ] | `tos_domino` | Domino que tose con el café picante. | Man coughing hard three times after a spicy drink, dry raspy cough |
| [ ] | `altavoz` | Don Copal por el altavoz: el chasquido antes y después de hablar. | Old 1930s intercom speaker switching on, short crackle and hum, then a click off |
| [ ] | `campana` | La campanita de la puerta del café. | Small brass shop bell above a door ringing as the door opens |
| [ ] | `rodillo` | El bastón pasado como rodillo sobre la lista, el carbón y el folleto. | Wooden cane rolled slowly back and forth over sheets of paper on a desk, soft rumbling roll with paper rustle, four passes |
| [ ] | `caja` | La caja fuerte que se abre después de la combinación. | Small wall safe dial clicking through numbers, then a heavy steel door unlatching and swinging open with a low creak |
| [ ] | `manija_no` | La manija de una puerta cerrada que no cede. | Locked brass door handle rattled twice, the latch does not give |
| [ ] | `montacargas` | El montacargas que baja o sube. | Old freight elevator motor descending, low electric hum and cables creaking, steady for three seconds |
| [ ] | `pesado` | Algo muy pesado entra al montacargas y el piso cruje. | Very heavy footsteps stepping onto a wooden freight elevator floor, deep thuds and creaking planks |
| [ ] | `elevador` | El ascensor de las oficinas que intenta arrancar. | Old elevator machinery trying to start, rising ratchet clicks and electric motor strain |
| [ ] | `apagon` | Se corta la luz del edificio. | Electrical power cut, a loud spark pop followed by a descending electric hum dying out |
| [ ] | `zumbido` | Tubos de luz que zumban. | Old fluorescent light buzzing, steady electrical hum with slight flicker |
| [ ] | `alcantarilla` | Domino que cae a la alcantarilla. | Man falling into an open sewer manhole, cartoonish drop with a splash at the bottom and echo |
| [ ] | `desague` | Agua que se va por el desagüe. | Water draining down a metal street drain, gurgling |
| [ ] | `quema` | La bombilla del montacargas, que quema. | Hand touching a hot light bulb, quick sizzle |
| [ ] | `porton` | El portón del garaje. | Big metal garage roller door rising, rattling steel slats |
| [ ] | `pared` | La pared que se rompe. | Brick wall smashed, bricks crumbling and falling, dust |
| [ ] | `trueque` | Un objeto que pasa de mano en mano. | Small object handed over, a soft cloth rustle and a light click |

### Capítulo 3

| | Archivo `.mp3` | Dónde suena | Prompt |
|---|---|---|---|
| [ ] | `llave` | Una llave o interruptor que se acciona | Old metal key switch turned once, short solid click |
| [ ] | `mirilla` | Florián abre la mirilla de la puerta del depósito | Small metal peephole slider opened on a heavy door, quick scrape and clack |
| [ ] | `estornudo` | El estornudo de Florián | Big comic male sneeze, long inhale then explosive, slightly muffled behind a door |
| [ ] | `soga` | La cinta o la soga que se ata y se tensa | Rope pulled tight around a wooden crate, creaking fibers |
| [ ] | `rasga` | Tela o cinta que se corta de golpe | Fabric ribbon ripped in one quick tear |
| [ ] | `agua` | La lata que se vuelca en la canaleta | Small amount of water poured from a tin can into a metal gutter, running away |
| [ ] | `jabon` | El jabón frotado en la tabla | Wet bar of soap rubbed along a wooden plank, squeaky and slippery |
| [ ] | `chirrido` | Metal sin aceitar (también caps. 1 y 4) | Rusty metal hinge squeaking twice, high pitched |
| [ ] | `aceite` | Unas gotas de la aceitera (también cap. 1) | Oil can squeezed three times, tiny metallic pops and drips |
| [ ] | `chispa` | Chispazo eléctrico (también cap. 1) | Single bright electric spark, short crackle |
| [ ] | `rayo` | El rayo que cae cerca | Lightning strike very close, sharp crack followed by rolling thunder, rain |
| [ ] | `bocina` | La bocina del taxi | 1930s car horn, two short honks and a long one |
| [ ] | `frenada` | El auto que frena en el empedrado | Old car skidding to a stop on wet cobblestones, tires squealing |
| [ ] | `chapuzon` | El auto que cae al mar | Heavy car falling into the sea, huge splash, water settling |
| [ ] | `burbujas` | El auto que se hunde | Large underwater bubbles rising from a sinking car, deep gurgle |
| [ ] | `olas` | El mar contra el muelle | Small waves lapping against a stone pier at night |
| [ ] | `campanada` | El reloj de la torre | Single deep church tower bell strike, distant, long decay |
| [ ] | `sirena` | La sirena del barco | Old steamship horn, one long low blast, distant, foggy harbor |

### Capítulo 4

| | Archivo `.mp3` | Dónde suena | Prompt |
|---|---|---|---|
| [ ] | `aire` | El tubo neumático se lleva la cápsula | Pneumatic mail tube sucking in a capsule, strong whoosh then a hollow thump far away |
| [ ] | `llega` | La cápsula que llega por el tubo | Capsule arriving through a pneumatic tube, rattling closer and landing with a brass clack |
| [ ] | `cadena` | El ascensor que se mueve | Old freight elevator chain and pulley running, steady metallic rattle |
| [ ] | `boton` | El botón del ascensor | Old brass elevator call button pressed, chunky click |
| [ ] | `ding` | La campanita del ascensor | Elegant old elevator bell, single warm ding |
| [ ] | `rebote` | La corneta que baja rebotando por la tolva | Brass horn tumbling down a metal chute, four clanging bounces fading away |
| [ ] | `golpecito` | Dos golpecitos en el capó | Knuckles tapping twice on a car hood, light hollow metal |
| [ ] | `golpellave` | Una llave inglesa contra un caño | Wrench tapping on a metal pipe, single clean hit |
| [ ] | `frota` | El betún que se mezcla y se frota | Soft cloth rubbing thick shoe polish in circles, three passes |
| [ ] | `vacia` | El aire que se escapa del compresor | Compressed air released from a tank valve, long hiss fading out |
| [ ] | `protesta` | La máquina de lustrar se queja | Old coin machine jamming, motor groaning, brushes stuck, metal clunk |
| [ ] | `cuac` | La bocina sin corneta | Broken rubber bulb car horn, weak quack like a duck with a cold |
| [ ] | `bocinazo` | La bocina armada, el momento clave | Enormous brass car horn blast in an underground garage, rich chord, long echo |
| [ ] | `vuela` | La carpeta que sale volando | Paper folder thrown through the air, pages fluttering, landing on a desk |
| [ ] | `pagina` | Eva da vuelta una hoja | Single page of a book turned slowly, close |
| [ ] | `fosforo` | Se prende un fósforo | Match struck and flaring up, close |
| [ ] | `arranca` | El motor del auto, afinado | Powerful vintage car engine starting at once and settling into a smooth deep idle |

### Videos

| | Archivo `.mp3` | Dónde suena | Prompt |
|---|---|---|---|
| [ ] | `reloj_pared` | El time-lapse de «Un año de fila» | Single tick of an old wooden pendulum wall clock, close, dry, very short, no echo |

Quedan sintetizados a propósito: `motivo`, `tarareo` y `melodia`. Son las cuatro notas de Glottis y tienen que sonar afinadas.
