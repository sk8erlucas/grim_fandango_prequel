import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { EVARISTO, MALLAS, TIZON, cargarPersonaje } from '../personajes.js';
import { VIDEOS } from '../videos.js';
// Estudio de cine: filma los videos entre capítulos con los mismos personajes y ambientes del juego. No forma parte del juego publicado: lo usa arte/videos/filmar.mjs en desarrollo.
// Cada video (video12.js, video23.js…) exporta una lista de planos: funciones `async s => (t, k, dt) => {}` que arman la escena y devuelven lo que pasa en cada cuadro (k va de 0 a 1).
const FILMES = { cap1_cap2: () => import('./video12.js'), cap2_cap3: () => import('./video23.js'), cap3_cap4: () => import('./video34.js'), final: () => import('./videofinal.js') };
await document.fonts.load('400 128px Limelight');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(renderer.domElement);
// el azar siempre da lo mismo: así un plano se puede volver a filmar igual
let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647; Math.random = azar;

const mundos = {}, actores = {}, modelos = {}, base = {};
/** Deja los capítulos como estaban antes del plano anterior: saca lo que se les agregó y repone la fuerza de las luces. Así un plano sale igual se filme solo o después de otros. */
const prestados = [];
function limpiar() { for (const [o, p, a, b, c] of prestados.splice(0)) { p.add(o); o.position.copy(a); o.quaternion.copy(b); o.scale.copy(c); } for (const n in mundos) { const { scene } = mundos[n], b = base[n], sobra = []; if (!b) continue; scene.traverse(o => { if (!b.has(o)) { if (b.has(o.parent)) sobra.push(o); } else if (o.isLight) o.intensity = b.get(o); }); for (const o of sobra) o.removeFromParent(); } }
const guardar = (n, m) => { base[n] = new Map(); m.scene.traverse(o => base[n].set(o, o.intensity)); return mundos[n] = m; };
const suave = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
export const mezcla = (a, b, k) => a + (b - a) * k, tramo = (t, a, b) => suave((t - a) / (b - a));
const entorno = (scene, k = .17) => { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = k; pm.dispose(); };

/** Capítulos enteros: su escena, sus luces y sus ambientes. */
async function mundo(n) {
  if (mundos[n]) return mundos[n]; const scene = new THREE.Scene();
  if (n === 1) { const [{ cargarPapeles }, { crearEdificio }] = await Promise.all([import('../capitulo1/papeles.js'), import('../capitulo1/edificio.js')]); await cargarPapeles(); return guardar(n, { scene, esc: await crearEdificio(scene, renderer), o: () => [0, 0, 0] }); }
  const [P, X] = await Promise.all({ 2: [import('../capitulo2/papeles.js'), import('../capitulo2/escenario.js')], 3: [import('../capitulo3/papeles.js'), import('../capitulo3/escenario.js')], 4: [import('../capitulo4/papeles.js'), import('../capitulo4/escenario.js')] }[n]);
  await P.cargarPapeles(); const esc = await X.crearEscenario(scene, renderer);
  esc.aplicar({ 2: { combinacion: [0, 0, 0], tornillos: [], cables: [], faroPuesto: false }, 3: { apagados: [false, false], pilas: { pila: [], patio: [], plataforma: [], cano: [] }, pesos: {}, ruedas: { dd: null, td: null, di: null, ti: null }, tieneRuedas: true }, 4: {} }[n]);
  return guardar(n, { scene, esc, o: s => X.SALAS[s].o, papel: P.papel });
}
/** Los objetos sueltos de un capítulo, sin armar sus ambientes. */
async function objetos(n) { return modelos[n] ??= { 2: () => import('../capitulo2/modelos.js'), 3: () => import('../capitulo3/modelos.js'), 4: () => import('../capitulo4/modelos.js') }[n]().then(async m => { if (!mundos[n]) await m.cargarModelos(); return m; }); }
/** Un personaje. `i` distingue copias del mismo. */
async function actor(n, padre, i = 0) {
  const pj = actores[n + i] ??= await cargarPersonaje({ evaristo: EVARISTO, tizon: TIZON }[n] ?? { nombre: n, archivo: n, malla: MALLAS[n] }, new THREE.Scene());
  padre.add(pj.obj); pj.obj.visible = true; pj.obj.rotation.set(0, 0, 0); return pj;
}

