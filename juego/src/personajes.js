import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { adaptar, cargarMalla } from './adaptador.js';
// Cada personaje: un .glb con clips idle, walk, run y saludar, mirando a +Z, en metros, con los pies en y=0;
// y un .json con la velocidad real (m/s) de walk y run para que los pies no patinen.
// Con `malla`, el .glb aporta esqueleto y clips, y el aspecto sale de otro modelo (ver adaptador.js):
//   altura en metros; giro en radianes si no mira a +Z; ajuste: { cuello, entrepierna, huesos: { forearmL: [x, y, z] } }
//   en fracciones de la altura, para corregir lo que se estime mal; ajuste.corte separa mangas pegadas al cuerpo. Con ?huesos en la URL se ve el esqueleto.
export const PERSONAJES = [
  { nombre: 'Evaristo Luna', archivo: 'evaristo', malla: {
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
  } },
  { nombre: 'Nilda Farol', archivo: 'nilda', farol: [0, 2.05, .25] },
];
export async function cargarPersonaje(ficha, scene) {
  const base = `/personajes/${ficha.archivo}/${ficha.archivo}`;
  const [gltf, vel, malla] = await Promise.all([new GLTFLoader().loadAsync(`${base}.glb`), fetch(`${base}.json`).then(r => r.json()), ficha.malla && cargarMalla(ficha.malla)]);
  if (malla) { const a = adaptar(gltf, malla, ficha.malla); gltf.animations = a.clips; for (const n in vel) vel[n] *= a.escala; }
  const obj = gltf.scene, mixer = new THREE.AnimationMixer(obj), acc = {};
  for (const c of gltf.animations) acc[c.name] = mixer.clipAction(c);
  for (const n of ['idle', 'walk', 'run', 'saludar']) if (!acc[n]) throw new Error(`${ficha.archivo}.glb no tiene la animación "${n}"`);
  obj.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  if (ficha.farol) { const l = new THREE.PointLight('#ffc66b', 3, 7, 1.8); l.position.set(...ficha.farol); obj.add(l); }
  const guia = new URLSearchParams(location.search).has('huesos') && new THREE.SkeletonHelper(obj);
  if (guia) { guia.material.depthTest = false; scene.add(guia); }
  acc.saludar.setLoop(THREE.LoopOnce); acc.saludar.clampWhenFinished = true; acc.idle.play(); scene.add(obj);
  let actual = 'idle', termino = false; mixer.addEventListener('finished', () => { termino = true; });
  return {
    ficha, obj, vel, get actual() { return actual; },
    animar(n) {
      if (n === actual) return;
      const de = acc[actual], a = acc[n]; a.reset();
      if (vel[n] && vel[actual]) a.time = de.time / de.getClip().duration * a.getClip().duration; // conserva el paso
      a.play(); de.crossFadeTo(a, .22, false); actual = n;
    },
    /** avanza la animación; devuelve true cuando termina un gesto */
    actualizar(dt) { termino = false; mixer.update(dt); return termino; },
    quitar() { scene.remove(obj); if (guia) { scene.remove(guia); guia.dispose(); } mixer.stopAllAction(); obj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const t of Object.values(o.material)) if (t?.isTexture) t.dispose(); o.material.dispose(); } }); },
  };
}
