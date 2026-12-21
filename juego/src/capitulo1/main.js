import { enMarcha, fin as finDelVideo } from './intro.js'; // primero, para que el video arranque antes de cargar
import * as THREE from 'three';
import { cursor } from './iconos.js';
import { cargarPapeles, imagen } from './papeles.js';
import { crearMusica } from '../musica.js';
import { crearEdificio, SALAS, DUCTO, camaraEn, choca } from './edificio.js';
import { GOTERA } from './texturas.js';
import { EVARISTO, TIZON, VENTANILLERO, cargarPersonaje } from '../personajes.js';
import { apertura, callar, decir, hablante, saltar, texto } from './dialogos.js';
import { crearSonidos } from './sonidos.js';

const $ = id => document.getElementById(id);
await enMarcha; await cargarPapeles();
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .1, 80), edificio = await crearEdificio(scene, renderer);
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
addEventListener('resize', resize); resize();

// ---- estado del capítulo ----
// `pideSeco` y `extravioAvisado`: lo que el ventanillero ya le dijo a Manny; antes de eso no tiene por qué saberlo.
const estado = { pideSeco: false, extravioAvisado: false, formularioCaido: false, papelRecogido: false, fugaTapada: false, tieneDuplicado: false, reglamentoLeido: false, sellosVistos: false, selloTirado: false,
  tieneAceitera: false, tolvaAceitada: false, selloEnPiso: false, selloEnValvula: false, aire: false, notaPerfecta: false, tostadoraRota: false };
const [pjEvaristo, pjTizon, ventanillero] = await Promise.all([EVARISTO, TIZON, VENTANILLERO].map(f => cargarPersonaje(f, scene)));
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
const mira = new THREE.Vector3(); let cam = null, toma = null; // `toma`: cámara puntual que manda sobre la de la zona
const elegir = () => camaraEn(yo().sala, yo().pj.obj.position, cam);
/** Muestra una toma durante `ms` y vuelve a la cámara de la zona. */
async function enfocar(t, ms) { toma = SALAS.tomas[t]; await new Promise(r => setTimeout(r, ms)); toma = null; }
function cortarA(c) { cam = c; camera.position.set(...c.pos); mira.set(...c.mira); camera.lookAt(mira); }

// ---- cambio de personaje: la cámara recorre el conducto ----
const DURACION = 1.5;
function cambiar() {
  if (viaje) return viaje.promesa;
  callar(); soltarGesto(); enMano = null; yo().pj.animar('idle');
  const desde = { pos: camera.position.clone(), mira: mira.clone() }, sale = SALAS[yo().sala].y, entra = SALAS[quienes[otro()].sala].y;
  const destino = camaraEn(quienes[otro()].sala, quienes[otro()].pj.obj.position);
  const punto = y => [new THREE.Vector3(DUCTO.x, y + 1.6, 5.5), new THREE.Vector3(DUCTO.x, y + 1.3, DUCTO.z)];
  const [p1, m1] = punto(sale), [p2, m2] = punto(entra);
  viaje = { t: 0, medio: false, destino,
    pos: new THREE.CatmullRomCurve3([desde.pos, p1, p2, new THREE.Vector3(...destino.pos)]), mira: new THREE.CatmullRomCurve3([desde.mira, m1, m2, new THREE.Vector3(...destino.mira)]) };
  viaje.promesa = new Promise(r => { viaje.listo = r; }); sonidos.tocar('viaje_conducto'); hud(); return viaje.promesa;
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

// ---- gestos: acercarse, mirar hacia el objeto y hacer el movimiento ----
let gesto = null, camino = null;
const girar = (q, a, dt, r = 11) => { const d = Math.atan2(Math.sin(a - q.rumbo), Math.cos(a - q.rumbo)); q.rumbo += d * (1 - Math.exp(-r * dt)); return d; };
/** Camino hasta (x, z) sin atravesar muebles: directo si se puede y si no, en ángulo recto o pasando por el frente de la sala. */
function ruta(q, x, z) {
  const p = q.pj.obj.position, frente = SALAS[q.sala].z[1] - .35;
  const libre = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .06) || 1; for (let i = 1; i <= n; i++) if (choca(q.sala, { x: a[0] + (b[0] - a[0]) * i / n, z: a[1] + (b[1] - a[1]) * i / n })) return false; return true; };
  const opciones = [[], [[p.x, z]], [[x, p.z]], [[p.x, frente], [x, frente]]].map(o => [...o, [x, z]]);
  return opciones.find(o => o.every((b, i) => libre(i ? o[i - 1] : [p.x, p.z], b))) ?? [[x, z]];
}
/** Camina hasta el punto y se da vuelta hacia el centro de su zona. Con `frente` se para justo ahí; si no, a `hasta` metros. Con `hasta` infinito, solo gira. */
function acercarse(p) {
  soltarGesto(); teclas.clear();
  const q = yo(), pasos = p.frente ? ruta(q, p.x, p.z) : [[p.x, p.z]];
  return new Promise(listo => { camino = { q, pasos, frente: p.frente, hasta: p.frente ? .04 : p.hasta ?? (p.cursor === 'mirar' ? Infinity : .35), haciaX: p.haciaX ?? p.zona[3], haciaZ: p.zona[5], t: 0, listo }; });
}
/**
 * Hace un gesto y se cumple cuando termina. `papel`: objeto que se ve en la mano; `hasta` / `desde`: solo en la primera o la segunda mitad.
 * `contacto`: se llama en el medio del movimiento, con la posición de la mano. `libre`: caminar lo interrumpe.
 */
