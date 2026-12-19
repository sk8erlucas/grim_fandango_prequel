# Assets del Capítulo 1 para Meshy

Los diseños son originales: no reproducen personajes, objetos ni escenarios del juego de 1998.
Los prompts están en inglés.

## Estilo común

Agregar al final de todos los prompts:

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, teal and terracotta palette with brass accents, single isolated object, plain background

## Cómo exportar

| | Personajes | Objetos |
|---|---|---|
| Formato | FBX + texturas PNG | GLB |
| Texturas | color, normal, roughness, metallic | las mismas, incluidas en el GLB |
| Polígonos (orientativo) | 15.000 a 30.000 | 1.000 a 8.000; caldera hasta 20.000 |
| Original | `juego/arte/<nombre>/meshy_original/` | `juego/arte/objetos/<nombre>/` |
| Para el juego | `juego/public/personajes/<nombre>/malla/` | `juego/public/objetos/<nombre>.glb` |

Los personajes los viste `juego/src/adaptador.js`, que les pone huesos y animaciones. Para que funcione:

- Humanoide de pie, dos brazos y dos piernas, cuerpo completo y simétrico.
- Pose en A, con **los brazos bien separados del cuerpo** (a Evaristo hubo que cortarle las mangas a mano).
- Sin cola, capa, base ni objetos en las manos.

## Personajes

| # | Nombre | Papel | Prioridad |
|---|---|---|---|
| P0 | `evaristo` | Protagonista de arriba | Alta: rediseñar, el modelo actual se parece demasiado a Manny |
| P1 | `tizon` | Protagonista del sótano, criatura de las calderas | Alta |
| P2 | `ventanillero` | Burócrata que rechaza el formulario | Alta |
| P3 | `secretaria` | Firma el turno en el pasillo | Alta |
| P4 | `alma_fila_a` | Extra de la fila | Media |
| P5 | `alma_fila_b` | Extra de la fila | Media |

**P0 `evaristo`**
> full body short humanoid mail carrier with a square brass lantern for a head, warm frosted glass face with two small dark oval eyes, teal wool postal coat, terracotta scarf, flat postman cap, brown boots, A-pose, arms away from body, no bag

**P1 `tizon`**
> full body humanoid salamander creature, slate blue speckled skin, very long thick arms, short sturdy legs, small round iron furnace door with glowing embers set in the chest, two stubby lantern-shaped horns, wide flat amphibian mouth, patched leather apron, A-pose, arms away from body, no tail

**P2 `ventanillero`**
> full body humanoid clerk made of folded yellowed paper and cardboard, tall narrow envelope-shaped head with two ink-blot eyes, green visor, sleeve garters, mustard waistcoat, stiff posture, A-pose, arms away from body

**P3 `secretaria`**
> full body humanoid owl woman, barn owl face, round copper glasses, plum 1940s office suit with wide shoulders, feathered forearms, short sturdy legs, unimpressed expression, A-pose, arms away from body

**P4 `alma_fila_a`**
> full body elderly humanoid ghost made of pale wax, melted drips on shoulders, striped pajamas, slippers, sleepy face, A-pose, arms away from body

**P5 `alma_fila_b`**
> full body stout humanoid scarecrow traveler, burlap face with button eyes, torn raincoat, rubber boots, A-pose, arms away from body

## Objetos de puzle (prioridad alta)

| # | Nombre | Uso | Prompt |
|---|---|---|---|
| O1 | `caldera` | Centro del taller, puzles 1 y 2 | giant riveted cast iron boiler shaped like a squat onion, round furnace door, brass pipes, stubby feet |
| O2 | `valvula` | Hay que mantenerla cerrada con peso | large brass steam escape valve with hinged flat lid and lever, mounted on short pipe |
| O3 | `manometro` | Muestra la presión | oversized round pressure gauge, blank dial face, brass rim, no needle |
| O4 | `sello_bronce` | El peso de la válvula | heavy bronze office stamp, moth-shaped handle, thick square base |
| O5 | `tolva_basura` | Por donde cae el sello | wall-mounted metal trash chute outlet, hinged flap, dented funnel |
| O6 | `rejilla` | Por donde cae el formulario | ornate cast iron floor vent grate, geometric wave pattern, square frame |
| O7 | `tostadora` | Chiste de la tostada de carbón | coal-fired toaster, tiny chimney, two slots, soot stains |

| O8 | `balde` | Humedecer el trapo | dented metal bucket with water, thick handle, patched side |

La aguja del manómetro se hace por código, para poder moverla.

## Ambientación

| # | Escena | Nombre | Prioridad | Prompt |
|---|---|---|---|---|
| A1 | Recepción | `ventanilla` | Alta | old wooden ticket booth counter with arched service window, brass bars, crooked roof |
| A2 | Recepción | `poste_fila` | Alta | brass queue stanchion post, round base, shell-shaped top, no rope |
| A3 | Recepción | `banco` | Media | long wooden waiting room bench, sagging in the middle, iron legs |
| A4 | Recepción | `turnero` | Media | freestanding queue ticket dispenser machine, big lever, snail-shaped body |
| A5 | Recepción | `pila_papeles` | Media | tall leaning stack of old paper files tied with string |
| A6 | Pasillo | `archivador` | Alta | tall metal filing cabinet, uneven drawers, one drawer half open, papers sticking out |
| A7 | Pasillo | `escritorio` | Alta | curved wooden secretary desk, side drawers, rounded corners, empty top |
| A8 | Pasillo | `maquina_escribir` | Media | chunky vintage typewriter, round keys, crooked carriage |
| A9 | Pasillo | `carrito` | Baja | office mail cart, two wire baskets, one bent wheel |
| A10 | Taller | `banco_trabajo` | Alta | heavy workbench with vise, burned wooden top, pegboard back |
| A11 | Taller | `caja_herramientas` | Media | open dented toolbox with oversized wrenches and hammers |
| A12 | Taller | `aceitera` | Media | long spout oil can, bulbous body, copper |
| A13 | Taller | `carbon` | Media | pile of coal with a shovel stuck in it |
| A14 | Todas | `lampara` | Media | wall lamp, frosted glass shaped like a closed flower bud, brass arm |

Los objetos repetidos (postes, archivadores, lámparas, papeles) se generan una sola vez y se duplican en el juego.

## Lo que no hace falta generar

Se hace por código: paredes, pisos, escaleras, tuberías, conductos, puerta batiente, cuerda de la fila, formulario, duplicado rosa, trapos, gancho, reglamento, carteles, vapor, humo, aceite y fuego.

## Orden sugerido

1. `tizon` y `evaristo`: definen a los dos protagonistas.
2. `caldera`, `valvula`, `sello_bronce`, `rejilla`: permiten probar los puzles 1 y 2.
3. `ventanillero`, `ventanilla`, `secretaria`, `escritorio`, `archivador`.
4. El resto.
