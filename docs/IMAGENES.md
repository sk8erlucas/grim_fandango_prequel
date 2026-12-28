# Imágenes para generar

`[x]` ya está en el juego · `[ ]` falta generarla

Los prompts están en inglés. Al final de cada uno, agregar el estilo común.

> Day of the Dead film noir, 1930s art deco, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, no text, no watermark

## Cómo entregarlas

Dejarlas en la raíz del proyecto, si es posible con el nombre de la lista. Al integrarlas se recortan, se achican y se suman al juego; el original queda en `juego/arte/`.

Conviene que cada una pese menos de 1 MB.

## Menú principal

- [x] **`fondo`**: la imagen grande del menú. Ahora es el primer cuadro del video (1280 × 720). Al tocar Jugar, el menú se desvanece sobre esta imagen y arranca el video, así que tiene que ser igual a ese primer cuadro.

  El tercio izquierdo tiene que quedar oscuro y vacío, porque ahí van el título y las opciones.
  > wide shot of a tiny night office made entirely of bones: a desk built from ribs and femurs, a lamp with a spine for an arm, stacks of old files, a small skeleton clerk in a suit sitting on the right side waiting with a wet paper form, a window with a full moon and a crooked art deco city, left third of the image in deep empty shadow

- [x] **`titulo`**: el título escrito con huesitos.

### Otras ideas para `fondo`

> a long art deco corridor seen from a low angle, columns made of stacked vertebrae, a small skeleton in a suit standing far away on the right under a single amber lamp, checkered floor, left third in deep shadow

> a skeleton mail clerk's bony hand resting on a counter beside a bronze stamp and a wet paper form, close-up on the right side, blurred teal office behind, left third in deep shadow

## Inventario

El mismo papel se ve en el inventario, en el cursor y en la mano del personaje. Van en `juego/public/inventario/`.

Los dos papeles: verticales, **3:4** (900 × 1200), **de frente y bien derechos**, sin sombra en el piso, con **fondo transparente**.

- [x] **`formulario_mojado`**: el formulario de Manny, empapado.
  > single old official paper form, soaking wet, front view, perfectly flat and straight, aged cream paper, wrinkled and warped by water, dark translucent wet patches, blue fountain pen handwriting running and bleeding downwards, small skull emblem at the top, ruled empty lines, two dotted boxes at the bottom for signature and stamp, water droplets with highlights, 1930s bureaucratic design, isolated on a plain flat background

- [x] **`duplicado_rosa`**: la copia seca y en blanco.
  > single clean pink carbon copy of an official paper form, front view, perfectly flat and straight, two horizontal fold creases, small skull emblem at the top, ruled empty lines, two empty dotted boxes at the bottom for signature and stamp, two punched holes at the top, one slightly bent corner, 1930s bureaucratic design, isolated on a plain flat background

  Si la letra chica sale ilegible o inventada, no importa: queda mejor sin texto y lo escribe el juego.

- [x] **`bolsillo_manny`**: fondo del inventario de Manny. 1600 × 1000, sin objetos, con el centro despejado.
  > inside of an open grey 1930s suit jacket seen from the front, burgundy satin lining with fine stripes, grey wool lapels framing both sides, hand stitching, one inner pocket at the bottom, empty center, soft warm lamplight, dark edges

- [x] **`bolsillo_glottis`**: fondo del inventario de Glottis. Mismo tamaño y encuadre.
  > inside of an open blue mechanic work jacket seen from the front, worn brown canvas lining with oil stains, thick visible stitching, one big patched pocket at the bottom, empty center, warm furnace light, dark edges

### Objetos del bolsillo

Los de ahora son fotos de modelos simples hechos por código y se ven lisos, sin textura. Hay que regenerar los que están sin marcar. Quedan bien como están `aceitera`, `sello`, `formulario` y `duplicado`.

Todos verticales, **3:4** (900 × 1200), con **fondo transparente**, el objeto entero, centrado y ocupando casi todo el cuadro. Dejarlos en la raíz con el nombre de la lista. No importa si vienen con fondo gris o blanco liso: el original va a `juego/arte/imagenes/<nombre>.jpeg` y `python iconos.py <nombre>`, desde esa carpeta, lo recorta y lo deja en `juego/public/inventario/<nombre>.webp`, a 600 × 800, en lugar del actual.

Al final de cada prompt, en lugar del estilo común, agregar este, para que parezcan de la misma mano que la aceitera y el sello:

> single object, three-quarter view, stylized hand-painted 3D game prop, rich worn textures, aged materials with visible scratches and patina, 1930s art deco, warm key light from the upper left, soft cool rim light, no text, no cast shadow, isolated on a plain flat background

#### Capítulo 1

- [x] **`trapo`**: trapo seco (también se usa en los capítulos 2 y 4)
  > crumpled old workshop rag, frayed edges, visible cloth weave, oil and grease stains, soft folds
- [x] **`trapo_humedo`**: el mismo trapo, mojado. Conviene generarlo a partir del anterior
  > same workshop rag soaking wet, darker heavy cloth, dripping water drops, wet highlights

#### Capítulo 2

- [x] **`baston`**: bastón barato (también en el 3)
  > cheap varnished wooden walking cane, curved handle, brass ring, black rubber tip, small price tag on a string, diagonal
- [x] **`zapatos`**: zapatos gastados
  > pair of worn-out brown leather 1930s shoes, untied laces, creased toes, one sole peeling off
- [x] **`llave_maestra`**: llave maestra con cabeza de calavera
  > heavy antique brass master key, skull-shaped bow, flat screwdriver-like tip, scratched patina
- [x] **`llave_inglesa`**: llave inglesa (también en el 4)
  > big steel adjustable wrench, red painted handle with chipped paint, worn jaws
- [x] **`correa`**: correa de cuero
  > thick coiled brown leather machine belt, brass buckle joint, cracked worn surface
- [x] **`pimienta`**: pimienta fantasma
  > small glass pepper shaker with a dented chrome cap, pale glowing ghostly green powder inside, blank label with a tiny skull
- [x] **`carburador`**: carburador (también en el 3)
  > vintage brass and copper car carburetor, round float bowl, intake horn, screws, oil grime
- [ ] **`bombilla`**: bombilla encendida
  > vintage round light bulb, glowing amber filament visible through the glass, brass screw base
- [x] **`lata`**: lata con embudo
  > old dented tin can with a brass funnel on top, worn red paint band, empty
- [ ] **`lata_llena`**: la misma lata, llena. Conviene generarla a partir de la anterior
  > same dented tin can with brass funnel, full of dark bubbling coffee, faint ghostly green steam
- [ ] **`cafetera`**: cafetera italiana
  > eight-sided aluminum moka pot, black bakelite handle and knob, brass safety valve, burnt base, scratches

#### Capítulo 3

- [ ] **`ramo`**: ramo de tres flores
  > small bouquet of an orange chrysanthemum, a white carnation and a purple lily, brown paper wrap, thin red ribbon
- [ ] **`corbata`**: corbata de Manny
  > dark teal 1930s silk necktie with thin mustard diagonal stripes, knotted, slightly wrinkled
- [ ] **`farol`**: farol
  > old red railway lantern, wire handle, thick glass, warm yellow flame inside, soot marks
- [ ] **`papel_azul`**: celofán azul
  > roll of translucent blue cellophane, partly unrolled, crinkled shiny surface
- [ ] **`papel_rojo`**: celofán rojo. Igual al anterior, en rojo
  > roll of translucent red cellophane, partly unrolled, crinkled shiny surface
- [ ] **`tabla`**: tabla
  > weathered wooden plank, visible grain, bent nails, damp dark edges
- [ ] **`jabon`**: jabón de lavanda
  > worn bar of lavender soap, wet and shiny, a few bubbles, small lavender sprig
- [ ] **`cinta_ramo`**: cinta del ramo
  > thin red satin ribbon, loosely coiled, frayed ends
- [ ] **`tuerca_suerte`**: tuerca de la suerte
  > large brass hexagonal nut on a worn leather loop, polished by touch, scratches
- [ ] **`rueda_avion`**: rueda de avión
  > small vintage airplane wheel, thick black rubber tire, riveted steel hub, front view
- [ ] **`rueda_carretilla`**: rueda de carretilla
  > old wheelbarrow wheel, thin rubber tire, green painted iron spokes, rust, front view
- [ ] **`rueda_piano`**: rueda de piano
  > tiny antique piano caster wheel, brass fork, amber glass wheel
- [ ] **`rueda_cochecito`**: rueda de cochecito
  > vintage baby carriage wheel, white rubber tire, thin chrome spokes, candies stuck inside, front view
- [ ] **`cable`**: cable
  > coil of thick black cloth-covered electric cable, copper ends, red clamp
