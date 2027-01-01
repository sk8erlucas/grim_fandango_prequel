import { enMarcha, fin as finDelVideo } from './intro.js'; // primero, para que el video arranque antes de cargar
import * as THREE from 'three';
import { cursor } from './iconos.js';
import { cargarPapeles, imagen } from './papeles.js';
import { crearMusica, BAJO_VOZ } from '../musica.js';
import { marcarProgreso } from '../completo.js';
import { tr } from '../idioma.js';
import { crearEdificio, SALAS, DUCTO, camaraEn } from './edificio.js';
import { GOTERA } from './texturas.js';
import { EVARISTO, TIZON, VENTANILLERO, SECRETARIA, cargarPersonaje } from '../personajes.js';
import { apertura, callar, decir, hablante, saltar, texto } from './dialogos.js';
import { crearSonidos } from './sonidos.js';
import { precargarBolsillos } from '../precarga.js';
import { ponerPelicula } from '../pelicula.js';
import { acomodar } from '../postura.js';
import { CUERPO, avanzar, camino as trazar } from '../paso.js';

const $ = id => document.getElementById(id);
await enMarcha; await Promise.all([precargarBolsillos(), cargarPapeles()]);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement); ponerPelicula(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .1, 80), edificio = await crearEdificio(scene, renderer);
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
addEventListener('resize', resize); resize();

// ---- estado del capítulo ----
// `pideSeco` y `extravioAvisado`: lo que el ventanillero ya le dijo a Manny; antes de eso no tiene por qué saberlo.
const estado = { pideSeco: false, extravioAvisado: false, formularioCaido: false, papelRecogido: false, fugaTapada: false, tieneDuplicado: false, reglamentoLeido: false, sellosVistos: false, selloTirado: false,
  tieneAceitera: false, tolvaAceitada: false, selloEnPiso: false, selloEnValvula: false, aire: false, notaPerfecta: false, tostadoraRota: false,
  firmado: false, secretariaVista: false, tieneTrapo: false, selloColgado: false, final: false };
const [pjEvaristo, pjTizon, ventanillero, secretaria] = await Promise.all([EVARISTO, TIZON, VENTANILLERO, SECRETARIA].map(f => cargarPersonaje(f, scene)));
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
let cine = false; // franjas negras arriba y abajo: solo en el formulario que se cae, el vapor y el cruce, para no gastarlas
async function enfocar(t, ms) { toma = SALAS.tomas[t]; await new Promise(r => setTimeout(r, ms)); toma = null; }
function cortarA(c) { cam = c; camera.position.set(...c.pos); mira.set(...c.mira); camera.lookAt(mira); }

