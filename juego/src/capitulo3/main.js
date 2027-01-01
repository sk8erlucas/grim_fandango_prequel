import { abierto, marcarProgreso } from '../completo.js';
import * as THREE from 'three';
import { cursor } from '../capitulo1/iconos.js';
import { cuidarFluidez, repartirSombras } from '../rendimiento.js';
import { cargarPapeles, imagen, papel } from './papeles.js';
import { precargarBolsillos } from '../precarga.js';
import { ponerPelicula } from '../pelicula.js';
import { crearMusica, BAJO_VOZ } from '../musica.js';
import { crearEscenario, SALAS, TOMAS, MESA, MEZCLAS, RUEDAS, RADIO, camaraEn, choca, suelo } from './escenario.js';
import { EVARISTO, TIZON, MALLAS, cargarPersonaje } from '../personajes.js';
import { apertura, callar, decir, hablante, saltar, texto } from './dialogos.js';
import { crearSonidos } from './sonidos.js';
import { acomodar } from '../postura.js';
import { CUERPO, avanzar, camino as trazar } from '../paso.js';
import { tr } from '../idioma.js';
document.getElementById('cargando').textContent = tr('Cargando…', 'Loading…'); document.title = tr(document.title, 'The Prequel · Chapter 3');
// Capítulo 3. Mismas reglas que el 2. Lo nuevo: la calle está en pendiente (`suelo`), lo que pasa arriba baja, y se cambia de personaje con Tab desde el paso 3.
// La partida se guarda sola después de cada acción.
const $ = id => document.getElementById(id), PRUEBA = import.meta.env.DEV && new URLSearchParams(location.search).has('prueba');
document.fonts.load('400 128px Limelight'); await Promise.all([precargarBolsillos(), cargarPapeles(), document.fonts.ready]);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; document.body.prepend(renderer.domElement); ponerPelicula(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .05, 80), esc = await crearEscenario(scene, renderer);
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }; addEventListener('resize', resize); resize();
const sonidos = crearSonidos(), sonar = (n, v) => sonidos.sonar(n, v), espera = s => esc.espera(s); esc.alTronar = n => { if (['calle', 'chatarra', 'muelle'].includes(esc.sala)) sonar(n, n === 'rayo' ? .45 : .7); };

// ---- estado del capítulo ----
const NUEVO = () => ({ empezado: false, libroLeido: false, depositoAbierto: false, depositoVisto: false, cintaEncendida: false, enBalanza: null, pesos: { azul: 41, verde: 38, roja: 41, gris: 41 }, cajaRoja: false, cambioLibre: false,
  tieneAzul: false, tieneRojo: false, tieneAmarillo: false, tieneNaranja: false, tieneVioleta: false, celofanes: [], tieneFarol: false, taxiEnCallejon: false, apagados: [false, false], nivelSombra: 0, sombraVista: false, olmedoVisto: false, barreraAbierta: false, tieneTabla: false, tablaPuesta: false, tieneJabon: false, jabonPuesto: false, cajaAtada: false,
  llego: false, pilas: { pila: ['chasis', 'heladera', 'banera'], patio: [], plataforma: [], cano: [] }, movidas: 0, chasisListo: false, tieneRuedas: false, ruedas: { dd: null, td: null, di: null, ti: null }, pruebas: 0, ruedasListas: false, carburadorPuesto: false, cablePuesto: false, telefonoCortado: false, motorVerde: false,
  frenoPedido: false, baulAceitado: false, baulAbierto: false, tieneFreno: false, frenoPuesto: false, taxiSeFue: false, baneraLlena: false, calzasSueltas: false, autoListo: false, terminado: false });
const estado = NUEVO();
const CLAVE = 'capitulo3', FICHAS = { florian: 'Florián', tuerca: 'Doña Tuerca', taxista: 'Taxista', olmedo: 'Juez Olmedo', marinero: 'Marinero' };
const [pjM, pjG, ...pjs] = await Promise.all([EVARISTO, TIZON, ...Object.entries(FICHAS).map(([archivo, nombre]) => ({ nombre, archivo, malla: MALLAS[archivo] }))].map(f => cargarPersonaje(f, scene)));
const BOLSILLOS = { evaristo: ['ramo', 'corbata'], tizon: ['carburador', 'baston', 'aceitera', 'tuerca_suerte'] };
const quienes = { evaristo: { pj: pjM, sala: 'calle', inv: [], rumbo: Math.PI, aviso: false }, tizon: { pj: pjG, sala: 'chatarra', inv: [...BOLSILLOS.tizon], rumbo: 0, aviso: false } };
const npc = Object.fromEntries(Object.keys(FICHAS).map((k, i) => [k, { pj: pjs[i], sala: null, rumbo: 0, clip: 'idle', habla: 'hablar', ruta: null }]));
let activo = 'evaristo', escena = false, pausa = true, detalle = null, toma = null, viajando = false, cortina = false, gancho = null;
const yo = () => quienes[activo], otro = () => (activo === 'evaristo' ? 'tizon' : 'evaristo'), libreParaCambiar = () => estado.cambioLibre && !estado.terminado;
const poner = (q, sala, x, z, rumbo, y = 0) => { q.sala = sala; q.alza = y; if (sala) { esc.g[sala].add(q.pj.obj); q.pj.obj.position.set(x, y + suelo(sala, x), z); } if (rumbo !== undefined) q.rumbo = rumbo; q.pj.obj.visible = !!sala; };
/** Regla de la historia: los dos protagonistas nunca se ven a la vez. En los primeros planos y en las escenas ajenas no se ve a ninguno. */
const vista = () => toma?.[0] ?? detalle?.[0] ?? yo().sala;
/** Qué juego de luces corresponde a un lugar: en la calle y en la chatarrería hay uno por cámara. */
const luzDe = (sala, x) => Math.max(0, SALAS[sala].camaras.findIndex(c => x >= c.x[0] && x < c.x[1]));
function mostrar() { const v = vista(), t = toma ?? detalle; for (const k in quienes) quienes[k].pj.obj.visible = k === activo && (toma || !detalle) && !(toma && toma.sin) && quienes[k].sala === v; for (const k in npc) npc[k].pj.obj.visible = !!npc[k].sala; esc.ver(v, t ? luzDe(v, t[2][0]) : Math.max(0, SALAS[v].camaras.indexOf(cam))); esc.mesa(!toma && detalle?.nombre === 'ruedas', estado); document.body.classList.toggle('cine', cortina || estado.terminado || (escena && !!toma)); }

// ---- cámaras ----
const mira = new THREE.Vector3(); let cam = null;
const TOMA = (n, sin = false) => Object.assign([...TOMAS[n]], { nombre: n, sin });
function cortarA(sala, pos, m) { const [ox, oy] = SALAS[sala].o; camera.position.set(pos[0] + ox, pos[1] + oy, pos[2]); mira.set(m[0] + ox, m[1] + oy, m[2]); camera.lookAt(mira); }
function encuadrar() { const t = toma ?? detalle; if (t) { if (cam !== t) { cam = t; mostrar(); cortarA(...t); } return; } const c = camaraEn(yo().sala, yo().pj.obj.position, cam); if (c !== cam) { cam = c; mostrar(); cortarA(yo().sala, c.pos, c.mira); } }
/** Pone una toma. `sin`: sin protagonistas. Con null vuelve a la cámara del ambiente. */
const plano = (n, sin) => { toma = n ? TOMA(n, sin) : null; cam = null; encuadrar(); hud(); };
const telon = async (si, seg = .35) => { $('telon').style.transitionDuration = seg + 's'; $('telon').classList.toggle('baja', si); await espera(seg); };
const humo = async (cuanto, seg = .4) => { document.body.classList.toggle('niebla', cuanto > .3); $('humo').style.transitionDuration = seg + 's'; $('humo').style.opacity = cuanto; await espera(seg); };
/** Cambia de personaje: la cámara sube o baja por la calle. */
async function cambiar() {
  if (viajando) return; viajando = true; callar(); soltarGesto(); enMano = null; soltarCarga(); detalle = null; toma = null; yo().pj.animar('idle'); sonar('viaje_conducto'); hud(); const s = activo === 'evaristo' ? -1 : 1, p0 = camera.position.clone(), m0 = mira.clone();
  const fin = telon(true, .5); await esc.animar(.5, k => { camera.position.set(p0.x + s * 2.6 * k * k, p0.y - s * .5 * k * k, p0.z); camera.lookAt(m0.x + s * 2.6 * k * k, m0.y - s * .5 * k * k, m0.z); }); await fin; activo = otro(); yo().aviso = false; cam = null; encuadrar(); hud();
  const p1 = camera.position.clone(), m1 = mira.clone(), sale = telon(false, .55); await esc.animar(.7, k => { const q = (1 - k) ** 3 * -s * 2.2; camera.position.set(p1.x + q, p1.y, p1.z); camera.lookAt(m1.x + q, m1.y, m1.z); }); await sale; viajando = false; hud();
}
function avisar(quien) { if (quien === activo) return; quienes[quien].aviso = true; hud(); sonar('clank'); }
/** Pasa a otro ambiente por una puerta. */
async function pasar(sala, x, z, rumbo) { sonar('puerta'); await telon(true, .28); poner(yo(), sala, x, z, rumbo); detalle = null; toma = null; cam = null; encuadrar(); hud(); await telon(false, .28); }