function hacer(clip, { papel, mitad, contacto, libre } = {}) {
  soltarGesto(); if (papel) edificio.enMano.poner(papel);
  return new Promise(listo => { gesto = { q: yo(), clip, papel, mitad, contacto, libre, t: 0, dur: yo().pj.duracion(clip), listo }; });
}
function soltarGesto() { const g = gesto; gesto = null; edificio.enMano.visible = false; g?.listo(); }
const mano = new THREE.Vector3();
function gesticular(dt) {
  const g = gesto; g.t += dt; const k = g.t / g.dur, antes = k < .5;
  g.q.pj.mano(mano); const h = edificio.enMano; h.visible = !!g.papel && k > .1 && k < .92 && (g.mitad === 'primera' ? antes : g.mitad === 'segunda' ? !antes : true);
  h.position.copy(mano); h.rotation.set(.75, g.q.rumbo, 0); h.position.x += Math.sin(g.q.rumbo) * .07; h.position.z += Math.cos(g.q.rumbo) * .07;
  if (!antes && g.contacto) { const f = g.contacto; g.contacto = null; f(mano.clone()); }
  if (k >= 1 && gesto === g) soltarGesto();
}
function caminar(dt) {
  const c = camino, { q } = c, p = q.pj.obj.position; c.t += dt;
  if (c.pasos.length > 1 && Math.hypot(c.pasos[0][0] - p.x, c.pasos[0][1] - p.z) < .04) c.pasos.shift();
  const dx = c.pasos[0][0] - p.x, dz = c.pasos[0][1] - p.z, falta = Math.hypot(dx, dz);
  if (falta > c.hasta && c.t < (c.frente ? 6 : 1.6) && !c.quieto) {
    const d = girar(q, Math.atan2(dx, dz), dt), v = Math.min(falta, q.pj.vel.walk * Math.max(0, Math.cos(d)) * dt), ax = p.x, az = p.z;
    p.x += dx / falta * v; if (choca(q.sala, p)) p.x = ax; p.z += dz / falta * v; if (choca(q.sala, p)) p.z = az;
    if (Math.abs(d) < .5 && Math.hypot(p.x - ax, p.z - az) < v * .4) c.quieto = true; // llegó contra el mueble
    return 'walk';
  }
  const d = girar(q, Math.atan2(c.haciaX - p.x, c.haciaZ - p.z), dt); c.giro = (c.giro ?? 0) + dt;
  if (Math.abs(d) < (c.frente ? .04 : .12) || c.giro > .8) { camino = null; c.listo(); }
  return 'idle';
}
/** Comenta algo a cámara: solo habla, sin ademanes. */
const mirar = (...ids) => decir(...ids);
/** Charla con el ventanillero: acá sí acompaña con el cuerpo. */
let conversando = false;
const charlar = async (...ids) => { conversando = true; try { await decir(...ids); } finally { conversando = false; } };

