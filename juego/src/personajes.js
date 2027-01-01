import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { adaptar, cargarMalla } from './adaptador.js';
// Cada personaje: un .glb con clips idle, walk, run y saludar, mirando a +Z, en metros, con los pies en y=0;
// y un .json con la velocidad natural (m/s) de walk y run, para ajustar el ritmo de la animación a MARCHA.
// Con `malla`, el .glb aporta esqueleto y clips, y el aspecto sale de otro modelo (ver adaptador.js):
//   altura en metros; giro en radianes si no mira a +Z; ajuste: { cuello, entrepierna, huesos: { forearmL: [x, y, z] } }
//   en fracciones de la altura, para corregir lo que se estime mal; ajuste.corte separa mangas pegadas al cuerpo. Con ?huesos en la URL se ve el esqueleto.
//   boca: dónde está la mandíbula, para que se mueva al hablar (ver hacerBoca en adaptador.js);
//   `sonrisa` levanta las comisuras, `dientes` agrega dos filas de colmillos, que solo se ven con la boca abierta;
//   en las calaveras con la mandíbula bien modelada conviene `quijada`, que la gira entera (ver hacerQuijada);
//   si `linea` es una curva, la mandíbula gira sobre las comisuras; `cerrada` si los labios vienen juntos (ver hacerMandibula).
export const EVARISTO = { nombre: 'Manny', archivo: 'evaristo', zancada: { walk: 1.6, run: 1.3 }, malla: {
  carpeta: 'personajes/evaristo/malla', altura: 1.5, giro: 0, liviano: true,
  boca: { linea: .797, menton: .755, ancho: .1, fondo: 1, abre: .2, tapas: true, comisura: [.018, .0345, .02] },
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
  carpeta: 'personajes/tizon/malla', altura: 2.2, giro: 0, liviano: true, ajuste: { suavizar: 4 },
  boca: { cerrada: true, linea: [[-.16, .794], [-.15, .7965], [-.14, .8013], [-.13, .806], [-.12, .809], [-.1, .8135], [-.08, .8135], [-.05, .8128], [0, .8126], [.05, .8128], [.08, .8135], [.1, .8135], [.12, .809], [.13, .806], [.14, .802], [.15, .7968], [.16, .794]], menton: .68, bisagra: .075, abre: .42, sonrisa: .035, dientes: { paso: .023, largo: .034 } },
} };
// Detrás de la ventanilla del capítulo 1. Vino en pose A, así que el adaptador lo mide solo.
export const VENTANILLERO = { nombre: 'Ventanillero', archivo: 'ventanillero', esqueleto: 'evaristo', zancada: { walk: 1.4, run: 1.2 }, malla: { carpeta: 'personajes/ventanillero/malla', altura: 1.95, giro: 0, liviano: true, boca: { linea: .812, menton: .775, ancho: .1, fondo: 1, abre: .3 } } };
// La secretaria lechuza del pasillo, de pie detrás de su escritorio. Vino en pose A; tiene pico, así que por ahora no mueve la boca.
export const SECRETARIA = { nombre: 'Secretaria', archivo: 'secretaria', esqueleto: 'evaristo', zancada: { walk: 1.3, run: 1.2 }, malla: { carpeta: 'personajes/secretaria/malla', altura: 1.7, giro: 0, liviano: true } };
// Secundarios con malla de Meshy: el .glb propio sigue dando esqueleto y clips (sentado, toser...), y la malla les da el aspecto. Los usan los capítulos 2 a 4.
export const MALLAS = {
  domino: { carpeta: 'personajes/domino/malla', altura: 1.9, giro: 0, liviano: true, boca: { linea: .906, menton: .889, ancho: .06, fondo: 1, abre: .3, tapas: true } },
  remedios: { carpeta: 'personajes/remedios/malla', altura: 1.67, giro: 0, liviano: true, boca: { linea: .825, menton: .806, ancho: .04, fondo: 1, abre: .3, tapas: true } },
  tacio: { carpeta: 'personajes/tacio/malla', altura: 1.75, giro: 0, liviano: true, boca: { linea: .826, menton: .806, ancho: .07, fondo: 1, abre: .3, tapas: true } },
  cuna: { carpeta: 'personajes/cuna/malla', altura: 1.8, giro: 0, liviano: true, ajuste: { huesos: { upperarmL: [.15, .76, -.02], upperarmR: [-.15, .76, -.02] } },
    boca: { ancho: .06, abre: .24, quijada: { corte: [[.001, .893], [.027, .893], [.032, .8665], [.072, .8665]], bajo: [[.003, .855], [.025, .84], [.045, .83], [.07, .824]], bisagra: [.006, .893] } } },
  callado: { carpeta: 'personajes/callado/malla', altura: 1.99, giro: 0, liviano: true, ajuste: { entrepierna: .45, // el cuello del abrigo le tapa la boca: no hace falta moverla
    huesos: { upperarmL: [.115, .755, -.035], forearmL: [.127, .61, -.032], handL: [.127, .465, .008], dedosL: [.112, .405, .035], upperarmR: [-.115, .755, -.035], forearmR: [-.127, .61, -.032], handR: [-.127, .465, .008], dedosR: [-.112, .405, .035] },
    corte: { hombro: .65, tapas: false, linea: [[.392, .3], [.394, .1025], [.41, .1012], [.43, .0994], [.44, .1], [.46, .101], [.47, .099], [.51, .098], [.53, .0985], [.55, .0935], [.58, .09], [.63, .092], [.68, .1], [.75, .108]] } } },
  florian: { carpeta: 'personajes/florian/malla', altura: 1.81, giro: 0, liviano: true, ajuste: {
    huesos: { upperarmL: [.098, .755, -.045], forearmL: [.118, .61, -.067], handL: [.121, .47, -.025], dedosL: [.107, .4, 0], upperarmR: [-.098, .755, -.045], forearmR: [-.118, .61, -.067], handR: [-.121, .47, -.025], dedosR: [-.107, .4, 0] },
    corte: { hombro: .66, tapas: false, linea: { L: [[.381, .3], [.383, .086], [.39, .086], [.41, .1], [.43, .104], [.44, .1015], [.46, .1025], [.47, .0975], [.49, .0945], [.51, .0925], [.53, .09], [.56, .0855], [.6, .081], [.65, .0795], [.7, .089], [.74, .1]],
      R: [[.381, .3], [.383, .086], [.39, .086], [.4, .093], [.41, .095], [.44, .087], [.45, .089], [.46, .091], [.47, .095], [.49, .093], [.53, .089], [.56, .0855], [.6, .081], [.65, .0795], [.7, .089], [.74, .1]] } } }, // del lado izquierdo, las llaves
    boca: { ancho: .06, abre: .26, quijada: { corte: [[.013, .887], [.036, .884], [.047, .85], [.079, .8415]], bajo: [[.012, .835], [.03, .826], [.07, .81]], bisagra: [.026, .885] } } },
  tuerca: { carpeta: 'personajes/tuerca/malla', altura: 1.53, giro: 0, liviano: true,
    boca: { ancho: .075, abre: .19, quijada: { corte: [[.017, .827], [.052, .827], [.078, .7955], [.137, .794]], bajo: [[.018, .766], [.06, .757], [.137, .746]], bisagra: [.034, .826] } } },
  eva: { carpeta: 'personajes/eva/malla', altura: 1.92, giro: 0, liviano: true, ajuste: { entrepierna: .46 }, // entrepierna a mano: si no, toma el borde de la pollera. Altura con el copete; hasta el cráneo mide 1,75
    boca: { ancho: .05, abre: .2, quijada: { corte: [[.014, .812], [.028, .8], [.045, .789], [.08, .789]], bajo: [[.014, .785], [.025, .768], [.04, .76], [.08, .755]], bisagra: [.02, .812] } } },
  olmedo: { carpeta: 'personajes/olmedo/malla', altura: 1.7, giro: 0, liviano: true, ajuste: { entrepierna: .46 },
    boca: { ancho: .05, abre: .2, quijada: { corte: [[.018, .872], [.045, .872], [.053, .851], [.09, .851]], bajo: [[.018, .842], [.03, .834], [.05, .824], [.09, .812]], bisagra: [.025, .872] } } },
  alma: { carpeta: 'personajes/alma/malla', altura: 1.57, giro: 0, liviano: true, ajuste: { entrepierna: .46, pollera: [.5, .275],
    huesos: { upperarmL: [.095, .755, -.03], forearmL: [.15, .625, -.005], handL: [.185, .54, .025], dedosL: [.21, .46, .035], upperarmR: [-.095, .755, -.03], forearmR: [-.15, .625, -.005], handR: [-.185, .54, .025], dedosR: [-.21, .46, .035] },
    corte: { hombro: .68, tapas: false, linea: [[.43, .3], [.44, .145], [.5, .138], [.55, .122], [.6, .104], [.65, .09], [.7, .086], [.76, .1]] } }, // la pollera es ancha y roza las manos
    boca: { ancho: .05, abre: .2, quijada: { corte: [[.016, .888], [.038, .887], [.046, .868], [.08, .868]], bajo: [[.016, .85], [.04, .845], [.08, .838]], bisagra: [.022, .888] } } },
  marinero: { carpeta: 'personajes/marinero/malla', altura: 1.69, giro: 0, liviano: true, // la boca se abre entre el bigote y la barba
    boca: { ancho: .05, abre: .2, quijada: { corte: [[.013, .893], [.032, .886], [.044, .868], [.088, .865]], bajo: [[.013, .85], [.03, .835], [.05, .82], [.09, .805]], bisagra: [.02, .89] } } },
};
export const PERSONAJES = [
  EVARISTO, TIZON, VENTANILLERO, SECRETARIA,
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
  const origen = ficha.esqueleto ?? ficha.archivo, base = `personajes/${origen}/${origen}`;
  const [gltf, vel, malla] = await Promise.all([new GLTFLoader().loadAsync(`${base}.glb`), fetch(`${base}.json`).then(r => r.json()), ficha.malla && cargarMalla(ficha.malla)]);
  if (malla) { const a = await adaptar(gltf, malla, ficha.malla); gltf.animations = a.clips; for (const n in vel) vel[n] *= a.escala; }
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
  const morph = []; obj.traverse(o => { if (o.morphTargetInfluences) morph.push(o.morphTargetInfluences); });
  const abierta = new URLSearchParams(location.search).has('boca');
  const dientes = obj.getObjectByName('Dientes');
  const pj = {
    ficha, obj, vel, get actual() { return actual; },
    animar(n) {
      if (n === actual) return;
      const de = acc[actual], a = acc[n]; a.reset();
      if (vel[n] && vel[actual]) a.time = de.time / de.getClip().duration * a.getClip().duration; // conserva el paso
      a.play(); de.crossFadeTo(a, .22, false); actual = n;
    },
    duracion: n => acc[n].getClip().duration,
    /** Se queda quieto en el momento `u` (0 a 1) del gesto `n`, para sostener una postura; el próximo `animar` lo suelta. */
    posar(n, u) { pj.animar(n); const a = acc[n]; a.paused = true; a.time = u * a.getClip().duration; },
    /** Abre la boca de 0 (cerrada) a 1. */
    boca(n) { for (const m of morph) m[0] = abierta ? 1 : n; if (dientes) dientes.visible = abierta || n > .03; },
    /** Después de la animación, gira brazo y antebrazo derechos para que la mano llegue a `punto` (en el mundo); `peso` de 0 a 1 la mezcla con la animación. */
    estirar(punto, peso) {
      if (peso <= 0) return; const mano = obj.getObjectByName('handR'), h = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), w = new THREE.Quaternion(), pw = new THREE.Quaternion();
      obj.updateWorldMatrix(true, true);
      for (let i = 0; i < 3; i++) for (const n of ['forearmR', 'upperarmR']) {
        const hueso = obj.getObjectByName(n); hueso.getWorldPosition(b); mano.getWorldPosition(h);
        q.setFromUnitVectors(h.sub(b).normalize(), punto.clone().sub(b).normalize()); q.slerp(w.identity(), 1 - peso);
        hueso.getWorldQuaternion(w); hueso.parent.getWorldQuaternion(pw); hueso.quaternion.copy(pw.invert().multiply(q.multiply(w))); hueso.updateWorldMatrix(false, true);
      }
    },
    /** posición en el mundo de la mano derecha */
    mano: v => obj.getObjectByName('handR').localToWorld(v.set(0, .09, 0)),
    /** avanza la animación; devuelve true cuando termina un gesto */
    actualizar(dt) { termino = false; mixer.update(dt); return termino; },
    quitar() { scene.remove(obj); if (guia) { scene.remove(guia); guia.dispose(); } mixer.stopAllAction(); obj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const t of Object.values(o.material)) if (t?.isTexture) t.dispose(); o.material.dispose(); } }); },
  };
  pj.boca(0); return pj;
}