// ---- gestos y caminata ----
let gesto = null, camino = null; const mano = new THREE.Vector3();
const girar = (q, a, dt, r = 11) => { const d = Math.atan2(Math.sin(a - q.rumbo), Math.cos(a - q.rumbo)); q.rumbo += d * (1 - Math.exp(-r * dt)); return d; };
/** Camino sin atravesar muebles (ver paso.js). */
function ruta(q, x, z) { const s = SALAS[q.sala], p = q.pj.obj.position; return trazar(s, p, x, z, CUERPO[q === quienes.tizon ? 'tizon' : 'evaristo']) ?? [[p.x, s.z[1] - .3], [x, s.z[1] - .3], [x, z]]; }
function acercarse(p) { soltarGesto(); teclas.clear(); const q = yo(); return new Promise(listo => { camino = { q, pasos: p.quieto ? [[q.pj.obj.position.x, q.pj.obj.position.z]] : ruta(q, p.x, p.z), haciaX: p.haciaX ?? p.zona[3], haciaZ: p.haciaZ ?? p.zona[5], t: 0, listo }; }); }
function hacer(clip, { papel: pa, mitad, contacto, libre } = {}) { soltarGesto(); if (pa) esc.enMano.poner(pa); return new Promise(listo => { gesto = { q: yo(), clip, papel: pa, mitad, contacto, libre, t: 0, dur: yo().pj.duracion(clip), listo }; }); }
function soltarGesto() { const g = gesto; gesto = null; esc.enMano.visible = false; g?.listo(); }
function gesticular(dt) { const g = gesto; g.t += dt; const k = g.t / g.dur, antes = k < .5, h = esc.enMano; g.q.pj.mano(mano); h.visible = !!g.papel && g.q.pj.obj.visible && k > .1 && k < .92 && (g.mitad === 'primera' ? antes : g.mitad === 'segunda' ? !antes : true); h.position.copy(mano); h.rotation.set(0, g.q.rumbo, 0); h.position.x += Math.sin(g.q.rumbo) * .07; h.position.z += Math.cos(g.q.rumbo) * .07; if (!antes && g.contacto) { const f = g.contacto; g.contacto = null; f(); } if (k >= 1 && gesto === g) soltarGesto(); }
function caminar(dt) {
  const c = camino, { q } = c, p = q.pj.obj.position; c.t += dt; if (c.pasos.length > 1 && Math.hypot(c.pasos[0][0] - p.x, c.pasos[0][1] - p.z) < .05) c.pasos.shift(); const dx = c.pasos[0][0] - p.x, dz = c.pasos[0][1] - p.z, falta = Math.hypot(dx, dz);
  if (falta > .04 && c.t < 9 && !c.quieto) { const d = girar(q, Math.atan2(dx, dz), dt), v = Math.min(falta, q.pj.vel.walk * Math.max(0, Math.cos(d)) * dt), ax = p.x, az = p.z; avanzar(SALAS[q.sala], p, dx / falta * v, dz / falta * v); if (Math.abs(d) < .5 && Math.hypot(p.x - ax, p.z - az) < v * .3) c.trabado = (c.trabado ?? 0) + dt; if (c.trabado > .25) c.quieto = true; return 'walk'; }
  const d = girar(q, Math.atan2(c.haciaX - p.x, c.haciaZ - p.z), dt); c.giro = (c.giro ?? 0) + dt; if (Math.abs(d) < .05 || c.giro > .8) { camino = null; c.listo(); } return 'idle';
}
/** Un secundario camina por los puntos dados, a paso normal o corriendo. */
const andar = (k, pasos, { corre = false, rumbo } = {}) => new Promise(listo => { npc[k].ruta = { pasos: pasos.map(p => [...p]), corre, rumbo, listo }; });
function moverNpc(k, dt) {
  const q = npc[k]; if (!q.sala || q.quieto) return; const p = q.pj.obj.position, r = q.ruta; let clip = q.clip;
  if (r) { const [x, z] = r.pasos[0], dx = x - p.x, dz = z - p.z, f = Math.hypot(dx, dz); if (f < .05) { r.pasos.shift(); if (!r.pasos.length) { q.ruta = null; if (r.rumbo !== undefined) q.meta = r.rumbo; r.listo(); } } else { const d = girar(q, Math.atan2(dx, dz), dt, 9), v = Math.min(f, q.pj.vel[r.corre ? 'run' : 'walk'] * (r.corre ? .8 : .8) * Math.max(.1, Math.cos(d)) * dt); p.x += dx / f * v; p.z += dz / f * v; } clip = r.corre ? 'run' : 'walk'; q.meta = undefined; }
  else if (q.meta !== undefined && Math.abs(girar(q, q.meta, dt, 6)) < .01) q.meta = undefined;
  if (!r && hablante() === k && q.clip !== 'toser') clip = q.habla; q.pj.animar(q.gesto ?? clip); q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt);
}
async function gestoNpc(k, clip, seg) { npc[k].gesto = clip; await espera(seg ?? npc[k].pj.duracion(clip)); npc[k].gesto = null; }

// ---- dónde está cada uno según el estado (al cargar y al terminar cada escena) ----
const parar = (k, sala, x, z, r, y) => { poner(npc[k], sala, x, z, r, y); Object.assign(npc[k], { clip: 'idle', habla: 'hablar', ruta: null, meta: undefined }); };
function colocar() {
  const e = estado; for (const k in npc) { npc[k].sala = null; npc[k].gesto = null; }
  if (e.depositoAbierto) parar('florian', 'deposito', -1.0, -.72, .1); parar('tuerca', 'chatarra', -8.0, -2.12, .15, .16); npc.tuerca.clip = 'limpiar'; parar('olmedo', 'calle', 6.75, -1.27, 0, .22); if (e.taxiEnCallejon && !e.taxiSeFue) parar('taxista', 'chatarra', -5.4, .2, -1.4);
  esc.aplicar(e); mostrar();
}

// ---- interacciones ----
const quitar = (...cosas) => { for (const o of cosas) for (const k in quienes) { const i = quienes[k].inv.indexOf(o); if (i >= 0) quienes[k].inv.splice(i, 1); } }, dar = (...o) => { yo().inv.push(...o); hud(); };
const mirar = (...ids) => decir(...ids);
let fondo = 1; /* cuánta música de fondo */ const temita = (n, v) => (musica?.estado().si ? sonidos.tema(n, v) : () => {}); let conversando = false; const charlar = async (...ids) => { conversando = true; try { await decir(...ids); } finally { conversando = false; } };
/** Muestra un papel grande para leerlo. */
let cerrarLectura = null; function leer(id, ...ids) { const c = document.createElement('canvas'), o = papel(id); c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); $('hoja').replaceChildren(c); $('lectura').hidden = false; sonar('papel'); hud(); decir(...ids); return new Promise(l => { cerrarLectura = () => { cerrarLectura = null; $('lectura').hidden = true; callar(); sonar('papel'); hud(); l(); }; }); }
$('lectura').onclick = () => cerrarLectura?.();
/** Bloquea los controles mientras dura una acción, y guarda la partida al terminar. */
let nivel = 0; async function enEscena(f) { nivel++; escena = true; hud(); try { return await f(); } finally { if (!--nivel) { escena = false; guardar(); } hud(); } }
const tomar = (id, frase, al) => enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto: al }); await decir(frase); });
const abrirDetalle = n => { soltarGesto(); detalle = TOMA(n); cam = null; encuadrar(); hud(); };
function cerrarDetalle() { if (!detalle || escena) return; detalle = null; arrastre = null; enMano = null; cam = null; encuadrar(); hud(); }

const tiene = o => yo().inv.includes(o), GRANDES = ['rueda_avion', 'rueda_carretilla'], CELOFANES = ['azul', 'rojo', 'amarillo', 'naranja', 'violeta'], CAJAS = ['azul', 'verde', 'roja', 'gris'], LX = { azul: 1.0, verde: 1.95, roja: 2.9, gris: 3.85 };
const abrirCon = (n, ...objetos) => Object.fromEntries(objetos.map(o => [o, () => { abrirDetalle(n); enMano = o; hud(); }]));