// ---- interacciones ----
const quitar = o => { const i = yo().inv.indexOf(o); if (i >= 0) yo().inv.splice(i, 1); };
let caida = null;
const caer = (desde, hasta, seg) => new Promise(listo => { edificio.papel.visible = true; caida = { desde, hasta, seg, t: 0, listo }; });
// Lo que se puede tocar con el mouse. `zona`: [ancho, alto, fondo, x, y, z] del área sensible; x, z: desde dónde se alcanza.
// `frente`: camina hasta ese lugar exacto y se para derecho; si no, alcanza con quedar cerca.
// `usar` es el clic sin nada en la mano; `con`, el clic con un objeto del inventario.
const PUNTOS = [
  { id: 'reglamento', sala: 'pasillo', cursor: 'mirar', frente: true, x: -.75, z: -.7, zona: [.95, 1.25, .1, -.75, 6.6, -1.55], usar: () => { estado.reglamentoLeido = true; return mirar('ev_reglamento'); } },
  { id: 'afiche', sala: 'pasillo', cursor: 'mirar', frente: true, x: .62, z: -.7, zona: [.65, .92, .1, .62, 6.68, -1.55], usar: () => mirar('ev_afiche') },
  { id: 'puerta', sala: 'pasillo', cursor: 'usar', frente: true, x: -5.75, z: -.8, zona: [1.2, 2.4, .15, -5.75, 6.2, -1.52], usar: () => mirar(estado.pideSeco ? 'ev_puerta' : 'ev_puerta_antes') },
  { id: 'ventanillero', sala: 'pasillo', cursor: 'hablar', frente: true, x: 4.75, z: -.1, zona: [1.6, 1.25, .5, 4.75, 6.7, -.8], usar() { sonidos.tocar('timbre'); return hablarVentanillero(); }, con: {
    formulario: () => entregar('formulario', ...rechazo()), duplicado: () => entregar('duplicado', 've_duplicado', 'ev_duplicado_ya', 've_siguiente') } },
  { id: 'rejilla', sala: 'pasillo', cursor: 'usar', ...DUCTO, hasta: .74, zona: [1, .12, 1, DUCTO.x, 5.05, DUCTO.z], con: { formulario: () => estado.pideSeco ? perderFormulario() : mirar('ev_formulario_antes') },
    usar: () => mirar(estado.formularioCaido ? 'ev_rejilla_despues' : estado.pideSeco ? 'ev_rejilla_mirar' : 'ev_rejilla_antes') },
  { id: 'archivador', sala: 'pasillo', cursor: 'usar', frente: true, x: -3.5, z: -.42, zona: [2.15, 1.75, .8, -3.5, 5.87, -1.2], usar() {
    if (!estado.formularioCaido) return mirar('ev_archivador_antes');
    if (estado.tieneDuplicado) return mirar('ev_archivador_vacio');
    if (!estado.extravioAvisado) return mirar('ev_archivador_preguntar');
    return enEscena(async () => {
      const excusas = decir('ev_archivador'); await hacer('alcanzar', { contacto() { sonidos.tocar('cajon_abrir'); } }); await excusas; // recién cuando termina de leer saca el papel
      await hacer('alcanzar', { papel: 'duplicado', mitad: 'segunda' }); sonidos.tocar('cajon_cerrar');
      estado.tieneDuplicado = true; yo().inv.push('duplicado'); hud(); await decir('ev_duplicado');
    });
  } },
  { id: 'papel', sala: 'taller', cursor: 'usar', ...DUCTO, hasta: .85, zona: [.5, .12, .6, DUCTO.x, .05, DUCTO.z], si: () => estado.formularioCaido && !estado.papelRecogido, usar() {
    return enEscena(async () => {
      await hacer('agacharse', { papel: 'formulario', mitad: 'segunda', contacto() { edificio.papel.visible = false; } });
      estado.papelRecogido = true; yo().inv.push('formulario'); hud(); hacer('pensar', { papel: 'formulario' }); await decir('ti_recoger');
    });
  } },
  { id: 'fuga', sala: 'taller', cursor: 'usar', frente: true, x: -.95, z: -1.1, zona: [.8, .7, .5, -.95, 1.2, -1.95],
    usar: () => mirar(estado.fugaTapada ? 'ti_fuga_despues' : estado.papelRecogido ? 'ti_fuga_papel' : 'ti_fuga_antes'),
    con: { formulario: () => enEscena(async () => {
      await hacer('alcanzar', { papel: 'formulario', mitad: 'primera', contacto() { edificio.tapar(); } });
      estado.fugaTapada = true; quitar('formulario'); hud(); await decir('ti_tapar'); await cambiar();
    }) } },
  { id: 'caldera', sala: 'taller', cursor: 'mirar', x: -3.5, z: -1, zona: [2.8, 3.1, 2.6, -3.5, 1.75, -2.4], usar: () => mirar(estado.selloEnValvula && !estado.notaPerfecta ? 'ti_caldera_afinar' : 'ti_caldera') },
  { id: 'banco', sala: 'taller', cursor: 'usar', frente: true, x: 4.4, z: -2.6, haciaX: 4.4, zona: [2.6, 1.7, .9, 5, .85, -3.4], usar() {
    if (estado.tieneAceitera) return mirar(estado.fugaTapada ? 'ti_banco_vacio' : 'ti_banco');
    return enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.tomarAceitera(); } }); estado.tieneAceitera = true; yo().inv.push('aceitera'); hud(); await decir('ti_aceitera'); });
  } },
  // paso 5: la tolva suelta el sello, el sello sujeta la válvula, la palanca le da aire a la caldera y el botón la hace cantar
  { id: 'tolva', sala: 'taller', cursor: 'usar', frente: true, x: 1, z: -2.7, zona: [1, 1.05, .7, 1, 1.63, -3.55], usar() {
    if (!estado.selloTirado) return mirar('ti_tolva');
    if (estado.tolvaAceitada) return mirar('ti_tolva_vacia');
    return enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('traba'); edificio.trabarTolva(); } }); await decir('ti_tolva_trabada'); });
  }, con: { aceitera: () => {
    if (!estado.selloTirado || estado.tolvaAceitada) return mirar('ti_no');
    return enEscena(async () => {
      await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('aceite'); } }); await decir('ti_aceitar'); await acercarse({ frente: true, x: .15, z: -2.1, zona: [0, 0, 0, 1, 0, -3.4] }); // se corre, para que se vea la tolva
      sonar('chirrido'); setTimeout(() => sonar('chirrido'), 600); await edificio.abrirTolva(); sonar('caida'); estado.tolvaAceitada = estado.selloEnPiso = true; hud();
    });
  } } },
  { id: 'sello_piso', sala: 'taller', cursor: 'usar', x: 1, z: -2.3, hasta: .55, zona: [.45, .3, .45, 1, .1, -2.8], si: () => estado.selloEnPiso, usar() {
    return enEscena(async () => { await hacer('agacharse', { mitad: 'segunda', contacto() { edificio.levantarSello(); } }); estado.selloEnPiso = false; yo().inv.push('sello'); hud(); await decir('ti_sello'); });
  } },
  { id: 'valvula', sala: 'taller', cursor: 'usar', frente: true, x: -1.45, z: -1.5, zona: [.8, .6, .5, -1.75, 2.4, -2.05], usar: () => mirar(estado.selloEnValvula ? 'ti_valvula_lista' : 'ti_valvula'),
    con: { sello: () => enEscena(async () => {
      await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.sujetarValvula(); sonar('clank'); } }); quitar('sello'); estado.selloEnValvula = true; hud(); await decir('ti_valvula_sello');
    }) } },
  { id: 'aire', sala: 'taller', cursor: 'usar', frente: true, x: -6.5, z: -.7, alcance: 2.7, zona: [.34, .95, .4, -5.97, 1.1, -1.1], usar: bajarAire },
  { id: 'cantar', sala: 'taller', cursor: 'usar', frente: true, x: -6.2, z: -.65, alcance: 2.7, zona: [.42, .95, .3, -5.58, 1.1, -1.15], usar: hacerCantar },
  // gag: no ayuda en nada, pero cada vez sale distinto; a la tercera se cae y no se usa más
  { id: 'tostadora', sala: 'taller', cursor: 'usar', frente: true, x: 6.1, z: -.8, zona: [1, 1.5, 1, 7.1, .75, -.8], si: () => !estado.tostadoraRota, usar: tostar,
    con: { formulario: () => mirar('ti_tostar_papel'), duplicado: () => mirar('ti_tostar_papel') } },
  { id: 'tostadora_rota', sala: 'taller', cursor: 'mirar', x: 6.4, z: .5, zona: [.8, .6, .8, 7.1, .3, .15], si: () => estado.tostadoraRota, usar: () => mirar('ti_tostadora_rota') },
];
/** Palanca del aire: sin el sello sobre la válvula se escapa todo y vuelve a subir sola; con el sello queda baja para siempre. */
function bajarAire() {
  if (estado.aire) return mirar('ti_aire_listo');
  return enEscena(async () => {
    await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.palancaAire(true); sonar('palanca'); } });
    if (estado.selloEnValvula) { estado.aire = true; edificio.escapar(1.2, .35); sonar('fuguita'); await enfocar('valvula', 1400); return decir('ti_aire_baja'); }
    edificio.escapar(1.8, 1); sonar('vapor'); await enfocar('valvula', 1700);
    await new Promise(r => setTimeout(r, 250)); edificio.palancaAire(false); sonar('palanca'); await decir('ti_aire_escapa');
  });
}
/** Botón de cantar: sin aire, la caldera desafina; con aire, da la nota y se resuelve el paso. */
function hacerCantar() {
  return enEscena(async () => {
    const bien = estado.aire; await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.pulsarCantar(); sonar('palanca'); sonar(bien ? 'nota' : 'desafina'); edificio.caldera(bien ? 1 : .5, bien); if (bien) sonrisa = 5; } });
    if (!bien) { await enfocar('caldera', 1300); return decir('ti_desafina'); }
    await enfocar('caldera', 1900); if (estado.notaPerfecta) return;
    estado.notaPerfecta = true; hud(); await decir('ti_nota');
    // el vapor sube por el conducto: arriba plancha a Manny
    await cambiar(); edificio.vaporRejilla(4); sonar('vapor'); hud(); await decir('ev_vapor');
  });
}
let tostadas = 0;
function tostar() {
  const vez = tostadas++;
  return enEscena(async () => {
    const ultima = vez === 2;
    await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('palanca'); } });
    const listas = edificio.tostar(vez); setTimeout(() => sonar(ultima ? 'resorte' : 'pop'), 1300);
    await listas;
    if (ultima) { setTimeout(() => { sonar('golpe_tolva'); sonar('clank'); hacer('susto', { libre: true }); }, 780); await edificio.tirarTostadora(); estado.tostadoraRota = true; }
    await decir(['ti_tostadora', 'ti_tostada2', 'ti_tostada3'][vez]);
  });
}
/** Ruidos chicos hechos con el sintetizador, para cosas que todavía no tienen sonido grabado. */
function sonar(cual) {
  if (!audio) return; const t = audio.currentTime, g = audio.createGain(); g.gain.value = 1.1; g.connect(audio.destination);
  const tono = (tipo, f0, f1, dur, v, desde = 0) => { const o = audio.createOscillator(), e = audio.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t + desde); o.frequency.exponentialRampToValueAtTime(f1, t + desde + dur); e.gain.setValueAtTime(v, t + desde); e.gain.exponentialRampToValueAtTime(.0001, t + desde + dur); o.connect(e).connect(g); o.start(t + desde); o.stop(t + desde + dur); };
  const ruido = (dur, v, filtro, desde = 0) => { const b = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = audio.createBufferSource(), f = audio.createBiquadFilter(), e = audio.createGain(); f.frequency.value = filtro; e.gain.value = v; s.buffer = b; s.connect(f).connect(e).connect(g); s.start(t + desde); };
  if (cual === 'palanca') { ruido(.06, .5, 2500); tono('square', 900, 300, .05, .05); tono('triangle', 140, 90, .25, .12, .04); }
  if (cual === 'pop') { tono('sine', 1500, 3000, .12, .12); ruido(.08, .4, 1800); tono('triangle', 2400, 2350, .5, .04, .02); }
  if (cual === 'resorte') { for (let i = 0; i < 6; i++) tono('sine', 500 + i * 120, 900 + i * 160, .09, .09, i * .07); ruido(.1, .5, 1500); }
  if (cual === 'caida') { ruido(.18, .7, 700); tono('sine', 180, 60, .2, .15); }
  // ---- objetos del paso 4 y 5 ----
  if (cual === 'traba') { ruido(.12, .6, 900); tono('square', 120, 100, .12, .06); ruido(.12, .6, 900, .25); }
  if (cual === 'aceite') for (let i = 0; i < 3; i++) { tono('sine', 700, 420, .06, .05, i * .14); ruido(.05, .2, 3000, i * .14); }
  if (cual === 'chirrido') { tono('sawtooth', 520, 880, .5, .05); tono('sawtooth', 530, 860, .5, .03); }
  if (cual === 'clank' || cual === 'tiro') { tono('triangle', 1300, 1250, .35, .1); tono('triangle', 1940, 1900, .3, .06); ruido(.05, .6, 4000); }
  if (cual === 'tolva') for (let i = 0; i < 5; i++) { ruido(.08, .5 - i * .08, 900, .15 + i * .18); tono('triangle', 700 - i * 90, 500 - i * 80, .12, .07 - i * .01, .15 + i * .18); }
  if (cual === 'golpe_tolva') { ruido(.3, .9, 500); tono('sine', 110, 45, .4, .3); tono('triangle', 900, 860, .5, .05, .05); }
  if (cual === 'fuguita') ruido(1, .15, 7000);
  if (cual === 'vapor') { ruido(1.8, .5, 6000); ruido(1.2, .4, 2500, .3); }
  // ---- la caldera cantando ----
  const zumbido = (fs, dur, v, tipo = 'sawtooth') => fs.forEach(f => tono(tipo, f, f * 1.003, dur, v));
  if (cual === 'desafina') { zumbido([440, 466], 1.6, .08); zumbido([220, 233], 1.6, .06, 'triangle'); }
  if (cual === 'nota') { zumbido([220, 440, 660, 880], 3.2, .09, 'sine'); zumbido([110], 3.2, .12, 'triangle'); ruido(2.5, .35, 5000, .3); }
}
/** Bloquea los controles mientras dura una acción. */
async function enEscena(f) { escena = true; hud(); try { await f(); } finally { escena = false; hud(); } }
function entregar(id, ...ids) { hacer('entregar', { papel: id, libre: true }); return charlar(...ids); }
let charla = 0;
/** El ventanillero rechaza el papel mojado. La primera vez, Manny se queda pensando dónde secarlo. */
function rechazo() { const primera = !estado.pideSeco; estado.pideSeco = true; hud(); return ['ve_mojado', 'ev_llueve', 've_clima', ...(primera ? ['ev_inicio2'] : [])]; }
function hablarVentanillero() {
  if (estado.selloTirado) return charlar('ve_ya_no');
  if (estado.tieneDuplicado) return pedirSello();
  if (estado.formularioCaido) { estado.extravioAvisado = true; return charlar('ev_perdido', 've_perdido', 've_excusas'); }
  return estado.pideSeco && charla++ % 2 === 0 ? charlar('ev_apuro', 've_apuro') : charlar('ev_hola', ...rechazo());
}
/** Paso 4: el ventanillero solo usa el sello de goma, salvo que le citen el artículo justo. */
async function pedirSello() {
  if (!estado.sellosVistos) { await charlar('ev_sello', 've_sellos', 'ev_bronce', 've_bronce'); estado.sellosVistos = true; return; }
  if (!estado.reglamentoLeido) return charlar('ev_sello', 've_bronce', 'ev_sin_argumento');
  return enEscena(async () => {
    await charlar('ev_citar'); const art = await preguntar(['art9', 'art11', 'art12', 'art13', 'nada']);
    if (art === 'nada') return charlar('ev_nada');
    if (art !== 'art12') { await charlar('ve_' + art); gestoVentanillero('alcanzar'); await new Promise(r => setTimeout(r, 500)); sonidos.tocar('sello_golpe'); return; } // sella «Rechazado»
    await charlar('ev_art12', 've_art12');
    gestoVentanillero('alcanzar'); await new Promise(r => setTimeout(r, 500)); sonar('tiro'); await edificio.tirarSello(); sonar('tolva');
    estado.selloTirado = true; hud(); await charlar('ev_queria', 've_bailarin');
    // abajo: el sello cae por la tolva y se traba
    await cambiar(); sonar('golpe_tolva'); await decir('ti_tolva_ruido');
  });
}
/** Opciones de diálogo: se cumple con el id elegido. */
function preguntar(ids) {
  return new Promise(listo => {
    const caja = $('opciones'); caja.replaceChildren(...ids.map(id => { const b = document.createElement('button'); b.textContent = texto(id); b.onpointerenter = () => b.focus(); b.onclick = () => { sonidos.tocar('menu_elegir'); caja.hidden = true; listo(id); }; return b; }));
    caja.hidden = false; caja.querySelector('button').focus(); for (const b of caja.children) b.onfocus = () => sonidos.tocar('menu_pasar');
  });
}
let gestoVent = null;
const gestoVentanillero = clip => { gestoVent = { clip, t: ventanillero.duracion(clip) }; };
async function perderFormulario() {
  escena = true; const { x, z } = DUCTO;
  await decir('ev_rejilla1');
  let cayo;
  await hacer('agacharse', { papel: 'formulario', mitad: 'primera', contacto(p) { cayo = caer([p.x, p.y, p.z], [x, 4.93, z], .55).then(() => { edificio.papel.visible = false; }); } });
  await cayo; estado.formularioCaido = true; quitar('formulario'); hud();
  hacer('susto'); await decir('ev_rejilla2'); await cambiar();
  await caer([x, 3.2, z], [x, .02, z], 1.6);
  escena = false; hud(); decir('ti_papel');
}
// ---- objetivo: qué hacer ahora ----
function objetivo() {
  const e = estado, manny = activo === 'evaristo';
  if (!e.formularioCaido) return e.pideSeco ? 'ob_secar' : 'ob_entregar';
  if (!manny) return !e.fugaTapada ? 'ob_caldera' : e.notaPerfecta ? 'ob_fin' : 'ob_cantar';
  if (e.notaPerfecta) return 'ob_fin';
  return !e.tieneDuplicado ? 'ob_tramite' : 'ob_sello';
}

