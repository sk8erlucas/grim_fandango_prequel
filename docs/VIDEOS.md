# Videos entre capítulos: libretos

Cuatro videos cortos que unen los capítulos. Cada uno arranca donde termina el anterior y deja todo listo para la primera línea del siguiente.

| Video | Archivo | Duración | Qué cuenta |
|---|---|---|---|
| Intro | `intro.mp4` | — | `[x]` Ya está: el auto salpica a Manny |
| 1 → 2 | `cap1_cap2.mp4` | 48 s | `[~]` Un año de fila |
| 2 → 3 | `cap2_cap3.mp4` | 50 s | `[~]` Un folleto cambia de manos |
| 3 → 4 | `cap3_cap4.mp4` | 55 s | `[~]` La caja llega. Pasa otro año |
| Final | `final.mp4` | 40 s | `[~]` Opcional. La mañana siguiente |

`[x]` definitivo · `[~]` provisorio: filmado con el motor del juego, con las voces y la música del juego

**Para generar los definitivos, usar [GUION_VIDEOS.md](GUION_VIDEOS.md)**: tiene cada video partido en clips de 8 segundos o menos, con prompts, cámara, cuadro inicial y final, voces, música y sonidos.

## Reglas

1. **Manny y Glottis nunca están en el mismo plano**, y ninguno sabe que el otro existe. Pueden verse las consecuencias de uno en el plano del otro.
2. **Cada video repite un objeto** en las dos mitades. Es lo que los une: el papel, el folleto, la media corbata.
3. **A LeMans no se le ve la cara.** Un guante, humo, un cigarro. Nada más.
4. Todos los que mueren en esta historia ya están muertos. Lo que da miedo es **florecer**, y se muestra poco.
5. **Pocas palabras.** Si el plano se entiende sin la línea, sacar la línea.
6. Diálogos en español neutro. Sin carteles escritos por el generador, porque salen mal: los textos se agregan en la edición.

## Cómo armarlos

1. **Una imagen por plano.** Generarla primero, con las referencias de la tabla de abajo. Si la imagen no convence, el video tampoco.
2. **Animar cada imagen** por separado, en clips de 5 a 8 segundos. El movimiento de cámara va escrito en cada plano; uno solo por clip.
3. **Voces aparte**, en ElevenLabs, con las mismas voces del juego. Las líneas que no muestran la boca son a propósito: evitan tener que sincronizarla.
4. **Editar**: planos, voces, sonido y música ([MUSICA.md](MUSICA.md)), en ese orden.
5. **Exportar** en MP4 (H.264), 1280 × 720, 24 cuadros, menos de 15 MB. Van en `juego/public/video/` con el nombre de la tabla.

**Estilo común.** Agregarlo al final de cada prompt:

> Day of the Dead film noir, 1930s art deco with Mesoamerican motifs, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, 16:9, no text, no watermark

**Referencias.** Los generadores no conocen a los personajes, así que hay que subirles una imagen. En los prompts están descritos, sin nombre.

| Personaje | Referencia | Descripción para el prompt |
|---|---|---|
| Manny | `juego/public/retratos/evaristo.webp` o una captura | *thin skeleton with a tall white rectangular skull, blue-grey double-breasted suit, black bow tie* |
| Glottis | `juego/public/retratos/tizon.webp` o una captura | *huge friendly orange demon with small ears, wide toothy grin, blue short-sleeved shirt, red tie, dark trousers* |
| Los demás | `juego/public/retratos/` | Subir el retrato |

Conviene sacar capturas del juego para los lugares: así el video y el capítulo parecen el mismo mundo.

---

## Video 1 → 2: Un año de fila

**48 segundos · 7 planos.** El capítulo 1 termina con Manny leyendo su expediente: la primera hoja es una deuda. El 2 empieza con «Un año de fila para conseguir este escritorio».

**La idea:** Manny hace fila arriba mientras Glottis asciende abajo. Los une el papel que no se rompe.

