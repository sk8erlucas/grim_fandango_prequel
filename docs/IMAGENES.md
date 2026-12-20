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

Para cuando estén sus puzles, con el mismo formato que los papeles pero cuadrados (1024 × 1024):

- [ ] **`sello`**: > heavy bronze office stamp with a moth-shaped handle, three-quarter view, isolated on a plain flat background
- [ ] **`trapo`**: > folded dirty workshop rag with oil stains, three-quarter view, isolated on a plain flat background
- [ ] **`aceitera`**: > long spout copper oil can, three-quarter view, isolated on a plain flat background

## Elegir capítulo

Miniaturas de 800 × 450, sin texto.

- [ ] **`capitulo1`**: El sótano y la ventanilla
  > cutaway of a building: upstairs a small skeleton in a suit holding a wet form over a glowing floor vent, downstairs a huge round iron boiler with fire inside
- [ ] **`capitulo2`**: El nacimiento del negocio
  > messy travel agency cubicle with a tiny desk, a cheap wooden cane for sale, a coffee cup, posters of faraway places without text
- [ ] **`capitulo3`**: El primer encargo de LeMans
  > foggy harbor at night, a sealed wooden crate on the dock, green sparks from a strange engine in the smoke
- [ ] **`capitulo4`**: El día antes
  > underground garage with a long hot rod covered by a cloth, two shadows on the wall that almost touch, marigold petals on the floor

## Dentro del juego

- [ ] **`carga`**: para mostrar mientras carga, cuando no hay video. 1920 × 1080.
  > an hourglass made of small bones with marigold petals instead of sand, centered, black background, single amber spotlight
- [ ] **`retrato_manny`** y **`retrato_glottis`**: para los diálogos y el inventario. 512 × 512, mismo encuadre y misma luz en las dos.
  > head and shoulders portrait, looking slightly to the side, plain dark teal background

  Como referencia, adjuntar una captura de cada personaje tomada en el simulador, para que coincidan con los modelos.
- [ ] **`icono`**: el de la pestaña del navegador. 512 × 512, fondo transparente.
  > simple ivory skull wearing a postman cap, bold flat shapes, readable at very small size, isolated on a plain flat background
- [x] **`afiche1`** y **`afiche2`**: en las paredes laterales del pasillo. 620 × 880, vertical, sin texto: las letras las pone el juego.
  > vintage art deco travel poster of a train crossing a desert under a huge moon, limited palette of teal, terracotta and mustard
