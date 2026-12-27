# Objetos 3D descargados

Los modelos de otros autores que usa el juego. Los originales están en `juego/arte/descargados/original/` y `juego/arte/descargados/modelos.py` los adapta (tamaño, piezas que se mueven, menos triángulos, texturas en JPEG) y los deja en `juego/public/descargados/`. En el juego los carga `juego/src/descargados.js`.

Para regenerar, desde `juego/arte/descargados/`:

    blender -b --factory-startup -P modelos.py -- ../../public [nombre...] [--iconos]

**Todos están modificados.** Si se agrega uno, hay que sumarlo a esta tabla, a los créditos del menú (`juego/index.html`) y a `itchio/PAGINA_ITCHIO.md`.

## De Sketchfab, con licencia [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/)

| Título | Autor | Dónde se ve | Archivo |
|---|---|---|---|
| [Antique Wooden Desk](https://sketchfab.com/3d-models/antique-wooden-desk-67cc4558a0e74bb6be61a1af1eb13b66) | Lorenzo Drago | Escritorio de la secretaria (cap. 1) | `escritorio_antiguo` |
| [Typewriter](https://sketchfab.com/3d-models/typewriter-22536ec10cc2462db661e5279d83ab7e) | Tetiana_Andronova | Máquina de escribir de la secretaria (cap. 1) | `maquina_escribir` |
| [Rusty Metal Bucket](https://sketchfab.com/3d-models/rusty-metal-bucket-eaf96841066648b1aaa00d3d31b84630) | MaX3Dd | Balde con agua (cap. 1) | `balde` |
| [Mail Cart](https://sketchfab.com/3d-models/mail-cart-c39d0d6a2fa3430bbbe3e915e639bf63) | MrTheFly | Carro del correo en el pasillo (cap. 1) | `carro_correo` |
| [Willoughsby Espresso Machine](https://sketchfab.com/3d-models/willoughsby-espresso-machine-221f20f292144abebf748f837931388c) | Kuba Wójcik | Cafetera del bar (cap. 2) | `espresso` |
| [Jukebox](https://sketchfab.com/3d-models/jukebox-127cd1a00ca143af9db9cf4e58ddd956) | ARIA | Gramola del bar (cap. 2) | `gramola` |
| [Old Armchair](https://sketchfab.com/3d-models/old-armchair-c20f084f29bd440197a18b4c750f69eb) | MaX3Dd | Sillón del despacho (cap. 2) | `sillon` |
| [Coat Rack](https://sketchfab.com/3d-models/coat-rack-72e821fc75d9473183a63d548959693b) | Whostea | Percheros (caps. 2 y 4) | `perchero` |
| [Telephone Booth](https://sketchfab.com/3d-models/telephone-booth-55fed44f625840648db149a97ef52f5d) | Marie Koller | Cabina de teléfono (cap. 3) | `cabina` |
| [Low Poly Clawfoot Bathtub](https://sketchfab.com/3d-models/low-poly-clawfoot-bathtub-4335db80196f43fb9e4c6ec272dba80e) | Vault Models | Bañera del depósito (cap. 3) | `banera` |
| [USSR Old Refrigerator](https://sketchfab.com/3d-models/ussr-old-refrigerator-7d12f05773a6403c9ca259ed43604c69) | Chernorot Bogdan | Heladera del depósito (cap. 3) | `heladera` |
| [Junk And Scraps Package](https://sketchfab.com/3d-models/junk-and-scraps-package-c4615266a450432b899ace6230c0ce95) | EldersCrawler | Montones de chatarra (cap. 3) | `chatarra` |
| [Gramophone](https://sketchfab.com/3d-models/gramophone-7df6aaf6bd624e9dbc606ed126d38c64) | iamgleb | Gramófono, corneta y bocina, con sus íconos (cap. 4) | `gramofono`, `corneta`, `bocina`, `bocina_armada` |
| [Cathedral Radio](https://sketchfab.com/3d-models/cathedral-radio-c744a35e88ae4f0f9d71483623412808) | mikelkel2 | Radio de Glottis (cap. 4) | `radio` |
| [Pressure Gauge](https://sketchfab.com/3d-models/pressure-gauge-95cf5b63b15549a2a173bb480577b6a9) | takeboncog | Manómetro del compresor (cap. 4) | `compresor` |
| [CC0 - Pile of Clothes 2](https://sketchfab.com/3d-models/cc0-pile-of-clothes-2-b22a278c882d4dd398bd3af3635ed804) | plaggy | Pila de trapos (cap. 4) | `pila_trapos` |
| [Wooden Crate](https://sketchfab.com/3d-models/wooden-crate-166e97868ea44c0fb37a0b45812d7ebd) | Daniyal Malik | Cajones del callejón (cap. 2) y canasto (cap. 4) | `canasto` |

`cosas_escritorio` (caps. 2 y 4) también lleva la máquina de escribir. El archivo de «Typewriter» nombra como autor a «Prudence», que es el usuario de la misma cuenta de Sketchfab; se acredita con el nombre que da la página.

## De Poly Haven, CC0

| Título | Autor | Dónde se ve | Archivo |
|---|---|---|---|
| [Metal Toolbox](https://polyhaven.com/a/metal_toolbox) | Mateusz Sadek | Caja de herramientas del taller (cap. 1) | `caja_herramientas` |
| [Painted Wooden Bench](https://polyhaven.com/a/painted_wooden_bench) | Kirill Sannikov | Banco de espera de la ventanilla (cap. 1) | `banco_pintado` |
| [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) | GurJas Studios | Tachos del callejón (cap. 2) | `callejon` |
| [Old Military Compressor](https://polyhaven.com/a/old_military_compressor) | Brian Speight | Compresor del garaje (cap. 4) | `compresor` |

## Descargados que no se usan

- **[CC0] Newspaper Stack** (karlwirbelwind): son ejemplares de un diario real, con titulares de 2020.
- **`scythe.glb`** (Ovesis): es una hoz de mano y el juego necesita una guadaña larga.