/** La cámara de cine: cada cuadro es el promedio de varias muestras, tomadas desde distintos puntos de la lente y momentos del obturador. De ahí salen el foco, el movimiento barrido y los bordes limpios. Después van el resplandor, el tono y el grano. */
const LENTE = { abertura: .008, obturador: .5, resplandor: .07, tono: 1, luz: 1 }; let lente = { ...LENTE }, mira = 3, laminas = null;
function revelado(w, h) {
  if (laminas?.w === w) return laminas; const T = o => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...o }), muestra = T({ samples: 4 }), suma = T({ type: THREE.FloatType, depthBuffer: false }), final = T({ depthBuffer: false });
  const sumar = new THREE.ShaderMaterial({ uniforms: { t: { value: muestra.texture }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(max(texture2D(t,u).rgb,0.),vec3(6.))*k,k);}', blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  const copiar = sumar.clone(); copiar.blending = THREE.NoBlending; copiar.uniforms.t.value = suma.texture;
  const pelicula = new THREE.ShaderMaterial({ uniforms: { t: { value: final.texture }, g: { value: 0 }, tono: { value: 1 }, luz: { value: 1 } }, vertexShader: sumar.vertexShader, depthTest: false, depthWrite: false, fragmentShader: `uniform sampler2D t;uniform float g,tono,luz;varying vec2 u;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){gl_FragColor=vec4(texture2D(t,u).rgb*luz,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
vec3 c=gl_FragColor.rgb;float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,1.-.16*tono);c=mix(c,c*c*(3.-2.*c),.22*tono);c*=mix(vec3(1.),mix(vec3(.94,1.01,1.03),vec3(1.05,1.,.90),smoothstep(.08,.6,y)),tono);
vec2 d=(u-.5)*vec2(1.,.86);c*=1.-.62*tono*smoothstep(.30,.80,length(d));c+=(r(u*917.+g)+r(u*613.-g)-1.)*.022*(1.-.5*y);gl_FragColor=vec4(c,1.);}` });
  return laminas = { w, muestra, suma, final, sumar: new FullScreenQuad(sumar), copiar: new FullScreenQuad(copiar), pelicula: new FullScreenQuad(pelicula), brillar: new UnrealBloomPass(new THREE.Vector2(w, h), .07, .6, 1.1) };
}
function revelar(t, muestras, fps) {
  const { camera, escena } = plano, w = renderer.domElement.width, h = renderer.domElement.height, L = revelado(w, h), R = renderer, p = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(); let negro = false; R.autoClear = true; R.setRenderTarget(L.suma); R.setClearColor('#000', 0); R.clear();
  const pasos = Math.min(muestras, 8), junto = muestras / pasos;
  for (let j = 0; j < muestras; j++) {
    if (j % junto === 0) { negro = plano.mover(t + j / muestras * lente.obturador / fps); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = j === 0; camera.updateMatrixWorld(); p.copy(camera.position); x.setFromMatrixColumn(camera.matrixWorld, 0); y.setFromMatrixColumn(camera.matrixWorld, 1); }
    const n = (j * 7) % muestras, a = n * 2.39996, r = lente.abertura * Math.sqrt((n + .5) / muestras), ox = Math.cos(a) * r, oy = Math.sin(a) * r, d = lente.foco ? p.distanceTo(typeof lente.foco === 'function' ? lente.foco(t) : lente.foco) : mira, P = camera.projectionMatrix.elements;
    camera.updateProjectionMatrix(); P[8] = -P[0] * ox / d + ((j + .5) / muestras - .5) * 2 / w; P[9] = -P[5] * oy / d + (((j * 5) % muestras + .5) / muestras - .5) * 2 / h; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.position.copy(p).addScaledVector(x, ox).addScaledVector(y, oy);
    R.setRenderTarget(L.muestra); R.render(escena, camera); L.sumar.material.uniforms.k.value = 1 / muestras; R.autoClear = false; R.setRenderTarget(L.suma); L.sumar.render(R); R.autoClear = true; camera.position.copy(p);
  }
  camera.updateProjectionMatrix(); R.shadowMap.autoUpdate = true; R.setRenderTarget(L.final); L.copiar.render(R); if (lente.resplandor) { L.brillar.strength = lente.resplandor; L.brillar.renderToScreen = false; L.brillar.render(R, null, L.final, 0, false); }
  R.setRenderTarget(null); const u = L.pelicula.material.uniforms; u.g.value = (t * 7.13) % 1; u.tono.value = lente.tono; u.luz.value = lente.luz; R.toneMappingExposure = 1; L.pelicula.render(R); if (negro) { R.setClearColor('#000', 1); R.clear(); }
}

/** Las sombras de las luces de punto (seis caras cada una) se calculan una sola vez y sin los personajes: a ellos los sigue el foco. Es la mitad del tiempo de filmación. */
function quietas(scene) {
  const luces = [], quien = []; scene.traverse(o => { if (o.isPointLight && o.castShadow) luces.push(o); }); for (const a of Object.values(actores)) a.obj.traverse(m => { if (m.castShadow) { quien.push(m); m.castShadow = false; } });
  for (const l of luces) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; } plano.dibujar(0); for (const m of quien) m.castShadow = true;
}
async function preparar(id, i, ancho = 1280, alto = 720) {
  semilla = 7 + i * 131; renderer.setPixelRatio(1); renderer.setSize(ancho, alto); const camera = new THREE.PerspectiveCamera(40, ancho / alto, .03, 200);
  for (const a of Object.values(actores)) a.obj.removeFromParent(); limpiar(); lente = { ...LENTE };
  const s = { THREE, renderer, camera, mundo, objetos, actor, azar, entorno, suave, mezcla, tramo, scene: null,
    /** Cámara de `a` a `b`: cada una es [posición, hacia dónde mira]. `o` es el origen del ambiente. */
    camara(o, a, b = a, fov = 40) { const p = new THREE.Vector3(), m = new THREE.Vector3(), v = q => new THREE.Vector3(...q).add(new THREE.Vector3(...o)), [p0, m0, p1, m1] = [a[0], a[1], b[0], b[1]].map(v); return k => { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.copy(p.lerpVectors(p0, p1, k)); camera.lookAt(m.lerpVectors(m0, m1, k)); mira = p.distanceTo(m); }; },
    /** Avisa que el plano va a cambiar de padre un objeto del capítulo, para devolverlo a su lugar al terminar. */
    prestar(o) { prestados.push([o, o.parent, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); },
    /** Ajustes de la cámara: `abertura` (radio de la lente, en metros), `foco` (punto o función; si no, hacia donde mira), `obturador`, `resplandor`, `tono` y `luz`. */
    lente(o) { Object.assign(lente, o); },
    /** Mueve un personaje un cuadro: clip, posición y rumbo. */
    actuar(pj, clip, dt, x, z, rumbo, y = 0) { pj.animar(clip); pj.obj.position.set(x, y, z); pj.obj.rotation.y = rumbo; pj.actualizar(dt); pj.obj.updateWorldMatrix(true, true); },
    /** Boca que habla entre dos momentos. */
    hablar(pj, t, a, b) { pj.boca(t > a && t < b ? Math.max(0, Math.sin(t * 19) * .5 + Math.sin(t * 31) * .3 + .25) : 0); },
    /** Pone un objeto sobre un hueso, girado como el personaje. */
    seguir(o, pj, hueso, [x, y, z] = [0, 0, 0]) { const p = pj.obj.getObjectByName(hueso).getWorldPosition(new THREE.Vector3()), r = pj.obj.rotation.y; o.position.set(p.x + Math.cos(r) * x + Math.sin(r) * z, p.y + y, p.z - Math.sin(r) * x + Math.cos(r) * z); return o; } };
  const lista = (await FILMES[id]()).default, cuadro = await lista[i](s), seg = VIDEOS[id].planos[i]; if (!s.scene) throw new Error('el plano no dijo qué escena filmar');
  let antes = 0; plano = { seg, camera, escena: s.scene, mover(t) { const dt = Math.max(0, t - antes); antes = Math.max(antes, t); return !!cuadro(t, t / seg, dt); }, dibujar(t) { const negro = this.mover(t); renderer.setRenderTarget(null); renderer.toneMappingExposure = 1; renderer.render(s.scene, camera); if (negro) { renderer.setClearColor('#000'); renderer.clear(); } return negro; } };
  // unos cuadros de más antes de empezar, para que lluvia, humo y animaciones ya estén andando
  plano.dibujar(0); quietas(s.scene); await renderer.compileAsync(s.scene, camera); return seg;
}
let plano = null;
window.cine = { VIDEOS, preparar, dibujar: t => plano.dibujar(t), mover: t => plano.mover(t), foto: (t, q = .95, muestras = 16, fps = 24) => { revelar(t, muestras, fps); return renderer.domElement.toDataURL('image/jpeg', q); }, info: () => renderer.info.render, escena: () => plano.escena, listo: true };
