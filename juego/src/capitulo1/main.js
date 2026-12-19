import * as THREE from 'three';
import { crearMusica } from '../musica.js';
import { crearEdificio, SALAS, DUCTO, choca } from './edificio.js';
import { EVARISTO, TIZON, cargarPersonaje } from '../personajes.js';
import { callar, decir, saltar, texto } from './dialogos.js';

const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 80), edificio = crearEdificio(scene);
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
addEventListener('resize', resize); resize();

// ---- estado del capítulo ----
const estado = { formularioCaido: false, papelRecogido: false, fugaTapada: false, tieneDuplicado: false };
const [pjEvaristo, pjTizon] = await Promise.all([EVARISTO, TIZON].map(f => cargarPersonaje(f, scene)));
const quienes = {
  evaristo: { pj: pjEvaristo, sala: 'pasillo', inv: ['formulario'], rumbo: Math.PI / 2, aviso: false },
  tizon: { pj: pjTizon, sala: 'taller', inv: [], rumbo: 0, aviso: false },
};
quienes.evaristo.pj.obj.position.set(-1.6, SALAS.pasillo.y, .5); quienes.tizon.pj.obj.position.set(.6, SALAS.taller.y, .6);
let activo = 'evaristo', escena = false, viaje = null, pausa = true;
const yo = () => quienes[activo], otro = () => (activo === 'evaristo' ? 'tizon' : 'evaristo');
// Regla del capítulo: nunca se ven los dos a la vez.
const mostrar = () => { for (const k in quienes) quienes[k].pj.obj.visible = k === activo; };

// ---- cámaras ----
const mira = new THREE.Vector3(); let cam = null;
const elegir = () => SALAS[yo().sala].camaras.find(c => c.en(yo().pj.obj.position));
function cortarA(c) { cam = c; camera.position.set(...c.pos); mira.set(...c.mira); camera.lookAt(mira); }

// ---- cambio de personaje: la cámara recorre el conducto ----
const DURACION = 1.5;
function cambiar() {
  if (viaje) return viaje.promesa;
  callar(); yo().pj.animar('idle');
  const desde = { pos: camera.position.clone(), mira: mira.clone() }, sale = SALAS[yo().sala].y, entra = SALAS[quienes[otro()].sala].y;
  const destino = SALAS[quienes[otro()].sala].camaras.find(c => c.en(quienes[otro()].pj.obj.position));
  const punto = y => [new THREE.Vector3(DUCTO.x, y + 1.6, 5.5), new THREE.Vector3(DUCTO.x, y + 1.3, DUCTO.z)];
  const [p1, m1] = punto(sale), [p2, m2] = punto(entra);
  viaje = { t: 0, medio: false, destino,
    pos: new THREE.CatmullRomCurve3([desde.pos, p1, p2, new THREE.Vector3(...destino.pos)]), mira: new THREE.CatmullRomCurve3([desde.mira, m1, m2, new THREE.Vector3(...destino.mira)]) };
  viaje.promesa = new Promise(r => { viaje.listo = r; }); hud(); return viaje.promesa;
}
function viajar(dt) {
  viaje.t = Math.min(1, viaje.t + dt / DURACION); const k = viaje.t * viaje.t * (3 - 2 * viaje.t);
  viaje.pos.getPoint(k, camera.position); viaje.mira.getPoint(k, mira); camera.lookAt(mira);
  if (!viaje.medio && k >= .5) { viaje.medio = true; activo = otro(); yo().aviso = false; mostrar(); hud(); }
  if (viaje.t === 1) { const v = viaje; viaje = null; cortarA(v.destino); v.listo(); hud(); }
}
/** Algo cambió para quien no se controla: lamparita y golpe en el conducto. */
let audio;
function avisar(quien) { if (quien === activo) return; quienes[quien].aviso = true; hud(); golpe(); }
function golpe() {
  if (!audio) return; const t = audio.currentTime;
  for (const [f, v] of [[190, .12], [287, .07], [463, .04]]) {
    const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .9);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .9);
  }
}

// ---- interacciones ----
const quitar = o => { const i = yo().inv.indexOf(o); if (i >= 0) yo().inv.splice(i, 1); };
let caida = null;
const caer = (desde, hasta, seg) => new Promise(listo => { edificio.papel.visible = true; caida = { desde, hasta, seg, t: 0, listo }; });
const PUNTOS = [
  { id: 'reglamento', sala: 'pasillo', x: -.9, z: -1.3, usar: () => decir('ev_reglamento') },
  { id: 'rejilla', sala: 'pasillo', x: DUCTO.x, z: DUCTO.z, usar: () => (estado.formularioCaido ? decir('ev_rejilla_despues') : perderFormulario()) },
  { id: 'archivador', sala: 'pasillo', x: -3.5, z: -.8, usar() {
    if (!estado.formularioCaido) return decir('ev_archivador_antes');
    if (estado.tieneDuplicado) return decir('ev_archivador_vacio');
    estado.tieneDuplicado = true; yo().inv.push('duplicado'); return decir('ev_archivador', 'ev_duplicado');
  } },
  { id: 'papel', sala: 'taller', x: DUCTO.x, z: DUCTO.z, si: () => estado.formularioCaido && !estado.papelRecogido, usar() {
    estado.papelRecogido = true; edificio.papel.visible = false; yo().inv.push('formulario'); return decir('ti_recoger');
  } },
  { id: 'fuga', sala: 'taller', x: -.95, z: -1.8, usar() {
    if (estado.fugaTapada) return decir('ti_fuga_despues');
    if (!estado.papelRecogido) return decir('ti_fuga_antes');
    estado.fugaTapada = true; quitar('formulario'); edificio.tapar(); avisar('evaristo'); return decir('ti_tapar');
  } },
  { id: 'banco', sala: 'taller', x: 5, z: -2.6, usar: () => decir('ti_banco') },
  { id: 'tostadora', sala: 'taller', x: 6.5, z: -.8, usar: () => decir('ti_tostadora') },
];
async function perderFormulario() {
  escena = true; const { x, z } = DUCTO;
  await decir('ev_rejilla1');
  estado.formularioCaido = true; quitar('formulario'); hud();
  await caer([x, 6.1, z], [x, 4.9, z], .9); edificio.papel.visible = false;
  await decir('ev_rejilla2'); await cambiar();
  await caer([x, 3.2, z], [x, .02, z], 1.6);
  escena = false; hud(); decir('ti_papel');
}
// ---- objetivo: qué hacer ahora, y una flecha sobre el lugar si está en esta sala ----
function objetivo() {
  const e = estado, manny = activo === 'evaristo';
  if (!e.formularioCaido) return ['ob_secar', 'rejilla'];
  if (!manny && !e.papelRecogido) return ['ob_recoger', 'papel'];
  if (!manny && !e.fugaTapada) return ['ob_tapar', 'fuga'];
  if (manny && !e.tieneDuplicado) return ['ob_duplicado', 'archivador'];
  if (!e.tieneDuplicado) return ['ob_ir_manny'];
  return e.fugaTapada ? ['ob_fin'] : ['ob_ir_glottis'];
}
const ALTO = { rejilla: 1, papel: 1, fuga: 2.1, archivador: 2.3 };
const flecha = new THREE.Mesh(new THREE.ConeGeometry(.13, .3, 4), new THREE.MeshBasicMaterial({ color: '#f5a21b' })); flecha.rotation.x = Math.PI; scene.add(flecha);
function marcar(t) {
  const q = PUNTOS.find(p => p.id === objetivo()[1]); flecha.visible = !!q && !escena && !viaje;
  if (q) { flecha.position.set(q.x, SALAS[q.sala].y + ALTO[q.id] + Math.sin(t * 4) * .07, q.z); flecha.rotation.y = t * 2; }
}
function cercano() {
  if (escena || viaje) return null; const p = yo().pj.obj.position; let mejor = null, d0 = 1.25;
  for (const q of PUNTOS) if (q.sala === yo().sala && (!q.si || q.si())) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < d0) { d0 = d; mejor = q; } }
  return mejor;
}

// ---- interfaz ----
let cerca = null; $('titulo').textContent = texto('titulo'); $('aviso').lastChild.textContent = texto('aviso');
const puedeCambiar = () => estado.formularioCaido && !escena && !viaje;
function hud() {
  $('teclas').textContent = texto('teclas') + (estado.formularioCaido ? ' · ' + texto('tab') : '');
  $('inv').textContent = `${texto(activo)} · ${texto('llevas')}: ${yo().inv.map(texto).join(', ') || texto('nada')}`;
  $('objetivo').textContent = `${texto('objetivo')}: ${texto(objetivo()[0])}`;
  $('aviso').hidden = !quienes[otro()].aviso || !!viaje;
  $('accion').hidden = !cerca; if (cerca) $('accion').textContent = 'E · ' + texto(cerca.id);
}

// ---- panel de introducción y pausa ----
function abrirPanel(inicio) {
  pausa = true; teclas.clear(); $('ptitulo').textContent = texto('titulo');
  $('ptexto').replaceChildren(...[...texto('intro').slice(0, inicio ? 3 : 2), ...(inicio ? [] : [`${texto('objetivo')}: ${texto(objetivo()[0])}`]), texto('intro_teclas')].map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  $('seguir').textContent = texto(inicio ? 'empezar' : 'seguir'); $('salir').textContent = texto('menu');
  $('seguir').onclick = () => { $('panel').hidden = true; pausa = false; reloj.update(); if (inicio) decir('ev_inicio', 'ev_inicio2'); };
  $('panel').hidden = false; $('seguir').focus();
}
$('salir').onclick = () => { location.href = '/'; };

// ---- controles ----
const teclas = new Set(), DIR = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const musica = crearMusica('/audio/musica.mp3', () => {});
addEventListener('keydown', async e => {
  if (pausa) { if (e.code === 'Escape' && !e.repeat) $('seguir').click(); return; } // con el panel abierto mandan sus botones
  if (e.code === 'Escape') return abrirPanel(false);
  if (DIR[e.code] || e.code === 'Tab' || e.code === 'Space') e.preventDefault();
  teclas.add(e.code); audio ??= new AudioContext(); if (e.repeat) return;
  if (e.code === 'Tab' && puedeCambiar()) cambiar();
  if (e.code === 'Space') saltar();
  if (e.code === 'KeyM') musica.alternar();
  if (e.code === 'KeyE') { const q = cercano(); if (q) { q.usar(); hud(); } }
});
addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => teclas.clear());

// ---- bucle ----
const fw = new THREE.Vector3(), mv = new THREE.Vector3(), reloj = new THREE.Timer(); let ejes = null;
function mover(dt) {
  const q = yo(), { pj } = q; let x = 0, z = 0, quiere = 'idle';
  if (!escena && !viaje) for (const t of teclas) if (DIR[t]) { x += DIR[t][0]; z += DIR[t][1]; }
  if (x || z) {
    // mientras se mantiene la tecla, los ejes no cambian aunque corte la cámara
    if (!ejes) { camera.getWorldDirection(fw); fw.y = 0; ejes = fw.normalize().clone(); }
    mv.copy(ejes).multiplyScalar(z); mv.x += -ejes.z * x; mv.z += ejes.x * x;
    const a = Math.atan2(mv.x, mv.z), d = Math.atan2(Math.sin(a - q.rumbo), Math.cos(a - q.rumbo)); q.rumbo += d * (1 - Math.exp(-11 * dt));
    quiere = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 'run' : 'walk';
    const v = pj.vel[quiere] * Math.max(0, Math.cos(d)) * dt, p = pj.obj.position, ax = p.x, az = p.z;
    p.x += Math.sin(q.rumbo) * v; if (choca(q.sala, p)) p.x = ax;
    p.z += Math.cos(q.rumbo) * v; if (choca(q.sala, p)) p.z = az;
    if (Math.hypot(p.x - ax, p.z - az) < v * .15 && Math.abs(d) < .3) quiere = 'idle';
  } else ejes = null;
  pj.animar(quiere);
}
function paso(dt, t) {
  mover(dt); for (const q of Object.values(quienes)) { q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt); }
  if (caida) {
    const c = caida; c.t = Math.min(1, c.t + dt / c.seg); edificio.papel.position.set(...c.desde).lerp(new THREE.Vector3(...c.hasta), c.t);
    edificio.papel.position.x += Math.sin(c.t * 12) * .18 * (1 - c.t); edificio.papel.rotation.z = Math.sin(c.t * 12) * .5 * (1 - c.t);
    if (c.t === 1) { caida = null; c.listo(); }
  }
  edificio.actualizar(t); marcar(t); if (viaje) viajar(dt); else { const c = elegir(); if (c !== cam) cortarA(c); }
  const n = cercano(); if (n !== cerca) { cerca = n; hud(); }
}
mostrar(); cortarA(elegir()); hud(); abrirPanel(true);
renderer.setAnimationLoop(() => { reloj.update(); if (!pausa) paso(Math.min(reloj.getDelta(), .1), reloj.getElapsed()); renderer.render(scene, camera); });
if (import.meta.env.DEV) window.__cap1 = { estado, quienes, get activo() { return activo; }, get viajando() { return !!viaje; }, get escena() { return escena; } };
