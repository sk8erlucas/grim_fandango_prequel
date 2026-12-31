# Assets para Meshy

`[x]` ya está en el juego · `[ ]` falta generarlo

Los prompts están en inglés. Al final de cada uno, agregar el estilo común.

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

Las tandas 1 a 4 son del capítulo 1. Los [personajes](#capítulos-2-3-y-4-personajes) y los [objetos](#capítulos-2-3-y-4-objetos) de los otros capítulos están más abajo.

**Próximos, en este orden:** `eva` (cap. 4), `olmedo` (cap. 3) y `valvula` (cap. 1), que todavía es geometría provisoria y se ve de cerca en los pasos 4 y 5. `escritorio`, `maquina_escribir` y `balde` ya no hacen falta: en el capítulo 1 se usan modelos descargados (ver [ASSETS_DESCARGADOS.md](ASSETS_DESCARGADOS.md)).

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

## Capítulos 2, 3 y 4: personajes

Los doce ya están en el juego, pero hechos por código: son lisos y sin texturas. Con Meshy quedarían al nivel de Manny y Glottis. Mientras no lleguen, el juego sigue usando los actuales, así que se pueden reemplazar de a uno.

**Orden sugerido**, por tiempo en pantalla: `domino` (capítulos 2 y 4), `eva`, `remedios`, `tuerca`, `olmedo`, `alma`, `florian`, `tacio`, `taxista`, `cuna`, `callado`, `marinero`. Faltan `eva`, `olmedo`, `alma`, `taxista` y `marinero`.

Reglas, además de las de la Tanda 3:

- **Un solo personaje, de pie, en pose A**, simétrico, con los brazos bien separados del cuerpo y las piernas separadas entre sí.
- **Nada en las manos.** Lo que usan se los da el juego.
- **La boca cerrada**, con la línea de los dientes visible. La mandíbula la corta el adaptador.
- **Polleras y sacos hasta la rodilla como mucho**, para que las piernas puedan caminar y sentarse.
- Entre 15.000 y 30.000 triángulos. FBX con texturas. La altura la ajusta el juego: la que figura es la que tiene hoy.
- Conviene agregar una captura del personaje actual como imagen de referencia. Los retratos están en `juego/public/retratos/<nombre>.webp`.
- En estos prompts no hay que nombrar el juego original ni sus personajes: los diseños son propios.

Al final de cada prompt va el estilo común y esto:

> full body humanoid skeleton character, stylized skull face with big dark eye sockets, closed teeth, A-pose, arms away from body, legs apart, empty hands, symmetrical

### Capítulo 2

- [x] **`domino`**: el vendedor estrella. También está en el capítulo 4. Alto 1,98 m. Ya está: `personajes/domino/malla`, rebajado a 24.000 triángulos y a 1,9 m (`MALLAS` en `personajes.js`).
  > tall elegant 1940s salesman, narrow skull, three-wave lacquered pompadour, thin painted moustache, one gold tooth, mustard yellow double-breasted suit with burgundy lapels, teal silk ascot, flower on lapel, two-tone shoes
- [x] **`remedios`**: la dueña de la cafetería. Alto 1,67 m. Ya está: `personajes/remedios/malla`, rebajado a 24.000 triángulos, con la boca ajustada para que se mueva al hablar.
  > sturdy cheerful café owner woman, dark hair bun with two pencils stuck in it, painted flower petals around the eye sockets, hoop earrings, raspberry red knee-length dress with short sleeves, cream apron, orange waistband, ankle socks and shoes
- [x] **`tacio`**: el cliente que ahorra. Alto 1,42 m. Ya está: `personajes/tacio/malla`, rebajado a 24.000 triángulos y a 1,75 m, porque el modelo salió derecho y no encorvado.
  > very short stooped old man, wide flat skull, green beret, round glasses mended with tape, patched brown coat to mid-thigh, frayed green scarf, small coin purse with padlock on the belt
- [x] **`cuna`**: uno de los dos grandotes. Alto 1,8 m. Ya está: `personajes/cuna/malla`, rebajado de 89.688 a 24.000 triángulos. La mandíbula gira entera desde la articulación (`quijada` en `MALLAS`). El dibujo de referencia es `juego/arte/personajes/cuna_referencia.jpeg`.
  > broad thug with wedge-shaped skull wider at the jaw, tall narrow black hat, slate grey tight jacket, very wide shoulders, short rust red tie, scar over one eye socket
- [x] **`callado`**: el otro, el que no habla. Alto 1,99 m. Ya está: `personajes/callado/malla`, rebajado de 104.126 a 24.000 triángulos. No mueve la boca porque se la tapa el cuello del abrigo.
  > tall silent henchman, long skull, high stiff collar covering the mouth, dark bowler hat with green band, black double-breasted coat to the knee, black gloves

### Capítulo 3

- [x] **`florian`**: guardia del depósito de flores y poeta. Alto 1,81 m. Ya está: `personajes/florian/malla`, rebajado de 116.942 a 24.000 triángulos, con mandíbula.
  > thin melancholic night watchman, long skull, dark wavy hair under a peaked guard cap with a small lilac flower, pointed moustache, dark green uniform jacket with brass buttons, loose lilac poet scarf, ring of keys on the belt
- [x] **`tuerca`**: Doña Tuerca, la de la chatarrería. Alto 1,53 m. Ya está: `personajes/tuerca/malla`, rebajado de 207.204 a 24.000 triángulos, con mandíbula.
  > short stout old junkyard owner woman, mustard polka dot headscarf, welding goggles on the forehead, hex nut earrings, rust orange work shirt, grey blue overalls, leather tool belt, heavy boots
- [ ] **`taxista`**: supersticioso. Alto 1,63 m.
  > nervous night taxi driver, tired eye sockets with dark bags, flat cap with yellow and black checkered band, small moustache, olive knitted vest, yellow scarf, string of lucky charms across the chest
- [ ] **`olmedo`**: el juez del puerto. Alto 1,7 m.
  > pompous fat harbor judge, big white curled wig, golden pince-nez, ruffled white jabot, black robe to the knee with burgundy trim, bulging pockets with coins, gold chain
- [ ] **`marinero`**: sale solo en el epílogo. Alto 1,69 m.
  > broad old sailor, mustard wool beanie, grey bone-like beard, navy blue pea coat, striped shirt, heavy boots

### Capítulo 4

- [ ] **`eva`**: la secretaria de Don Copal. Está casi siempre sentada detrás del escritorio. Alto 1,77 m. No es la `secretaria` lechuza del capítulo 1 (Tanda 3): son dos personajes distintos, cada una con su modelo y su voz.
  > sharp witty 1940s secretary woman, short black wavy bob hair, red cat-eye glasses, pencil behind the ear, pearl necklace, emerald green fitted knee-length suit dress with cream lapels, leather belt, red camellia brooch
- [ ] **`alma`**: Alma Buendía, maestra rural. Alto 1,57 m.
  > gentle elderly rural schoolteacher woman, grey hair bun with a piece of chalk stuck in it, round gold glasses, plum knee-length wool dress, cream knitted shawl over the shoulders, red apple brooch, pocket with colored pencils

## Capítulos 2, 3 y 4: objetos

Todos existen ya, hechos por código. Esta lista tiene solo los que ganan con una textura pintada a mano: formas orgánicas, telas, chatarra y lo que se ve de cerca. **Los que tienen partes que se mueven** dicen qué parte va aparte: hay que generarla como otro objeto, con el nombre indicado.

No conviene pedirle a Meshy la limusina, el taxi, el auto de Glottis, la grúa, la caja fuerte, el ascensor ni los armarios: tienen muchas piezas que se mueven por separado y hay que mantenerlas por código.

### Prioridad alta

- [ ] **`gramofono`** (cap. 4): sin la corneta. Alto 1,1 m con la mesita, 6.000 triángulos.
  > vintage wind-up gramophone on a small round three-legged table, wooden art deco box, crank, tonearm, record on the turntable, no horn
- [ ] **`corneta`** (cap. 4): se desenrosca y cae por la tolva. Largo 0,5 m, 4.000 triángulos.
  > large brass gramophone horn, eight-petal flower-shaped bell, threaded copper base, slightly dented
- [ ] **`lustradora`** (cap. 4): los cepillos van por código. Alto 1,85 m, 7.000 triángulos.
  > coin-operated shoe polishing machine cabinet, art deco, glossy red with brass trim, big golden star ringed by light bulbs, speaker grille, coin slot, open foot recess at the bottom without brushes
- [ ] **`ofrenda`** (cap. 4): ancho 1,1 m, 10.000 triángulos.
  > three-step day of the dead altar, papel picado trim, marigold flowers, candles, small framed portrait, scattered petals
- [ ] **`monton_chatarra`** (cap. 3): se repite, girado. Ancho 3 m, 12.000 triángulos.
  > big pile of scrap metal, bent fenders, springs, pipes, gears, broken bicycle wheel, rust and faded paint
- [ ] **`carrito`** de florista (cap. 3). En la carpeta, `carrito_flores`, para no pisar el de la oficina. Ancho 1,7 m, 8.000 triángulos.
  > old wooden florist street cart, two spoked wheels, striped awning, buckets of flowers, wrapping paper rolls
- [ ] **`gramola`** (cap. 2): alto 1,5 m, 7.000 triángulos.
  > art deco jukebox, rounded top, dark red wood, glowing amber glass tubes, chrome grille
- [ ] **`espresso`** (cap. 2): ancho 0,9 m, 7.000 triángulos.
  > ornate copper and brass vintage espresso machine, domed top with a small round finial, levers, pressure gauge

### Prioridad media

- [ ] **`guadana`** (cap. 4): entera, sin plegar. Alto 1,75 m, 4.000 triángulos.
  > elegant long scythe, slightly crooked dark wooden handle, brass fittings, thin curved polished steel blade
- [ ] **`compresor`** (cap. 4): el volante y la aguja van por código. Ancho 1 m, 6.000 triángulos.
  > old red horizontal air compressor tank, finned motor on top, copper pipe, blank round gauge, brass straps, no hand wheel
- [ ] **`radio`** (cap. 4): alto 0,45 m, 3.000 triángulos.
  > cathedral-shaped wooden tabletop radio, fabric speaker, glowing dial, missing knobs
- [ ] **`pila_trapos`** (cap. 4): ancho 0,5 m, 3.000 triángulos.
  > wooden crate with a messy pile of folded dirty shop rags
- [ ] **`trofeo`** (cap. 2): alto 1,7 m, 5.000 triángulos.
  > salesman of the century trophy, golden skeletal hand holding a travel brochure, stepped black marble pedestal
- [ ] **`sillon`** (cap. 2): ancho 1 m, 5.000 triángulos.
  > art deco executive leather armchair, burgundy, wide curved arms, brass studs
- [ ] **`palmera`** (caps. 2 y 4): alto 1,6 m, 5.000 triángulos.
  > neglected potted office palm, drooping leaves, stepped jade green art deco pot
- [ ] **`banera`** (cap. 3): cuelga de la grúa. Vacía, ancho 1,5 m, 4.000 triángulos.
  > empty clawfoot bathtub, chipped enamel, rust stains
- [ ] **`heladera`** (cap. 3): alto 1,4 m, 4.000 triángulos.
  > small rounded 1940s refrigerator, dented cream enamel, chrome handle
- [ ] **`puesto_juez`** (cap. 3): ancho 1,5 m, 8.000 triángulos.
  > improvised outdoor judge bench made of harbor crates and a pulpit, umbrella on top, scales of justice, stamps
- [ ] **`barco`** (cap. 3): se ve de lejos. Largo 8 m, 10.000 triángulos.
  > small old cargo ship, rusty dark hull, wheelhouse with lit windows, single funnel, crane boom
- [ ] **`raton`** (cap. 3): primer plano. Largo 0,15 m, 4.000 triángulos.
  > tiny mouse skeleton curled up asleep, small pastel flowers blooming from its bones

### Prioridad baja

- [ ] **`regalo`** (cap. 4), sin la cinta, que se la lleva Manny. Ancho 0,4 m, 2.000 triángulos.
  > purple gift box with golden star pattern, closed lid, no ribbon
- [ ] **`mesa_fiesta`** (cap. 4): alto 1,1 m, 5.000 triángulos.
  > small round marble bar table with champagne bottle, three glasses and a little golden star trophy
- [ ] **`canasto`** (cap. 4): ancho 0,8 m, 4.000 triángulos.
  > wooden slatted crate full of straw
- [ ] **`tachos`** (cap. 2): ancho 1,2 m, 5.000 triángulos.
  > two dented metal trash cans and stacked wooden crates in an alley
- [ ] **`cabina`** (cap. 3): alto 2,3 m, 7.000 triángulos.
  > art deco street telephone booth, dark green metal, glass panels, no door, vintage wall phone inside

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

Los objetos que no son de Meshy, sino de Sketchfab y Poly Haven, están en [ASSETS_DESCARGADOS.md](ASSETS_DESCARGADOS.md).
