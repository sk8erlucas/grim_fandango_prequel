# Voces del Capítulo 1

Cada bloque es una línea: se genera entero y se guarda con el nombre que figura arriba.

**Manny (`ev_`) y Glottis (`ti_`) se generan con Fish Audio, y también los personajes de los capítulos 3 y 4 que no tenían voz. Los que ya tenían una de ElevenLabs siguen ahí.**

### Qué voz usa cada personaje

Las de Fish Audio, salvo Manny y Glottis, son de su biblioteca: figuran con licencia o las publica la propia Fish Audio. Las de ElevenLabs no se vuelven a generar con otra voz.

| Personaje | Capítulo | En español | En inglés |
|---|---|---|---|
| Manny | 1 a 4 | «Manny» [`4d6c580e2b8a4a0b84e5bb5b5ef35e33`](https://fish.audio/m/4d6c580e2b8a4a0b84e5bb5b5ef35e33) | la misma |
| Glottis | 1 a 4 | «Glottis» [`6b8f322b2db84aae9c9be74b089658ce`](https://fish.audio/m/6b8f322b2db84aae9c9be74b089658ce) | la misma |
| Ventanillero | 1 | ElevenLabs | «Don Refined British» [`c5faad83b90e47b9af64c8073f83afc9`](https://fish.audio/m/c5faad83b90e47b9af64c8073f83afc9) |
| Secretaria (la mujer lechuza; no es Eva) | 1 | ElevenLabs | «Wenona» [`67a870d2cdc347878f363224d2abaf9c`](https://fish.audio/m/67a870d2cdc347878f363224d2abaf9c) |
| Domino | 2 y 4 | ElevenLabs (cap. 4 pendiente) | «Don Premium» [`e1d59471098b4d5f80f4e2ba1d0bca69`](https://fish.audio/m/e1d59471098b4d5f80f4e2ba1d0bca69) |
| Don Tacio | 2 | ElevenLabs | «Big Dan Tracy» [`9f5aabf3ac92443e821e2dc9c7914684`](https://fish.audio/m/9f5aabf3ac92443e821e2dc9c7914684) |
| Remedios | 2 | ElevenLabs | «Laura» [`e3cd384158934cc9a01029cd7d278634`](https://fish.audio/m/e3cd384158934cc9a01029cd7d278634) |
| Cuña | 2 | ElevenLabs | «Deep Bass» [`f09bb6b7e2404b39849082708a3d0b75`](https://fish.audio/m/f09bb6b7e2404b39849082708a3d0b75) |
| El Callado | 2 | ElevenLabs | «Adrian» [`bf322df2096a46f18c579d0baa36f41d`](https://fish.audio/m/bf322df2096a46f18c579d0baa36f41d) |
| Don Copal | 2 y 4 | ElevenLabs (cap. 4 pendiente) | «Jordan» [`79d0bd3e4e5444b18f7b6d89b5927bf1`](https://fish.audio/m/79d0bd3e4e5444b18f7b6d89b5927bf1) |
| LeMans | 3 y videos | «GABRIEL VO» [`53ac6dc4ad314fed88aa28732ad9c87d`](https://fish.audio/m/53ac6dc4ad314fed88aa28732ad9c87d) | «Callum 5» [`38a25223299e4a439c352c4335fbb709`](https://fish.audio/m/38a25223299e4a439c352c4335fbb709) |
| Florián | 3 | «CLAUDIO» [`2d177c284e074f768acbe350f6da809a`](https://fish.audio/m/2d177c284e074f768acbe350f6da809a) | «Andy» [`5221ebea09ab4d4a82b3030a345c65a8`](https://fish.audio/m/5221ebea09ab4d4a82b3030a345c65a8) |
| Doña Tuerca | 3 | «Akene» [`dea300cd22d74bcebb2ab2e0e50636e2`](https://fish.audio/m/dea300cd22d74bcebb2ab2e0e50636e2) | la misma |
| El taxista | 3 | «Mateo Relajado» [`35baa16dda644e90b9fd5d199e3a7f91`](https://fish.audio/m/35baa16dda644e90b9fd5d199e3a7f91) | «Dave» [`a754ca8729d642d9a918a42b5b6a77d1`](https://fish.audio/m/a754ca8729d642d9a918a42b5b6a77d1) |
| Juez Olmedo | 3 | «BRIAN» [`f40c5dc43e7e4e3ba641b6e8b53ad7c2`](https://fish.audio/m/f40c5dc43e7e4e3ba641b6e8b53ad7c2) | «A Calm Reflective Narrator» [`8924018e63db4937a53c90b1d944caec`](https://fish.audio/m/8924018e63db4937a53c90b1d944caec) |
| Eva | 4 | «Lucía Narrativa Serena» [`db7db8ac290d4b3d8936127e632dbb7d`](https://fish.audio/m/db7db8ac290d4b3d8936127e632dbb7d) | «Luminous Expressive Female» [`57bdc0132f1d4e658a3e0f418d4d939d`](https://fish.audio/m/57bdc0132f1d4e658a3e0f418d4d939d) |
| Alma Buendía | 4 | «Calm Reflective female» [`d132ab8294a04dd0abc596d35627c58c`](https://fish.audio/m/d132ab8294a04dd0abc596d35627c58c) | la misma |
| La lustradora | 4 | «Dea Delia» [`52f28d67f67543f7b8d8c875261d4643`](https://fish.audio/m/52f28d67f67543f7b8d8c875261d4643) | la misma |

### En español, con Fish Audio

Desde `juego/arte/voces/`, con la clave de la API en la variable de entorno `FISH_API_KEY` (no se guarda en ningún archivo):

    python fish.py 1                    # las que figuran con [ ], salvo las de ElevenLabs
    python fish.py 1 ev_puerta_sello    # solo esa, aunque ya esté marcada

- Usa el modelo `s3-pro-free` y deja los MP3 en `voices`. Si el archivo ya está ahí, no lo vuelve a pedir: para otra toma, borrarlo antes.
- También se puede copiar el bloque en la página de la voz, eligiendo un modelo S3 Pro.
- Lo que está entre corchetes es la actuación: S3 Pro la interpreta y no la lee. Es libre, en inglés; si es para toda la frase, va al principio. Conviene no pasar de tres por frase. Las pausas son `[break]` y `[long-break]`.

### En inglés, todos con Fish Audio

    python fish.py 1 en    # las que faltan del capítulo 1, de todos los personajes
    python fish.py 2 en    # las del capítulo 2; lo mismo con 3 y 4

El texto sale de `textos.js` y la actuación, de esta lista. Quedan en `voices_en`, `voices2_en` y así; las pasan al juego los mismos `voces.py` y `vocesN.py`. Manny y Glottis usan su misma voz que en español. Las de los demás están en `INGLES`, en `fish.py`, y en la biblioteca figuran con licencia o las publica la propia Fish Audio. No se usan copias de famosos ni de personajes de otras obras.

### Los demás, con ElevenLabs

- Modelo **Eleven v3**, idioma español. Lo que está entre corchetes es la actuación y no se lee. La pausa es `[pause]`.

### Para todas

1. Escuchar cada audio antes de usarlo, por si leyó en voz alta algo de lo que va entre corchetes.
2. Todo en **español neutro**, sin voseo. Generar **una línea por audio**, en MP3. Si no convence, volver a generar: cada intento sale distinto.
3. Dejar los MP3 en una carpeta `voices` en la raíz del proyecto, con el nombre exacto, por ejemplo `ev_inicio.mp3`. Después, desde `juego/arte/voces/`, correr `python voces.py`, que los pasa al juego. Si una voz ya estaba, la nueva la reemplaza.

`[x]` ya está en el juego · `[ ]` falta generarla

Los números van escritos en letras para que los pronuncie bien. En pantalla, el subtítulo no cambia.

## Manny (25 líneas)

Voz, en Fish Audio: [`4d6c580e2b8a4a0b84e5bb5b5ef35e33`](https://fish.audio/m/4d6c580e2b8a4a0b84e5bb5b5ef35e33)

Seco, cansado y educado. Hace los chistes sin reírse.

### Al empezar

- [x] `ev_inicio.mp3`

```text
[sighs] Un auto me salpicó en la puerta. Al traje, a mí y al formulario. [deadpan] Bueno, a entregarlo.
```

- [x] `ev_inicio2.mp3`

```text
[thoughtful] Algo tibio tiene que haber en este pasillo.
```

### Mirando el pasillo

- [x] `ev_rejilla_antes.mp3`

```text
[pleased] Sube un aire tibio, como de panadería. [deadpan] Para su edad, el edificio tiene buen aliento.
```

- [x] `ev_formulario_antes.mp3`

```text
[calm] Primero, la ventanilla. [deadpan] Quizás lo aceptan así.
```

- [x] `ev_puerta_antes.mp3`

```text
[tired] Recepción. Esa fila ya la hice. Ahora me toca la ventanilla.
```

- [x] `ev_archivador_preguntar.mp3`

```text
[curious] Cajones llenos de excusas. [thoughtful] Antes de elegir una, tendría que avisar en la ventanilla.
```

- [x] `ev_reglamento.mp3`

```text
[reading aloud] Reglamento interno. Artículo doce: "Todo útil sin uso en cuarenta años es basura". [deadpan] No voy a tomármelo como algo personal.
```

- [x] `ev_afiche.mp3`

```text
[reading aloud] "Silencio, los expedientes duermen". [deadpan] El mío está en coma.
```

- [x] `ev_puerta.mp3`

```text
[tired] Recepción. No vuelvo ahí hasta tener el papel seco.
```

- [x] `ev_puerta_sello.mp3`

```text
[tired] Recepción. No vuelvo ahí hasta que el papel tenga firma y sello.
```

- [x] `ev_archivador_antes.mp3`

```text
[curious] Los cajones están ordenados por excusa. [deadpan] Todavía no necesito ninguna.
```

- [x] `ev_rejilla_mirar.mp3`

```text
[pleased] Sube un aire tibio, como de panadería. Acá algo mojado se seca enseguida.
```

- [x] `ev_no.mp3`

```text
[deadpan] Eso no tiene sentido ni para la burocracia.
```

### En la ventanilla

- [x] `ev_hola.mp3`

```text
[polite] Buenas noches. Vengo a entregar este formulario.
```

- [x] `ev_llueve.mp3`

```text
[deadpan] Un auto me salpicó al llegar. [annoyed] Venía a toda velocidad.
```

- [x] `ev_apuro.mp3`

```text
[hopeful] ¿No puede hacer una excepción?
```

- [x] `ev_perdido.mp3`

```text
[awkward] El formulario ya no está mojado. [break] Ya no está, directamente.
```

- [x] `ev_duplicado_ya.mp3`

```text
[resigned] O sea que le falta todo.
```

- [x] `ev_firma.mp3`

```text
[tired] ¿Y quién firma?
```

### La rejilla se traga el formulario

- [x] `ev_rejilla1.mp3`

```text
[confident] Aire caliente. Un minuto acá y queda como nuevo.
```

- [x] `ev_rejilla2.mp3`

```text
[alarmed] No. No, no, no. [shouting] ¡Devuélvemelo!
```

- [x] `ev_rejilla_despues.mp3`

```text
[annoyed] Este edificio come papel. Con razón está tan gordo.
```

### El duplicado

- [x] `ev_archivador.mp3`

```text
[muttering] "Se lo comió el perro"... "Nunca me llegó"... [pleased] Acá está: "Se lo tragó el edificio".
```

- [x] `ev_duplicado.mp3`

```text
[deadpan] Un duplicado rosa. Seco, en blanco y con olor a otra persona.
```

- [x] `ev_archivador_vacio.mp3`

```text
[deadpan] Ya tengo mi duplicado. No quiero abusar de las excusas.
```

## Glottis (14 líneas)

Voz: `6b8f322b2db84aae9c9be74b089658ce` en Fish Audio

Grandote, tierno y entusiasta. Le habla a la caldera como a una novia.

Para crearla con Voice Design:

```text
A huge, warm-hearted male mechanic with a deep, gravelly, booming voice. Speaks neutral Latin American Spanish. Childlike enthusiasm, tender and goofy, energetic comic timing, like a friendly giant in a cartoon. Studio quality recording.
```

### Cae el papel

- [x] `ti_papel.mp3`

```text
[excited] ¡Uy! ¡La caldera me escribió una carta!
```

- [x] `ti_recoger.mp3`

```text
[reading aloud] "Este documento no puede ser destruido, solo demorado". [dreamy] Qué romántica.
```

### La fuga de aceite

- [x] `ti_fuga_antes.mp3`

```text
[tender] Pierde aceite, pobrecita. Necesito algo que no se queme.
```

- [x] `ti_fuga_papel.mp3`

```text
[worried] Pierde y pierde. [frustrated] Ni con las dos manos la paro.
```

- [x] `ti_tapar.mp3`

```text
[proud] Ni se quema, ni se rompe, ni se entiende. [excited] ¡Qué papel!
```

- [x] `ti_fuga_despues.mp3`

```text
[satisfied] Sequita. Ahora falta que cante.
```

### Mirando el taller

- [x] `ti_caldera.mp3`

```text
[in love] Hermosa. Redonda, caliente y con mal carácter. [worried] Hoy anda un tono abajo.
```

- [x] `ti_banco.mp3`

```text
[matter-of-fact] Trapos. Probé tapar la fuga con uno y ahora tengo un trapo menos.
```

- [x] `ti_tostadora.mp3`

```text
[proud] Tostada de carbón, vuelta y vuelta. [whispers] La paciencia es el ingrediente secreto.
```

- [x] `ti_tostada2.mp3`  (la tostadora, segunda vez)

```text
[excited] ¡Más alto que ayer! [proud] Mañana la ponemos en órbita.
```

- [x] `ti_tostada3.mp3`  (la tostadora, tercera vez: salen volando las tostadas y la tostadora se cae al piso)

```text
[surprised] Voló la tostada, y atrás se tiró la tostadora. [tender] Eso es amor.
```

- [x] `ti_tostadora_rota.mp3`  (mirar la tostadora ya rota en el piso)

```text
[solemn] Dio su última tostada. Que descanse en paz. [pause] [deadpan] O en piezas.
```

- [x] `ti_tostar_papel.mp3`  (usar un papel con la tostadora)

```text
[shocked] ¿Tostar un papel? [whispers] No, que después la caldera se pone celosa.
```

- [x] `ti_no.mp3`

```text
[disappointed] Lo pensé fuerte y no. Ahí no va.
```

## Ventanillero (9 líneas)

Voz: `pmbvTcigLSLJPZPWD6QD`

Burócrata eterno: monótono, lento, sin una gota de interés. Nunca levanta la voz.

Para crearla con Voice Design:

```text
An elderly male government clerk with a thin, dry, nasal voice. Speaks neutral Latin American Spanish. Monotone, slow, utterly bored and indifferent, with precise bureaucratic diction. Studio quality recording.
```

### Primer intento

- [x] `ve_mojado.mp3`

```text
[bored] Está mojado.
```

- [x] `ve_clima.mp3`

```text
[monotone] Para quejas por salpicaduras, llene el formulario. [pause] Seco.
```

- [x] `ve_apuro.mp3`

```text
[flatly] Hice una en mil novecientos veintitrés. [sighs] Todavía estoy llenando los papeles.
```

### Formulario perdido

- [x] `ve_perdido.mp3`

```text
[bored] Extravío. Le corresponde un duplicado.
```

- [x] `ve_excusas.mp3`

```text
[monotone] Búsquelo en el archivador. Está ordenado por excusa, como corresponde.
```

### Con el duplicado

- [x] `ve_duplicado.mp3`

```text
[flatly] Rosa, seco y en blanco. Le faltan la firma y el sello.
```

- [x] `ve_siguiente.mp3`

```text
[bored] Casi todo. [pause] Siguiente.
```

- [x] `ve_firma.mp3`

```text
[monotone] Sin firma y sin sello no existe. El papel, digo. [pause] Usted tampoco.
```

- [x] `ve_mantenimiento.mp3`

```text
[flatly] Eso se informa por escrito. En un formulario firmado.
```

## Pasos 4 y 5: el sello y la nota perfecta

Líneas nuevas. Las etiquetas entre corchetes son una sugerencia: ajustarlas a gusto.

### Manny

- [x] `ev_sello.mp3`

```text
[deadpan] ¿Me lo sella, al menos?
```

- [x] `ev_bronce.mp3`

```text
[deadpan] Use el de bronce.
```

- [x] `ev_sin_argumento.mp3`

```text
[deadpan] Con este hombre solo funcionan las reglas. Las suyas.
```

- [x] `ev_citar.mp3`

```text
[deadpan] Según el reglamento interno...
```

- [x] `ev_nada.mp3`

```text
[deadpan] Nada. Pensaba en voz alta.
```

- [x] `ev_art12.mp3`

```text
[deadpan] Artículo doce: todo útil sin uso en cuarenta años es basura.
```

- [x] `ev_queria.mp3`

```text
[deadpan] Quería que lo usara.
```

- [x] `ev_vapor.mp3`

```text
[deadpan] Vapor seco. Me planchó el traje. Por una vez, el edificio me hizo un favor.
```

### Ventanillero

- [x] `ve_sellos.mp3`

```text
[monotone] Tengo dos sellos. El de goma dice "Rechazado". El de bronce dice "Aprobado".
```

- [x] `ve_bronce.mp3`

```text
[monotone] El de bronce no se usa. Nunca se usó. Por eso está tan bien conservado.
```

- [x] `ve_art9.mp3`

```text
[monotone] Nadie corrió. Acá nadie corre desde mil novecientos veintitrés.
```

- [x] `ve_art11.mp3`

```text
[monotone] Usted no es un charco. Todavía.
```

- [x] `ve_art13.mp3`

```text
[monotone] El artículo trece no existe. Por eso se lo respeta tanto.
```

- [x] `ve_art12.mp3`

```text
[monotone] Cuarenta y un años. Reglamento es reglamento.
```

- [x] `ve_bailarin.mp3`

```text
[monotone] Y yo quería ser bailarín. Siguiente.
```

- [x] `ve_ya_no.mp3`

```text
[monotone] Sin sello no hay trámite. Y el sello ya no está. Siguiente.
```

### Glottis

- [x] `ti_tolva_ruido.mp3`

```text
[excited] ¿Y eso? La tolva se tragó algo pesado... y no lo quiere soltar.
```

- [x] `ti_tolva.mp3`

```text
[excited] La salida de la tolva. Por acá baja todo lo que arriba no quieren.
```

- [x] `ti_tolva_trabada.mp3`

```text
[excited] Trabada. La bisagra no gira ni a los golpes.
```

- [x] `ti_tolva_vacia.mp3`

```text
[excited] Ya no chirría. Ni come.
```

- [x] `ti_aceitera.mp3`

```text
[excited] Mi aceitera. Para lo que chirría, lo que se traba y lo que me mira feo.
```

- [x] `ti_banco_vacio.mp3`

```text
[excited] Trapos y más trapos. La aceitera ya la tengo.
```

- [x] `ti_aceitar.mp3`

```text
[excited] Un poquito de cariño y...
```

- [x] `ti_sello.mp3`

```text
[excited] ¡Un sello de bronce! Pesadito. Y dice "Aprobado". ¡Qué optimista!
```

- [x] `ti_valvula.mp3`

```text
[excited] La válvula de escape salta sola. Así no hay presión que aguante.
```

- [x] `ti_valvula_sello.mp3`

```text
[proud] Justito. [curious] A ver si ahora se escapa el aire.
```

- [x] `ti_valvula_lista.mp3`

```text
[excited] Firme como una roca. Una roca que dice "Aprobado".
```

- [x] `ti_caldera_afinar.mp3`

```text
[excited] Cuando está contenta canta un la limpito. Hoy, ni eso.
```

- [x] `ti_aire_escapa.mp3`

```text
[worried] Esa válvula es muy débil. Deja escapar todo el aire.
```

- [x] `ti_aire_baja.mp3`

```text
[satisfied] Ahora casi no escapa nada. Así está bien.
```

- [x] `ti_aire_listo.mp3`

```text
[firm] No, esa palanca no se sube más. [satisfied] Así está bien.
```

- [x] `ti_desafina.mp3`

```text
[disappointed] Canta, pero no en la escala que me gusta. [thoughtful] Le falta aire.
```

- [x] `ti_nota.mp3`

```text
[excited] ¡Esa es! ¡La nota perfecta!
```

## Pasos 6 a 8: la firma, el sello caliente y el cruce

Líneas nuevas (34). Las etiquetas entre corchetes son una sugerencia: ajustarlas a gusto. Las voces de Manny, Glottis y el ventanillero son las mismas de arriba.

### Manny

- [x] `ev_humo.mp3`

```text
[curious] Detrás de tanto humo tose alguien. O algo con muchos papeles.
```

- [x] `ev_muerte.mp3`

```text
[deadpan] Desde que me morí.
```

- [x] `ev_sello_tolva.mp3`

```text
[tired] El de bronce se fue por la tolva.
```

- [x] `ev_emergencia.mp3`

```text
[dry, relieved] Por fin alguien reconoce que esto es una emergencia.
```

- [x] `ev_escalera_antes.mp3`

```text
[deadpan] Escalera de emergencia. Lo mío es urgente, pero todavía no es una emergencia.
```

- [x] `ev_escalera_ruido.mp3`

```text
[listening] Abajo alguien golpea caños. Mejor espero a que termine.
```

- [x] `ev_leyendo.mp3`

```text
[reading, distracted] "Copia rosa para el interesado". Interesado estoy. Mantenimiento, no sé dónde está.
```

- [x] `ev_eficiencia.mp3`

```text
[pleasantly surprised, deadpan] Sellado y sin hacer fila. Qué eficiencia.
```

- [x] `ev_final.mp3`

```text
[proud, calm] Seco, firmado y sellado. Con el de bronce.
```

- [x] `ev_deuda.mp3`

```text
[reading] ... [resigned] Mi expediente. Primera hoja: "Deuda pendiente". Bueno, por algo se empieza.
```

### Secretaria

Personaje nuevo: una mujer lechuza que firma todo sin mirar. **Falta elegir su voz** en ElevenLabs: grave, aburrida y con autoridad, como de jefa de oficina de toda la vida. Cuando la tengas, anotá acá el id.

Voz: `(falta elegirla)`

- [x] `se_bultos.mp3`

```text
[coughing, annoyed] No atiendo a bultos.
```

- [x] `se_espera.mp3`

```text
[bored] ¿Hace mucho que espera?
```

- [x] `se_recien.mp3`

```text
[bored] Entonces recién llega.
```

- [x] `se_traiga.mp3`

```text
[flatly] Si trae algo para firmar, démelo. Lo rosa lo firmo sin leer.
```

- [x] `se_firma.mp3`

```text
[businesslike] Firmado. Ahora le falta el sello.
```

- [x] `se_escalera.mp3`

```text
[flatly] Lo que se tira, lo repone Mantenimiento. Escalera de emergencia, al fondo.
```

- [x] `se_ya.mp3`

```text
[impatient] Ya está firmado. La escalera, al fondo. No corra, que es de emergencia.
```

### Ventanillero

- [x] `ve_firmado.mp3`

```text
[monotone] Firmado y sin sello. Existe a medias, como casi todos acá.
```

- [x] `ve_revisa.mp3`

```text
[slowly, searching for a flaw] Seco… Firmado… Sellado…
```

- [x] `ve_siguiente_miedo.mp3`

```text
[nervous, scared] S… siguiente.
```

### Glottis

- [x] `ti_caldera_canta.mp3`

```text
[tender] Escúchala. Afinadita, como recién salida de fábrica.
```

- [x] `ti_sello_rojo.mp3`

```text
[alarmed] ¡El sello está al rojo! Si sigue ahí, se derrite. Y era mi sello de la suerte.
```

- [x] `ti_quema.mp3`

```text
[pained, yelping] ¡Ay! ¡Quema! Ni con estas manos.
```

- [x] `ti_valvula_sola.mp3`

```text
[proud] Ya no salta. Aprendió a quedarse quieta solita.
```

- [x] `ti_trapo.mp3`

```text
[cheerful] Un trapo de la pila. Con esto lo agarro sin quemarme.
```

- [x] `ti_trapo_otro.mp3`

```text
[cheerful] Otro trapo. Por suerte, trapos me sobran.
```

- [x] `ti_balde.mp3`

```text
[thoughtful] Agua que gotea del techo. Nunca supe de dónde viene, pero no se la desprecia.
```

- [x] `ti_mojar.mp3`

```text
[satisfied] Bien mojadito. Así no hay fuego que lo agarre.
```

- [x] `ti_trapo_seco.mp3`

```text
[panicked] ¡Fuego! ¡Fuego! [resigned] …Bueno. Un trapo menos.
```

- [x] `ti_sacar_sello.mp3`

```text
[hissing] ... [triumphant] ¡Ssss! Lo tengo. Y la caldera sigue cantando sola.
```

- [x] `ti_puerta.mp3`

```text
[happy] La puerta de la escalera. El vidrio se rompió hace años y quedó el gancho. Por ahí entra un aire fresquito.
```

- [x] `ti_colgar.mp3`

```text
[surprised] ¡Uy! Se me fue para el otro lado. [shrugging] Bueno, quedó colgado. Allá también hace fresco.
```

- [x] `ti_puerta_despues.mp3`

```text
[protective] Ahí se está enfriando mi sello. Que nadie lo toque.
```

## Pistas y «no llego»

Las dice el personaje activo a los tres minutos sin avanzar, o cuando algo lo frena antes de llegar a lo que se tocó. Mismas voces que arriba.

### Manny

- [x] `ev_lejos.mp3`

```text
[resigned] Desde acá no llego.
```

- [x] `ev_pista_entregar.mp3`

```text
[to himself] El formulario no se va a entregar solo. La ventanilla está a la derecha, pasando la rejilla.
```

- [x] `ev_pista_secar.mp3`

```text
[thoughtful] Mojado no lo aceptan. Algo en este pasillo tiene que largar calor.
```

- [x] `ev_pista_avisar.mp3`

```text
[deadpan] Perdí el formulario. Alguien en la ventanilla debería enterarse.
```

- [x] `ev_pista_archivador.mp3`

```text
[thoughtful] Lo perdido se archiva por excusa. ¿Y cuál es la mía?
```

- [x] `ev_pista_sello.mp3`

```text
[to himself] Ya tengo el duplicado. A ver si en la ventanilla me lo sellan.
```

- [x] `ev_pista_reglamento.mp3`

```text
[dry] Ese hombre solo respeta las reglas. Alguna tiene que estar colgada en una pared.
```

- [x] `ev_pista_articulo.mp3`

```text
[thoughtful] Un sello sin usar en cuarenta años... El reglamento algo dice de eso.
```

- [x] `ev_pista_secretaria.mp3`

```text
[curious] Ahora que se fue el humo, hay alguien en el escritorio del fondo.
```

- [x] `ev_pista_firma.mp3`

```text
[dry] Ella firma lo rosa sin leer. Y yo tengo algo rosa.
```

- [x] `ev_pista_escalera.mp3`

```text
[to himself] Mantenimiento, por la escalera de emergencia. Eso dijo la secretaria.
```

### Glottis

- [x] `ti_lejos.mp3`

```text
[straining] No llego. Y eso que tengo brazos largos.
```

- [x] `ti_pista_papel.mp3`

```text
[curious] Algo cayó debajo de la rejilla del techo. Las cartas no se dejan tiradas.
```

- [x] `ti_pista_fuga.mp3`

```text
[thinking] Un papel que no se quema ni se rompe... A la fuga le vendría bien.
```

- [x] `ti_pista_aceitera.mp3`

```text
[thinking] La tolva está trabada. En el banco tengo algo para lo que se traba.
```

- [x] `ti_pista_tolva.mp3`

```text
[cheerful] Aceitera en mano y una tolva trabada. Esto es amor a primera vista.
```

- [x] `ti_pista_sello_piso.mp3`

```text
[curious] Algo brilla en el piso, debajo de la tolva.
```

- [x] `ti_pista_valvula.mp3`

```text
[thinking] La válvula salta sola. Le falta algo pesado encima.
```

- [x] `ti_pista_aire.mp3`

```text
[cheerful] Para cantar hay que tomar aire. La caldera también.
```

- [x] `ti_pista_cantar.mp3`

```text
[excited] Ya tiene aire. Solo falta que cante.
```

- [x] `ti_pista_trapo.mp3`

```text
[worried] Con las manos no se puede. En el banco hay trapos.
```

- [x] `ti_pista_mojar.mp3`

```text
[thinking] Un trapo seco se prende fuego. Uno mojado, quizás no.
```

- [x] `ti_pista_sacar.mp3`

```text
[determined] Trapo mojado en mano. A rescatar el sello.
```

- [x] `ti_pista_colgar.mp3`

```text
[thinking] El sello necesita aire fresco para enfriarse. Por la puerta del fondo entra una brisa.
```