// ---- mouse: apuntar y usar ----
const ALCANCE = 1.9, rayo = new THREE.Raycaster(), raton = { x: 0, y: 0, dentro: false };
const zonas = PUNTOS.map(q => { const [w, h, d, x, y, z] = q.zona, o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); o.position.set(x, y, z); o.visible = false; o.userData.punto = q; scene.add(o); return o; });
let apuntado = null, alcanza = false, enMano = null, ultimoCursor = '';
const libre = () => !pausa && !escena && !viaje && $('mochila').hidden && $('opciones').hidden;
function apuntar() {
  apuntado = null;
  if (raton.dentro && libre()) {
    rayo.setFromCamera(new THREE.Vector2(raton.x / innerWidth * 2 - 1, 1 - raton.y / innerHeight * 2), camera);
    apuntado = rayo.intersectObjects(zonas).map(i => i.object.userData.punto).find(q => q.sala === yo().sala && (!q.si || q.si())) ?? null;
  }
  const p = yo().pj.obj.position; alcanza = !!apuntado && Math.hypot(apuntado.x - p.x, apuntado.z - p.z) < (apuntado.alcance ?? ALCANCE);
  const c = cursor(enMano ?? apuntado?.cursor ?? 'flecha', !!apuntado && !alcanza); if (c !== ultimoCursor) renderer.domElement.style.cursor = ultimoCursor = c;
  const e = $('etiqueta'); e.hidden = !apuntado; if (!apuntado) return;
  const nombre = texto(apuntado.id); e.textContent = !alcanza ? `${nombre} (${texto('lejos')})` : enMano ? `${texto('usar')} ${texto(enMano)} → ${nombre}` : nombre;
  e.style.left = Math.min(raton.x + 26, innerWidth - e.offsetWidth - 12) + 'px'; e.style.top = Math.min(raton.y + 22, innerHeight - e.offsetHeight - 12) + 'px';
}
const seguir = e => { raton.x = e.clientX; raton.y = e.clientY; raton.dentro = true; };
renderer.domElement.addEventListener('pointermove', seguir);
renderer.domElement.addEventListener('pointerleave', () => { raton.dentro = false; });
renderer.domElement.addEventListener('click', e => {
  audio ??= new AudioContext(); seguir(e); apuntar(); if (!apuntado || !alcanza) return;
  const q = apuntado, llevaba = enMano, hacerlo = llevaba ? q.con?.[llevaba] : () => q.usar(); enMano = null;
  if (!hacerlo) { hud(); mirar(activo === 'evaristo' ? 'ev_no' : 'ti_no'); return; }
  callar(); enEscena(() => acercarse(q)).then(hacerlo);
});
addEventListener('contextmenu', e => { e.preventDefault(); enMano = null; hud(); }); // clic derecho: guardar lo que hay en la mano