const PUNTOS = [
  // ======== calle de los faroles (Manny). Las alturas se miden desde el piso de cada lugar ========
  { id: 'p_arriba', sala: 'calle', cursor: 'mirar', x: -9.1, z: .8, zona: [.3, 3, 3, -11, 1.6, 1], alcance: 3, usar: () => mirar('c3_ma_arriba') },
  { id: 'p_deposito', sala: 'calle', x: -7.45, z: -.75, zona: [1.05, 2.3, .2, -7.45, 1.15, -1.5], usar: llamarPuerta, con: { ramo: llamarPuerta } },
  { id: 'p_cartel', sala: 'calle', cursor: 'mirar', x: -5.2, z: -.3, zona: [.86, .56, .12, -5.2, 1.98, -.8], usar: () => mirar('c3_ma_cartel') },
  { id: 'p_farol', sala: 'calle', x: -4.95, z: -.35, zona: [.3, .5, .3, -4.92, 1.28, -.86], si: () => !estado.tieneFarol, usar: usarFarol, con: Object.fromEntries(CELOFANES.map(c => [`papel_${c}`, () => { if (!estado.motorVerde) return usarFarol(); abrirDetalle('farol'); ponerCelofan(c, true); }])) },
  { id: 'p_calle', sala: 'calle', x: -4.0, z: .5, haciaZ: 2, zona: [2.6, .06, .7, -3.6, .03, 1.1], si: () => estado.motorVerde && !estado.taxiEnCallejon, usar: () => enEscena(async () => { plano('parada'); hacer('saludar'); await espera(.5); await pasaTaxi(); plano(null); await decir('c3_ma_brazos'); }) },
  { id: 'p_librito', sala: 'calle', cursor: 'mirar', x: -2.65, z: -.25, zona: [.34, .22, .36, -2.65, .87, -1.28], alcance: 2.4, usar() { estado.libroLeido = true; return leer('librito', 'c3_ma_librito'); } },
  ...[['violeta', -3.01, 'tieneVioleta'], ['azul', -2.89, 'tieneAzul'], ['rojo', -2.77, 'tieneRojo'], ['amarillo', -2.65, 'tieneAmarillo'], ['naranja', -2.53, 'tieneNaranja']].map(([c, x, t]) => ({ id: `p_rollo_${c}`, sala: 'calle', x: -2.8, z: -.25, zona: [.11, .46, .2, x, 1.05, -1.28], alcance: 2.4, si: () => !estado[t] && !estado.taxiEnCallejon, usar: () => tomar(`papel_${c}`, `c3_ma_rollo_${c}`, () => { sonar('papel'); estado[t] = true; dar(`papel_${c}`); }) })),
  { id: 'p_tabla', sala: 'calle', x: -2.05, z: -.25, zona: [.4, 1.05, .2, -2.23, .55, -1.42], alcance: 2.4, si: () => !estado.tieneTabla, usar: () => tomar('tabla', 'c3_ma_tabla', () => { sonar('trapo'); esc.E.tablaCarrito.visible = false; estado.tieneTabla = true; dar('tabla'); }) },
  { id: 'p_carrito', sala: 'calle', cursor: 'mirar', x: -3.5, z: -.25, zona: [1.6, .74, .7, -3.45, .37, -1.1], alcance: 2.4, usar: () => mirar('c3_ma_carrito') },
  { id: 'p_cabina', sala: 'calle', x: -.05, z: -.2, zona: [1, 2.3, 1, -.05, 1.15, -1.1], alcance: 2.4, usar: () => enEscena(async () => { await hacer('alcanzar', { contacto() { sonar(estado.telefonoCortado ? 'muertoTel' : 'telefono'); } }); if (estado.telefonoCortado) return decir('c3_ma_muerto'); await decir('c3_ma_espera'); if (estado.cajaRoja) avisar('tizon'); }) },
  ...[[1, 1.45], [2, 5.35]].map(([n, x]) => ({ id: `p_farola${n}`, sala: 'calle', x: x + (n === 1 ? .35 : -.35), z: -.35, zona: [.4, 3.2, .4, x, 1.6, -.82], alcance: 2.4, usar: () => !estado.taxiEnCallejon ? mirar('c3_ma_farola_no') : estado.nivelSombra ? mirar('c3_ma_mucha_luz') : enEscena(async () => { const apaga = !estado.apagados[n - 1]; await hacer('alcanzar', { contacto() { sonar('llave'); estado.apagados[n - 1] = apaga; esc.encender(n - 1, !apaga); } }); if (apaga && !estado.sombraVista) await decir(estado.apagados.every(Boolean) ? 'c3_ma_apagar2' : 'c3_ma_apagar'); }) })),
  { id: 'p_pared', sala: 'calle', cursor: 'mirar', x: 3.2, z: -.5, quieto: true, zona: [2.7, 1.6, .1, 3.4, 2.2, -1.56], alcance: 3, usar: () => mirar('c3_ma_pared') },
  ...[[-6.1, -.35, () => !estado.taxiEnCallejon], [3.3, .2, () => estado.taxiEnCallejon && !estado.barreraAbierta], [8.8, .2, () => estado.barreraAbierta && !estado.jabonPuesto], [9.5, .2, () => estado.jabonPuesto]].map(([x, z, si]) => ({ id: 'p_caja', sala: 'calle', x: x + .1, z: z + .72, haciaX: x, zona: [.72, .75, .72, x, .36, z], si: () => estado.cajaRoja && si(), usar: usarCaja, con: { farol: ponerFarol, tabla: ponerTabla, jabon: enjabonar, corbata: () => sujetar('corbata'), cinta_ramo: () => sujetar('cinta_ramo') } })),
  { id: 'p_farol_piso', sala: 'calle', detalle: 'sombra', zona: [.5, .6, .8, 3.3, .3, 1.0], si: () => estado.nivelSombra > 0, usar: acercarFarol }, { id: 'p_pared', sala: 'calle', detalle: 'sombra', cursor: 'mirar', zona: [2.9, 2.6, .1, 3.4, 1.7, -1.56], usar: () => mirar('c3_ma_tallos') },
  { id: 'p_olmedo', sala: 'calle', cursor: 'hablar', x: 6.5, z: .1, haciaX: 6.75, zona: [1.4, 1.9, .8, 6.75, 1.0, -.9], alcance: 2.4, usar: hablarOlmedo, con: { ramo: () => estado.sombraVista ? sobornar() : mirar('c3_ma_flores_que'), cinta_ramo: () => charlar('c3_ol_circule') } },
  { id: 'p_barrera', sala: 'calle', cursor: 'mirar', x: 7.4, z: .5, zona: [.3, .5, 3, 8, .95, .5], si: () => !estado.barreraAbierta, usar: () => mirar('c3_ma_barrera') },
  { id: 'p_muelle', sala: 'calle', x: 11.4, z: .4, zona: [.4, 2.2, 3.2, 12.7, 1.1, .4], alcance: 3, si: () => estado.barreraAbierta, usar: () => estado.cajaAtada ? usarCaja() : mirar('c3_ma_no_sin_caja') },
  // ======== depósito de flores (Manny) ========
  { id: 'p_salir', sala: 'deposito', x: -4.4, z: -.7, zona: [1.05, 2.3, .2, -4.4, 1.15, -1.5], usar: () => enEscena(() => pasar('calle', -7.45, -.6, 0)) },
  { id: 'p_manifiesto', sala: 'deposito', cursor: 'mirar', x: -3.3, z: -.3, zona: [.5, .2, .45, -3.25, .72, -1.0], usar: () => leer('manifiesto', 'c3_ma_manifiesto') }, { id: 'p_manifiesto', sala: 'deposito', detalle: 'balanza', cursor: 'mirar', zona: [.5, .2, .45, -3.25, .72, -1.0], usar: () => leer('manifiesto') },
  { id: 'p_florian', sala: 'deposito', cursor: 'hablar', x: -1.35, z: .1, haciaX: -1.0, zona: [.55, 1.8, .5, -1.0, .9, -.72], usar: hablarFlorian },
  { id: 'p_palanca', sala: 'deposito', x: .55, z: -.45, zona: [.55, 1.2, .5, .62, .65, -.98], usar: () => estado.cintaEncendida ? mirar('c3_ma_cinta_ya') : enEscena(async () => { await hacer('alcanzar', { contacto() { sonar('palanca'); sonar('cintaAnda'); esc.encenderCinta(); } }); estado.cintaEncendida = true; await decir('c3_ma_cinta'); }) },
  { id: 'p_petalos', sala: 'deposito', cursor: 'mirar', x: 3.6, z: .5, zona: [2.6, .8, .9, 4.1, .5, -.42], usar: () => mirar('c3_ma_petalos') },
  ...CAJAS.map(c => ({ id: `p_c_${c}`, sala: 'deposito', x: .9, z: -.3, quieto: true, haciaX: LX[c], haciaZ: -1.2, zona: [.66, .66, .66, LX[c], 2.74, -1.18], alcance: 9, si: () => estado.enBalanza !== c && !estado.cajaRoja, usar: () => bajar(c) })),
  { id: 'p_balanza', sala: 'deposito', x: -2.1, z: -.2, zona: [1.0, 1.9, .9, -2.1, .95, -1.1], usar: () => estado.cintaEncendida && !estado.cajaRoja ? abrirDetalle('balanza') : mirar('c3_ma_balanza') },
  { id: 'p_dial', sala: 'deposito', detalle: 'balanza', cursor: 'mirar', zona: [.62, .62, .12, -2.1, 1.62, -.86], si: () => !!estado.enBalanza, usar: () => mirar(estado.enBalanza === 'verde' ? 'c3_ma_38' : 'c3_ma_41') },
  { id: 'p_tocar', sala: 'deposito', detalle: 'balanza', zona: [.64, .14, .6, -2.1, 1.19, -1.12], si: () => !!estado.enBalanza, usar: () => mirar(estado.enBalanza === 'azul' ? 'c3_ma_tibia' : 'c3_ma_fria') },
  { id: 'p_mirar', sala: 'deposito', detalle: 'balanza', cursor: 'mirar', zona: [.62, .54, .3, -2.1, .84, -.96], si: () => !!estado.enBalanza, usar: () => mirar('c3_ma_d_' + estado.enBalanza) },
  { id: 'p_llevar', sala: 'deposito', detalle: 'balanza', zona: [1.0, .22, .3, -2.1, .42, -.72], si: () => !!estado.enBalanza, usar: elegirCaja },
  // ======== callejón de los chatarros (Glottis) ========
  { id: 'p_cinta', sala: 'chatarra', x: -10.3, z: -.2, haciaX: -10.8, zona: [1.3, .9, 2.4, -10.8, .45, -1.6], alcance: 2.6, usar() { if (!estado.cintaEncendida) { avisar('evaristo'); return mirar('c3_gl_sin_petalos'); } if (tiene('petalos') || estado.motorVerde) return mirar(estado.motorVerde ? 'c3_gl_no_gusto' : 'c3_gl_petalos_ya'); return enEscena(async () => { await hacer('agacharse', { contacto() { sonar('papel'); } }); dar('petalos'); await decir('c3_gl_petalos'); }); } },
  { id: 'p_termo', sala: 'chatarra', x: -8.7, z: -.5, zona: [.26, .4, .3, -8.75, 1.12, -1.6], alcance: 2.6, si: () => !quienes.tizon.inv.includes('cafe') && !estado.motorVerde, usar: () => enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('clank'); esc.E.termo.visible = false; } }); dar('cafe'); await charlar('c3_tu_termo'); }) },
  { id: 'p_tuerca', sala: 'chatarra', cursor: 'hablar', x: -7.9, z: -.45, haciaX: -8.0, zona: [.9, 1.0, .6, -8.0, 1.35, -1.9], alcance: 2.8, usar: hablarTuerca },
  { id: 'p_barril', sala: 'chatarra', x: -6.05, z: -.3, zona: [.6, .8, .6, -6.05, .4, -.95], usar: () => tiene('agua') ? mirar('c3_gl_barril_ya') : enEscena(async () => { await hacer('agacharse', { contacto() { sonar('liquido'); } }); dar('agua'); await decir('c3_gl_barril'); }) },
  { id: 'p_ruedas', sala: 'chatarra', x: -4.85, z: -.45, zona: [2.0, .9, .4, -4.85, .45, -.98], si: () => !estado.tieneRuedas, usar: () => enEscena(async () => { await hacer('agacharse', { contacto() { sonar('caida'); esc.E.ruedasSueltas.forEach(o => { o.visible = false; }); } }); estado.tieneRuedas = true; await decir('c3_gl_ruedas'); if (estado.chasisListo) await decir('c3_tu_calle', 'c3_tu_peso'); }) },
  { id: 'p_grua', sala: 'chatarra', x: -3.3, z: -.55, zona: [.55, 1.3, .5, -3.3, .65, -1.25], usar: () => enEscena(async () => { if (estado.pilas.cano.length) return decir('c3_gl_grua_ya'); if (!estado.movidas) await decir('c3_gl_grua', 'c3_gl_chasis_abajo'); await hacer('alcanzar', { contacto() { sonar('palanca'); esc.moverPalanca(); } }); }).then(() => { if (!estado.pilas.cano.length) abrirDetalle('grua'); }) },
  ...[['pila', 2.0], ['patio', 1.7], ['plataforma', 3.4], ['cano', 1.4]].map(([l, w]) => ({ id: `p_l_${l}`, sala: 'chatarra', detalle: 'grua', zona: [w, 4.4, 1.4, l === 'pila' ? -4.7 : l === 'patio' ? -2.3 : l === 'cano' ? -.3 : 2.2, 2.1, -1.8], si: () => l !== 'cano' || estado.chasisListo, usar: () => usarGrua(l) })),
  { id: 'p_banera', sala: 'chatarra', x: -2.3, z: -.6, zona: [1.6, .7, .9, -2.3, .4, -1.8], alcance: 2.4, si: () => estado.chasisListo && estado.pilas.patio.includes('banera'), usar: () => mirar('c3_gl_banera_patio') },
  { id: 'p_banera', sala: 'chatarra', x: -.3, z: -.6, zona: [1.6, .7, .9, -.3, .4, -1.8], alcance: 2.4, si: () => estado.pilas.cano.includes('banera') && !estado.calzasSueltas, usar: volcar },
  { id: 'p_cano', sala: 'chatarra', cursor: 'mirar', x: -.3, z: -.6, zona: [.8, 2.2, 1.4, -.3, 1.9, -2.3], alcance: 2.6, usar: () => mirar('c3_gl_canio') },
  { id: 'p_calzas', sala: 'chatarra', cursor: 'mirar', x: 3.7, z: -.55, zona: [.6, .34, .4, 3.62, .15, -1.05], si: () => estado.ruedasListas && !estado.calzasSueltas, usar: () => mirar('c3_gl_calzas', 'c3_gl_canaleta') },
  { id: 'p_auto', sala: 'chatarra', x: 2.4, z: -.55, zona: [3.2, 1.6, 1.3, 2.2, .8, -1.75], alcance: 2.6, si: () => estado.chasisListo, usar: usarAuto, con: { ...abrirCon('motor', 'carburador', 'cable', 'petalos', 'agua', 'cafe'), freno: ponerFreno, baston: ponerBaston } },
  { id: 'p_m_carburador', sala: 'chatarra', detalle: 'motor', zona: [.36, .34, .34, 3.18, 1.04, -1.7], si: () => !estado.carburadorPuesto, usar: () => mirar('c3_gl_motor'), con: { carburador: () => enEscena(async () => { quitar('carburador'); sonar('clank'); sonar('tornillo'); esc.E.carburador.visible = true; estado.carburadorPuesto = true; hud(); await decir('c3_gl_carburador'); }) } },
  { id: 'p_m_cable', sala: 'chatarra', detalle: 'motor', zona: [.7, .32, .2, 3.18, .72, -1.45], si: () => !estado.cablePuesto, usar: () => mirar('c3_gl_motor'), con: { cable: () => enEscena(async () => { quitar('cable'); sonar('chispa'); esc.E.cableAuto.visible = true; esc.chispas('chatarra', 3.18, .85, -1.4, 10, '#bfe0ff'); estado.cablePuesto = true; hud(); await decir('c3_gl_cable'); }) } },
  { id: 'p_m_tanque', sala: 'chatarra', detalle: 'motor', zona: [.38, .46, .34, 2.64, .84, -1.43], usar: () => mirar('c3_gl_tanque'), con: { agua: () => cargar_('agua'), cafe: () => cargar_('cafe'), petalos: () => cargar_('petalos') } },
  { id: 'p_poste', sala: 'chatarra', x: 4.6, z: -.35, haciaX: 4.95, zona: [.6, 2.6, .6, 4.95, 1.3, -2.7], alcance: 3, usar: () => estado.telefonoCortado || !estado.ruedasListas ? mirar('c3_gl_poste_antes') : enEscena(async () => { await hacer('alcanzar', { mitad: 'segunda', contacto() { sonar('chispa'); sonar('rasga'); esc.chispas('chatarra', 4.95, 1.4, -2.4, 20, '#bfe0ff'); esc.E.cablePoste.visible = false; } }); estado.telefonoCortado = true; dar('cable'); await decir('c3_gl_poste'); }) },
  { id: 'p_cepillo', sala: 'chatarra', cursor: 'mirar', x: 3.0, z: 1.2, haciaX: 3.35, haciaZ: .75, zona: [.4, .2, .3, 3.35, .08, .75], si: () => estado.motorVerde, usar: () => mirar('c3_gl_cepillo_ver') },
  { id: 'p_taxi', sala: 'chatarra', x: 5.3, z: -.4, haciaX: 5.8, zona: [4, 1.6, 1.5, 7.4, .8, -1.5], alcance: 2.8, si: () => estado.taxiEnCallejon && !estado.taxiSeFue, usar() { abrirDetalle('baul'); return decir(...(estado.baulAceitado ? ['c3_gl_baul'] : ['c3_gl_taxi', 'c3_gl_baul'])); }, con: abrirCon('baul', 'aceitera', 'tuerca_suerte') },
  { id: 'p_taxista', sala: 'chatarra', cursor: 'mirar', x: -4.4, z: .5, haciaX: -5.4, quieto: true, zona: [.55, 1.7, .5, -5.4, .85, .2], alcance: 9, si: () => estado.taxiEnCallejon && !estado.taxiSeFue, usar: () => charlar('c3_tx_pasajero2') },
  { id: 'p_bisagras', sala: 'chatarra', detalle: 'baul', zona: [.3, .2, 1.05, 6.24, 1.02, -1.5], si: () => !estado.baulAbierto, usar: () => mirar(estado.baulAceitado ? 'c3_gl_aceite_ya' : 'c3_gl_baul'), con: { aceitera: () => estado.baulAceitado ? mirar('c3_gl_aceite_ya') : enEscena(async () => { sonar('aceite'); await espera(.7); estado.baulAceitado = true; await decir('c3_gl_aceite'); }) } },
  { id: 'p_cuerda', sala: 'chatarra', detalle: 'baul', zona: [.42, .5, .5, 5.46, .58, -1.5], si: () => !estado.baulAbierto, usar: tirarCuerda },
  { id: 'p_freno_taxi', sala: 'chatarra', detalle: 'baul', zona: [.6, .36, .8, 5.9, .98, -1.45], si: () => estado.baulAbierto, usar: () => mirar('c3_gl_freno_ver'), con: { tuerca_suerte: cambiarFreno } },
];