| # | Seg. | Qué se ve | Cámara | Voz y sonido |
|---|---|---|---|---|
| 1 | 8 | Las manos de Manny sostienen el expediente. Cae una hoja, y otra, y otra. Todas son la deuda | Fija, desde arriba | Papel. **Manny:** «Pensé que lo peor de morirse era la parte de morirse.» |
| 2 | 7 | Manny levanta la vista. Delante, una fila de esqueletos que se pierde en el fondo de un salón enorme | Se aleja despacio | Murmullo, un reloj. Entra la música |
| 3 | 8 | **La misma toma, un año en ocho segundos.** La luz de la ventana va y viene. La fila avanza de a un paso. Manny cambia de postura; un vecino junta telarañas | Fija | El reloj se acelera. Sello, sello, sello |
| 4 | 7 | **Sótano.** Glottis lustra el caño con cariño y se asoma a mirar el formulario de Manny, que sigue tapando la fuga, impecable | Avanza hacia el papel y su cara | Vapor. **Glottis:** «Un año, y ni una arruga. Ojalá yo.» |
| 5 | 6 | Le entregan una gorra diminuta de chofer. Se la pone. Sale a ver su vehículo | Retrocede delante de él | Pasos pesados. **Glottis (aparte):** «¿Con ruedas? ¿Mío?» |
| 6 | 5 | El vehículo: un triciclo oxidado. Se le cae un tornillo. Glottis lo abraza | Baja hasta el tornillo | Tin... tin... **Glottis:** «Tiene tres. ¡Una más que una moto!» |
| 7 | 7 | **Arriba.** Manny llega al frente de la fila. Le dan un escritorio minúsculo mirando a una pared. Se sienta. Toca la campanita | De cerca, su cara contra la pared; corte, se aleja y muestra cien escritorios iguales | ¡Ding! La música se corta con la campana. Negro |

**Prompts de imagen**

```text
1. Top-down close-up of thin white skeleton hands in blue-grey suit sleeves holding a thick old folder, many identical paper sheets sliding out and falling, desk lamp light
2. Vast art deco government hall, endless queue of skeleton people in worn 1930s clothes seen from behind, a thin skeleton with a tall white rectangular skull and blue-grey suit in the foreground, tiny ticket window glowing far away
3. Same hall and queue, side view, tall windows casting moving light, cobwebs growing on a waiting skeleton with a hat, the thin skeleton in the blue-grey suit leaning on his own elbow, bored
4. Dark basement boiler room, huge friendly orange demon in a blue short-sleeved shirt polishing a giant round iron boiler with a rag, an old paper form wrapped around a leaking pipe, orange fire glow
5. The orange demon seen from behind wearing a ridiculously small chauffeur cap, walking towards an open garage door full of light
6. A rusty cargo tricycle alone under a spotlight in a concrete garage, one small screw on the floor in front of it
7. Tiny wooden desk facing a blank wall, thin skeleton in a blue-grey suit sitting with his knees too high, hand over a brass desk bell, rows of a hundred identical desks behind him
```

---

## Video 2 → 3: Un folleto cambia de manos

**50 segundos · 8 planos.** El capítulo 2 termina con El Callado y un folleto que dice «Calavera». El 3 empieza cuando un auto negro frena junto a Manny y una voz le dice «Usted es el del bastón de acero».

**La idea:** seguir el folleto hasta quien lo pidió. Es el video más oscuro. El único respiro es Glottis.

| # | Seg. | Qué se ve | Cámara | Voz y sonido |
|---|---|---|---|---|
| 1 | 6 | La cafetería cerrada. El Callado, solo en la mesa del fondo, dobla el folleto y se lo guarda | Avanza apenas | Neón que zumba. El papel suena fuerte |
| 2 | 6 | El Callado camina por el callejón. Se larga a llover. Un auto negro larguísimo lo espera con el motor en marcha | Lateral, lo acompaña | Lluvia. Entra la música |
| 3 | 6 | La ventanilla baja tres dedos. Sale humo. El Callado, de pie junto al auto, pasa el folleto por la rendija | Avanza hacia la ventanilla | **LeMans:** «¿Y vendió el bastón?» **El Callado:** «Rompió una pared.» |
| 4 | 6 | Interior a oscuras. LeMans, encuadrado del pecho para abajo, alisa el folleto sobre la rodilla con un guante blanco; en la otra mano, el cigarro. Al lado, una maceta con un brote muy lindo | Baja del guante al brote | **LeMans:** «Un hombre con suerte. Hay que darle trabajo antes de que se dé cuenta.» |
| 5 | 6 | El guante acerca al brote un escarabajo de hueso, de cuerda. El escarabajo se detiene. Le sale una flor | Fija, muy cerca. **No mostrar más** | La cuerda se frena. Silencio |
| 6 | 7 | **Garaje.** Glottis, de noche, dibuja un auto en la pared con tiza. Le queda larguísimo. Agrega más. Se acaba la pared | Se aleja con el dibujo | Tararea la melodía. **Glottis:** «Le falta un auto alrededor.» |
| 7 | 6 | Sale a la calle con el carburador bajo un brazo y el bastón en la mano, bajo la lluvia, feliz | Contrapicado, se va calle arriba | Pasos en charcos. Sigue tarareando |
| 8 | 7 | **Otra calle.** Manny camina solo, con el cuello levantado. Dos faros se encienden detrás de él. Su sombra crece en la pared | Fija; la sombra llena el cuadro | Motor suave. La trompeta sostiene una nota. Corte a negro antes de que se dé vuelta |

**Prompts de imagen**

```text
1. Close-up of a bony hand with a heavy ring folding a small travel brochure on a wet café table, red and teal neon reflections, closed bar at night
2. Rainy alley with carved stone walls, silent broad-shouldered skeleton in a dark coat and hat walking towards a very long black 1930s limousine with its headlights on
3. Black limousine rear window open just a few centimeters, thick cigar smoke pouring out, a brochure being passed through the gap, rain drops on polished black metal
4. Dark luxurious car interior, white-gloved hand smoothing a brochure on a knee, a small clay pot with one beautiful pale green sprout beside it, face hidden in shadow
5. Macro shot of a small wind-up beetle made of bone, frozen, with one single perfect flower growing from its back, dark velvet background
6. Concrete garage at night, huge orange demon in a blue short-sleeved shirt drawing an impossibly long car with chalk along the whole wall, single hanging lamp
7. Low angle of the huge orange demon walking up a steep wet cobblestone street in the rain, carburetor under one arm, wooden cane in the other hand, joyful, yellow street lamps
8. Thin skeleton in a blue-grey suit walking alone on a rainy street, seen from the front, two bright headlights turning on behind him, his long shadow growing on a white wall
```

---

## Video 3 → 4: La caja llega

**55 segundos · 9 planos.** El capítulo 3 termina con el auto de Glottis en el fondo del mar y media corbata en cada punta de la ciudad. El 4 empieza en la víspera del Día de los Muertos, con velas en las ventanas.

**La idea:** de la oscuridad a la calidez. La primera mitad muestra qué había en la caja; la segunda, un año de trabajo honesto.

| # | Seg. | Qué se ve | Cámara | Voz y sonido |
|---|---|---|---|---|
| 1 | 6 | El barco, chiquito, en un mar negro. La caja roja en la cubierta | Aérea, lenta | Campana de barco. Cello |
| 2 | 6 | De una ranura de la caja sale un tallo. Un marinero lo mira y retrocede | Avanza hacia la ranura | Madera que cruje |
| 3 | 6 | Una isla con un invernadero encendido, enorme. Adentro, siluetas de flores hasta el techo | El barco entra en cuadro | Trueno lejos. **LeMans (aparte):** «Todo negocio necesita un jardín.» |
| 4 | 7 | **Fondo del mar.** El auto de Glottis, hundido. Por el parabrisas nada un pez de hueso. Se enciende un faro, un segundo, y se apaga | Sube hacia la superficie | Burbujas. Empieza la guitarra |
| 5 | 6 | Glottis cuelga el dibujo de tiza, ahora en papel, en la pared del garaje. En la muñeca lleva la media corbata. Le dan un overol que dice algo que no se lee | Fija | **Glottis:** «Mecánico oficial. Tengo tarjeta. La tarjeta es más chica que mi dedo.» |
| 6 | 6 | Manny, subido a un banquito, cuelga en un marco la otra media corbata. Queda torcida. La endereza. Queda torcida | Avanza despacio | Un clavo. **Manny:** «Mi primer ascenso.» |
| 7 | 6 | Por la puerta de Domino entran clientes con abrigos caros. Por la de Manny, uno con una valija atada con piolín | Fija, las dos puertas en el mismo cuadro | Risas y copas de un lado. Silencio del otro |
| 8 | 6 | La ciudad de noche. Se encienden velas en las ventanas, una por una, hasta el horizonte | Aérea, sube | Marimba |
| 9 | 6 | Desde la calle, el edificio: una ventana encendida arriba de todo y la rejilla del garaje iluminada abajo de todo. Se apagan las demás | Se aleja | La guitarra queda sola. Fundido a negro |

En el plano 9 están los dos, pero solo como luces. Es lo más cerca que llegan en los videos.

**Prompts de imagen**

```text
1. Aerial view of a small old steamship on a black sea at night, one red wooden crate on its deck, moonlight
2. Close-up of a red wooden crate with slits, a green stem with a small white flower growing out of one slit, a skeleton sailor in a mustard cap stepping back in fear
3. Rocky island at night with one enormous glowing glass greenhouse, silhouettes of tall flowers inside, small ship approaching
4. Underwater, sunken homemade car built from an old hearse with four different wheels, resting on the sea floor, a small bone fish swimming through it, one headlight glowing green
5. Huge orange demon in a garage pinning a drawing of an impossibly long car on the wall, half of a grey necktie tied around his wrist, proud smile
6. Office wall with a small framed half of a cut grey necktie, hanging crooked, thin white skeleton hand straightening it
7. Office corridor with two doors side by side, left one glowing with party lights and rich skeletons in fur coats, right one dim with a single poor skeleton holding a suitcase tied with string
8. Aerial view of a crooked art deco city at night, hundreds of candles lit in the windows, marigold garlands between the buildings
9. Tall art deco office tower at night seen from the street, all windows dark except one at the very top and a glowing garage grate at the very bottom
```