// ---- inventario ----
function abrirInventario() {
  teclas.clear(); enMano = null; $('mtitulo').textContent = `${texto('bolsillos')} ${texto(activo)}`; $('mdetalle').textContent = texto(yo().inv.length ? 'elegir' : 'vacio');
  $('objetos').replaceChildren(...yo().inv.map(id => {
    const b = document.createElement('button'), i = new Image(), n = document.createElement('span'); i.src = imagen(id, 520); i.alt = ''; n.textContent = texto(id); b.append(i, n);
    b.onpointerenter = b.onfocus = () => { $('mdetalle').textContent = texto('d_' + id); };
    b.onclick = () => { enMano = id; cerrarInventario(); }; return b;
  }));
  sonidos.tocar('inventario_abrir'); $('mochila').className = activo; $('mochila').hidden = false; hud(); $('objetos').querySelector('button')?.focus();
}
function cerrarInventario() { sonidos.tocar('inventario_cerrar'); $('mochila').hidden = true; hud(); }
$('mochila').onclick = e => { if (e.target === $('mochila')) cerrarInventario(); };

// ---- interfaz ----
$('aviso').lastChild.textContent = texto('aviso');
function hud() {
  $('inv').textContent = `${texto(activo)} · ` + (enMano ? `${texto('en_mano')}: ${texto(enMano)} (${texto('guardar')})` : texto('abrir_inv'));
  $('objetivo').textContent = `${texto('objetivo')}: ${texto(objetivo())}`;
  $('aviso').hidden = !quienes[otro()].aviso || !!viaje;
}

