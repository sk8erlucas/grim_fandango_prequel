# Imágenes para generar

`[x]` ya está en el juego · `[ ]` falta generarla

Los prompts están en inglés. Al final de cada uno, agregar el estilo común.

> Day of the Dead film noir, 1930s art deco, handmade papier-mâché skeleton figures, carved bone and aged wood textures, low-poly sculpted shapes, warm amber lamplight against deep teal and black shadows, orange marigold accents, cinematic, no text, no watermark

## Cómo entregarlas

Guardarlas en `juego/public/menu/` con el nombre exacto de la lista. `fondo` va en `.jpg` y `titulo` en `.png` o `.webp`; las dos aparecen solas al recargar el menú. Para las demás hay que sumar el código.

Conviene que cada una pese menos de 1 MB.

## Menú principal

- [x] **`fondo`**: la imagen grande del menú. Ahora es el primer cuadro del video (1280 × 720). Al tocar Jugar, el menú se desvanece sobre esta imagen y arranca el video, así que tiene que ser igual a ese primer cuadro.

  El tercio izquierdo tiene que quedar oscuro y vacío, porque ahí van el título y las opciones.
  > wide shot of a tiny night office made entirely of bones: a desk built from ribs and femurs, a lamp with a spine for an arm, stacks of old files, a small skeleton clerk in a suit sitting on the right side waiting with a wet paper form, a window with a full moon and a crooked art deco city, left third of the image in deep empty shadow

- [ ] **`titulo`**: el título escrito con huesitos. 1600 × 700, **fondo transparente** (PNG o WebP).

  Los generadores suelen equivocarse con las letras: hay que revisar que diga exactamente "Grim Fandango" y "La precuela". Para esta imagen no usar el "no text" del estilo común.
  > the words "Grim Fandango" in large letters and "La precuela" smaller below, art deco lettering built from small carved ivory bones, a little skull replacing one letter o, marigold petals tucked between the letters, isolated on a plain flat background

### Otras ideas para `fondo`

> a long art deco corridor seen from a low angle, columns made of stacked vertebrae, a small skeleton in a suit standing far away on the right under a single amber lamp, checkered floor, left third in deep shadow

> a skeleton mail clerk's bony hand resting on a counter beside a bronze stamp and a wet paper form, close-up on the right side, blurred teal office behind, left third in deep shadow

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
- [ ] **`afiche1`** y **`afiche2`**: para las paredes del pasillo. 620 × 880, vertical, sin texto: las letras las pone el juego.
  > vintage art deco travel poster of a train crossing a desert under a huge moon, limited palette of teal, terracotta and mustard
