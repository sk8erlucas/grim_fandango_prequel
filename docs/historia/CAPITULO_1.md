# Capítulo 1: El Sótano y la Ventanilla

Diseño jugable. Duración objetivo: 20 minutos. Contiene todas las soluciones.

Los protagonistas son Manny, arriba, y Glottis, en el sótano. En el código y en los archivos conservan sus nombres internos: `evaristo` y `tizon` ([assets](../ASSETS_MESHY.md)).

## Resumen

Manny necesita que su formulario esté **seco, firmado y sellado**. Glottis necesita que su caldera **deje de perder aceite y llegue a la nota perfecta**. Cada uno resuelve el problema del otro sin enterarse.

## Cambio de personaje

| Regla | Decisión |
|---|---|
| Cuándo | Por ahora, solo en momentos de la historia: al caer el formulario, al tapar la fuga, al tirar el sello por la tolva, al lograr la nota perfecta, al firmar el duplicado y al colgar el sello. Sin `Tab` |
| Cambios forzados | Todos, mientras la historia sea lineal |
| Transición | La cámara baja o sube por el conducto, como en un corte del edificio (1,5 s) |
| El que no se controla | Sigue con su rutina y no avanza ni pierde nada: no hay tiempo límite |
| Aviso | Si algo cambió del otro lado, se enciende una lamparita en la esquina y se oye por el conducto |
| Inventario | Separado. Los objetos solo viajan al caer por la rejilla o la tolva |

**Rutinas.** Manny espera, mira el reloj y se acomoda el saco mojado. Glottis tararea, golpea caños y escucha la caldera con la oreja pegada.

**Regla del chiste.** Nunca aparecen los dos en el mismo plano, y ninguno sospecha que haya alguien del otro lado. Manny culpa al edificio; Glottis le agradece a la caldera.

## Lugares

| Lugar | Personaje | Lo importante | Cámaras fijas |
|---|---|---|---|
| Recepción | Manny | Fila, ventanilla, tolva de basura | General desde el techo; plano bajo en la ventanilla |
| Pasillo de archivos | Manny | Ventanilla (por ahora está acá), rejilla, reglamento, archivador, secretaria entre humo (al entrar, a la izquierda), puerta de la escalera (pared derecha) | A lo largo del pasillo; una cámara para el escritorio y otra para la escalera |
| Taller de calderas | Glottis | Caldera, válvula, tostadora, salida de la tolva, balde, puerta batiente en la pared del fondo | General ancha; cercana al manómetro |
| Escalera de emergencia | Manny | Detrás de la pared del fondo del taller. Solo para el cruce final | Contrapicado desde abajo hacia la puerta |

- **Rejilla:** pasillo → taller. Bajan objetos; suben vapor y ruido.
- **Tolva:** recepción → taller. Solo bajan objetos.

## Paso a paso

### 1. "Vuelva seco" (Manny)

Al llegar al edificio, un auto pasa a toda velocidad, pisa un charco y empapa a Manny y a su formulario (se ve en el video de introducción, con subtítulos en `intro.js`). El burócrata rechaza el formulario.

> **Burócrata:** Está mojado.
> **Manny:** Un auto me salpicó al llegar. Venía a toda velocidad.
> **Burócrata:** Para quejas por salpicaduras, llene el formulario. Seco.

**Solución:** después del rechazo, usar el formulario en la rejilla tibia del pasillo. Antes, Manny no sabe que tiene que secarlo y no lo intenta. Se lo traga. Cambio automático a Glottis.

### 2. La junta reglamentaria (Glottis)

La caldera pierde aceite y no levanta presión. Hay que tapar la fuga.

| Prueba | Resultado |
|---|---|
| Trapo | Se prende fuego |
| Tostada de carbón | Se deshace. "Y era mi almuerzo" |
| **Formulario** | Funciona |

> **Glottis:** Ni se quema, ni se rompe, ni se entiende. ¡Qué papel!

**Pista:** el pie del formulario dice "Este documento no puede ser destruido, solo demorado".

**Efecto arriba:** Glottis, contento, pone otra tostada.

### 3. Duplicado por extravío (Manny)

Sin formulario no hay trámite. El burócrata solo entrega un duplicado si Manny dice en qué cajón se archiva lo perdido.

**Solución:** avisar en la ventanilla que se perdió; recién ahí Manny sabe que tiene que buscar en el archivador. En el pasillo, los cajones están ordenados por la *excusa* y no por el nombre. Abrir "Se lo tragó el edificio" y tomar el **duplicado rosa**. Está seco, pero le faltan firma y sello.