// ---- paso 1 ----
async function llamarPuerta() {
  if (estado.depositoAbierto) return enEscena(async () => { plano('puerta', true); sonar('puerta'); await esc.abrirPuerta(true); await pasar('deposito', -4.4, -.55, .6); colocar(); });
  return enEscena(async () => {
    plano('puerta'); await hacer('alcanzar', { contacto() { sonar('portazo', .4); } }); sonar('mirilla'); await esc.mirilla(true); await decir('c3_fl_contrasena');
    if (!estado.libroLeido) { await charlar('c3_ma_flores'); await decir('c3_fl_hablan', 'c3_ma_no_hablo'); } else {
      await decir('c3_fl_una_por_una'); const dicho = []; let quedan = ['o_amor', 'o_silencio', 'o_suegra', 'o_deuda', 'o_paciencia', 'o_nose']; for (let i = 0; i < 3; i++) { const o = await preguntar(quedan); dicho.push(o); quedan = quedan.filter(q => q !== o); sonar('mirilla', .5); await espera(.2); }
      const d = dicho.join(); if (d === 'o_silencio,o_deuda,o_paciencia') {
        await decir('c3_fl_bien'); await esc.mirilla(false); sonar('puerta'); estado.depositoAbierto = true; colocar(); await esc.abrirPuerta(true); await espera(.7); await pasar('deposito', -2.6, .2, .9); npc.florian.meta = -1; hacer('entregar', { papel: 'ramo' }); sonar('estornudo'); await decir('c3_fl_estornudo'); await decir('c3_ma_deposito', 'c3_fl_deposito'); npc.florian.meta = .1; return;
      } await decir(d === 'o_amor,o_suegra,o_nose' ? 'c3_fl_divorcio' : 'c3_fl_mal');
    } sonar('mirilla'); await esc.mirilla(false); plano(null);
  });
}
// ---- paso 2 ----
function bajar(c) {
  const e = estado, cerca = !!detalle; if (!e.cintaEncendida) return mirar('c3_ma_repisa'); if (e.enBalanza === c) return;
  return enEscena(async () => { callar(); sonar('cintaAnda'); const vieja = e.enBalanza, prisa = cerca ? .55 : 1; if (vieja) { esc.pesar(0); await esc.bajarCaja(vieja, false, prisa); } e.enBalanza = c; hud(); const baja = esc.bajarCaja(c, true, prisa); if (!cerca) await acercarse({ x: -2.1, z: -.15, zona: [0, 0, 0, -2.1, 1, -1.1] }); await baja; sonar('clank'); await esc.pesar(e.pesos[c]); }).then(() => { if (!cerca) abrirDetalle('balanza'); });
}
/** Se puede elegir cualquiera. Si no es, Florián lo pone en duda y dice por qué. */
function elegirCaja() {
  const e = estado, c = e.enBalanza; if (c !== 'roja') return enEscena(() => charlar('c3_ma_esta', 'c3_fl_no_' + c));
  return enEscena(async () => {
    await decir('c3_ma_roja'); detalle = null; fondo = 0; esc.E.raton.visible = true; plano('raton', true); sonar('plink'); temita('sproutella'); await espera(1.2); await decir('c3_ma_raton'); await espera(1.1); await decir('c3_ma_no_bonito'); await espera(.4); plano(null); fondo = 1; npc.florian.meta = -.9; await charlar('c3_fl_afuera'); e.cajaRoja = true; e.enBalanza = null; await pasar('calle', -7.0, .5, 1.2); colocar(); await decir('c3_ma_caja');
    e.cambioLibre = true; await cambiar(); await llegada(); novedad(texto('tab_libre'));
  });
}
const novedad = t => { $('novedad').textContent = t; $('novedad').hidden = false; setTimeout(() => { $('novedad').hidden = true; }, 7000); };
// ---- paso 3 ----
/** La primera vez que se ve a Glottis en la chatarrería. */
function llegada() { if (activo !== 'tizon' || estado.llego) return; return enEscena(async () => { estado.llego = true; await decir('c3_gl_llegada'); await charlar('c3_tu_pagas', 'c3_gl_con_que', 'c3_tu_con_eso'); await decir('c3_gl_chasis_abajo'); }); }
const soltarCarga = () => { if (!gancho) return; gancho = null; esc.aplicar(estado); };
function noVa(n, l) { const p = estado.pilas[l], arriba = p.at(-1); if (n === 'banera' && arriba === 'heladera') return 'c3_gl_pegadas'; if (n === 'chasis' && (l === 'patio' || l === 'cano')) return 'c3_gl_chasis_patio'; if (n === 'chasis' && p.length) return 'c3_gl_chasis_encima'; if (l === 'plataforma' && arriba === 'chasis') return 'c3_gl_chasis_encima'; }
function usarGrua(l) {
  const e = estado; if (!gancho) {
    const n = e.pilas[l].at(-1); if (!n) return mirar('c3_gl_nada'); if (n === 'chasis' && l === 'plataforma') return mirar('c3_gl_chasis_encima');
    return enEscena(async () => { sonar('gruaAnda'); const sube = esc.levantar(n); await espera(.8); sonar('imanSi'); await sube; gancho = { n, de: l }; });
  }
  const { n, de } = gancho, no = l !== de && noVa(n, l); if (no) return mirar(no);
  return enEscena(async () => {
    sonar('gruaAnda'); const y = esc.alturaPara(e.pilas[de] === e.pilas[l] ? e.pilas[l].slice(0, -1) : e.pilas[l], n), baja = esc.soltar(esc.LUGAR[l], y); await espera(1); sonar('imanNo'); await baja; e.pilas[de].pop(); e.pilas[l].push(n); gancho = null; if (l !== de) e.movidas++; sonar('clank');
    if (l === 'cano') { detalle = null; plano('canaleta', true); sonar('agua'); await esc.llenar(); e.baneraLlena = true; plano(null); return decir('c3_gl_banera'); }
    if (n === 'chasis' && l === 'plataforma') { detalle = null; plano(null); await decir('c3_gl_carroza'); sonar('empujar'); const va = esc.llevarseHeladera(); await charlar('c3_tu_heladera'); await va; for (const p in e.pilas) e.pilas[p] = e.pilas[p].filter(q => q !== 'heladera'); e.chasisListo = true; colocar(); if (e.tieneRuedas) await decir('c3_tu_calle', 'c3_tu_peso'); return; }
    if (e.movidas && e.movidas % 5 === 0 && !e.chasisListo) await decir('c3_tu_consejo_grua');
  });
}
function hablarTuerca() { const e = estado; return charlar(!e.chasisListo ? (e.movidas > 3 ? 'c3_tu_consejo_grua' : 'c3_tu_con_eso') : !e.ruedasListas ? (e.pruebas > 3 ? 'c3_tu_consejo_ruedas' : 'c3_tu_calle') : e.motorVerde ? 'c3_tu_charla2' : 'c3_tu_charla', ...(e.chasisListo && !e.ruedasListas && e.pruebas <= 3 ? ['c3_tu_peso'] : [])); }
// ---- paso 4 ----
function usarAuto() {
  const e = estado; if (!e.ruedasListas) { if (!e.tieneRuedas) return mirar('c3_gl_faltan'); abrirDetalle('ruedas'); return Object.values(e.ruedas).some(Boolean) ? undefined : decir('c3_gl_ejes'); }
  if (!e.motorVerde) { abrirDetalle('motor'); return decir('c3_gl_motor'); } if (!e.frenoPuesto) return mirar('c3_gl_frenar'); if (!e.calzasSueltas) return mirar('c3_gl_calzas', 'c3_gl_canaleta'); if (!e.autoListo) return mirar('c3_gl_volante'); return e.cajaAtada ? cruce() : enEscena(async () => { await decir('c3_gl_calentando'); avisar('evaristo'); });
}
/** Las ruedas se arrastran con el mouse, vistas desde arriba: de abajo a un eje, de un eje a otro (se cambian de lugar) o de vuelta abajo. */
let arrastre = null, nota = 'b_ruedas'; const piso = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.25), punta = new THREE.Vector3(), enMesa = () => detalle?.nombre === 'ruedas' && !toma;
const senalar = () => { rayo.setFromCamera(new THREE.Vector2(raton.x / innerWidth * 2 - 1, 1 - raton.y / innerHeight * 2), camera); rayo.ray.intersectPlane(piso, punta); punta.x -= SALAS.chatarra.o[0]; return punta; };
const cerca = (p, x, z) => Math.hypot(p.x - x, p.z - z), rueda3 = n => esc.E.ruedasSueltas[RUEDAS.indexOf(n)].position;
const ruedaEn = p => RUEDAS.filter(n => cerca(p, rueda3(n).x, rueda3(n).z) < Math.max(.26, RADIO[n] + .05)).sort((a, b) => cerca(p, rueda3(a).x, rueda3(a).z) - cerca(p, rueda3(b).x, rueda3(b).z))[0] ?? null, ejeEn = p => Object.keys(MESA).find(e => cerca(p, ...MESA[e]) < .7) ?? null;
function soltarRueda(n, eje) { const r = estado.ruedas, de = Object.keys(r).find(e => r[e] === n), otra = eje && r[eje]; if (de) r[de] = null; if (eje) { r[eje] = n; if (de && otra && otra !== n) r[de] = otra; } sonar(eje ? 'tornillo' : 'clank'); esc.mesa(true, estado); hud(); guardar(); }
/** Qué hay bajo el mouse en la vista de las ruedas: el nombre para la etiqueta, y abajo el detalle de la rueda. */
function apuntarMesa() { const p = senalar(); if (arrastre) rueda3(arrastre).set(p.x, .5, p.z); const n = arrastre ?? ruedaEn(p), eje = ejeEn(p), id = n ? 'd_' + n : 'b_ruedas'; if (id !== nota) { nota = id; hud(); } return [n, arrastre && eje ? `${texto(n)} → ${texto('p_eje_' + eje)}` : n ? texto(n) : eje ? texto('p_eje_' + eje) : '']; }
/** Glottis empuja el auto desde atrás. */
let postura = null; function empujando() { const a = esc.E.auto, g = quienes.tizon, o = g.pj.obj; a.updateWorldMatrix(true, true); g.rumbo = o.rotation.y = Math.PI / 2; o.position.set(a.position.x - 2.35, 0, a.position.z); acomodar(g.pj, { inclina: .26, manos: [-.32, .32].map(z => a.localToWorld(new THREE.Vector3(-1.5, .95, z))) }); } empujando.clip = 'walk';
function empujar() {
  const e = estado, r = e.ruedas; if (!Object.values(r).every(Boolean)) return mirar('c3_gl_faltan');
  return enEscena(async () => {
    const falla = !GRANDES.includes(r.dd) || !GRANDES.includes(r.td) ? 'lado' : r.dd !== 'rueda_carretilla' || r.di !== 'rueda_piano' ? 'trompa' : null; postura = empujando; plano('prueba'); sonar('empujar'); await esc.empujar(falla); postura = null; poner(yo(), 'chatarra', 2.4, -.55, Math.PI); plano(null); if (falla) { e.pruebas++; await decir(falla === 'lado' ? 'c3_gl_lado' : 'c3_gl_trompa'); if (e.pruebas % 4 === 0) await decir('c3_tu_consejo_ruedas'); return; }
    detalle = null; arrastre = null; e.ruedasListas = true; colocar(); cam = null; encuadrar(); await decir('c3_gl_derecho');
  });
}
// ---- paso 5 ----
/** Prueba un combustible en el tanque. */
function cargar_(que) {
  const e = estado; if (!e.carburadorPuesto || !e.cablePuesto) return mirar('c3_gl_falta_cable');
  return enEscena(async () => {
    sonar('liquido'); quitar(que); hud(); await espera(.9); if (que !== 'petalos') { sonar('tosemotor'); esc.temblarTodo(.4); esc.soplar('chatarra', .5, 1, -2.2, { n: 5, color: '#8a8a90', tam: .3 }); if (que === 'cafe') esc.E.termo.visible = true; return decir('c3_gl_' + que); }
    detalle = null; sonar('motivo'); poner(yo(), 'chatarra', .35, -.35, 2.2); plano('prueba'); await espera(1.2); sonidos.motor(1); esc.rugir(1); esc.temblarTodo(3); esc.chispas('chatarra', .5, 1.1, -2.3, 40); await decir('c3_gl_ruge'); esc.soplar('chatarra', .5, 1.1, -2.2, { n: 8, color: '#d9708c', tam: .09, fuerza: 1.4, op: 1, cae: 1.2 }); sonar('plink'); await decir('c3_gl_no_flores'); sonidos.motor(0); esc.rugir(0); plano('cepillo', true); sonar('plink'); await esc.florecerCepillo(); await decir('c3_gl_cepillo'); plano(null); hacer('pensar'); await decir('c3_gl_no_gusto'); e.motorVerde = true; colocar();
    await cambiar(); if (yo().sala !== 'calle') return; await decir('c3_ma_muerto');
  });
}
// ---- paso 6 ----
async function pasaTaxi() { sonar('autoPasa'); setTimeout(() => sonar('bocina'), 500); await esc.pasarAuto('taxiCalle', -15, 17, 2.6, .9, k => k); esc.E.taxiCalle.visible = false; }
function usarFarol() {
  const e = estado; if (!e.motorVerde) return mirar('c3_ma_farol_antes'); if (e.taxiEnCallejon) return tomar('farol', 'c3_ma_farol_tomar', () => { esc.E.farol.visible = false; e.tieneFarol = true; esc.iluminar(); dar('farol'); });
  abrirDetalle('farol');
}
const mezcla = () => [...estado.celofanes].sort().join('+');
/** Pone o saca un celofán. Entran dos: el tercero reemplaza al que lleva más tiempo. */
function ponerCelofan(c, solo) { const e = estado, ya = e.celofanes.includes(c); if (ya && solo) return; e.celofanes = ya ? e.celofanes.filter(q => q !== c) : [...e.celofanes, c].slice(-2); sonar('papel'); esc.tenir(mezcla()); hud(); guardar(); }
function hacerSenas() {
  const e = estado, luz = MEZCLAS[mezcla()][1]; callar();
  return enEscena(async () => {
    plano('parada'); if (luz !== 'verde') { hacer('saludar'); await espera(.6); await pasaTaxi(); plano(null); return decir('c3_ma_' + luz); }
    detalle = null; await decir('c3_ma_verde'); quitar(...CELOFANES.map(c => 'papel_' + c)); sonar('autoPasa'); await esc.pasarAuto('taxiCalle', -15, -4.2, 2.6, .9, k => 1 - (1 - k) ** 2.4); sonar('frenada', .5); await espera(.4); await decir('c3_tx_sube'); await telon(true); esc.E.cajaCalle.visible = false; esc.cajaEn(-6.1); poner(yo(), 'calle', 2.0, 1.2, -1.2); plano('florece', true); await telon(false); sonar('autoPasa');
    await esc.pasarAuto('taxiCalle', -4.6, .5, 2.2, .1); sonar('plink'); temita('sproutella', .7); esc.soplar('calle', 1.1, 1.1, .5, { n: 14, color: '#d9708c', tam: .07, fuerza: .6, op: 1, vida: 2 }); esc.soplar('calle', 1.1, 1.1, .5, { n: 10, color: '#efe9dc', tam: .06, fuerza: .7, op: 1, vida: 2 }); await decir('c3_tx_espejo', 'c3_tx_que_lleva', 'c3_ma_un_ascenso', 'c3_tx_bajese'); await telon(true); e.taxiEnCallejon = true; e.celofanes = []; colocar(); esc.E.taxiCalle.visible = true; poner(yo(), 'calle', 3.0, 1.3, -1.6); plano('despide'); await telon(false);
    esc.chispas('calle', -7, 3, -.4, 24); await decir('c3_tx_pasajero'); sonar('autoPasa'); await esc.pasarAuto('taxiCalle', .5, -15, 2.4, .1, k => k * k); esc.E.taxiCalle.visible = false; plano(null); await decir('c3_ma_a_pie'); avisar('tizon');
  });
}
// ---- paso 7 ----
function usarCaja() {
  const e = estado; if (!e.taxiEnCallejon) return mirar('c3_ma_caja'); if (!e.barreraAbierta) { if (e.nivelSombra && !e.sombraVista) return abrirDetalle('sombra'); return mirar(e.sombraVista ? 'c3_ma_sombra_ya' : 'c3_ma_sello'); }
  if (e.cajaAtada) return e.autoListo ? cruce() : enEscena(async () => { await decir('c3_ma_espera_atada'); avisar('tizon'); }); if (!e.tablaPuesta) return enEscena(async () => { await hacer('alcanzar', { contacto() { sonar('empujar'); } }); await decir('c3_ma_empujar'); }); return mirar(e.jabonPuesto ? 'c3_ma_resbala' : 'c3_ma_en_tabla', ...(e.jabonPuesto ? [] : ['c3_ma_jabon_hace_falta']));
}
function ponerFarol() {
  const e = estado; if (!e.taxiEnCallejon || e.sombraVista) return mirar(e.sombraVista ? 'c3_ma_sombra_ya' : 'c3_ma_no'); if (!e.apagados.every(Boolean)) return mirar('c3_ma_mucha_luz');
  return enEscena(async () => { await hacer('agacharse', { papel: 'farol', mitad: 'primera' }); quitar('farol'); e.nivelSombra = 1; esc.sombra(1); abrirDetalle('sombra'); await decir('c3_ma_tallos'); });
}
function acercarFarol() {
  const e = estado; return enEscena(async () => { e.nivelSombra++; sonar('clank', .6); esc.sombra(e.nivelSombra); await espera(.5); if (e.nivelSombra < 3) return decir('c3_ma_crece'); sonar('tension'); await decir('c3_ma_lista', 'c3_ma_presupuesto'); e.sombraVista = true; e.nivelSombra = 0; dar('farol'); detalle = null; colocar(); cam = null; encuadrar(); });
}
// ---- paso 8 ----
function hablarOlmedo() {
  if (estado.barreraAbierta) return charlar('c3_ol_circule');
  return enEscena(async () => { plano('juez'); if (!estado.olmedoVisto) { estado.olmedoVisto = true; await charlar('c3_ol_alto', 'c3_ma_y_usted', 'c3_ol_barrio'); } const o = await preguntar(['o_no_se_que', 'o_credencial', 'o_lemans', ...(estado.sombraVista ? ['o_flores'] : []), 'o_volver']); if (o === 'o_flores') return sobornar(); if (o === 'o_lemans') gestoNpc('olmedo', 'susto'); if (o !== 'o_volver') await charlar({ o_no_se_que: 'c3_ol_abrir', o_credencial: 'c3_ol_vendedor', o_lemans: 'c3_ol_doble' }[o]); plano(null); });
}
function sobornar() {
  if (estado.barreraAbierta) return charlar('c3_ol_circule'); const e = estado;
  return enEscena(async () => { plano('juez'); e.olmedoVisto = true; hacer('entregar', { papel: 'ramo' }); await charlar('c3_ma_para_usted'); quitar('ramo'); gestoNpc('olmedo', 'entregar'); await charlar('c3_ol_visto'); sonar('sello_golpe'); await espera(.3); dar('recibo', 'cinta_ramo'); await charlar('c3_ol_recibo'); plano(null); sonar('reja'); await esc.subirBarrera(); await decir('c3_ma_tramite'); await telon(true); e.barreraAbierta = true; colocar(); poner(yo(), 'calle', 8.7, 1.0, 1.4); cam = null; encuadrar(); sonar('empujar'); await telon(false); await decir('c3_ma_reloj'); if (!e.frenoPuesto) avisar('tizon'); });
}
// ---- paso 9 ----
async function ratas(id) { gestoNpc('taxista', 'susto', .8); plano('taxista', true); npc.taxista.meta = 1.3; await espera(.4); await decir('c3_tx_ratas'); npc.taxista.meta = -1.4; plano(null); await decir(id); }
function tirarCuerda() {
  const trueno = esc.tormentaEncima, e = estado; return enEscena(async () => {
    sonar('soga'); if (!trueno || !e.baulAceitado) { if (!e.baulAceitado) sonar('chirrido'); await esc.chirriar(); return ratas(e.baulAceitado ? 'c3_gl_trueno' : trueno ? 'c3_gl_chirrido' : 'c3_gl_baul'); }
    esc.tronarYa(); sonar('baul'); await esc.abrirBaul(); await espera(.5); e.baulAbierto = true; await decir('c3_gl_abierto', 'c3_gl_freno_ver');
  });
}
function cambiarFreno() {
  const e = estado; return enEscena(async () => { sonar('clank'); esc.E.frenoTaxi.visible = false; esc.E.tuercaTaxi.visible = true; quitar('tuerca_suerte'); e.tieneFreno = true; dar('freno'); await decir('c3_gl_cambio'); await telon(true); detalle = null; poner(npc.taxista, 'chatarra', 5.2, -.3, 2.3); plano('entrada', true); await telon(false); await espera(.4); await decir('c3_tx_se_va'); npc.taxista.sala = null; mostrar(); sonar('puerta'); sonar('autoPasa'); plano('seva', true); await esc.taxiSeVa(); e.taxiSeFue = true; plano(null); colocar(); });
}
function ponerFreno() { return enEscena(async () => { await hacer('agacharse', { papel: 'freno', mitad: 'primera', contacto() { sonar('tornillo'); esc.E.frenoAuto.visible = true; } }); quitar('freno'); estado.frenoPuesto = true; await decir('c3_gl_freno_puesto', 'c3_gl_calzas'); }); }
// ---- paso 10 ----
function ponerTabla() { const e = estado; if (!e.barreraAbierta) return mirar('c3_ma_tabla_todavia'); return enEscena(async () => { await hacer('agacharse', { papel: 'tabla', mitad: 'primera', contacto() { sonar('empujar'); } }); quitar('tabla'); e.tablaPuesta = true; esc.E.tablaCaja.visible = true; esc.E.cajaRoja.position.y = .05; await esc.resbalar(8.8, 8.95, .5); await decir('c3_ma_en_tabla', 'c3_ma_jabon_hace_falta'); esc.cajaEn(8.8); }); }
function enjabonar() { const e = estado; if (!e.tablaPuesta) return mirar('c3_ma_empujar'); return enEscena(async () => { sonar('jabon'); const di = decir('c3_ma_enjabonar'); await hacer('agacharse', { papel: 'jabon' }); await di; quitar('jabon'); plano('resbala'); sonar('trapo'); const c = esc.resbalar(8.8, 9.5, .9); await acercarse({ x: 10.25, z: .2, haciaX: 9.5, haciaZ: .2, zona: [0, 0, 0, 9.5, .4, .2] }); await c; e.jabonPuesto = true; await decir('c3_ma_resbala'); plano(null); }); }
function sujetar(que) {
  const e = estado; if (!e.jabonPuesto || e.cajaAtada) return mirar('c3_ma_no'); if (que === 'cinta_ramo') return enEscena(async () => { sonar('soga'); await hacer('alcanzar', { papel: 'cinta_ramo', mitad: 'primera', contacto() { sonar('rasga'); quitar('cinta_ramo'); } }); await decir('c3_ma_cinta_corta'); });
  return enEscena(async () => { sonar('soga'); hacer('agacharse', { papel: 'corbata' }); await decir('c3_ma_corbata'); quitar('corbata'); e.cajaAtada = true; hud(); await decir('c3_ma_atada'); if (e.autoListo) return cruce(); await decir('c3_ma_espera_atada'); avisar('tizon'); });
}
function hablarFlorian() {
  const e = estado; if (!e.barreraAbierta || e.tieneJabon) return charlar(e.cajaRoja ? 'c3_fl_charla' : 'c3_fl_deposito');
  return enEscena(async () => { await charlar('c3_fl_jabon', 'c3_fl_verso'); const o = await preguntar(['o_paraguas', 'o_tierra', 'o_taxi']); if (o !== 'o_tierra') return charlar('c3_fl_no_rima'); await charlar('c3_ma_rima', 'c3_fl_rima'); await gestoNpc('florian', 'entregar'); e.tieneJabon = true; dar('jabon'); });
}
// ---- paso 11 ----
function volcar() {
  const e = estado; if (!e.frenoPuesto) return mirar('c3_gl_primero_frenar');
  return enEscena(async () => { await hacer('alcanzar', { mitad: 'primera' }); decir('c3_gl_volcar'); plano('canaleta', true); sonar('agua'); await esc.volcar(); e.calzasSueltas = true; plano('volante', true); sonar('empujar'); await esc.arrancarse(); await decir('c3_gl_se_va'); poner(yo(), 'chatarra', 2.4, -.5, Math.PI); plano(null); });
}
function ponerBaston() {
  const e = estado; if (!e.calzasSueltas) return mirar(e.frenoPuesto ? 'c3_gl_calzas' : e.motorVerde ? 'c3_gl_frenar' : 'c3_gl_volante');
  return enEscena(async () => { await hacer('alcanzar', { papel: 'baston', mitad: 'primera', contacto() { sonar('palanca'); esc.E.bastonAuto.visible = true; } }); quitar('baston'); e.autoListo = true; hud(); await decir('c3_gl_primera'); sonidos.motor(.5); esc.rugir(.5); await espera(1); if (e.cajaAtada) return cruce(); await decir('c3_gl_calentando'); sonidos.motor(0); esc.rugir(0); avisar('evaristo'); });
}
// ---- paso 12: el cruce y el final ----
async function cruce() { return enEscena(async () => {
  if (activo === 'tizon') await cambiar(); sonidos.motor(0); esc.rugir(0); const m = quienes.evaristo, g = quienes.tizon, y = suelo('calle', 10.4); await telon(true); poner(m, 'calle', 10.4, .25, -1.4); poner(g, 'chatarra', 1.2, .4, 0); plano('cruce'); esc.atar([10.32, y + 1.12, .3]); esc.hora(.35); await telon(false); await espera(.4); setTimeout(() => sonar('motivo'), 700); await decir('c3_ma_nudo');
  // solo se ven faros, humo y chispas verdes
  fondo = 0; sonidos.motor(1); m.rumbo = -1.5; const llega = esc.embestir(2.3); await espera(1.3); hacer('susto'); esc.temblarTodo(1.6); await llega; sonar('soga'); sonar('autoPasa'); esc.soplar('calle', 9.4, y + .7, .4, { n: 26, tam: 1.2, color: '#d6dce6', abre: 1, op: .7 }); esc.atar(null); soltarGesto(); m.sala = null; esc.E.cajaCalle.visible = false; esc.E.embestida.visible = false; plano('aire', true); await espera(.3); await esc.papelAlAire(); await espera(.2);
  plano('reloj', true); esc.hora(.17); sonar('boton'); await espera(.7); sonar('boton'); await espera(.7); sonar('boton'); await espera(.4);
  // diez segundos cuesta abajo, desde la caja
  plano('cruce', true); npc.olmedo.clip = 'susto'; let grito = null; const corta = temita('persecucion', .65); sonidos.motor(1); await esc.bajar(6.4, (x, yy, k) => { if (x > 1.5) grito ??= decir('c3_ol_ojos'); camera.position.set(x, yy + 1.0 + Math.sin(k * 90) * .03, .45 + Math.sin(k * 14) * .35); camera.lookAt(x + 5, yy - .65 + .75, .1 + Math.sin(k * 14 + .6) * .4); camera.rotation.z += Math.sin(k * 11) * .06; if (Math.random() < .25) esc.soplar('calle', x + .8, yy + .3, 1.0, { tam: .3, color: '#7cff6a', op: .3 }); }); callar(); corta();
  sonar('frenada'); await humo(1, .25); sonidos.motor(0); esc.hora(0); poner(m, 'muelle', .55, .5, .2); m.sala = 'muelle'; esc.E.cajaMuelle.visible = true; plano('solo', true); await espera(1); sonar('campanada'); await espera(1.4); await decir('c3_ma_oiga'); sonar('campanada'); await espera(.5);
  activo = 'tizon'; poner(g, 'muelle', -3.3, .3, .4); plano('humo_tizon'); await humo(.72, .8); g.rumbo = 1.2; hacer('susto'); await decir('c3_gl_quien'); await humo(1, .5); activo = 'evaristo'; plano('solo'); sonar('campanada'); await humo(0, 2.6); await decir('c3_ma_solo');
  // epílogo de Manny
  await telon(true); fondo = 1; esc.E.limusinaMuelle.visible = true; poner(m, 'muelle', 3.35, 1.4, 2.6); plano('sobre'); await telon(false); esc.E.sobre.visible = true; await charlar('c3_le_oficina'); hacer('alcanzar', { contacto() { sonar('papel'); esc.E.sobre.visible = false; } }); await charlar('c3_ma_intereses', 'c3_le_intereses', 'c3_ma_que_crece', 'c3_le_negocio'); sonar('autoPasa', .5); await esc.limusinaSeVa(); esc.E.limusinaMuelle.visible = false;
  await telon(true); esc.E.cajaMuelle.visible = false; esc.E.cajaBarco.visible = true; const w = npc.marinero; poner(w, 'muelle', 0, 0, 1.45); esc.E.barco.add(w.pj.obj); w.pj.obj.position.set(.62, 1.42, .55); plano('cubierta', true); await telon(false); sonar('sirena'); await espera(.7); await gestoNpc('marinero', 'alcanzar', 1.0); sonar('plink'); temita('sproutella', .7); await gestoNpc('marinero', 'susto'); esc.zarpar(5); await espera(1.6);
  poner(m, 'muelle', 1.6, .3, .1); plano('solo'); hacer('pensar', { papel: 'recibo' }); await decir('c3_ma_recibo'); soltarGesto();
  // epílogo de Glottis
  await telon(true, .7); w.sala = null; activo = 'tizon'; poner(g, 'muelle', -2.7, -.1, -1.7); esc.E.autoMuelle.visible = true; plano('hundir'); await telon(false, .7); sonar('burbujas'); const h = esc.hundir(5); await espera(1.4); await decir('c3_gl_hundido'); sonar('burbujas'); await h; sonar('chapuzon', .5); await espera(.6); await decir('c3_gl_diez'); hacer('entregar', { papel: 'media_corbata' }); await decir('c3_gl_media');
  await telon(true, .7); estado.terminado = true; esc.E.cajaCalle.visible = false; npc.olmedo.clip = 'idle'; poner(g, 'calle', 3.9, .7, -Math.PI / 2); plano(null); await telon(false, .7); const sube = acercarse({ x: -4.6, z: .7, zona: [0, 0, 0, -9, 1, .7] }); await decir('c3_gl_brum'); await Promise.race([sube, espera(2.5)]); cortina = true; await telon(true, 1.6); sonar('motivo'); localStorage.removeItem(CLAVE); terminar();
}); }
/** Opciones de diálogo: se cumple con el id elegido. */
function preguntar(ids) { return new Promise(listo => { const caja = $('opciones'); caja.replaceChildren(...ids.map(id => { const b = document.createElement('button'); b.textContent = texto(id); b.dataset.id = id; b.onpointerenter = () => b.focus(); b.onclick = () => { sonar('menu_elegir'); caja.hidden = true; listo(id); }; return b; })); caja.hidden = false; caja.querySelector('button').focus(); for (const b of caja.children) b.onfocus = () => sonar('menu_pasar'); }); }

