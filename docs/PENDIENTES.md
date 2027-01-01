# Pendientes: qué falta conseguir

Todo lo que falta, en un solo lugar. El juego ya funciona entero: esto lo mejora. Cuando algo llega y queda puesto, se borra de acá.

| Qué | Falta | Por dónde empezar |
|---|---|---|
| [Videos](#videos) | 26 clips | Los 3 de «Un año de fila» |
| [Música](#música) | 1 tema (hoy suena un armado provisorio) | `cap3_cap4.mp3` |
| [Imágenes](#imágenes) | **Nada** | — |
| [Personajes](#personajes-3d) | 1, y una decisión | `taxista` |
| [Objetos](#objetos-3d) | 16 | `valvula` |
| Sonidos | **Nada** | — |
| Voces | **Nada** | — |

**Dónde dejar las cosas**

| Qué | Dónde |
|---|---|
| Clips de video | `recursos/videos/capN/`, con el nombre que dice cada guion |
| Música | carpeta `musica` en la raíz |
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

- [ ] **`cap3_cap4.mp3`**: 55 segundos, para el video 3 → 4. Hoy suena un armado con tres piezas de Pixabay (chelo, campana y guitarra) y una marimba hecha por código (`la_caja()` en `juego/arte/musica/temas.py`). Falta un tema hecho a medida. Generar **instrumental**, en Suno, Udio o ElevenLabs Music.

```text
Dark sea atmosphere with solo low cello, 60 bpm, A minor, distant ship bell, one ominous low chord at 0:12, at 0:19 everything changes into a tender solo nylon guitar melody, soft marimba joins at 0:37, warmest and fullest at 0:43, guitar alone at 0:49, ends unresolved, 55 seconds, instrumental
```

## Imágenes

No falta ninguna. Las que hay, con sus prompts, están en [IMAGENES.md](IMAGENES.md).

## Personajes 3D

Ya está en el juego, pero hecho por código: liso y sin texturas. Subir como referencia `juego/public/retratos/<nombre>.webp`. Las reglas de exportación están en [ASSETS_MESHY.md](ASSETS_MESHY.md).

- [ ] **`taxista`**: supersticioso. Alto 1,63 m.
  > nervous night taxi driver, tired eye sockets with dark bags, flat cap with yellow and black checkered band, small moustache, olive knitted vest, yellow scarf, string of lucky charms across the chest
Al final de cada prompt:

> stylized hand-painted look, chunky simplified shapes, slightly crooked proportions, worn edges, dark iron, aged wood and brass accents, single isolated object, plain background

> full body humanoid skeleton character, stylized skull face with big dark eye sockets, closed teeth, A-pose, arms away from body, legs apart, empty hands, symmetrical

**Por decidir**

- [ ] **`secretaria`**, la lechuza del capítulo 1: no convenció. Hay que elegir entre rehacerla como calavera, como los demás empleados; mantener la lechuza con otro diseño y el pico animado; o dejarla como está. Si cambia el modelo, cambian también su retrato y los planos de los videos donde sale.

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

No falta ninguno: ver [SONIDOS.md](SONIDOS.md). Quedan sintetizados a propósito `motivo`, `tarareo` y `melodia`: son las cuatro notas de Glottis y tienen que sonar afinadas.