// ---- cambio de personaje: la cámara recorre el conducto ----
const DURACION = 1.5;
/** `destino`: con qué cámara termina el viaje; si no se dice, la de la zona del otro. */
function cambiar(destino = camaraEn(quienes[otro()].sala, quienes[otro()].pj.obj.position)) {
  if (viaje) return viaje.promesa;
  callar(); soltarGesto(); enMano = null; yo().pj.animar('idle');
  const desde = { pos: camera.position.clone(), mira: mira.clone() }, sale = SALAS[yo().sala].y, entra = SALAS[quienes[otro()].sala].y;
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
function avisar(quien) { if (quien === activo) return; quienes[quien].aviso = true; hud(); sonidos.tocar('golpe_conducto'); }

// ---- gestos: acercarse, mirar hacia el objeto y hacer el movimiento ----
let gesto = null, camino = null;
const girar = (q, a, dt, r = 11) => { const d = Math.atan2(Math.sin(a - q.rumbo), Math.cos(a - q.rumbo)); q.rumbo += d * (1 - Math.exp(-r * dt)); return d; };
/** Camino hasta (x, z) sin atravesar muebles (ver paso.js). */
const ruta = (q, x, z) => trazar(SALAS[q.sala], q.pj.obj.position, x, z, CUERPO[q === quienes.tizon ? 'tizon' : 'evaristo']) ?? [[x, z]];
/** Camina hasta el punto, esquivando muebles, y se da vuelta hacia el centro de su zona. Con `frente` se para justo ahí; si no, a `hasta` metros. Lo que solo se mira (sin `frente`) se comenta desde donde está: solo gira. */
function acercarse(p) {
  soltarGesto(); teclas.clear();
  const q = yo(), hasta = p.frente ? .04 : p.hasta ?? (p.cursor === 'mirar' ? Infinity : .35), pasos = hasta === Infinity ? [[p.x, p.z]] : ruta(q, p.x, p.z);
  // tiempo máximo: lo que tarda en recorrer el camino, con margen; si se traba contra un mueble, corta antes (`quieto`)
  let largo = 0, x = q.pj.obj.position.x, z = q.pj.obj.position.z; for (const [bx, bz] of pasos) { largo += Math.hypot(bx - x, bz - z); x = bx; z = bz; }
  return new Promise(listo => { camino = { q, pasos, frente: p.frente, hasta, limite: Math.max(p.frente ? 6 : 1.6, 1.5 + largo / q.pj.vel.walk * 1.6), haciaX: p.haciaX ?? p.zona[3], haciaZ: p.zona[5], t: 0, listo }; });
}
/**
 * Hace un gesto y se cumple cuando termina. `papel`: objeto que se ve en la mano; `hasta` / `desde`: solo en la primera o la segunda mitad.
 * `contacto`: se llama en el medio del movimiento, con la posición de la mano. `libre`: caminar lo interrumpe.
 * `hacia`: punto del mundo al que se acerca el papel; llega justo en el contacto y vuelve a la mano.
 */
function hacer(clip, { papel, mitad, contacto, libre, giro = .75, hacia } = {}) {
  soltarGesto(); if (papel) edificio.enMano.poner(papel);
  return new Promise(listo => { gesto = { q: yo(), clip, papel, mitad, contacto, libre, giro, hacia, t: 0, dur: yo().pj.duracion(clip), listo }; });
}
function soltarGesto() { const g = gesto; gesto = null; edificio.enMano.visible = false; g?.listo(); }
const mano = new THREE.Vector3();
function gesticular(dt) {
  const g = gesto; g.t += dt; const k = g.t / g.dur, antes = k < .5;
  g.q.pj.mano(mano); const h = edificio.enMano; h.visible = !!g.papel && k > .1 && k < .92 && (g.mitad === 'primera' ? antes : g.mitad === 'segunda' ? !antes : true);
  h.position.copy(mano); h.rotation.set(g.giro, g.q.rumbo, 0); h.position.x += Math.sin(g.q.rumbo) * .07; h.position.z += Math.cos(g.q.rumbo) * .07; if (g.hacia) h.position.lerp(g.hacia, Math.sin(Math.PI * Math.min(1, k)));
  if (!antes && g.contacto) { const f = g.contacto; g.contacto = null; f(mano.clone()); }
  if (k >= 1 && gesto === g) soltarGesto();
}
function caminar(dt) {
  const c = camino, { q } = c, p = q.pj.obj.position; c.t += dt;
  if (c.pasos.length > 1 && Math.hypot(c.pasos[0][0] - p.x, c.pasos[0][1] - p.z) < .04) c.pasos.shift();
  const dx = c.pasos[0][0] - p.x, dz = c.pasos[0][1] - p.z, falta = Math.hypot(dx, dz), meta = c.pasos.length > 1 ? .04 : c.hasta; // `hasta` cuenta solo para el último tramo
  if (falta > meta && c.t < c.limite && !c.quieto) {
    const d = girar(q, Math.atan2(dx, dz), dt), v = Math.min(falta, q.pj.vel.walk * Math.max(0, Math.cos(d)) * dt), ax = p.x, az = p.z;
    avanzar(SALAS[q.sala], p, dx / falta * v, dz / falta * v);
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
/** El papel suelto va de `desde` a `hasta`: cae bamboleándose o, con `liso`, se desliza derecho (de una mano a un escritorio). */
const caer = (desde, hasta, seg, liso) => new Promise(listo => { edificio.papel.visible = true; caida = { desde, hasta, seg, liso, t: 0, listo }; });
// Lo que se puede tocar con el mouse. `zona`: [ancho, alto, fondo, x, y, z] del área sensible; x, z: desde dónde se alcanza.
// `frente`: camina hasta ese lugar exacto y se para derecho; si no, alcanza con quedar cerca.
// `usar` es el clic sin nada en la mano; `con`, el clic con un objeto del inventario.
const PUNTOS = [
  { id: 'reglamento', sala: 'pasillo', cursor: 'mirar', frente: true, x: -.75, z: -.7, zona: [.95, 1.25, .1, -.75, 6.6, -1.55], usar: () => { estado.reglamentoLeido = true; return mirar('ev_reglamento'); } },
  { id: 'afiche', sala: 'pasillo', cursor: 'mirar', frente: true, x: .62, z: -.7, zona: [.65, .92, .1, .62, 6.68, -1.55], usar: () => mirar('ev_afiche') },
  { id: 'puerta', sala: 'pasillo', cursor: 'usar', frente: true, x: -5.75, z: -.8, zona: [1.2, 2.4, .15, -5.75, 6.2, -1.52], usar: () => mirar(estado.tieneDuplicado ? 'ev_puerta_sello' : estado.pideSeco ? 'ev_puerta' : 'ev_puerta_antes') },
  { id: 'ventanillero', sala: 'pasillo', cursor: 'hablar', frente: true, x: 4.75, z: .1, zona: [1.6, 1.25, .5, 4.75, 6.7, -.8], usar() { sonidos.tocar('timbre'); return hablarVentanillero(); }, con: {
    formulario: () => entregar('formulario', ...rechazo()), duplicado: () => entregar('duplicado', 've_duplicado', 'ev_duplicado_ya', 've_siguiente'), duplicado_firmado: () => entregar('duplicado_firmado', 've_firmado') } },
  { id: 'rejilla', sala: 'pasillo', cursor: 'usar', ...DUCTO, hasta: .74, zona: [1, .12, 1, DUCTO.x, 5.05, DUCTO.z], con: { formulario: () => estado.pideSeco ? perderFormulario() : mirar('ev_formulario_antes') },
    usar: () => mirar(estado.formularioCaido ? 'ev_rejilla_despues' : estado.pideSeco ? 'ev_rejilla_mirar' : 'ev_rejilla_antes') },
  { id: 'archivador', sala: 'pasillo', cursor: 'usar', frente: true, x: -3.5, z: -.42, zona: [2.15, 1.75, .8, -3.5, 5.87, -1.2], usar() {
    if (!estado.formularioCaido) return mirar('ev_archivador_antes');
    if (estado.tieneDuplicado) return mirar('ev_archivador_vacio');
    if (!estado.extravioAvisado) return mirar('ev_archivador_preguntar');
    return enEscena(async () => {
      const excusas = decir('ev_archivador'); await hacer('alcanzar', { contacto() { sonidos.tocar('cajon_abrir'); } }); await excusas; // recién cuando termina de leer saca el papel
      await hacer('alcanzar', { papel: 'duplicado', mitad: 'segunda', contacto() { sonidos.tocar('papel_agarrar'); } }); sonidos.tocar('cajon_cerrar');
      estado.tieneDuplicado = true; yo().inv.push('duplicado'); hud(); await decir('ev_duplicado');
    });
  } },
  // paso 6: la secretaria, tapada por el humo hasta que sube el vapor; después, la escalera a Mantenimiento
  { id: 'secretaria', sala: 'pasillo', cursor: 'hablar', frente: true, x: -5.05, z: .42, haciaZ: .42, zona: [1.4, 1.5, 1.4, -6.2, 5.9, .42], usar: hablarSecretaria, con: { duplicado: firmarDuplicado } },
  { id: 'escalera', sala: 'pasillo', cursor: 'usar', frente: true, x: 6.1, z: .5, zona: [.2, 2.3, 1, 6.85, 6.15, .5], usar: bajarEscalera },
  { id: 'papel', sala: 'taller', cursor: 'usar', ...DUCTO, hasta: .85, zona: [.5, .12, .6, DUCTO.x, .05, DUCTO.z], si: () => estado.formularioCaido && !estado.papelRecogido, usar() {
    return enEscena(async () => {
      await hacer('agacharse', { papel: 'formulario', mitad: 'segunda', contacto() { edificio.papel.visible = false; sonidos.tocar('papel_agarrar'); } });
      estado.papelRecogido = true; yo().inv.push('formulario'); hud(); hacer('pensar', { papel: 'formulario' }); await decir('ti_recoger');
    });
  } },
  { id: 'fuga', sala: 'taller', cursor: 'usar', frente: true, x: -.95, z: -1.1, zona: [.8, .7, .5, -.95, 1.2, -1.95],
    usar: () => mirar(estado.fugaTapada ? 'ti_fuga_despues' : estado.papelRecogido ? 'ti_fuga_papel' : 'ti_fuga_antes'),
    con: { formulario: () => enEscena(async () => {
      await hacer('alcanzar', { papel: 'formulario', mitad: 'primera', contacto() { edificio.tapar(); sonidos.tocar('parche_fuga'); } });
      estado.fugaTapada = true; quitar('formulario'); hud(); await decir('ti_tapar'); await cambiar();
    }) } },
  { id: 'caldera', sala: 'taller', cursor: 'mirar', x: -3.5, z: -1, zona: [2.8, 3.1, 2.6, -3.5, 1.75, -2.4], usar: () => mirar(estado.notaPerfecta ? (estado.selloEnValvula ? 'ti_sello_rojo' : 'ti_caldera_canta') : estado.selloEnValvula ? 'ti_caldera_afinar' : 'ti_caldera') },
  { id: 'banco', sala: 'taller', cursor: 'usar', frente: true, x: 4.4, z: -2.6, haciaX: 4.4, zona: [2.6, 1.7, .9, 5, .85, -3.4], usar() {
    const conTrapo = ['trapo', 'trapo_humedo', 'sello_rojo'].some(o => yo().inv.includes(o)) || estado.selloColgado; // la pila no se acaba: se puede volver a buscar uno
    if (estado.notaPerfecta && !conTrapo) return enEscena(async () => { await hacer('alcanzar', { mitad: 'primera' }); const otro = estado.tieneTrapo; estado.tieneTrapo = true; yo().inv.push('trapo'); hud(); await decir(otro ? 'ti_trapo_otro' : 'ti_trapo'); });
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
      sonar('chirrido'); setTimeout(() => sonar('chirrido'), 600); await edificio.abrirTolva(); sonar('caida'); estado.tolvaAceitada = estado.selloEnPiso = true; quitar('aceitera'); hud(); // ya no sirve para nada más
    });
  } } },
  { id: 'sello_piso', sala: 'taller', cursor: 'usar', x: 1, z: -2.3, hasta: .55, zona: [.45, .3, .45, 1, .1, -2.8], si: () => estado.selloEnPiso, usar() {
    return enEscena(async () => { await hacer('agacharse', { mitad: 'segunda', contacto() { edificio.levantarSello(); } }); estado.selloEnPiso = false; yo().inv.push('sello'); hud(); await decir('ti_sello'); });
  } },
  { id: 'valvula', sala: 'taller', cursor: 'usar', frente: true, x: -1.45, z: -1.5, zona: [.8, .6, .5, -1.75, 2.4, -2.05], usar() {
    if (estado.notaPerfecta && estado.selloEnValvula) return enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('quema'); } }); hacer('susto', { libre: true }); await decir('ti_quema'); });
    return mirar(estado.notaPerfecta ? 'ti_valvula_sola' : estado.selloEnValvula ? 'ti_valvula_lista' : 'ti_valvula');
  }, con: {
    sello: () => enEscena(async () => {
      await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.sujetarValvula(); sonar('clank'); } }); quitar('sello'); estado.selloEnValvula = true; hud(); await decir('ti_valvula_sello');
    }),
    // paso 7: el sello quedó al rojo; seco el trapo se prende, mojado sirve de agarradera
    trapo: () => !estado.notaPerfecta || !estado.selloEnValvula ? mirar('ti_no') : enEscena(async () => {
      await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.quemarTrapo(); sonar('quema'); } }); quitar('trapo'); hud(); hacer('susto', { libre: true }); await decir('ti_trapo_seco');
    }),
    trapo_humedo: () => !estado.notaPerfecta || !estado.selloEnValvula ? mirar('ti_no') : enEscena(async () => {
      await hacer('alcanzar', { mitad: 'primera', contacto() { edificio.sacarSelloValvula(); sonidos.tocar('sello_chirria'); } }); quitar('trapo_humedo'); yo().inv.push('sello_rojo'); estado.selloEnValvula = false; hud(); await decir('ti_sacar_sello');
    }),
  } },
  { id: 'balde', sala: 'taller', cursor: 'usar', frente: true, x: 6.9, z: -2.75, zona: [.45, .45, .45, 6.9, .2, -3.3], usar: () => mirar('ti_balde'), con: { trapo: () => enEscena(async () => {
    await hacer('agacharse', { mitad: 'primera', contacto() { sonidos.tocar('trapo_balde'); } }); quitar('trapo'); yo().inv.push('trapo_humedo'); hud(); await decir('ti_mojar');
  }) } },
  { id: 'puerta_taller', sala: 'taller', cursor: 'usar', frente: true, x: 3.05, z: -3.2, zona: [.95, 2.2, .2, 3.05, 1.1, -3.92], usar: () => mirar(estado.selloColgado ? 'ti_puerta_despues' : 'ti_puerta'), con: { sello_rojo: colgarSello } },
  { id: 'aire', sala: 'taller', cursor: 'usar', frente: true, x: -6.5, z: -.7, alcance: 2.7, zona: [.34, .95, .4, -5.97, 1.1, -1.1], usar: bajarAire },
  { id: 'cantar', sala: 'taller', cursor: 'usar', frente: true, x: -6.2, z: -.65, alcance: 2.7, zona: [.42, .95, .3, -5.58, 1.1, -1.15], usar: hacerCantar },
  // gag: no ayuda en nada, pero cada vez sale distinto; a la tercera se cae y no se usa más
  { id: 'tostadora', sala: 'taller', cursor: 'usar', frente: true, x: 6.1, z: -.8, zona: [1, 1.5, 1, 7.1, .75, -.8], si: () => !estado.tostadoraRota, usar: tostar,
    con: { formulario: () => mirar('ti_tostar_papel'), duplicado: () => mirar('ti_tostar_papel'), trapo: () => mirar('ti_tostar_papel') } },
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
    cine = !estado.notaPerfecta; hud(); await enfocar('caldera', 1900); if (estado.notaPerfecta) return;
    estado.notaPerfecta = true; hud(); await decir('ti_nota');
    // el vapor sube por el conducto, sale por la rejilla, corre por el pasillo y se lleva el humo de la secretaria; de paso plancha a Manny
    edificio.calentarSello(); edificio.vaporRejilla(4.5); await cambiar(SALAS.tomas.rejilla); sonar('vapor'); await enfocar('rejilla', 1500);
    edificio.despejarHumo(); sonar('vapor'); await enfocar('humo', 4200); await decir('ev_vapor');
  });
}
// ---- paso 6: la firma ----
/** Antes del vapor, entre el humo solo se oye una tos. Después, la secretaria atiende. */
function hablarSecretaria() {
  if (!estado.notaPerfecta) { sonidos.tocar('tos'); return mirar('ev_humo'); }
  if (estado.firmado) return charlar('se_ya');
  if (!estado.secretariaVista) { estado.secretariaVista = true; return charlar('se_espera', 'ev_muerte', 'se_recien', 'se_traiga'); }
  return charlar('se_traiga');
}
function firmarDuplicado() {
  if (!estado.notaPerfecta) { sonidos.tocar('tos'); return charlar('se_bultos'); }
  return enEscena(async () => {
    if (!estado.secretariaVista) { estado.secretariaVista = true; await charlar('se_espera', 'ev_muerte', 'se_recien'); }
    // Manny le deja el duplicado sobre el escritorio; ella toma la pluma del tintero, firma y él se lo lleva
    await hacer('entregar', { papel: 'duplicado', mitad: 'primera', contacto(p) { sonidos.tocar('papel_agarrar'); edificio.papel.poner('duplicado'); edificio.papel.rotation.set(0, Math.PI / 2, 0); caer([p.x, p.y, p.z], PAPEL_FIRMA.toArray(), .35, true); } });
    await firmar(); edificio.papel.poner('duplicado_firmado');
    await hacer('entregar', { contacto(p) { sonidos.tocar('papel_agarrar'); caer(PAPEL_FIRMA.toArray(), [p.x, p.y, p.z], .2, true).then(() => { edificio.papel.visible = false; }); } });
    quitar('duplicado'); yo().inv.push('duplicado_firmado'); estado.firmado = true; hud();
    await charlar('se_firma', 'ev_sello_tolva', 'se_escalera', 'ev_emergencia');
    // abajo: el sello sigue al rojo sobre la válvula
    await cambiar(); await decir('ti_sello_rojo');
  });
}
// ---- paso 7: el sello caliente ----
function colgarSello() {
  return enEscena(async () => {
    await hacer('alcanzar', { mitad: 'primera' }); sonar('chirrido'); await edificio.colgarSello(); sonar('clank');
    quitar('sello_rojo'); estado.selloColgado = true; hud(); await decir('ti_colgar');
    if (estado.firmado) await cambiar(); // arriba: Manny ya puede bajar
  });
}
// ---- paso 8: el cruce fallido ----
function bajarEscalera() {
  if (!estado.firmado) return mirar('ev_escalera_antes');
  if (!estado.selloColgado) return mirar('ev_escalera_ruido');
  return cruce();
}
const esperar = ms => new Promise(r => setTimeout(r, ms));
/** Pantalla negra que entra o sale. */
const fundido = negro => { $('negro').classList.toggle('on', negro); return esperar(750); };
let paseo = null, llevando = null; // `paseo`: camino que sigue un personaje en una escena; `llevando`: el papel que Manny lleva en la mano, al costado
/** Lleva a `q` por los `puntos`; con `mira`, al final gira en el lugar hasta quedar de frente a ese rumbo. */
const recorrer = (q, puntos, vel, mira) => new Promise(listo => { paseo = { q, puntos: puntos.map(p => new THREE.Vector3(...p)), vel, mira, listo }; });
function pasear(dt) {
  const s = paseo, p = s.q.pj.obj.position;
  if (!s.puntos.length) { if (Math.abs(girar(s.q, s.mira, dt, 7)) < .04) { paseo = null; s.listo(); } return 'idle'; }
  const d = s.puntos[0].clone().sub(p), l = d.length(), v = s.vel * dt;
  if (l <= v) { p.copy(s.puntos.shift()); if (!s.puntos.length && s.mira === undefined) { paseo = null; s.listo(); return 'idle'; } return 'walk'; }
  girar(s.q, Math.atan2(d.x, d.z), dt); p.addScaledVector(d, v / l); return 'walk';
}
/** Manny entra por la puerta de arriba, baja con el duplicado en la mano y lo apoya contra el sello que Glottis colgó del otro lado del ojo de buey.
 *  La puerta batiente no se mueve. Glottis no está: nunca están en el mismo plano. */
