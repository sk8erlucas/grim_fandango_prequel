# Assets del Capítulo 1 para Meshy

`[x]` ya está en el juego · `[ ]` falta generarlo

Los prompts están en inglés. Al final de cada uno, agregar el estilo común.

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

**Próximos cinco, en este orden:** `archivador`, `banco_trabajo`, `tostadora`, `lampara_pared`, `escritorio`. Los cuatro primeros reemplazan cosas hechas por código que ya se ven en pantalla.

## Cómo entregarlos

1. Exportar en **FBX con texturas** (color, normal, roughness y metallic), como la caldera.
2. Antes de exportar, usar **Remesh** con la cantidad de triángulos indicada. La caldera pesa 40 MB; un objeto chico no debería pasar de 5 MB.
3. Dejar la carpeta descargada en la raíz del proyecto, sin renombrar nada. Al integrarla se copia a `juego/public/objetos/<nombre>/`.

El frente del objeto tiene que mirar hacia la cámara.

## Ya están en el juego

- [x] `evaristo`: Manny, con esqueleto y animaciones
- [x] `tizon`: Glottis, con esqueleto y animaciones
- [x] `caldera`: centro del taller

## Tanda 1: lo que se ve ahora

### Pasillo

- [ ] **`archivador`**: un solo mueble; el juego lo repite tres veces. Alto 1,7 m, 5.000 triángulos.
  > tall metal filing cabinet with four drawers, small label holders, brass handles, dark green chipped paint with a little rust, one drawer slightly open with papers sticking out
- [ ] **`lampara_pared`**: se repite en el pasillo. Alto 0,35 m, 2.000 triángulos.
  > wall lamp, frosted glass shaped like a closed flower bud, curved brass arm, small round wall plate
- [ ] **`rejilla`**: opcional, la actual está hecha por código. Ancho 1 m, 4.000 triángulos.
  > ornate cast iron floor vent grate, geometric wave pattern, square frame, flat, seen from above

### Taller

- [ ] **`banco_trabajo`**: ancho 2,2 m, 8.000 triángulos.
  > heavy workbench with vise, burned wooden top, lower shelf with folded rags, pegboard back with a few tools
- [ ] **`tostadora`**: alto 0,5 m, 4.000 triángulos.
  > coal-fired toaster, tiny chimney, two slots, soot stains, small ember door
- [ ] **`lampara_techo`**: se repite en el taller. Alto 0,5 m, 2.000 triángulos.
  > hanging industrial lamp, dented dark green enamel shade, single bulb, short chain

## Tanda 2: próximos puzles

### Taller

- [ ] **`tolva_basura`**: por donde cae el sello. Ancho 0,9 m, 5.000 triángulos.
  > wall-mounted metal trash chute outlet, hinged flap, dented funnel
- [ ] **`sello_bronce`**: el peso de la válvula. Alto 0,25 m, 4.000 triángulos.
  > heavy bronze office stamp, moth-shaped handle, thick square base
- [ ] **`valvula`**: hay que mantenerla cerrada con peso. Alto 0,5 m, 5.000 triángulos.
  > large brass steam escape valve with hinged flat lid and lever, mounted on short pipe
- [ ] **`manometro`**: la aguja se hace por código, para poder moverla. Ancho 0,6 m, 3.000 triángulos.
  > oversized round pressure gauge, blank dial face, brass rim, no needle
- [ ] **`aceitera`**: destraba la tolva. Alto 0,3 m, 3.000 triángulos.
  > long spout oil can, bulbous body, copper
- [ ] **`balde`**: para humedecer el trapo. Alto 0,35 m, 3.000 triángulos.
  > dented metal bucket with water, thick handle, patched side

### Pasillo

- [ ] **`escritorio`**: el de la secretaria. Ancho 1,6 m, 6.000 triángulos.
  > curved wooden secretary desk, side drawers, rounded corners, empty top
- [ ] **`maquina_escribir`**: ancho 0,45 m, 6.000 triángulos.
  > chunky vintage typewriter, round keys, crooked carriage

### Recepción

- [ ] **`ventanilla`**: ancho 2,4 m, 10.000 triángulos.
  > old wooden ticket booth counter with arched service window, brass bars, crooked roof
- [ ] **`poste_fila`**: se repite. Alto 1 m, 2.000 triángulos.
  > brass queue stanchion post, round base, shell-shaped top, no rope
- [ ] **`banco`**: ancho 2 m, 4.000 triángulos.
  > long wooden waiting room bench, sagging in the middle, iron legs
- [ ] **`turnero`**: alto 1,3 m, 5.000 triángulos.
  > freestanding queue ticket dispenser machine, big lever, snail-shaped body

## Tanda 3: personajes

Para que el adaptador les ponga huesos y animaciones: humanoide de pie, simétrico, en pose A, con **los brazos bien separados del cuerpo**, sin cola, capa, base ni objetos en las manos. Entre 15.000 y 30.000 triángulos.

- [ ] **`tizon`, segunda versión** (opcional): el mismo modelo en pose A. El actual vino con los brazos doblados y la manga derecha queda arrugada.
- [ ] **`ventanillero`**: el burócrata que rechaza el formulario.
  > full body humanoid clerk made of folded yellowed paper and cardboard, tall narrow envelope-shaped head with two ink-blot eyes, green visor, sleeve garters, mustard waistcoat, stiff posture, A-pose, arms away from body
- [ ] **`secretaria`**: firma el duplicado en el pasillo.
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
- [x] Texturas de empapelado, baldosas, ladrillo y cemento, con humedad y manchas
- [x] Puerta de recepción y ventanilla cerrada del pasillo
- [x] Carteles, reglamento, afiche y reloj
- [x] Caños, conducto, gotera, charcos y aceite
- [x] Rejilla encendida y aire caliente
- [x] Iconos del inventario y cursores
- [ ] Vapor y humo
- [ ] Escalera de emergencia y puerta batiente
- [ ] Cuerda de la fila, gancho y trapos