// ---- objetivo ----
function objetivo() {
  const e = estado; if (e.autoListo && e.cajaAtada) return 'ob_fin'; if (activo === 'evaristo') return !e.depositoAbierto ? 'ob_puerta' : !e.cajaRoja ? 'ob_caja' : !e.taxiEnCallejon ? 'ob_taxi' : !e.sombraVista ? 'ob_sombra' : !e.barreraAbierta ? 'ob_juez' : !e.cajaAtada ? 'ob_bajar' : 'ob_lista';
  return !e.chasisListo ? 'ob_chasis' : !e.ruedasListas ? 'ob_ruedas' : !e.motorVerde ? 'ob_motor' : !e.frenoPuesto ? 'ob_freno' : !e.calzasSueltas ? 'ob_calzas' : !e.autoListo ? 'ob_volante' : 'ob_coraje';
}
/** A los tres minutos sin avanzar, un comentario. */
const PISTAS = { ob_puerta: 'c3_pi_puerta', ob_caja: 'c3_pi_caja', ob_taxi: 'c3_pi_taxi', ob_sombra: 'c3_pi_sombra', ob_juez: 'c3_pi_juez', ob_bajar: 'c3_pi_bajar', ob_chasis: 'c3_pi_chasis', ob_ruedas: 'c3_pi_ruedas', ob_motor: 'c3_pi_motor', ob_freno: 'c3_pi_freno', ob_calzas: 'c3_pi_calzas', ob_volante: 'c3_gl_volante' }; let meta = '', demora = 0;
function pista(dt) { const o = objetivo(); if (o !== meta) { meta = o; demora = 0; } demora += dt; if (demora < 180 || !libre() || hablante()) return; demora = 0; if (o === 'ob_taxi' && !estado.motorVerde) return avisar('tizon'); if (o === 'ob_motor' && !estado.cintaEncendida || o === 'ob_freno' && !estado.taxiEnCallejon) return avisar('evaristo'); if (PISTAS[o]) decir(PISTAS[o]); }
// ---- guardar ----
function guardar() { if (PRUEBA || !estado.empezado || estado.terminado) return; try { localStorage.setItem(CLAVE, JSON.stringify({ estado, activo, quienes: Object.fromEntries(Object.entries(quienes).map(([k, q]) => [k, { sala: q.sala, x: q.pj.obj.position.x, z: q.pj.obj.position.z, inv: q.inv }])) })); } catch { /* sin espacio: se juega igual */ } }
function cargar(p) { Object.assign(estado, NUEVO(), p.estado); activo = p.activo; for (const k in quienes) { const q = p.quienes[k]; quienes[k].inv = [...q.inv]; poner(quienes[k], q.sala, q.x, q.z); } detalle = toma = null; cam = null; gancho = null; arrastre = null;
  // partidas guardadas antes de que las ruedas dejaran el inventario y los celofanes se gastaran
  quitar(...RUEDAS); if (estado.taxiEnCallejon) quitar(...CELOFANES.map(c => 'papel_' + c)); colocar(); encuadrar(); hud(); }