function cruce() {
  return enEscena(async () => {
    cine = true; hud();
    const q = quienes.evaristo; await fundido(true);
    q.sala = 'escalera'; q.pj.obj.position.set(6.45, 2.34, -4.75); q.rumbo = -Math.PI / 2; llevando = 'duplicado_firmado'; edificio.abrirArriba(); cortarA(elegir());
    await fundido(false); edificio.cerrarArriba().then(() => sonar('clank'));
    const lee = decir('ev_leyendo'); await recorrer(q, [[4.05, 0, -4.75], [3.06, 0, -4.6]], 1.25, 0); await lee; // al pie, de frente al sello
    llevando = null;
    await hacer('entregar', { papel: 'duplicado_firmado', giro: 1.45, hacia: new THREE.Vector3(3.05, 1.3, -4.25), contacto() {
      sonidos.tocar('sello_golpe'); sonidos.tocar('golpe_papel'); sonar('chispa'); edificio.chispaSello(); edificio.enMano.poner('duplicado_sellado'); quitar('duplicado_firmado'); q.inv.push('duplicado_sellado'); hud();
    } });
    hacer('pensar', { papel: 'duplicado_sellado' }); await decir('ev_eficiencia');
    // última toma: la ventanilla
    await fundido(true);
    q.sala = 'pasillo'; q.pj.obj.position.set(4.75, SALAS.pasillo.y, .1); q.rumbo = Math.PI; cortarA(elegir());
    await fundido(false);
    hacer('entregar', { papel: 'duplicado_sellado', libre: true }); await charlar('ev_final', 've_revisa');
    await esperar(900); await charlar('ve_siguiente_miedo'); quitar('duplicado_sellado'); await charlar('ev_deuda');
    estado.final = true; hud(); finDeCapitulo();
  });
}
function finDeCapitulo() {
  pausa = true; teclas.clear(); $('ptitulo').textContent = texto('fin_titulo');
  $('ptexto').replaceChildren(...texto('fin_texto').map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  $('seguir').textContent = tr('Seguir al capítulo 2', 'On to chapter 2'); $('salir').textContent = texto('menu');
  $('seguir').onclick = () => { location.href = 'video.html?v=cap1_cap2'; }; marcarProgreso(2);
  $('panel').hidden = false; $('seguir').focus();
}
let tostadas = 0;
function tostar() {
  const vez = tostadas++;
  return enEscena(async () => {
    const ultima = vez === 2;
    await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('palanca'); } });
    const listas = edificio.tostar(vez); setTimeout(() => { sonar(ultima ? 'resorte' : 'pop'); sonidos.tocar('tostada_quemada', .7); }, 1300);
    await listas;
    if (ultima) { setTimeout(() => { sonar('golpe_tolva'); sonar('clank'); hacer('susto', { libre: true }); }, 780); await edificio.tirarTostadora(); estado.tostadoraRota = true; }
    await decir(['ti_tostadora', 'ti_tostada2', 'ti_tostada3'][vez]);
  });
}
/** Ruidos chicos hechos con el sintetizador, para lo que no tiene sonido grabado (o mientras se carga). */
function sonar(cual) {
  const g0 = cual === 'tiro' ? 'clank' : cual; if (sonidos.tiene(g0)) return sonidos.tocar(g0);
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
  // ---- pasos 6 a 8 ----
  if (cual === 'agua') { for (let i = 0; i < 6; i++) tono('sine', 500 + Math.random() * 600, 1400 + Math.random() * 600, .07, .05, i * .09); ruido(.6, .25, 2500); }
  if (cual === 'chispa' || cual === 'quema') { ruido(1.2, .4, 8000); ruido(.3, .5, 3000); }
  // ---- la caldera cantando ----
  const zumbido = (fs, dur, v, tipo = 'sawtooth') => fs.forEach(f => tono(tipo, f, f * 1.003, dur, v));
  if (cual === 'desafina') { zumbido([440, 466], 1.6, .08); zumbido([220, 233], 1.6, .06, 'triangle'); }
  if (cual === 'nota') { zumbido([220, 440, 660, 880], 3.2, .09, 'sine'); zumbido([110], 3.2, .12, 'triangle'); ruido(2.5, .35, 5000, .3); }
}
/** Bloquea los controles mientras dura una acción. */
async function enEscena(f) { escena = true; hud(); try { await f(); } finally { escena = cine = false; hud(); } }
function entregar(id, ...ids) { if (id === 'formulario') sonidos.tocar('papel_mojado'); hacer('entregar', { papel: id, libre: true }); return charlar(...ids); }
let charla = 0;
/** El ventanillero rechaza el papel mojado. La primera vez, Manny se queda pensando dónde secarlo. */
function rechazo() { const primera = !estado.pideSeco; estado.pideSeco = true; hud(); return ['ve_mojado', 'ev_llueve', 've_clima', ...(primera ? ['ev_inicio2'] : [])]; }
function hablarVentanillero() {
  if (estado.firmado) return charlar('ve_firmado');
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
  escena = cine = true; hud(); const { x, z } = DUCTO;
  await decir('ev_rejilla1');
  let cayo;
  await hacer('agacharse', { papel: 'formulario', mitad: 'primera', contacto(p) { sonidos.tocar('papel_mojado'); cayo = caer([p.x, p.y, p.z], [x, 4.93, z], .55).then(() => { edificio.papel.visible = false; }); } });
  await cayo; estado.formularioCaido = true; quitar('formulario'); hud();
  hacer('susto'); await decir('ev_rejilla2'); await cambiar();
  sonidos.tocar('papel_cae'); await caer([x, 3.2, z], [x, .02, z], 1.6); sonidos.tocar('papel_aterriza');
  escena = cine = false; hud(); decir('ti_papel');
}
// ---- objetivo: qué hacer ahora ----
function objetivo() {
  const e = estado, manny = activo === 'evaristo';
  if (!e.formularioCaido) return e.pideSeco ? 'ob_secar' : 'ob_entregar';
  if (e.final) return 'ob_fin';
  if (!manny) return !e.fugaTapada ? 'ob_caldera' : !e.notaPerfecta ? 'ob_cantar' : 'ob_enfriar';
  if (e.notaPerfecta && !e.firmado) return 'ob_firma';
  return !e.tieneDuplicado ? 'ob_tramite' : 'ob_sello';
}

