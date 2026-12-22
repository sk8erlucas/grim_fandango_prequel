# Assets del Capítulo 1 para Meshy

`[x]` ya está en el juego · `[ ]` falta generarlo

Los prompts están en inglés. Al final de cada uno, agregar el estilo común.

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

**Próximos dos, en este orden:** `escritorio` y `balde`. Los dos ya están en el juego como geometría provisoria y se ven en los pasos 6 y 7.

## Cómo entregarlos

1. Exportar en **FBX con texturas** (color, normal, roughness y metallic), como la caldera.
2. Antes de exportar, usar **Remesh** con la cantidad de triángulos indicada. Al integrarlos se optimizan, pero cuanto más livianos lleguen, mejor se ven.
3. Dejar la carpeta descargada en la raíz del proyecto, sin renombrar nada. Al integrarla se optimiza con `juego/arte/objetos/objetos.py`, que la deja en `juego/public/objetos/<nombre>/`.

El frente del objeto tiene que mirar hacia la cámara.

## Ya están en el juego

- [x] `evaristo`: Manny, con esqueleto y animaciones
- [x] `tizon`: Glottis, con esqueleto y animaciones
- [x] `ventanillero`: atiende en la ventanilla del pasillo
- [x] `caldera`: centro del taller
- [x] `archivador`: cuatro en el pasillo, uno con el cajón abierto
- [x] `lampara_pared`: dos en el pasillo, encendidas
- [x] `rejilla`: sobre el conducto, con el resplandor que sube por los huecos
- [x] `banco_trabajo`: en el taller

## Tanda 1: lo que se ve ahora

### Taller

- [x] **`tostadora`**: en el taller, sobre un cajón. Se puede usar: es un gag que no cambia la historia.
  > coal-fired toaster, tiny chimney, two slots, soot stains, small ember door
- [x] **`lampara_techo`**: dos en el taller, encendidas.
  > hanging industrial lamp, dented dark green enamel shade, single bulb, short chain

## Tanda 2: próximos puzles

### Taller

- [x] **`tolva_basura`**: por donde cae el sello, con la manivela separada para que gire. La misma, más chica, está detrás del ventanillero. En el juego se llama `tolva`.
  > wall-mounted metal trash chute outlet, hinged flap, dented funnel
- [x] **`sello_bronce`**: el peso de la válvula. En el juego se llama `sello`: es el del mostrador del ventanillero, el que cae por la tolva y el que sujeta la válvula. Alto 0,25 m, 4.000 triángulos.
  > heavy bronze office stamp, moth-shaped handle, thick square base
- [ ] **`valvula`**: hay que mantenerla cerrada con peso. Alto 0,5 m, 5.000 triángulos.
  > large brass steam escape valve with hinged flat lid and lever, mounted on short pipe
- [ ] **`manometro`**: la aguja se hace por código, para poder moverla. Ancho 0,6 m, 3.000 triángulos.
  > oversized round pressure gauge, blank dial face, brass rim, no needle
- [x] **`aceitera`**: destraba la tolva. Está en el banco de trabajo. Alto 0,3 m, 3.000 triángulos.
  > long spout oil can, bulbous body, copper
- [ ] **`balde`**: para humedecer el trapo. Está al lado del banco de trabajo, por ahora hecho por código. Alto 0,35 m, 3.000 triángulos.
  > dented metal bucket with water, thick handle, patched side

### Pasillo

- [ ] **`escritorio`**: el de la secretaria, contra la pared izquierda del pasillo, por ahora hecho por código. Ancho 1,3 m, 6.000 triángulos.
  > curved wooden secretary desk, side drawers, rounded corners, empty top
- [ ] **`maquina_escribir`**: ancho 0,45 m, 6.000 triángulos.
  > chunky vintage typewriter, round keys, crooked carriage

### Recepción

- [ ] **`poste_fila`**: se repite. Alto 1 m, 2.000 triángulos.
  > brass queue stanchion post, round base, shell-shaped top, no rope
- [ ] **`banco`**: ancho 2 m, 4.000 triángulos.
  > long wooden waiting room bench, sagging in the middle, iron legs
- [ ] **`turnero`**: alto 1,3 m, 5.000 triángulos.
  > freestanding queue ticket dispenser machine, big lever, snail-shaped body

## Tanda 3: personajes

Para que el adaptador les ponga huesos y animaciones: humanoide de pie, simétrico, en pose A, con **los brazos bien separados del cuerpo**, sin cola, capa, base ni objetos en las manos. Entre 15.000 y 30.000 triángulos.

- [x] **`tizon`, segunda versión**: Glottis en pose A, con la boca cerrada. La mandíbula la corta el adaptador.
- [x] **`secretaria`**: firma el duplicado en el pasillo, de pie detrás de su escritorio. Usa el esqueleto y las animaciones de Manny; todavía no mueve el pico al hablar.
  > full body humanoid owl woman, barn owl face, round copper glasses, plum 1940s office suit with wide shoulders, feathered forearms, short sturdy legs, unimpressed expression, A-pose, arms away from body
- [ ] **`alma_fila_a`**: extra de la fila.
  > full body elderly humanoid ghost made of pale wax, melted drips on shoulders, striped pajamas, slippers, sleepy face, A-pose, arms away from body
- [ ] **`alma_fila_b`**: extra de la fila.
  > full body stout humanoid scarecrow traveler, burlap face with button eyes, torn raincoat, rubber boots, A-pose, arms away from body

## Tanda 4: detalles de ambiente

- [ ] **`pila_papeles`**: se repite. Alto 0,8 m, 3.000 triángulos.
  > tall leaning stack of old paper files tied with string
- [ ] **`carbon`**: ancho 1,2 m, 4.000 triángulos.
  > pile of coal with a shovel stuck in it
- [ ] **`caja_herramientas`**: ancho 0,6 m, 5.000 triángulos.
  > open dented toolbox with oversized wrenches and hammers
- [ ] **`carrito`**: alto 1 m, 5.000 triángulos.
  > office mail cart, two wire baskets, one bent wheel
- [ ] **`perchero`**: alto 1,8 m, 4.000 triángulos.
  > crooked wooden coat rack with one forgotten hat and an umbrella
- [ ] **`planta_seca`**: alto 1 m, 4.000 triángulos.
  > dead office plant in a cracked ceramic pot, drooping dry leaves

## Se hace por código, no hace falta generarlo

- [x] Paredes, pisos, zócalos, molduras y vigas
- [x] Friso, cielorraso, pisos y paredes art déco, con humedad y manchas
- [x] Puerta de recepción y puesto de la ventanilla
- [x] Carteles, reglamento, afiche y reloj
- [x] Caños, conducto, gotera, charcos y aceite
- [x] Resplandor de la rejilla y aire caliente
- [x] Iconos del inventario y cursores
- [x] Vapor y humo
- [x] Escalera de emergencia, puerta batiente con el ojo de buey roto y gancho
- [ ] Cuerda de la fila y trapos