**Pista:** los cajones vecinos dicen "Se lo comió el perro" y "Nunca me llegó".

### 4. El artículo 12 (Manny)

El burócrata tiene dos sellos: el de goma, RECHAZADO, gastadísimo, y el de bronce, APROBADO, con telarañas. Se niega a usar el de bronce.

**Solución:** leer el reglamento del pasillo y citarle el artículo correcto.

Manny elige qué artículo citar entre cuatro, o "Mejor nada". El reglamento del pasillo tiene los artículos 9 a 14.

| Artículo | Respuesta |
|---|---|
| 9: "Prohibido correr" | "Nadie corrió. Acá nadie corre desde 1923". Sella RECHAZADO |
| 11: "Los charcos no son motivo de queja" | "Usted no es un charco. Todavía". Sella RECHAZADO |
| **12: "Todo útil sin uso en cuarenta años es basura"** | "Cuarenta y un años. Reglamento es reglamento". Lo tira por la tolva |
| 13: "No hay artículo 13" | "El artículo 13 no existe. Por eso se lo respeta tanto". Sella RECHAZADO |

> **Manny:** Quería que lo usara.
> **Burócrata:** Y yo quería ser bailarín. Siguiente.

### 5. La nota perfecta (Glottis)

El sello se traba en la tolva oxidada. **Aceitera en la bisagra**, y cae. Después, **sello sobre la válvula** para mantenerla cerrada.

Al costado de la caldera hay una palanca (**Aire**) y un botón grande (**Cantar**):

| | Sin el sello en la válvula | Con el sello |
|---|---|---|
| **Aire** | Se escapa todo y la palanca vuelve a subir. "Esa válvula es muy débil" | Escapa apenas y la palanca queda baja. Glottis ya no la sube |
| **Cantar** | Desafina: no es la escala que le gusta | Desafina hasta bajar el aire; después, **nota perfecta** |

No se puede perder: se puede probar en cualquier orden.

**Efecto arriba:** un chorro de vapor seco sale por la rejilla, plancha el traje de Manny y despeja el humo del pasillo. Se ve en dos tomas: el chorro que sale por la rejilla y se va hacia la izquierda, y la ráfaga que llega al escritorio y se lleva el humo hasta que aparece la secretaria (`tomas.rejilla` y `tomas.humo` en `SALAS`).

### 6. La firma (Manny)

Con el humo no se veía a la secretaria, ni ella veía a nadie. Ahora sí.

> **Secretaria:** ¿Hace mucho que espera?
> **Manny:** Desde que me morí.
> **Secretaria:** Entonces recién llega.

**Solución:** darle el duplicado rosa. Si se intenta antes del vapor, se oye una tos y "No atiendo a bultos".

Manny le deja el duplicado sobre el escritorio. Ella estira el brazo, toma la pluma del tintero, firma con garabatos cortos, la devuelve al tintero y Manny se lleva el papel. La pluma siempre está en su mano mientras firma.

Falta el sello. Ella le indica la escalera: "Lo que se tira, lo repone Mantenimiento. Escalera de emergencia, al fondo". Cambio automático a Glottis.

El humo es de ella: fuma en boquilla larga, con la mano izquierda (la derecha firma), y tiene un cenicero lleno al lado del tintero. Hasta que sube el vapor, el humo tapa todo el puesto, y ni ella ni el escritorio se dibujan, para que sea una sorpresa. Después sigue fumando: lleva la boquilla al pico, aspira, la baja y suelta el humo. Si habla o firma, la deja en alto.

La secretaria (no es Eva, la del capítulo 4: son dos personajes distintos) es una mujer lechuza de traje ciruela (modelo de Meshy), de pie detrás de su escritorio. Gira hacia Manny cuando se acerca.

### 7. El sello caliente (Glottis)

La caldera ya se sostiene sola, pero el sello está al rojo y Glottis teme que se derrita: es su sello de la suerte.