// ---- pistas: a los tres minutos sin avanzar, el personaje activo dice qué le falta ----
// Avanzar es cualquier cambio en el estado o en los bolsillos. El tiempo corre solo mientras se puede jugar (sin pausa, escenas ni diálogos).
const PISTA = 180; let sinAvanzar = 0, huella = '';
function pista() {
  const e = estado, inv = yo().inv;
  if (activo === 'evaristo') {
    if (!e.formularioCaido) return e.pideSeco ? 'ev_pista_secar' : 'ev_pista_entregar';
    if (!e.tieneDuplicado) return e.extravioAvisado ? 'ev_pista_archivador' : 'ev_pista_avisar';
    if (!e.selloTirado) return !e.sellosVistos ? 'ev_pista_sello' : !e.reglamentoLeido ? 'ev_pista_reglamento' : 'ev_pista_articulo';
    if (!e.firmado) return e.secretariaVista ? 'ev_pista_firma' : 'ev_pista_secretaria';
    return e.final ? null : 'ev_pista_escalera';
  }
  if (!e.fugaTapada) return e.papelRecogido ? 'ti_pista_fuga' : 'ti_pista_papel';
  if (!e.notaPerfecta) return !e.tolvaAceitada ? (e.tieneAceitera ? 'ti_pista_tolva' : 'ti_pista_aceitera') : e.selloEnPiso ? 'ti_pista_sello_piso' : !e.selloEnValvula ? 'ti_pista_valvula' : !e.aire ? 'ti_pista_aire' : 'ti_pista_cantar';
  if (inv.includes('sello_rojo')) return 'ti_pista_colgar';
  if (inv.includes('trapo_humedo')) return 'ti_pista_sacar';
  return inv.includes('trapo') ? 'ti_pista_mojar' : e.selloColgado ? null : 'ti_pista_trapo';
}
function vigilar(dt) {
  const h = JSON.stringify(estado) + activo + yo().inv; if (h !== huella) { huella = h; sinAvanzar = 0; return; }
  if (!libre() || hablante() || camino || gesto) return;
  if ((sinAvanzar += dt) < PISTA) return; sinAvanzar = 0; const id = pista(); if (id) mirar(id);
}

