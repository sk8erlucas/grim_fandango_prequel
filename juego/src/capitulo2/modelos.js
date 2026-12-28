import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { chapa, madera } from '../capitulo1/texturas.js';
import { conFoto, ruta } from '../descargados.js';
// Objetos hechos en Blender (arte/capitulo2/modelos.py). Los materiales vienen con nombre: madera y chapa se cambian por las texturas pintadas del juego;
// el resto usa el color del modelo. Todos los objetos comparten los mismos materiales.
const NOMBRES = ['limusina', 'elevador', 'rodillos', 'triciclo', 'ventilador_pared', 'estante', 'montacargas', 'balde_goteo', 'portones', 'escritorio', 'cosas_escritorio', 'silla_sola', 'mampara', 'cafetera_oficina', 'caja_fuerte', 'papelera', 'perchero', 'sillon',
  'barra', 'estanteria_cafe', 'espresso', 'taburete', 'mesa_fondo', 'banqueta', 'taza', 'comandero', 'gramola', 'lampara_cafe', 'callejon', 'baston', 'zapatos', 'llave_maestra', 'llave_inglesa', 'lata', 'linterna', 'cafetera', 'trapo', 'columna_torre', 'dintel', 'arana', 'sol', 'palmera', 'archivadores', 'trofeo', 'columna_garaje'];
const repetir = m => { for (const k of ['map', 'roughnessMap', 'bumpMap']) { const t = m[k]; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; } return m; };
const PINTADOS = { madera: () => madera('#6b4326', 1, 1), madera_oscura: () => madera('#3a2114', 1, 1), madera_clara: () => madera('#a9773f', 1, 1), madera_roja: () => madera('#6f2c1a', 1, 1), chapa_verde: () => chapa('#2f5547', 1, 1), chapa_roja: () => chapa('#8a2f20', 1, 1), chapa_gris: () => chapa('#59615f', 1, 1), oxido: () => chapa('#7a4424', 1, 1), oxido_claro: () => chapa('#a3622f', 1, 1) };
const listos = {}, originales = {};
function material(m) {
  if (conFoto(m)) { if (m.name === 'foto_espresso') { m.envMapIntensity = 4; m.metalness = .6; m.color.setScalar(2.2); } /* cromada: sola se ve negra */ return listos[m.name] ??= m; }
  if (!listos[m.name]) {
    const q = listos[m.name] = PINTADOS[m.name] ? repetir(PINTADOS[m.name]()) : m; q.name = m.name; q.side = THREE.FrontSide;
    if (['tela_sucia', 'papel', 'cuero_verde'].includes(m.name)) q.side = THREE.DoubleSide;
    if (m.name === 'marmol') q.roughness = .55; /* pulido, la lámpara dejaba un destello al lado de las tazas */ if (m.name === 'laca') Object.assign(q, { envMapIntensity: 3.2 }); if (['marmol_negro', 'jade'].includes(m.name)) q.envMapIntensity = 1.6; if (['cromo', 'bronce', 'acero', 'cobre'].includes(m.name)) q.envMapIntensity = 2.4;
  }
  return listos[m.name];
}
export async function cargarModelos() {
  const l = new GLTFLoader();
  await Promise.all(NOMBRES.map(async n => { const g = (await l.loadAsync(ruta('objetos2', n))).scene; g.traverse(o => { if (o.isMesh) { o.material = material(o.material); o.castShadow = o.receiveShadow = true; } }); originales[n] = g; }));
}
export const materiales = listos;
/** Copia de un objeto. Las piezas con nombre se piden con `pieza(obj, nombre)`. */
export function objeto(n, padre, x = 0, y = 0, z = 0, giro = 0, k = 1) { const o = originales[n].clone(); o.position.set(x, y, z); o.rotation.y = giro; o.scale.setScalar(k); padre?.add(o); return o; }
export const pieza = (o, n) => o.getObjectByName(n) ?? (() => { throw new Error(`falta la pieza ${n}`); })();