1. **Trapo** de la pila del banco de trabajo (solo después de la nota perfecta). La pila no se acaba.
2. **Trapo seco en la válvula:** se prende fuego y se pierde. Se puede buscar otro y volver a probar todas las veces que se quiera. El juego no da pistas: hay que darse cuenta de mojarlo. Con la mano, Glottis se quema.
3. **Trapo en el balde** con agua que gotea del techo: trapo húmedo.
4. **Trapo húmedo en la válvula:** saca el sello.
5. **Sello en la puerta batiente:** el ojo de buey está roto y en su borde quedó un gancho, a la vista desde el taller. Glottis cuelga el sello, que se resbala por el hueco y queda colgando del otro lado, con la cara hacia la escalera. El gancho sigue de ese lado y termina en una horquilla que sostiene el sello. Por el ojo de buey no se ve el otro ambiente: está a oscuras, y la puerta tiene topes que cierran los costados.

Cambio automático a Manny.

### 8. El primer cruce fallido (escena)

Empieza cuando están cumplidos los pasos 6 y 7, sin importar el orden.

Se dispara al usar la puerta de la escalera del pasillo con el duplicado firmado y el sello colgado.

1. Manny entra por la puerta de arriba de la escalera (la otra cara de la puerta verde del pasillo), que se cierra sola detrás de él.
2. Baja leyendo en voz alta, con el duplicado en la mano, al costado.
3. Al pie, encuentra el sello colgado del ojo de buey. La puerta batiente no se mueve: Manny apoya el papel contra el sello, que todavía está tibio y chisporrotea: **APROBADO**.

Glottis no aparece ni se lo oye: ya volvió a lo suyo del otro lado.

> **Manny:** Sellado y sin hacer fila. Qué eficiencia.

Última toma: el burócrata recibe el papel seco, firmado y sellado. Busca una objeción, no la encuentra y, por primera vez en cuarenta años, dice "Siguiente" con miedo. Manny recibe su expediente. La primera hoja es una deuda.

Después aparece el cartel "Fin del capítulo 1": felicita por haber completado todo lo que había que hacer, resume cómo quedaron los dos y pide estar atento a la continuación de la historia. Se puede seguir caminando o volver al menú.

## Dependencias

```mermaid
flowchart TD
  A["1. Formulario a la rejilla (M)"] --> B["2. Tapar la fuga (G)"]
  A --> C["3. Duplicado rosa (M)"]
  C --> D["4. Artículo 12: sello a la tolva (M)"]
  B --> E["5. Nota perfecta (G)"]
  D --> E
  E --> F["6. Firma (M)"]
  E --> G["7. Colgar el sello (G)"]
  F --> H["8. Cruce fallido"]
  G --> H
```

Siempre hay algo para hacer con al menos un personaje, y ningún objeto necesario se puede perder.

## Objetos

| Objeto | Quién | De dónde sale | Para qué |
|---|---|---|---|
| Formulario mojado | Manny → Glottis | Inicial | Tapar la fuga |
| Duplicado rosa | Manny | Archivador | Firma y sello |
| Trapo | Glottis | Banco de trabajo | Humedecerlo y tomar el sello |
| Tostada | Glottis | Tostadora | Intento fallido y final |
| Aceitera | Glottis | Banco de trabajo | Destrabar la tolva |
| Sello de bronce | Burócrata → Glottis | Tolva | Peso de la válvula y cruce final |
| Balde | Glottis (fijo) | Al lado del banco | Mojar el trapo |
| Trapo | Glottis | Pila del banco, sin límite | Quemarse, mojarlo y tomar el sello |
| Sello al rojo | Glottis | Válvula, con el trapo húmedo | Colgarlo en la puerta |
| Duplicado firmado y sellado | Manny | Secretaria, después la puerta | Entregarlo en la ventanilla |

El trapo quemado del paso 2 no bloquea: hay una pila de trapos.

## Controles

Con el mouse se apunta y se hace clic: el personaje camina solo hasta el objeto, esquivando los muebles, y lo usa. Lo que solo se mira y no tiene un lugar fijo para pararse (la caldera, los restos de la tostadora) se comenta desde donde está. Si algo lo frena antes de llegar, dice que no llega. También se puede caminar con WASD o las flechas.

## Pistas

A los 3 minutos sin avanzar, el personaje activo comenta qué le falta (`pista()` en `main.js`, líneas `*_pista_*`). Avanzar es cualquier cambio en el estado o en los bolsillos, y el tiempo solo corre mientras se puede jugar. Las pistas van de menos a más concretas según el estado: primero la meta, después dónde buscar.

La lamparita de "algo pasó del otro lado" queda para cuando exista el cambio libre de personaje. Con los cambios forzados, el paso pendiente siempre es del personaje activo, así que nunca se enciende.

## Estado para programar