// ---- mouse: apuntar y usar ----
const ALCANCE = 1.9, rayo = new THREE.Raycaster(), raton = { x: 0, y: 0, dentro: false };
/** Si desde donde está alcanza el punto. Lo que solo se mira se alcanza desde cualquier lado. */
const alcanzable = q => { const p = yo().pj.obj.position; return (q.cursor === 'mirar' && !q.frente) || Math.hypot(q.x - p.x, q.z - p.z) < (q.alcance ?? ALCANCE) + .3; };
const zonas = PUNTOS.map(q => { const [w, h, d, x, y, z] = q.zona, o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); o.position.set(x, y, z); o.visible = false; o.userData.punto = q; scene.add(o); return o; });
let apuntado = null, enMano = null, ultimoCursor = '';
const libre = () => !pausa && !escena && !viaje && $('mochila').hidden && $('opciones').hidden;
function apuntar() {
  apuntado = null;
  if (raton.dentro && libre()) {
    rayo.setFromCamera(new THREE.Vector2(raton.x / innerWidth * 2 - 1, 1 - raton.y / innerHeight * 2), camera);
    apuntado = rayo.intersectObjects(zonas).map(i => i.object.userData.punto).find(q => q.sala === yo().sala && (!q.si || q.si())) ?? null;
  }
  const c = cursor(enMano ?? apuntado?.cursor ?? 'flecha'); if (c !== ultimoCursor) renderer.domElement.style.cursor = ultimoCursor = c;
  const e = $('etiqueta'); e.hidden = !apuntado; if (!apuntado) return;
  const nombre = texto(apuntado.id); e.textContent = enMano ? `${texto('usar')} ${texto(enMano)} → ${nombre}` : nombre;
  e.style.left = Math.min(raton.x + 26, innerWidth - e.offsetWidth - 12) + 'px'; e.style.top = Math.min(raton.y + 22, innerHeight - e.offsetHeight - 12) + 'px';
}
const seguir = e => { raton.x = e.clientX; raton.y = e.clientY; raton.dentro = true; };
renderer.domElement.addEventListener('pointermove', seguir);
renderer.domElement.addEventListener('pointerleave', () => { raton.dentro = false; });
renderer.domElement.addEventListener('click', e => {
  audio ??= new AudioContext(); seguir(e); apuntar(); if (!apuntado) return;
  const q = apuntado, llevaba = enMano, hacerlo = llevaba ? q.con?.[llevaba] : () => q.usar(); enMano = null;
  if (!hacerlo) { hud(); sonidos.tocar('objeto_no'); mirar(activo === 'evaristo' ? 'ev_no' : 'ti_no'); return; }
  // camina hasta ahí desde donde esté; si algo lo frena antes de llegar, lo dice
  callar(); enEscena(() => acercarse(q)).then(() => alcanzable(q) ? hacerlo() : mirar(activo === 'evaristo' ? 'ev_lejos' : 'ti_lejos'));
});
addEventListener('contextmenu', e => { e.preventDefault(); enMano = null; hud(); }); // clic derecho: guardar lo que hay en la mano

