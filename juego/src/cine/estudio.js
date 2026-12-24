import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EVARISTO, TIZON, cargarPersonaje } from '../personajes.js';
import { VIDEOS } from '../videos.js';
// Estudio de cine: filma los videos entre capítulos con los mismos personajes y ambientes del juego. No forma parte del juego publicado: lo usa arte/videos/filmar.mjs en desarrollo.
// Cada video (video12.js, video23.js…) exporta una lista de planos: funciones `async s => (t, k, dt) => {}` que arman la escena y devuelven lo que pasa en cada cuadro (k va de 0 a 1).
const FILMES = { cap1_cap2: () => import('./video12.js'), cap2_cap3: () => import('./video23.js'), cap3_cap4: () => import('./video34.js'), final: () => import('./videofinal.js') };
await document.fonts.load('400 128px Limelight');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(renderer.domElement);
// el azar siempre da lo mismo: así un plano se puede volver a filmar igual
let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647; Math.random = azar;

const mundos = {}, actores = {}, modelos = {};
const suave = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
export const mezcla = (a, b, k) => a + (b - a) * k, tramo = (t, a, b) => suave((t - a) / (b - a));
const entorno = (scene, k = .17) => { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = k; pm.dispose(); };

/** Capítulos enteros: su escena, sus luces y sus ambientes. */
async function mundo(n) {
  if (mundos[n]) return mundos[n]; const scene = new THREE.Scene();
  if (n === 1) { const [{ cargarPapeles }, { crearEdificio }] = await Promise.all([import('../capitulo1/papeles.js'), import('../capitulo1/edificio.js')]); await cargarPapeles(); return mundos[n] = { scene, esc: await crearEdificio(scene, renderer), o: () => [0, 0, 0] }; }
  const [P, X] = await Promise.all({ 2: [import('../capitulo2/papeles.js'), import('../capitulo2/escenario.js')], 3: [import('../capitulo3/papeles.js'), import('../capitulo3/escenario.js')], 4: [import('../capitulo4/papeles.js'), import('../capitulo4/escenario.js')] }[n]);
  await P.cargarPapeles(); const esc = await X.crearEscenario(scene, renderer);
  esc.aplicar({ 2: { combinacion: [0, 0, 0], tornillos: [], cables: [], faroPuesto: false }, 3: { apagados: [false, false], pilas: { pila: [], patio: [], plataforma: [], cano: [] }, pesos: {}, ruedas: { dd: null, td: null, di: null, ti: null }, tieneRuedas: true }, 4: {} }[n]);
  return mundos[n] = { scene, esc, o: s => X.SALAS[s].o, papel: P.papel };
}
/** Los objetos sueltos de un capítulo, sin armar sus ambientes. */
async function objetos(n) { return modelos[n] ??= { 2: () => import('../capitulo2/modelos.js'), 3: () => import('../capitulo3/modelos.js'), 4: () => import('../capitulo4/modelos.js') }[n]().then(async m => { if (!mundos[n]) await m.cargarModelos(); return m; }); }
/** Un personaje. `i` distingue copias del mismo. */
async function actor(n, padre, i = 0) {
  const pj = actores[n + i] ??= await cargarPersonaje({ evaristo: EVARISTO, tizon: TIZON }[n] ?? { nombre: n, archivo: n }, new THREE.Scene());
  padre.add(pj.obj); pj.obj.visible = true; pj.obj.rotation.set(0, 0, 0); return pj;
}

/** Las sombras de las luces de punto (seis caras cada una) se calculan una sola vez y sin los personajes: a ellos los sigue el foco. Es la mitad del tiempo de filmación. */
function quietas(scene) {
  const luces = [], quien = []; scene.traverse(o => { if (o.isPointLight && o.castShadow) luces.push(o); }); for (const a of Object.values(actores)) a.obj.traverse(m => { if (m.castShadow) { quien.push(m); m.castShadow = false; } });
  for (const l of luces) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; } plano.dibujar(0); for (const m of quien) m.castShadow = true;
}
async function preparar(id, i, ancho = 1280, alto = 720) {
  semilla = 7 + i * 131; renderer.setPixelRatio(1); renderer.setSize(ancho, alto); const camera = new THREE.PerspectiveCamera(40, ancho / alto, .03, 200);
  for (const a of Object.values(actores)) a.obj.removeFromParent();
  const s = { THREE, renderer, camera, mundo, objetos, actor, azar, entorno, suave, mezcla, tramo, scene: null,
    /** Cámara de `a` a `b`: cada una es [posición, hacia dónde mira]. `o` es el origen del ambiente. */
    camara(o, a, b = a, fov = 40) { camera.fov = fov; camera.updateProjectionMatrix(); const p = new THREE.Vector3(), m = new THREE.Vector3(), v = q => new THREE.Vector3(...q).add(new THREE.Vector3(...o)), [p0, m0, p1, m1] = [a[0], a[1], b[0], b[1]].map(v); return k => { camera.position.copy(p.lerpVectors(p0, p1, k)); camera.lookAt(m.lerpVectors(m0, m1, k)); }; },
    /** Mueve un personaje un cuadro: clip, posición y rumbo. */
    actuar(pj, clip, dt, x, z, rumbo, y = 0) { pj.animar(clip); pj.obj.position.set(x, y, z); pj.obj.rotation.y = rumbo; pj.actualizar(dt); pj.obj.updateWorldMatrix(true, true); },
    /** Boca que habla entre dos momentos. */
    hablar(pj, t, a, b) { pj.boca(t > a && t < b ? Math.max(0, Math.sin(t * 19) * .5 + Math.sin(t * 31) * .3 + .25) : 0); },
    /** Pone un objeto sobre un hueso, girado como el personaje. */
    seguir(o, pj, hueso, [x, y, z] = [0, 0, 0]) { const p = pj.obj.getObjectByName(hueso).getWorldPosition(new THREE.Vector3()), r = pj.obj.rotation.y; o.position.set(p.x + Math.cos(r) * x + Math.sin(r) * z, p.y + y, p.z - Math.sin(r) * x + Math.cos(r) * z); return o; } };
  const lista = (await FILMES[id]()).default, cuadro = await lista[i](s), seg = VIDEOS[id].planos[i]; if (!s.scene) throw new Error('el plano no dijo qué escena filmar');
  let antes = 0; plano = { seg, escena: s.scene, dibujar(t) { const dt = t - antes; antes = t; const negro = cuadro(t, t / seg, dt); renderer.toneMappingExposure = 1; renderer.render(s.scene, camera); if (negro) { renderer.setClearColor('#000'); renderer.clear(); } return !!negro; } };
  // unos cuadros de más antes de empezar, para que lluvia, humo y animaciones ya estén andando
  plano.dibujar(0); quietas(s.scene); await renderer.compileAsync(s.scene, camera); return seg;
}
let plano = null;
window.cine = { VIDEOS, preparar, dibujar: t => plano.dibujar(t), foto: (t, q = .95) => { plano.dibujar(t); return renderer.domElement.toDataURL('image/jpeg', q); }, info: () => renderer.info.render, escena: () => plano.escena, listo: true };