`pideSeco`, `extravioAvisado`, `formularioCaido`, `fugaTapada`, `tieneDuplicado`, `reglamentoLeido`, `selloTirado`, `tolvaAceitada`, `selloEnValvula`, `aire`, `notaPerfecta`, `secretariaVista`, `firmado`, `tieneTrapo`, `selloColgado`, `final`. El trapo húmedo y el sello al rojo son objetos del inventario (`trapo_humedo`, `sello_rojo`), no estados.

El cruce final se dispara con `firmado && selloColgado`.

## Capítulos abiertos y modo debug

Los capítulos 1 a 3 están abiertos para todos (`LISTOS` en `src/completo.js`; cuando el 4 esté listo, se sube ese número). Al terminar el 1, el panel ofrece «Seguir al capítulo 2», que lleva al video `cap1_cap2`. El 2 sigue igual con el 3, y el 3 termina en su panel.

En los créditos del menú hay un botón **Modo debug** que pide una contraseña (`grimfa`, a la vista en el repo). Con ella también se abre el capítulo 4, y el 3 sigue con él hasta el final. Queda guardado en `localStorage` (`juego_completo`), y el mismo botón lo desactiva. El código está en `src/completo.js`.

## Idiomas

**Ahora:** se juega en español o en inglés; se elige en el menú, en "Idioma", y queda guardado en el navegador. La primera vez se usa el idioma del navegador. En inglés cambian la interfaz, los subtítulos, los carteles del escenario, los papeles dibujados y las voces, en los cuatro capítulos. Una línea que no tiene voz en inglés suena en español. Los videos tienen subtítulos en inglés, pero sus voces siguen en español.

**Meta:** poder elegir la voz aparte de los subtítulos (por ejemplo, voz en inglés con subtítulos en español).

- Los textos están en `juego/src/capitulo1/textos.js`. Cada línea tiene un id; para traducirla se agrega `en` al lado de `es`.
- Las voces van en `juego/public/voces/<es|en>/<id>.mp3` y se anotan en `voces.json`; lo hace `juego/arte/voces/voces.py`. Sin voz, el subtítulo dura según su largo.
- Los carteles (`edificio.js`) y los papeles (`papeles.js`) usan `tr(es, en)` de `juego/src/idioma.js`. El formulario y el duplicado tienen imagen con texto en español; en inglés se dibujan por código.
- Falta: grabar las voces en inglés y traducir los capítulos 2 a 4 y los videos entre capítulos.

## Orden de construcción

1. **Hecho:** pasillo y taller, transición por el conducto y pasos 1 a 8, de punta a punta (el ventanillero hace de burócrata; la tolva sale detrás de la ventanilla). Válvula, palanca, botón, balde, puerta batiente, escalera y escritorio son geometría provisoria.
2. Interacción, inventario y diálogos.
3. Pasos 1 a 8 completos, todavía con cajas.
4. Reemplazo por los modelos de Meshy.
5. Sonido, vapor, luces y pulido.

## Cambios de escenario

- El escritorio de la secretaria, su máquina de escribir y el balde ahora son modelos descargados. Se sumaron de adorno un banco de espera junto a la ventanilla, el carro del correo junto al archivador y una caja de herramientas en el taller. No son parte de ningún puzle.
- Al hacer clic en algo lejano, los personajes rodean los muebles. Antes se trababan, por ejemplo, entre el archivador y la puerta de recepción.
- Al mirar la puerta de recepción, Manny dice lo que le falta en ese momento: primero ir a la ventanilla, después el papel seco y, cuando ya tiene el duplicado rosa, la firma y el sello.
- La escalera de emergencia tiene huellas de madera con canto de bronce, baranda con barrotes, caños, un matafuegos y carteles. Las puertas de chapa (la de Mantenimiento y las dos caras de la verde) llevan marco remachado, nervios, zócalo y bisagras (`herrajes` en `edificio.js`).
- Manny y Glottis ya no atraviesan los muebles: cada uno choca con el ancho de su cuerpo (`juego/src/paso.js`), y los apliques, el mostrador, los caños y los muebles chicos tienen su caja en `SALAS`.
- La puerta de recepción y el frente de la ventanilla tienen tableros con moldura, y la madera lleva la veta a lo largo de cada pieza (`madera` y `vetear` en `texturas.js`).
- Franjas negras de cine, como en el capítulo 2, solo en tres escenas: el formulario que cae por la rejilla, el vapor que despeja el humo y el cruce final. Las tomas breves del taller (desafinar, palanca del aire) no las llevan, para no abusar.