// ---- inventario ----
function abrirInventario() {
  teclas.clear(); enMano = null; $('mtitulo').textContent = texto('bolsillos').replace('{}', texto(activo)); $('mdetalle').textContent = texto(yo().inv.length ? 'elegir' : 'vacio');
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
  $('aviso').hidden = !quienes[otro()].aviso || !!viaje; document.body.classList.toggle('cine', cine);
}

// ---- panel de pausa ----
function abrirPanel() {
  pausa = true; teclas.clear(); $('ptitulo').textContent = texto('titulo');
  $('ptexto').replaceChildren(...[...texto('intro'), `${texto('objetivo')}: ${texto(objetivo())}`, texto('intro_teclas'), texto('teclas')].map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  $('seguir').textContent = texto('seguir'); $('salir').textContent = texto('menu');
  $('seguir').onclick = () => { $('panel').hidden = true; pausa = false; reloj.update(); };
  $('panel').hidden = false; $('seguir').focus();
}
$('salir').onclick = () => { location.href = 'index.html'; };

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
  if (paseo?.q === q) quiere = pasear(dt);
  else if (camino) quiere = caminar(dt);
  else if (gesto && !(gesto.libre && (x || z))) { quiere = gesto.clip; gesticular(dt); }
  else if (x || z) {
    if (gesto) soltarGesto();
    // mientras se mantiene la tecla, los ejes no cambian aunque corte la cámara
    if (!ejes) { camera.getWorldDirection(fw); fw.y = 0; ejes = fw.normalize().clone(); }
    mv.copy(ejes).multiplyScalar(z); mv.x += -ejes.z * x; mv.z += ejes.x * x;
    const d = girar(q, Math.atan2(mv.x, mv.z), dt);
    quiere = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 'run' : 'walk';
    const v = pj.vel[quiere] * Math.max(0, Math.cos(d)) * dt, p = pj.obj.position, ax = p.x, az = p.z;
    avanzar(SALAS[q.sala], p, Math.sin(q.rumbo) * v, Math.cos(q.rumbo) * v, CUERPO[activo]);
    if (Math.hypot(p.x - ax, p.z - az) < v * .15 && Math.abs(d) < .3) quiere = 'idle';
  } else ejes = null;
  pj.animar(quiere);
}
const PUESTO = { x: 4.75, y: 5, z: -1.14 }; ventanillero.obj.position.copy(PUESTO);
// la secretaria, de pie detrás de su escritorio, mirando al pasillo
const ESCRITORIO = { x: -6.62, y: 5, z: .42 }; secretaria.obj.position.copy(ESCRITORIO); secretaria.obj.rotation.y = Math.PI / 2;
// la firma: dónde queda el duplicado sobre el escritorio, y la pluma mientras ella la tiene en la mano
const PAPEL_FIRMA = new THREE.Vector3(-6.12, 5.808, .5), punta = new THREE.Vector3(), manoSec = new THREE.Vector3();
let firma = null;
const firmar = () => new Promise(listo => { firma = { t: 0, sono: false, listo }; });
/** Mira a Manny cuando se acerca; habla con el cuerpo; al firmar estira el brazo, toma la pluma del tintero, firma sobre el papel y la devuelve. */
function despachar(dt) {
  const p = quienes.evaristo.pj.obj.position, cerca = !firma && activo === 'evaristo' && estado.notaPerfecta && Math.hypot(p.x - ESCRITORIO.x, p.z - ESCRITORIO.z) < 3;
  const a = Math.PI / 2 + (cerca ? THREE.MathUtils.clamp(Math.atan2(p.x - ESCRITORIO.x, p.z - ESCRITORIO.z) - Math.PI / 2, -.7, .7) : 0); secretaria.obj.rotation.y += (a - secretaria.obj.rotation.y) * (1 - Math.exp(-3 * dt));
  const f = firma, t = f ? f.t += dt : 0, S = THREE.MathUtils.smoothstep;
  // el brazo, quieto a mitad de 'entregar' (la mano a la altura del escritorio); mientras escribe, va y viene un poco
  if (f) secretaria.posar('entregar', .125 * S(t, 0, .45) * (1 - S(t, 2.6, 3)) + (t > .9 && t < 2.3 ? .01 * Math.sin(t * 23) : 0));
  else secretaria.animar(hablante() === 'secretaria' ? 'hablar' : 'idle');
  secretaria.obj.visible = !edificio.humoCerrado; secretaria.actualizar(dt); fumar(dt, !!f || hablante() === 'secretaria'); if (!f) return;
  // la punta: del tintero al papel, garabatos de izquierda a derecha y de vuelta al tintero
  const linea = (k, v) => v.copy(PAPEL_FIRMA).add(new THREE.Vector3(.06, .004, -.09 + .18 * k));
  if (t < .45 || t >= 2.6) edificio.sostenerPluma(null);
  else {
    if (t < .8) linea(0, punta).sub(edificio.tintero).multiplyScalar(S(t, .45, .8)).add(edificio.tintero);
    else if (t < 2.3) { linea((t - .8) / 1.5, punta); punta.x += .014 * Math.sin(t * 31); punta.y += .006 * Math.max(0, Math.sin(t * 11)); if (!f.sono) { f.sono = true; sonidos.tocar('firma_pluma'); } }
    else linea(1, punta).lerp(edificio.tintero, S(t, 2.3, 2.6));
    edificio.sostenerPluma(punta, secretaria.mano(manoSec));
  }
  if (t >= 3) { firma = null; f.listo(); }
}
/** Fuma con la mano izquierda (la derecha firma): cada tanto lleva la boquilla al pico, aspira, la baja y suelta el humo. Si habla o firma (`ocupada`), la deja en alto al costado. */
let tFuma = 0, sube = 0, solto = true; const PICO = { alto: -.03, frente: .185 }, vF = new THREE.Vector3(), vI = new THREE.Vector3(), vD = new THREE.Vector3(), vDedos = new THREE.Vector3(), vM = new THREE.Vector3(), pico = new THREE.Vector3(), EJE = new THREE.Vector3(0, 1, 0);
function fumar(dt, ocupada) {
  if (!secretaria.obj.visible) return; const S = THREE.MathUtils.smoothstep, o = secretaria.obj, r = o.rotation.y; tFuma = ocupada && (tFuma < 1.2 || tFuma > 3.6) ? 0 : (tFuma + dt) % 9;
  sube += ((ocupada ? 0 : S(tFuma, .4, 1.4) * (1 - S(tFuma, 2.5, 3.4))) - sube) * (1 - Math.exp(-14 * dt)); vF.set(Math.sin(r), 0, Math.cos(r)); vI.set(Math.cos(r), 0, -Math.sin(r));
  o.updateWorldMatrix(true, true); o.getObjectByName('head').getWorldPosition(pico); pico.addScaledVector(vF, PICO.frente).y += PICO.alto;
  const mezcla = (v, a, b) => v.set(0, 0, 0).addScaledVector(vF, a[0] + (b[0] - a[0]) * sube).addScaledVector(vI, a[1] + (b[1] - a[1]) * sube).addScaledVector(EJE, a[2] + (b[2] - a[2]) * sube).normalize(); // [frente, izquierda, arriba], de la pose de descanso a la del pico
  mezcla(vD, [.55, .25, .8], [.9, .42, .12]); mezcla(vDedos, [.35, .1, .93], [-.1, -.45, .85]);
  vM.copy(o.position).addScaledVector(vF, .3).addScaledVector(vI, .36).y += 1.36; vM.lerp(pico.clone().addScaledVector(vD, .085), sube); // por dónde la agarra
  acomodar(secretaria, { manos: [vM.clone().addScaledVector(vDedos, -.09)], dedos: [vM.clone().add(vDedos)] }); o.getObjectByName('handL').localToWorld(vM.set(0, .09, 0));
  edificio.sostenerCigarrillo(vM.addScaledVector(vD, -.085), vD, S(tFuma, 1.4, 1.8) * (1 - S(tFuma, 2.2, 2.6)) * sube);
  if (tFuma > 3.5 && !solto) { solto = true; edificio.exhalar(pico.addScaledVector(vF, .05), vF.clone().addScaledVector(vI, .7).addScaledVector(EJE, .1)); } if (tFuma > 1.5 && tFuma < 3) solto = false;
}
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
  mover(dt); atender(dt); despachar(dt); vigilar(dt);
  if (llevando) { const h = edificio.enMano, q = quienes.evaristo; q.pj.mano(mano); h.poner(llevando); h.visible = true; h.position.copy(mano); h.rotation.set(0, q.rumbo, Math.PI / 2); /* de canto, pegado a la pierna */ } for (const q of Object.values(quienes)) { q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt); if (gesto?.hacia && gesto.q === q) q.pj.estirar(gesto.hacia, Math.sin(Math.PI * Math.min(1, gesto.t / gesto.dur))); } moverBocas(dt, t);
  const p = yo().pj.obj.position, cerca = (x, z, r) => Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / r);
  sonidos.actualizar(viaje ? null : yo().sala, { caldera: cerca(-3.5, -1.5, 6), rejilla: cerca(DUCTO.x, DUCTO.z, 4), reloj: cerca(2.35, -1.56, 5) }); sonidos.pisar(activo, yo().pj.actual, dt);
  if (!viaje && edificio.gotas.agua && yo().sala === 'pasillo') sonidos.tocar('gota_agua', cerca(GOTERA.x, GOTERA.z, 5)); if (!viaje && edificio.gotas.aceite && yo().sala === 'taller') sonidos.tocar('gota_aceite', cerca(-.95, -2, 5));
  if (caida) {
    const c = caida; c.t = Math.min(1, c.t + dt / c.seg); edificio.papel.position.set(...c.desde).lerp(new THREE.Vector3(...c.hasta), c.t);
    if (!c.liso) { edificio.papel.position.x += Math.sin(c.t * 12) * .18 * (1 - c.t); edificio.papel.rotation.z = Math.sin(c.t * 12) * .5 * (1 - c.t); }
    if (c.t === 1) { caida = null; c.listo(); }
  }
  edificio.actualizar(t, camera); if (viaje) viajar(dt); else { const c = toma ?? elegir(); if (c !== cam) cortarA(c); }
}
// Antes del primer dibujo, con los dos protagonistas a la vista para que entren los dos: los shaders se compilan en paralelo y las texturas suben de a una, cediendo el hilo entre medio. Hechos dentro del primer render, congelaban el video unos segundos.
cortarA(elegir()); await renderer.compileAsync(scene, camera);
{ const texturas = new Set(); scene.traverse(o => { for (const m of [o.material ?? []].flat()) for (const v of Object.values(m)) if (v?.isTexture) texturas.add(v); });
  for (const t of texturas) { renderer.initTexture(t); await new Promise(r => setTimeout(r)); } }