// ---- panel de pausa ----
function abrirPanel() {
  pausa = true; teclas.clear(); $('ptitulo').textContent = texto('titulo');
  $('ptexto').replaceChildren(...[...texto('intro'), `${texto('objetivo')}: ${texto(objetivo())}`, texto('intro_teclas'), texto('teclas')].map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  $('seguir').textContent = texto('seguir'); $('salir').textContent = texto('menu');
  $('seguir').onclick = () => { $('panel').hidden = true; pausa = false; reloj.update(); };
  $('panel').hidden = false; $('seguir').focus();
}
$('salir').onclick = () => { location.href = '/'; };

// ---- controles ----
const teclas = new Set(), DIR = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
let musica; // se crea cuando termina el video, para no pisarlo
addEventListener('keydown', async e => {
  if (pausa) { if (e.code === 'Escape' && !e.repeat) $('seguir').click(); return; } // con el panel abierto mandan sus botones
  if (!$('mochila').hidden) { if (['Escape', 'KeyI'].includes(e.code) && !e.repeat) cerrarInventario(); return; }
  if (e.code === 'Escape') { if (enMano) { enMano = null; return hud(); } return abrirPanel(); }
  if (!$('opciones').hidden) { const b = [...$('opciones').querySelectorAll('button')], paso = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code];
    if (paso) { e.preventDefault(); const i = b.indexOf(document.activeElement); b[i < 0 ? 0 : (i + paso + b.length) % b.length].focus(); } else if (!e.repeat) b[+e.key - 1]?.click();
    return;
  }
  if (DIR[e.code] || e.code === 'Tab' || e.code === 'Space') e.preventDefault();
  teclas.add(e.code); audio ??= new AudioContext(); if (e.repeat) return;
  if (e.code === 'Space') saltar();
  if (e.code === 'KeyM') musica?.alternar();
  if (e.code === 'KeyI' && libre()) abrirInventario();
});
addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => teclas.clear());

