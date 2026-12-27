import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { chapa, madera } from '../capitulo1/texturas.js';
import { conFoto, ruta } from '../descargados.js';
// Objetos hechos en Blender: los de este capítulo (arte/capitulo3/modelos.py) y algunos del 2. Los materiales vienen con nombre: madera y chapa se cambian
// por las texturas pintadas del juego; el resto usa el color del modelo. Todos los objetos comparten los mismos materiales.
const NUEVOS = ['cajon_azul', 'cajon_verde', 'cajon_gris', 'cajon_roja', 'raton', 'balanza', 'cinta', 'estanteria_flores', 'repisa', 'monton_petalos', 'farol_calle', 'farol', 'cartel_taxi', 'carrito', 'cabina', 'puesto_juez', 'barrera', 'taxi', 'tuerca_suerte',
  'grua', 'carro_grua', 'iman', 'mando', 'banera', 'heladera', 'prototipo', 'rueda_avion', 'rueda_carretilla', 'rueda_cochecito', 'rueda_piano', 'calza', 'poste', 'casilla', 'termo', 'bajante', 'freno', 'barco', 'torre_reloj', 'bolardo', 'mano',
  'ramo', 'cinta_ramo', 'papel_azul', 'papel_rojo', 'tabla', 'tabla_piso', 'jabon', 'corbata', 'media_corbata', 'cable'], DEL_2 = ['limusina', 'escritorio', 'baston', 'lata', 'lampara_cafe', 'carburador'];
const repetir = m => { for (const k of ['map', 'roughnessMap', 'bumpMap']) { const t = m[k]; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; } return m; };
const PINTADOS = { madera: () => madera('#6b4326', 1, 1), madera_oscura: () => madera('#3a2114', 1, 1), madera_clara: () => madera('#a9773f', 1, 1), madera_roja: () => madera('#6f2c1a', 1, 1), chapa_verde: () => chapa('#2f5547', 1, 1), chapa_roja: () => chapa('#8a2f20', 1, 1), chapa_gris: () => chapa('#59615f', 1, 1), oxido: () => chapa('#7a4424', 1, 1), oxido_claro: () => chapa('#a3622f', 1, 1) };
const listos = {}, originales = {};
function material(m) {
  if (conFoto(m)) return listos[m.name] ??= m;
  if (!listos[m.name]) {
    const q = listos[m.name] = PINTADOS[m.name] ? repetir(PINTADOS[m.name]()) : m; q.name = m.name; q.side = ['papel', 'seda', 'celofan_azul', 'celofan_rojo', 'esmalte'].includes(m.name) ? THREE.DoubleSide : THREE.FrontSide;
    if (['laca', 'taxi', 'luto'].includes(m.name)) q.envMapIntensity = 3; if (['cromo', 'bronce', 'acero', 'cobre', 'plata'].includes(m.name)) q.envMapIntensity = 2.4; if (['celofan_azul', 'celofan_rojo'].includes(m.name)) Object.assign(q, { transparent: true, opacity: .8 });
  }
  return listos[m.name];
}
export async function cargarModelos() {
  const l = new GLTFLoader(), cargar = (carpeta, n) => l.loadAsync(ruta(carpeta, n)).then(({ scene: g }) => { g.traverse(o => { if (o.isMesh) { o.material = material(o.material); o.castShadow = o.receiveShadow = true; } }); originales[n] = g; });
  await Promise.all([...NUEVOS.map(n => cargar('objetos3', n)), ...DEL_2.map(n => cargar('objetos2', n)), cargar('descargados', 'chatarra')]);
  for (const o of [...originales.chatarra.children]) { const g = originales[o.name] = new THREE.Group(); g.add(o); } // las tres pilas vienen en un solo archivo, para no repetir texturas
}
/** Copia de un objeto. Las piezas con nombre se piden con `pieza(obj, nombre)`. */
export function objeto(n, padre, x = 0, y = 0, z = 0, giro = 0, k = 1) { const o = originales[n].clone(); o.position.set(x, y, z); o.rotation.y = giro; o.scale.setScalar(k); padre?.add(o); return o; }
export const pieza = (o, n) => o.getObjectByName(n) ?? (() => { throw new Error(`falta la pieza ${n}`); })();
/** Cambia un material por otro solo en esta copia. */
export const repintar = (o, nombre, m) => { o.traverse(q => { if (q.isMesh && q.material.name === nombre) q.material = m; }); return o; };