const guardada = () => { try { const p = JSON.parse(localStorage.getItem(CLAVE)); return p?.estado?.empezado ? p : null; } catch { return null; } };

// ---- mouse ----
const ALCANCE = 2, rayo = new THREE.Raycaster(), raton = { x: 0, y: 0, dentro: false };
const zonas = PUNTOS.map(q => { const [w, h, d, x, y, z] = q.zona, o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); o.position.set(x, y + suelo(q.sala, x), z); o.visible = false; o.userData.punto = q; esc.g[q.sala].add(o); return o; });
/** Camina hasta lo que se tocó desde donde esté (como en el capítulo 1). Si algo lo frena antes de llegar, lo dice. */
const alcanzable = q => { const p = yo().pj.obj.position; return q.quieto || Math.hypot(q.x - p.x, q.z - p.z) < (q.alcance ?? ALCANCE) + .3; };
let apuntado = null, alcanza = false, enMano = null, ultimoCursor = ''; const libre = () => !pausa && !escena && !viajando && $('mochila').hidden && $('opciones').hidden && $('lectura').hidden;
const disponible = q => q.sala === vista() && (q.detalle ?? null) === (detalle?.nombre ?? null) && (!q.si || q.si());
function apuntar() {
  if (enMesa()) { apuntado = null; const [n, t] = raton.dentro && libre() ? apuntarMesa() : [null, ''], c = cursor(n ? 'usar' : 'flecha', false, imagen); if (c !== ultimoCursor) renderer.domElement.style.cursor = ultimoCursor = c; const e = $('etiqueta'); e.hidden = !t; e.textContent = t; e.style.left = Math.min(raton.x + 26, innerWidth - e.offsetWidth - 12) + 'px'; e.style.top = Math.min(raton.y + 22, innerHeight - e.offsetHeight - 12) + 'px'; return; }
  apuntado = null; if (raton.dentro && libre()) { rayo.setFromCamera(new THREE.Vector2(raton.x / innerWidth * 2 - 1, 1 - raton.y / innerHeight * 2), camera); apuntado = rayo.intersectObjects(zonas.filter(o => disponible(o.userData.punto))).map(i => i.object.userData.punto)[0] ?? null; }
  const p = yo().pj.obj.position; alcanza = !!apuntado; const c = cursor(enMano ?? (apuntado ? apuntado.cursor ?? 'usar' : 'flecha'), false, imagen); if (c !== ultimoCursor) renderer.domElement.style.cursor = ultimoCursor = c;
  const e = $('etiqueta'); e.hidden = !apuntado; if (!apuntado) return; const n = texto(apuntado.id); e.textContent = enMano ? `${texto('usar')} ${texto(enMano)} → ${n}` : n; e.style.left = Math.min(raton.x + 26, innerWidth - e.offsetWidth - 12) + 'px'; e.style.top = Math.min(raton.y + 22, innerHeight - e.offsetHeight - 12) + 'px';
}
/** Usa un punto, con lo que haya en la mano. */
async function usar(q) { const llevaba = enMano, f = llevaba ? q.con?.[llevaba] : () => q.usar(); enMano = null; if (!f) { hud(); return mirar(activo === 'evaristo' ? 'c3_ma_no' : 'c3_gl_no'); } callar(); if (!detalle) { await enEscena(() => acercarse(q)); if (!alcanzable(q)) return mirar(activo === 'evaristo' ? 'c3_ma_lejos' : 'c3_gl_lejos'); } await f(); if (!escena) guardar(); }
const seguir = e => { raton.x = e.clientX; raton.y = e.clientY; raton.dentro = true; };
renderer.domElement.addEventListener('pointerdown', e => { seguir(e); if (e.button || !enMesa() || !libre() || !(arrastre = ruedaEn(senalar()))) return; renderer.domElement.setPointerCapture(e.pointerId); sonar('rueda'); });
for (const t of ['pointerup', 'pointercancel']) renderer.domElement.addEventListener(t, e => { if (!arrastre) return; seguir(e); const n = arrastre; arrastre = null; if (enMesa()) soltarRueda(n, t === 'pointerup' ? ejeEn(senalar()) : null); });
renderer.domElement.addEventListener('pointermove', seguir); renderer.domElement.addEventListener('pointerleave', () => { raton.dentro = false; });
renderer.domElement.addEventListener('click', e => { seguir(e); apuntar(); if (apuntado && alcanza) usar(apuntado); });
addEventListener('contextmenu', e => { e.preventDefault(); if (enMano) { enMano = null; hud(); } else cerrarDetalle(); }); $('volver').onclick = () => cerrarDetalle();