// ---- bucle ----
const fw = new THREE.Vector3(), mv = new THREE.Vector3(), reloj = new THREE.Timer(); let ejes = null;
function mover(dt) {
  const q = yo(), { pj } = q; let x = 0, z = 0, quiere = conversando && hablante() === activo ? 'hablar' : 'idle';
  if (!escena && !viaje) for (const t of teclas) if (DIR[t]) { x += DIR[t][0]; z += DIR[t][1]; }
  if (camino) quiere = caminar(dt);
  else if (gesto && !(gesto.libre && (x || z))) { quiere = gesto.clip; gesticular(dt); }
  else if (x || z) {
    if (gesto) soltarGesto();
    // mientras se mantiene la tecla, los ejes no cambian aunque corte la cámara
    if (!ejes) { camera.getWorldDirection(fw); fw.y = 0; ejes = fw.normalize().clone(); }
    mv.copy(ejes).multiplyScalar(z); mv.x += -ejes.z * x; mv.z += ejes.x * x;
    const d = girar(q, Math.atan2(mv.x, mv.z), dt);
    quiere = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 'run' : 'walk';
    const v = pj.vel[quiere] * Math.max(0, Math.cos(d)) * dt, p = pj.obj.position, ax = p.x, az = p.z;
    p.x += Math.sin(q.rumbo) * v; if (choca(q.sala, p)) p.x = ax;
    p.z += Math.cos(q.rumbo) * v; if (choca(q.sala, p)) p.z = az;
    if (Math.hypot(p.x - ax, p.z - az) < v * .15 && Math.abs(d) < .3) quiere = 'idle';
  } else ejes = null;
  pj.animar(quiere);
}
const PUESTO = { x: 4.75, y: 5, z: -1.14 }; ventanillero.obj.position.copy(PUESTO);
/** El ventanillero sigue a Manny con la mirada, sin moverse de su puesto. */
function atender(dt) {
  const p = quienes.evaristo.pj.obj.position, cerca = activo === 'evaristo' && Math.hypot(p.x - PUESTO.x, p.z - PUESTO.z) < 3.5;
  const a = cerca ? THREE.MathUtils.clamp(Math.atan2(p.x - PUESTO.x, p.z - PUESTO.z), -.6, .6) : 0; ventanillero.obj.rotation.y += (a - ventanillero.obj.rotation.y) * (1 - Math.exp(-4 * dt)); if (gestoVent && (gestoVent.t -= dt) <= 0) gestoVent = null; ventanillero.animar(gestoVent?.clip ?? (hablante() === 'ventanillero' ? 'hablar' : 'idle')); ventanillero.actualizar(dt);
}
/** Boca de quien habla: sigue la voz, abriendo rápido y cerrando un poco más lento. */
let boca = 0, sonrisa = 0; // `sonrisa`: segundos que le quedan a Glottis mostrando los dientes de contento
function moverBocas(dt, t) {
  const quiere = apertura(t); boca += (quiere - boca) * (1 - Math.exp(-(quiere > boca ? 40 : 30) * dt));
  for (const [k, pj] of [...Object.entries(quienes).map(([k, q]) => [k, q.pj]), ['ventanillero', ventanillero]]) pj.boca(Math.max(k === hablante() ? boca : 0, k === 'tizon' ? Math.min(1, sonrisa * 2) * .45 : 0)); sonrisa = Math.max(0, sonrisa - dt);
}
function paso(dt, t) {
  mover(dt); atender(dt); for (const q of Object.values(quienes)) { q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt); } moverBocas(dt, t);
  const p = yo().pj.obj.position, cerca = (x, z, r) => Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / r);
  sonidos.actualizar(viaje ? null : yo().sala, { caldera: cerca(-3.5, -1.5, 6), rejilla: cerca(DUCTO.x, DUCTO.z, 4) }); sonidos.pisar(activo, yo().pj.actual, dt);
  if (!viaje && edificio.gotas.agua && yo().sala === 'pasillo') sonidos.tocar('gota_agua', cerca(GOTERA.x, GOTERA.z, 5)); if (!viaje && edificio.gotas.aceite && yo().sala === 'taller') sonidos.tocar('gota_aceite', cerca(-.95, -2, 5));
  if (caida) {
    const c = caida; c.t = Math.min(1, c.t + dt / c.seg); edificio.papel.position.set(...c.desde).lerp(new THREE.Vector3(...c.hasta), c.t);
    edificio.papel.position.x += Math.sin(c.t * 12) * .18 * (1 - c.t); edificio.papel.rotation.z = Math.sin(c.t * 12) * .5 * (1 - c.t);
    if (c.t === 1) { caida = null; c.listo(); }
  }
  edificio.actualizar(t, camera); if (viaje) viajar(dt); else { const c = toma ?? elegir(); if (c !== cam) cortarA(c); }
}
mostrar(); cortarA(elegir()); hud(); renderer.render(scene, camera); $('cargando').hidden = true;
await finDelVideo; musica = crearMusica('/audio/capitulo1.mp3', () => {}, .75);
let atenuada = false; const sonidos = crearSonidos();
renderer.setAnimationLoop(() => { reloj.update(); apuntar(); if (!!hablante() !== atenuada) { atenuada = !atenuada; musica?.atenuar(atenuada ? .5 : 1); } /* la música baja mientras alguien habla */ if (!pausa) paso(Math.min(reloj.getDelta(), .1), reloj.getElapsed()); renderer.render(scene, camera); });
pausa = false; reloj.update(); decir('ev_inicio'); // el video ya contó todo: se empieza jugando
if (import.meta.env.DEV) window.__cap1 = { estado, musica, scene, camera, THREE, edificio, enMano(x) { enMano = x; }, pantalla(id) { const [, , , x, y, z] = PUNTOS.find(q => q.id === id).zona, v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, quienes, ir(quien, x, z) { activo = quien; mostrar(); const p = yo().pj.obj.position; if (x !== undefined) p.set(x, p.y, z); cortarA(elegir()); hud(); }, get gesto() { return gesto?.clip; }, get activo() { return activo; }, get viajando() { return !!viaje; }, get escena() { return escena; } };
