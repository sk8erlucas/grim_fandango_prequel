import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// Modelos descargados (arte/descargados/modelos.py, créditos en docs/ASSETS_DESCARGADOS.md). Los que se llaman igual que un objeto de los capítulos 2 a 4 lo reemplazan: conservan medidas y piezas.
const REEMPLAZOS = new Set(['gramola', 'sillon', 'perchero', 'callejon', 'espresso', 'cosas_escritorio', 'cabina', 'banera', 'heladera', 'gramofono', 'corneta', 'bocina', 'bocina_armada', 'compresor', 'radio', 'pila_trapos', 'canasto']);
/** De dónde se carga un objeto: la versión descargada, si hay, o la hecha por código. */
export const ruta = (carpeta, n) => `${REEMPLAZOS.has(n) ? 'descargados' : carpeta}/${n}.glb`;
/** Los materiales con foto se usan tal cual, sin las texturas pintadas del juego. */
export const conFoto = m => m.name.startsWith('foto_');
/** Carga uno suelto, para sumarlo a un escenario. */
export async function cargarDescargado(n) { const { scene: g } = await new GLTFLoader().loadAsync(`descargados/${n}.glb`); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }
