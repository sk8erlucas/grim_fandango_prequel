import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { chapa, madera } from '../capitulo1/texturas.js';
import { conFoto, ruta } from '../descargados.js';
// Objetos hechos en Blender: los de este capítulo (arte/capitulo4/modelos.py) y algunos del 2 y del 3. Los materiales vienen con nombre: madera y chapa se cambian
// por las texturas pintadas del juego; el resto usa el color del modelo. Todos los objetos comparten los mismos materiales.
const CARPETAS = {
  objetos4: ['tubo_neumatico', 'capsula', 'marco', 'bandeja', 'carpeta', 'cinta_carpeta', 'intercomunicador', 'reglamento', 'novela', 'bujia', 'gramofono', 'corneta', 'lustradora', 'banquito', 'regalo', 'cinta_roja', 'bufanda', 'bufanda_manchada', 'betun', 'ofrenda', 'velas', 'ascensor', 'mesa_fiesta',
    'auto_empresa', 'compresor', 'radio', 'trapo_radio', 'pila_trapos', 'armario', 'guadana', 'marco_espejo', 'cera', 'aceite_tibio', 'hollin', 'destornillador', 'pera_goma', 'bocina', 'bocina_armada', 'llave_armario', 'pintura_amarilla', 'carbon', 'aceite_ensalada', 'canasto', 'boca_tolva', 'cigarro'],
  objetos2: ['escritorio', 'cosas_escritorio', 'silla_sola', 'perchero', 'archivadores', 'arana', 'sol', 'columna_torre', 'dintel', 'palmera', 'columna_garaje', 'ventilador_pared', 'trapo', 'lata', 'llave_inglesa', 'trofeo', 'portones'], objetos3: ['media_corbata', 'mano'],
};
const repetir = m => { for (const k of ['map', 'roughnessMap', 'bumpMap']) { const t = m[k]; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; } return m; };
const PINTADOS = { madera: () => madera('#6b4326', 1, 1), madera_oscura: () => madera('#3a2114', 1, 1), madera_clara: () => madera('#a9773f', 1, 1), madera_roja: () => madera('#6f2c1a', 1, 1), chapa_verde: () => chapa('#2f5547', 1, 1), chapa_roja: () => chapa('#8a2f20', 1, 1), chapa_gris: () => chapa('#59615f', 1, 1), oxido: () => chapa('#7a4424', 1, 1), oxido_claro: () => chapa('#a3622f', 1, 1) };
const listos = {}, originales = {};
function material(m) {
  if (conFoto(m)) return listos[m.name] ??= m;
  if (!listos[m.name]) {
    const q = listos[m.name] = PINTADOS[m.name] ? repetir(PINTADOS[m.name]()) : m; q.name = m.name; q.side = ['papel', 'seda', 'seda_oro', 'cinta', 'tela_sucia', 'cuero_verde', 'chapa_gris', 'negro'].includes(m.name) ? THREE.DoubleSide : THREE.FrontSide;
    if (['laca', 'noche', 'esmalte_rojo'].includes(m.name)) q.envMapIntensity = 3; if (['cromo', 'bronce', 'acero', 'cobre', 'estrella', 'hoja_acero'].includes(m.name)) q.envMapIntensity = 2.4; if (['marmol_negro', 'jade'].includes(m.name)) q.envMapIntensity = 1.6; if (m.name === 'vidrio_claro') Object.assign(q, { transparent: true, opacity: .45, depthWrite: false });
  }
  return listos[m.name];
}
export async function cargarModelos() {
  const l = new GLTFLoader();
  await Promise.all(Object.entries(CARPETAS).flatMap(([carpeta, ns]) => ns.map(async n => { const { scene: g } = await l.loadAsync(ruta(carpeta, n)); g.traverse(o => { if (o.isMesh) { o.material = material(o.material); o.castShadow = o.receiveShadow = true; } }); originales[n] = g; })));
}
/** Copia de un objeto. Las piezas con nombre se piden con `pieza(obj, nombre)`. */
export function objeto(n, padre, x = 0, y = 0, z = 0, giro = 0, k = 1) { const o = originales[n].clone(); o.position.set(x, y, z); o.rotation.y = giro; o.scale.setScalar(k); padre?.add(o); return o; }
export const pieza = (o, n) => o.getObjectByName(n) ?? (() => { throw new Error(`falta la pieza ${n}`); })();
/** Cambia un material por otro solo en esta copia. */
export const repintar = (o, nombre, m) => { o.traverse(q => { if (q.isMesh && q.material.name === nombre) q.material = m; }); return o; };
