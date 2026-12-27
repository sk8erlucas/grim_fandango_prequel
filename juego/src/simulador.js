import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { crearPueblo } from './pueblo.js';
import { PERSONAJES, cargarPersonaje } from './personajes.js';
import { silabas } from './silabas.js';
import { crearMusica } from './musica.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, .1, 120);
const { choca } = crearPueblo(scene);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), .35, .6, .9));
composer.addPass(new OutputPass());
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize); resize();

// ---- personaje ---- (se elige en el menú con ?personaje=archivo) (las opciones se listan en personajes.js)
let pj = await cargarPersonaje(PERSONAJES.find(p => p.archivo === new URLSearchParams(location.search).get('personaje')) ?? PERSONAJES[0], scene), cargando = false;
async function cambiarPersonaje() {
  if (cargando) return; cargando = true;
  try {
    const i = PERSONAJES.indexOf(pj.ficha), nuevo = await cargarPersonaje(PERSONAJES[(i + 1) % PERSONAJES.length], scene);
    nuevo.obj.position.copy(pj.obj.position); nuevo.obj.rotation.copy(pj.obj.rotation); pj.quitar(); pj = nuevo; forzada = null;
    bp.textContent = 'Personaje: ' + pj.ficha.nombre;
  } finally { cargando = false; }
}

// ---- controles ----
const teclas = new Set(); let forzada = null, libre = false, hablando = false;
const DIR = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  if (DIR[e.code]) e.preventDefault();
  teclas.add(e.code); if (e.repeat) return;
  if (e.code === 'KeyE') forzada = 'saludar';
  if (e.code === 'KeyH') alternarHabla();
  if (e.code === 'KeyC') cambiarCamara();
  if (e.code === 'KeyP') cambiarPersonaje();
  if (e.code === 'KeyM') musica.alternar();
  if (e.code === 'Escape') location.href = 'index.html';
});
addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => teclas.clear());
document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { forzada = b.dataset.a; b.blur(); });
const bh = document.getElementById('h'); bh.onclick = () => { alternarHabla(); bh.blur(); };
function alternarHabla() { hablando = !hablando; bh.classList.toggle('on', hablando); }
const bp = document.getElementById('p'); bp.textContent = 'Personaje: ' + pj.ficha.nombre; bp.onclick = () => { cambiarPersonaje(); bp.blur(); };
const bc = document.getElementById('c'); bc.onclick = () => { cambiarCamara(); bc.blur(); };
const bm = document.getElementById('m'), musica = crearMusica('audio/musica.mp3', si => { bm.textContent = 'Música: ' + (si ? 'sí' : 'no'); }, .76);
bm.onclick = () => { musica.alternar(); bm.blur(); };

// ---- camaras fijas por zona, como en las aventuras graficas clasicas ----
const CAMARAS = [
  { en: p => p.z > 4.5, pos: [4.2, 2.3, 12.5], mira: [0, 1.1, 5] },
  { en: p => p.x < -3.5, pos: [1.5, 3.0, 4.2], mira: [-6, 1, -1] },
  { en: p => p.x > 3.5, pos: [-.5, 1.5, 4.6], mira: [6, 1.3, -1.2] },
  { en: () => true, pos: [0, 3.1, 9.6], mira: [0, 1.15, -1] },
];
const orbit = new OrbitControls(camera, renderer.domElement); orbit.enabled = false; orbit.maxPolarAngle = 1.55; orbit.minDistance = 1.2; orbit.maxDistance = 12;
let cam = CAMARAS[3], ejes = null;
function cortar(c) { cam = c; camera.position.set(...c.pos); camera.lookAt(...c.mira); }
function cambiarCamara() {
  libre = !libre; orbit.enabled = libre; bc.textContent = 'Cámara: ' + (libre ? 'libre' : 'fija');
  if (libre) { orbit.target.copy(pj.obj.position).y += 1; camera.position.copy(pj.obj.position).add(new THREE.Vector3(1.6, 1.7, 3.6)); } else cortar(cam);
}
cortar(cam);

const fw = new THREE.Vector3(), mv = new THREE.Vector3(), reloj = new THREE.Timer(); let rumbo = 0;
/** Prueba de la boca: el mismo ritmo de sílabas que usa el capítulo cuando no hay voz grabada. */
let boca = 0;
function moverBoca(dt) {
  const quiere = hablando ? silabas(reloj.getElapsed()) : 0; boca += (quiere - boca) * (1 - Math.exp(-(quiere > boca ? 40 : 30) * dt)); pj.boca(boca);
}
function paso(dt) {
  let x = 0, z = 0; for (const t of teclas) if (DIR[t]) { x += DIR[t][0]; z += DIR[t][1]; }
  x = Math.sign(x); z = Math.sign(z);
  let quiere = forzada ?? 'idle';
  if (x || z) {
    forzada = null;
    // mientras se mantiene la tecla, los ejes no cambian aunque corte la camara
    if (!ejes || libre) { camera.getWorldDirection(fw); fw.y = 0; fw.normalize(); ejes = fw.clone(); }
    mv.copy(ejes).multiplyScalar(z); mv.x += -ejes.z * x; mv.z += ejes.x * x; mv.normalize();
    const obj = Math.atan2(mv.x, mv.z); let d = Math.atan2(Math.sin(obj - rumbo), Math.cos(obj - rumbo));
    rumbo += d * (1 - Math.exp(-11 * dt));
    quiere = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 'run' : 'walk';
    const v = pj.vel[quiere] * Math.max(0, Math.cos(d)) * dt, p = pj.obj.position, ax = p.x, az = p.z;
    p.x += Math.sin(rumbo) * v; if (choca(p)) p.x = ax;
    p.z += Math.cos(rumbo) * v; if (choca(p)) p.z = az;
    if (Math.hypot(p.x - ax, p.z - az) < v * .15 && Math.abs(d) < .3) quiere = 'idle';
  } else ejes = null;
  pj.obj.rotation.y = rumbo; pj.animar(quiere); if (pj.actualizar(dt)) forzada = null; moverBoca(dt);
  document.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === pj.actual));
  if (libre) {
    const t = new THREE.Vector3(pj.obj.position.x, 1, pj.obj.position.z), q = t.clone().sub(orbit.target);
    orbit.target.copy(t); camera.position.add(q); orbit.update();
  } else { const c = CAMARAS.find(c => c.en(pj.obj.position)); if (c !== cam) cortar(c); }
}
renderer.setAnimationLoop(() => { reloj.update(); paso(Math.min(reloj.getDelta(), .1)); composer.render(); });
window.__juego = { get nilda() { return pj.obj; }, camera, musica, estado: () => ({ quien: pj.ficha.nombre, actual: pj.actual, x: pj.obj.position.x, z: pj.obj.position.z, tris: renderer.info.render.triangles }) };