---

## Final: La mañana siguiente (opcional)

**40 segundos · 6 planos.** Va después de «Se conocieron al día siguiente», antes de los créditos o detrás de ellos. El capítulo 4 ya cierra solo, así que este video es un regalo y no hace falta para entender nada.

**La idea:** mostrar el momento en que se van a conocer y **cortar un segundo antes**.

| # | Seg. | Qué se ve | Cámara | Voz y sonido |
|---|---|---|---|---|
| 1 | 6 | Amanece. Las velas de las ventanas se apagan con humo. Pétalos en la calle | Baja hacia el edificio | Pájaros. Un silbido: la melodía |
| 2 | 6 | Los zapatos de Manny, brillantes, cruzan el vestíbulo. En el piso se refleja la guadaña doblada | A la altura del piso, lo sigue | Pasos |
| 3 | 7 | Glottis, dormido sobre el capó, abraza una llave. Se despierta. Se acomoda la media corbata | Fija | Ronquido. **Glottis:** «¡Estaba escuchando!» |
| 4 | 7 | El ascensor baja. La flecha marca los pisos. Los zapatos golpean el piso, impacientes | Sube de los zapatos a la flecha | El golpeteo sigue la melodía |
| 5 | 7 | **Pantalla partida por la puerta.** Desde adentro del ascensor, Manny de espaldas, con la mano en la reja mientras pasan los pisos | Avanza hacia la reja | Se oye tararear del otro lado. **Manny:** «Qué raro. Esa la conozco.» |
| 6 | 7 | Desde el garaje, la puerta empieza a abrirse. Entra una línea de luz. Llega a los pies de Glottis, que se da vuelta y sonríe | Fija | ¡Ding! **Negro.** La melodía se completa |

**Prompts de imagen**

```text
1. Sunrise over a crooked art deco city, thin smoke rising from candles in hundreds of windows, orange marigold petals covering an empty street
2. Floor-level shot of very shiny black shoes walking across a polished marble lobby, reflection of a folded scythe on the floor
3. Huge orange demon sleeping on the hood of a car, hugging a wrench, half of a grey necktie around his wrist, morning light through a garage grate
4. Old elevator floor indicator with a brass arrow above a scissor gate, warm light, shiny black shoes below
5. Inside an old elevator, thin white skeleton hand in a dark suit sleeve reaching for a brass scissor gate, bright crack of light
6. Dark garage, elevator door opening just a little, one blade of warm light crossing the floor and reaching a huge orange demon who turns around smiling
```

---

## Voces para grabar

| Archivo | Quién | Línea |
|---|---|---|
| `v12_ma_morirse` | Manny | Pensé que lo peor de morirse era la parte de morirse. |
| `v12_gl_arruga` | Glottis | Un año, y ni una arruga. Ojalá yo. |
| `v12_gl_ruedas` | Glottis | ¿Con ruedas? ¿Mío? |
| `v12_gl_tres` | Glottis | Tiene tres. ¡Una más que una moto! |
| `v23_le_vendio` | LeMans | ¿Y vendió el bastón? |
| `v23_ca_pared` | El Callado | Rompió una pared. |
| `v23_le_suerte` | LeMans | Un hombre con suerte. Hay que darle trabajo antes de que se dé cuenta. |
| `v23_gl_auto` | Glottis | Le falta un auto alrededor. |
| `v34_le_jardin` | LeMans | Todo negocio necesita un jardín. |
| `v34_gl_tarjeta` | Glottis | Mecánico oficial. Tengo tarjeta. La tarjeta es más chica que mi dedo. |
| `v34_ma_ascenso` | Manny | Mi primer ascenso. |
| `vf_gl_escuchando` | Glottis | ¡Estaba escuchando! |
| `vf_ma_conozco` | Manny | Qué raro. Esa la conozco. |

## Cómo están conectados

`/video.html?v=<video>` reproduce un video con sus subtítulos, deja saltarlo (Espacio, Enter o Escape) y sigue con el capítulo siguiente.

| Después de | Video | Estado |
|---|---|---|
| Capítulo 1 | `/video.html?v=cap1_cap2` | Falta: conectarlo cuando esté el final del capítulo, con `location.href = '/video.html?v=cap1_cap2'` |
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