mostrar(); cortarA(elegir()); hud(); renderer.render(scene, camera); $('cargando').hidden = true;
await finDelVideo; musica = crearMusica('audio/capitulo1.mp3', () => {}, .4);
let atenuada = false; const sonidos = crearSonidos();
renderer.setAnimationLoop(() => { reloj.update(); apuntar(); if (!!hablante() !== atenuada) { atenuada = !atenuada; musica?.atenuar(atenuada ? BAJO_VOZ : 1); } /* la música baja mientras alguien habla */ if (!pausa) paso(Math.min(reloj.getDelta(), .1), reloj.getElapsed()); renderer.render(scene, camera); });
pausa = false; reloj.update(); decir('ev_inicio'); // el video ya contó todo: se empieza jugando
if (import.meta.env.DEV) window.__cap1 = { estado, musica, secretaria, scene, camera, renderer, THREE, edificio, enMano(x) { enMano = x; }, pantalla(id) { const [, , , x, y, z] = PUNTOS.find(q => q.id === id).zona, v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, quienes, ir(quien, x, z) { activo = quien; mostrar(); const p = yo().pj.obj.position; if (x !== undefined) p.set(x, p.y, z); cortarA(elegir()); hud(); }, get gesto() { return gesto?.clip; }, get activo() { return activo; }, get viajando() { return !!viaje; }, get escena() { return escena; }, cruce, firmarDuplicado, finDeCapitulo, pista, adelantarPista() { sinAvanzar = PISTA; } };
