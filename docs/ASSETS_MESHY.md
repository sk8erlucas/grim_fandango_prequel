# Assets para Meshy

`[x]` ya está en el juego

Los prompts están en inglés. Al final de cada uno, agregar el estilo común.

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

Las tandas 1 a 4 son del capítulo 1. Los [personajes](#capítulos-2-3-y-4-personajes) y los [objetos](#capítulos-2-3-y-4-objetos) de los otros capítulos están más abajo.

**Lo que falta generar está en [PENDIENTES.md](PENDIENTES.md).** Acá quedan las reglas y lo que ya está en el juego.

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
- [x] **`aceitera`**: destraba la tolva. Está en el banco de trabajo. Alto 0,3 m, 3.000 triángulos.
  > long spout oil can, bulbous body, copper

## Tanda 3: personajes

Para que el adaptador les ponga huesos y animaciones: humanoide de pie, simétrico, en pose A, con **los brazos bien separados del cuerpo**, sin cola, capa, base ni objetos en las manos. Entre 15.000 y 30.000 triángulos.

- [x] **`tizon`, segunda versión**: Glottis en pose A, con la boca cerrada. La mandíbula la corta el adaptador.
- [x] **`secretaria`**: firma el duplicado en el pasillo, de pie detrás de su escritorio. Usa el esqueleto y las animaciones de Manny; todavía no mueve el pico al hablar.
  > full body humanoid owl woman, barn owl face, round copper glasses, plum 1940s office suit with wide shoulders, feathered forearms, short sturdy legs, unimpressed expression, A-pose, arms away from body

## Capítulos 2, 3 y 4: personajes

Once de los doce ya son de Meshy, con 24.000 triángulos y la mandíbula que sigue la voz. Solo `taxista` sigue hecho por código.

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

## Capítulos 2, 3 y 4: objetos

Todos existen ya, hechos por código o descargados ([ASSETS_DESCARGADOS.md](ASSETS_DESCARGADOS.md)).

No conviene pedirle a Meshy la limusina, el taxi, el auto de Glottis, la grúa, la caja fuerte, el ascensor ni los armarios: tienen muchas piezas que se mueven por separado y hay que mantenerlas por código.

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

Los objetos que no son de Meshy, sino de Sketchfab y Poly Haven, están en [ASSETS_DESCARGADOS.md](ASSETS_DESCARGADOS.md).