// ---- inventario ----
function abrirInventario() { teclas.clear(); enMano = null; $('mtitulo').textContent = `${texto('bolsillos')} ${texto(activo)}`; $('mdetalle').textContent = texto(yo().inv.length ? 'elegir' : 'vacio'); $('objetos').className = yo().inv.length > 8 ? 'lleno' : yo().inv.length > 4 ? 'muchos' : ''; $('objetos').replaceChildren(...yo().inv.map(id => { const b = document.createElement('button'), i = new Image(), n = document.createElement('span'); b.dataset.id = id; i.src = imagen(id, 520); i.alt = ''; n.textContent = texto(id); b.append(i, n); b.onpointerenter = b.onfocus = () => { $('mdetalle').textContent = texto('d_' + id); }; b.onclick = () => { cerrarInventario(); if (id === 'recibo') return leer('recibo'); if (id === 'ramo' && !estado.depositoAbierto) return leer('ramo_cintas', 'c3_ma_ramo'); enMano = id; hud(); }; return b; })); sonar('inventario_abrir'); $('mochila').className = activo; $('mochila').hidden = false; hud(); $('objetos').querySelector('button')?.focus(); }
function cerrarInventario() { sonar('inventario_cerrar'); $('mochila').hidden = true; hud(); } $('mochila').onclick = e => { if (e.target === $('mochila')) cerrarInventario(); };