- [ ] **`petalos`**: pétalos
  > small pile of glowing warm marigold petals, magical soft light
- [ ] **`agua`**: lata de agua
  > old dented tin can with a brass funnel, full of clear rain water, drops on the outside
- [ ] **`cafe`**: termo de café
  > dark green 1930s thermos flask, metal cup lid, dents and scratches
- [ ] **`freno`**: palanca de freno
  > vintage car hand brake lever, brake drum with brass bolts, red knob, new and clean

#### Capítulo 4

- [ ] **`capsula`**: cápsula del tubo
  > pneumatic tube mail capsule, thick glass cylinder, brass caps, red felt rings
- [ ] **`betun`**: lata de betún
  > open round tin of glossy black shoe polish, brass lid leaning behind, small star emblem
- [ ] **`bufanda`**: bufanda de Domino
  > elegant folded mustard silk scarf, red stripes, fringed ends, soft sheen
- [ ] **`bufanda_manchada`**: la misma bufanda, manchada. Conviene generarla a partir de la anterior
  > same mustard silk scarf ruined with black shoe polish smears
- [ ] **`reglamento`**: reglamento
  > very thick old burgundy leather rule book, brass corners, blank cover plate, yellowed pages
- [ ] **`bujia`**: bujía
  > vintage car spark plug, white ceramic body, brass terminal, steel thread, tiny blue spark
- [ ] **`cinta_roja`**: cinta roja con moño
  > red satin ribbon tied in a formal bow, loose tail
- [ ] **`corneta`**: corneta
  > large golden phonograph horn, fluted flower-shaped bell, brass patina
- [ ] **`llave_armario`**: llave del armario
  > small brass locker key, round bow, blank cardboard tag on a string
- [ ] **`cera`**: cera de carrocería
  > open round tin of creamy yellow car wax, used surface, blank label
- [ ] **`aceite_tibio`**: aceite tibio
  > small glass bottle of golden oil, conical spout, blank label, warm glow
- [ ] **`hollin`**: hollín
  > pile of fine black soot on a sheet of old paper, dust floating
- [ ] **`destornillador`**: destornillador
  > long vintage screwdriver, worn red wooden handle, brass ferrule
- [ ] **`pera_goma`**: pera de goma
  > red rubber squeeze bulb of an old car horn, brass collar, worn rubber
- [ ] **`bocina_armada`**: bocina armada: la pera, la cápsula y la corneta de arriba, unidas
  > improvised car horn, red rubber bulb joined by a glass and brass tube to a golden phonograph horn

## Elegir capítulo

Hecho con capturas del juego, de 640 × 360, en `juego/public/menu/capitulo1-4.webp`. Los prompts quedan por si algún día se quieren reemplazar.

- [x] **`capitulo1`**: El sótano y la ventanilla
  > cutaway of a building: upstairs a small skeleton in a suit holding a wet form over a glowing floor vent, downstairs a huge round iron boiler with fire inside
- [x] **`capitulo2`**: El nacimiento del negocio
  > messy travel agency cubicle with a tiny desk, a cheap wooden cane for sale, a coffee cup, posters of faraway places without text
- [x] **`capitulo3`**: El primer encargo de LeMans
  > foggy harbor at night, a sealed wooden crate on the dock, green sparks from a strange engine in the smoke
- [x] **`capitulo4`**: El día antes
  > underground garage with a long hot rod covered by a cloth, two shadows on the wall that almost touch, marigold petals on the floor

## Dentro del juego

- [x] **`carga`**: para mostrar mientras carga, cuando no hay video. 1920 × 1080.
  > an hourglass made of small bones with marigold petals instead of sand, centered, black background, single amber spotlight
- [x] **`retrato_manny`** y **`retrato_glottis`**: para los diálogos y el inventario. 512 × 512, mismo encuadre y misma luz en las dos.
  > head and shoulders portrait, looking slightly to the side, plain dark teal background

  Como referencia, adjuntar una captura de cada personaje tomada en el simulador, para que coincidan con los modelos.
- [ ] **`icono`**: el de la pestaña del navegador. 512 × 512, fondo transparente.
  > simple ivory skull wearing a postman cap, bold flat shapes, readable at very small size, isolated on a plain flat background
- [x] **`afiche1`** y **`afiche2`**: en las paredes laterales del pasillo. 620 × 880, vertical, sin texto: las letras las pone el juego.
  > vintage art deco travel poster of a train crossing a desert under a huge moon, limited palette of teal, terracotta and mustard
