import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { adaptar, cargarMalla } from './adaptador.js';
// Cada personaje: un .glb con clips idle, walk, run y saludar, mirando a +Z, en metros, con los pies en y=0;
// y un .json con la velocidad natural (m/s) de walk y run, para ajustar el ritmo de la animación a MARCHA.
// Con `malla`, el .glb aporta esqueleto y clips, y el aspecto sale de otro modelo (ver adaptador.js):
//   altura en metros; giro en radianes si no mira a +Z; ajuste: { cuello, entrepierna, huesos: { forearmL: [x, y, z] } }
//   en fracciones de la altura, para corregir lo que se estime mal; ajuste.corte separa mangas pegadas al cuerpo. Con ?huesos en la URL se ve el esqueleto.
export const EVARISTO = { nombre: 'Manny', archivo: 'evaristo', zancada: { walk: 1.6, run: 1.3 }, malla: {
  carpeta: '/personajes/evaristo/malla', altura: 1.5, giro: 0,
  ajuste: {
    cuello: .768, entrepierna: .30,
    huesos: {
      upperarmL: [.135, .675, -.038], forearmL: [.158, .53, -.046], handL: [.162, .367, -.032], dedosL: [.152, .28, -.03],
      upperarmR: [-.135, .675, -.038], forearmR: [-.158, .53, -.046], handR: [-.162, .367, -.032], dedosR: [-.152, .28, -.03],
    },
    // la malla trae las mangas fundidas con el saco: se separan por el pliegue, [altura, distancia al centro]
    corte: { hombro: .655, linea: [[.36, .128], [.42, .125], [.48, .12], [.52, .1165], [.55, .1165], [.61, .1225], [.66, .127]] },
  },
} };
// Glottis no tiene .glb propio: `esqueleto` dice de qué personaje toma huesos y clips.
export const TIZON = { nombre: 'Glottis', archivo: 'tizon', esqueleto: 'evaristo', zancada: { walk: 1.5, run: 1.2 }, malla: {
  carpeta: '/personajes/tizon/malla', altura: 2.2, giro: 0,
  ajuste: {
    cuello: .7, entrepierna: .2,
    huesos: {
      hips: [.005, .25, -.09], spine: [.005, .34, -.09], chest: [.005, .5, -.1], neck: [.005, .69, -.06], head: [.005, .74, -.03], coronilla: [.005, .8, .2],
      thighL: [.115, .24, -.1], shinL: [.13, .15, -.095], footL: [.145, .055, -.1], puntaL: [.15, .02, 0],
      thighR: [-.105, .24, -.1], shinR: [-.12, .15, -.095], footR: [-.135, .055, -.1], puntaR: [-.14, .02, 0],
      upperarmL: [.25, .67, -.14], forearmL: [.39, .56, -.19], handL: [.37, .53, -.07], dedosL: [.3, .53, .07],
      upperarmR: [-.24, .67, -.14], forearmR: [-.37, .55, -.15], handR: [-.365, .45, -.16], dedosR: [-.3, .31, -.19],
    },
    suavizar: 3, faldon: [.185, .25],
    // la mano izquierda apoya en el saco: sin el corte lo arrastra al moverse
    corte: { hombro: .6, linea: {
      L: [[.25, .4], [.395, .4], [.41, .25], [.45, .25], [.49, .232], [.58, .232], [.64, .24], [.7, .245]],
      R: [[.25, .4], [.27, .4], [.29, .232], [.46, .25], [.58, .25], [.64, .24], [.7, .245]],
    } },
  },
} };
// Detrás de la ventanilla del capítulo 1. Vino en pose A, así que el adaptador lo mide solo.
export const VENTANILLERO = { nombre: 'Ventanillero', archivo: 'ventanillero', esqueleto: 'evaristo', zancada: { walk: 1.4, run: 1.2 }, malla: { carpeta: '/personajes/ventanillero/malla', altura: 1.95, giro: 0, liviano: true } };
export const PERSONAJES = [
  EVARISTO, TIZON, VENTANILLERO,
  { nombre: 'Nilda Farol', archivo: 'nilda', farol: [0, 2.05, .25] },
];
// Velocidad de juego (m/s), igual para todos. La animación se acelera para acompañarla, hasta `tope` veces.
const MARCHA = { walk: { v: 1.9, tope: 1.7 }, run: { v: 4.2, tope: 1.5 } };
/** Clips de una sola pasada, además de saludar. `hablar` va en bucle. */
const GESTOS = ['agacharse', 'alcanzar', 'entregar', 'pensar', 'susto'];
/** Alarga el paso: abre cada muslo `f` veces más respecto de su postura media. */
function alargarPaso(clip, f) {
  const q = new THREE.Quaternion(), m = new THREE.Quaternion(), d = new THREE.Quaternion(), eje = new THREE.Vector3();
  for (const t of clip.tracks) {
    if (!/^thigh[LR]\.quaternion$/.test(t.name)) continue;
    const v = t.values, s = [0, 0, 0, 0];
    for (let i = 0; i < v.length; i += 4) { const g = Math.sign(v[0] * v[i] + v[1] * v[i + 1] + v[2] * v[i + 2] + v[3] * v[i + 3]) || 1; for (let k = 0; k < 4; k++) s[k] += g * v[i + k]; }
    m.fromArray(s).normalize();
    for (let i = 0; i < v.length; i += 4) {
      d.copy(m).invert().multiply(q.fromArray(v, i)); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w);
      const a = 2 * Math.acos(Math.min(1, d.w)); if (a < 1e-4) continue;
      eje.set(d.x, d.y, d.z).normalize(); q.copy(m).multiply(d.setFromAxisAngle(eje, a * f)).toArray(v, i);
    }
  }
}
export async function cargarPersonaje(ficha, scene) {
  const origen = ficha.esqueleto ?? ficha.archivo, base = `/personajes/${origen}/${origen}`;
  const [gltf, vel, malla] = await Promise.all([new GLTFLoader().loadAsync(`${base}.glb`), fetch(`${base}.json`).then(r => r.json()), ficha.malla && cargarMalla(ficha.malla)]);
  if (malla) { const a = adaptar(gltf, malla, ficha.malla); gltf.animations = a.clips; for (const n in vel) vel[n] *= a.escala; }
  for (const c of gltf.animations) if (ficha.zancada?.[c.name]) alargarPaso(c, ficha.zancada[c.name]);
  const obj = gltf.scene, mixer = new THREE.AnimationMixer(obj), acc = {};
  for (const c of gltf.animations) acc[c.name] = mixer.clipAction(c);
  for (const n of ['idle', 'walk', 'run', 'saludar']) if (!acc[n]) throw new Error(`${origen}.glb no tiene la animación "${n}"`);
  for (const n in MARCHA) { acc[n].timeScale = Math.min(MARCHA[n].tope, MARCHA[n].v / (vel[n] * (ficha.zancada?.[n] ?? 1))); vel[n] = MARCHA[n].v; }
  obj.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  if (ficha.farol) { const l = new THREE.PointLight('#ffc66b', 3, 7, 1.8); l.position.set(...ficha.farol); obj.add(l); }
  const guia = new URLSearchParams(location.search).has('huesos') && new THREE.SkeletonHelper(obj);
  if (guia) { guia.material.depthTest = false; scene.add(guia); }
  for (const n of ['saludar', ...GESTOS]) if (acc[n]) { acc[n].setLoop(THREE.LoopOnce); acc[n].clampWhenFinished = true; } acc.idle.play(); scene.add(obj);
  let actual = 'idle', termino = false; mixer.addEventListener('finished', () => { termino = true; });
  return {
    ficha, obj, vel, get actual() { return actual; },
    animar(n) {
      if (n === actual) return;
      const de = acc[actual], a = acc[n]; a.reset();
      if (vel[n] && vel[actual]) a.time = de.time / de.getClip().duration * a.getClip().duration; // conserva el paso
      a.play(); de.crossFadeTo(a, .22, false); actual = n;
    },
    duracion: n => acc[n].getClip().duration,
    /** posición en el mundo de la mano derecha */
    mano: v => obj.getObjectByName('handR').localToWorld(v.set(0, .09, 0)),
    /** avanza la animación; devuelve true cuando termina un gesto */
    actualizar(dt) { termino = false; mixer.update(dt); return termino; },
    quitar() { scene.remove(obj); if (guia) { scene.remove(guia); guia.dispose(); } mixer.stopAllAction(); obj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const t of Object.values(o.material)) if (t?.isTexture) t.dispose(); o.material.dispose(); } }); },
  };
}