// ---- interfaz ----
function hud() {
  $('inv').textContent = `${texto(activo)} · ` + (enMano ? `${texto('en_mano')}: ${texto(enMano)} (${texto('guardar')})` : texto('abrir_inv') + (libreParaCambiar() ? ' · ' + texto('tecla_tab') : '')); $('objetivo').textContent = `${texto('objetivo')}: ${texto(objetivo())}`; $('aviso').hidden = !quienes[otro()].aviso || viajando; $('aviso').lastChild.textContent = texto(libreParaCambiar() ? 'aviso' : 'aviso_solo'); $('volver').hidden = !detalle || escena; pintarControles(); document.body.classList.toggle('cine', cortina || estado.terminado || (escena && !!toma));
}
/** Botones de los primeros planos: todo lo que se puede hacer ahí sin salir. Cada uno: [texto, qué hace, si está puesto]; un texto solo es un rótulo. */
const CONTROLES = {
  balanza: () => [[texto('b_manifiesto'), () => leer('manifiesto')], texto('b_bajar'), ...CAJAS.map(c => [texto(c), () => bajar(c), estado.enBalanza === c]), ...(estado.enBalanza ? [[texto('b_llevar'), elegirCaja]] : [])],
  farol: () => { const hay = CELOFANES.filter(c => tiene('papel_' + c)); return [texto(hay.length ? 'b_celofan' : 'b_sin_celofan'), ...hay.map(c => [texto(c), () => ponerCelofan(c), estado.celofanes.includes(c)]), [texto('b_senas'), hacerSenas]]; },
  ruedas: () => [texto(nota), ...(Object.values(estado.ruedas).every(Boolean) ? [[texto('b_empujar'), empujar]] : [])],
}; let pintado = '';
function pintarControles() {
  const l = detalle && !escena && !viajando && $('lectura').hidden && $('mochila').hidden && CONTROLES[detalle.nombre]?.() || [], firma = JSON.stringify(l); if (firma === pintado) return; pintado = firma; $('controles').hidden = !l.length;
  $('controles').replaceChildren(...l.map(q => { if (typeof q === 'string') { const p = document.createElement('p'); p.textContent = q; return p; } const [t, f, puesto] = q, b = document.createElement('button'); b.textContent = t; if (puesto !== undefined) b.setAttribute('aria-pressed', puesto); b.onpointerenter = () => sonar('menu_pasar'); b.onclick = () => { b.blur(); if (libre()) f(); }; return b; }));
}
const parrafos = l => $('ptexto').replaceChildren(...l.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
function panel(titulo, textos, a, b) { pausa = true; teclas.clear(); $('ptitulo').textContent = titulo; parrafos(textos); for (const [id, [t, f]] of [['seguir', a], ['salir', b]]) { $(id).textContent = t; $(id).onclick = f; } $('panel').hidden = false; $('seguir').focus(); }
const reanudar = () => { $('panel').hidden = true; pausa = false; reloj.update(); }, alMenu = () => { location.href = 'index.html'; };
const abrirPanel = () => panel(texto('titulo'), [`${texto('objetivo')}: ${texto(objetivo())}`, texto('teclas'), ...(libreParaCambiar() ? [texto('tecla_tab')] : [])], [texto('seguir'), reanudar], [texto('menu'), alMenu]);
/** El resumen del capítulo y, de ahí, el video que lleva al siguiente (public/video/cap3_cap4.mp4). */
function terminar() {
  marcarProgreso(4); if (!abierto(4)) return panel(texto('fin_titulo'), [texto('fin_texto'), texto('fin_pronto')], [texto('menu'), alMenu], [texto('empezar'), () => location.reload()]);   // el capítulo 4 todavía no está listo
  panel(texto('fin_titulo'), [texto('fin_texto')], [texto('fin_seguir'), () => { location.href = 'video.html?v=cap3_cap4'; }], [texto('menu'), alMenu]); }

// ---- controles ----
const teclas = new Set(), DIR = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }; let musica;
addEventListener('keydown', e => {
  if (pausa) { if (e.code === 'Escape' && !e.repeat && estado.empezado && !estado.terminado) $('seguir').click(); return; }
  if (cerrarLectura) { if (['Escape', 'Space', 'Enter'].includes(e.code) && !e.repeat) { e.preventDefault(); cerrarLectura(); } return; }
  if (!$('mochila').hidden) { if (['Escape', 'KeyI'].includes(e.code) && !e.repeat) cerrarInventario(); return; }
  if (e.code === 'Escape') { if (enMano) { enMano = null; return hud(); } if (detalle && !escena) return cerrarDetalle(); return abrirPanel(); }
  if (!$('opciones').hidden) { const b = [...$('opciones').querySelectorAll('button')], p = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code]; if (p) { e.preventDefault(); const i = b.indexOf(document.activeElement); b[i < 0 ? 0 : (i + p + b.length) % b.length].focus(); } else if (!e.repeat) b[+e.key - 1]?.click(); return; }
  if (DIR[e.code] || e.code === 'Tab' || e.code === 'Space') e.preventDefault(); teclas.add(e.code); if (e.repeat) return;
  if (e.code === 'Space') saltar(); if (e.code === 'KeyM') musica?.alternar(); if (e.code === 'KeyI' && libre()) abrirInventario(); if (e.code === 'Tab' && libre() && libreParaCambiar()) cambiar().then(llegada).then(guardar);
});
addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => teclas.clear());

// ---- bucle ----
const fw = new THREE.Vector3(), mv = new THREE.Vector3(), reloj = new THREE.Timer(); let ejes = null, boca = 0, prisa = 1;
function mover(dt) {
  const q = yo(), { pj } = q; let x = 0, z = 0, quiere = postura?.clip ?? (conversando && hablante() === activo ? 'hablar' : 'idle'); if (!escena && !viajando && !detalle && !cerrarLectura) for (const t of teclas) if (DIR[t]) { x += DIR[t][0]; z += DIR[t][1]; }
  if (camino) quiere = caminar(dt); else if (gesto && !(gesto.libre && (x || z))) { quiere = gesto.clip; gesticular(dt); }
  else if (x || z) { if (gesto) soltarGesto(); if (!ejes) { camera.getWorldDirection(fw); fw.y = 0; ejes = fw.normalize().clone(); } mv.copy(ejes).multiplyScalar(z); mv.x += -ejes.z * x; mv.z += ejes.x * x; const d = girar(q, Math.atan2(mv.x, mv.z), dt); quiere = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 'run' : 'walk'; const v = pj.vel[quiere] * Math.max(0, Math.cos(d)) * dt, p = pj.obj.position, ax = p.x, az = p.z; avanzar(SALAS[q.sala], p, Math.sin(q.rumbo) * v, Math.cos(q.rumbo) * v, CUERPO[activo]); if (Math.hypot(p.x - ax, p.z - az) < v * .15 && Math.abs(d) < .3) quiere = 'idle'; } else ejes = null;
  pj.animar(quiere);
}
/** En la calle, los pies siguen la pendiente. */
const pisar = q => { if (q.sala === 'calle') { const p = q.pj.obj.position; p.y = suelo('calle', p.x) + (q.alza ?? 0); } };
function paso(dt, t) {
  mover(dt); for (const k in quienes) { const q = quienes[k]; pisar(q); q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt); } postura?.(); for (const k in npc) { moverNpc(k, dt); pisar(npc[k]); }
  const quiere = apertura(t); boca += (quiere - boca) * (1 - Math.exp(-(quiere > boca ? 40 : 30) * dt)); for (const [k, q] of [...Object.entries(quienes), ...Object.entries(npc)]) q.pj.boca(k === hablante() ? boca : 0);
  sonidos.actualizar(cortina ? null : vista()); if (!detalle && vista() === yo().sala) sonidos.pisar(activo, yo().pj.actual, dt); const tiembla = esc.actualizar(t); if (!viajando && !esc.bajando) { encuadrar(); if (tiembla) { const [ox, oy] = SALAS[vista()].o, p = cam.pos ?? cam[1]; camera.position.set(p[0] + ox + Math.sin(t * 61) * .02 * tiembla, p[1] + oy + Math.sin(t * 47) * .02 * tiembla, p[2]); } } pista(dt);
}
poner(quienes.evaristo, 'calle', -6.9, 1.62, Math.PI); poner(quienes.tizon, 'chatarra', -6.6, .5, -.5); colocar();
// se preparan los materiales de cada ambiente antes de empezar, para que no se trabe al cambiar
for (const s in SALAS) { esc.ver(s, 0); const c = SALAS[s].camaras[0]; cortarA(s, c.pos, c.mira); renderer.render(scene, camera); } cam = null; encuadrar(); hud(); renderer.render(scene, camera); $('cargando').hidden = true;
const sombras = repartirSombras(scene), fluidez = cuidarFluidez(renderer);
let atenuada = 1, reloj2 = 0; renderer.setAnimationLoop(ahora => { fluidez(ahora); reloj.update(); apuntar(); { const f = fondo * (hablante() ? BAJO_VOZ : 1); if (f !== atenuada) musica?.atenuar(atenuada = f); } if (!pausa) { const d = Math.min(reloj.getDelta(), .1); for (let i = 0; i < prisa; i++) paso(d, reloj2 += d); } sombras(); renderer.render(scene, camera); });
/** Escena de apertura: el auto negro. */
const comenzar = () => { reanudar(); estado.empezado = true; return enEscena(async () => {
  const m = quienes.evaristo; poner(m, 'calle', -6.9, 1.62, Math.PI); plano('apertura'); sonar('autoPasa', .5); await esc.pasarAuto('limusina', -17, -7.0, 3.4, .1, k => 1 - (1 - k) ** 2.2); await espera(.5); plano('ventanilla'); sonar('retrato'); esc.soplar('calle', -7.2, 2.2, 1.1, { n: 5, tam: .2, color: '#b8c0d0', fuerza: .4 }); await charlar('c3_le_baston', 'c3_ma_suerte', 'c3_le_suerte', 'c3_ma_que_hay', 'c3_le_ascenso', 'c3_ma_de_verdad', 'c3_le_caja'); hacer('alcanzar', { papel: 'ramo', mitad: 'segunda' }); dar(...BOLSILLOS.evaristo); await espera(1.6); plano('apertura'); sonar('autoPasa', .5); await esc.pasarAuto('limusina', -7.0, 17, 4, .1, k => k * k); esc.E.limusina.visible = false; poner(m, 'calle', -6.9, .9, .4); plano(null); await decir('c3_ma_sin_salpicar'); await leer('ramo_cintas', 'c3_ma_ramo');
}); };
musica = crearMusica('audio/capitulo3.mp3', () => {}, .4);
{ const p = guardada(); if (p) panel(texto('titulo'), [texto('intro')], [texto('continuar'), () => { cargar(p); reanudar(); }], [texto('empezar'), () => { localStorage.removeItem(CLAVE); comenzar(); }]); else panel(texto('titulo'), [texto('intro'), texto('teclas')], [texto('capitulo') + tr(': empezar', ': start'), comenzar], [texto('menu'), alMenu]); }
if (import.meta.env.DEV) window.__cap3 = { estado, quienes, npc, esc, scene, camera, renderer, PUNTOS, TOMAS, SALAS, MESA, RADIO, choca, plano, colocar, cargar, NUEVO, BOLSILLOS, usar, preguntar, disponible, saltar, cerrarDetalle, abrirDetalle, cambiar, poner, cruce, decir, leer, objetivo, prisa(n) { prisa = n; }, enMano(x) { enMano = x; hud(); }, lectura: () => cerrarLectura, ruta,
  /** Para probar: un píxel desde el que se puede tocar el punto `id`, o null si no se ve. */
  tocable(id) { camera.updateMatrixWorld(); const r = []; for (let y = .98; y > 0; y -= .02) for (let x = .01; x < 1; x += .0125) { rayo.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera); if (rayo.intersectObjects(zonas.filter(o => disponible(o.userData.punto)))[0]?.object.userData.punto.id === id) r.push([x * innerWidth, y * innerHeight]); } return r[r.length >> 1] ?? null; }, get activo() { return activo; }, set activo(v) { activo = v; cam = null; }, get escena() { return escena; }, get detalle() { return detalle?.nombre ?? null; }, get toma() { return toma?.nombre ?? null; }, get viajando() { return viajando; }, get pausa() { return pausa; } };
