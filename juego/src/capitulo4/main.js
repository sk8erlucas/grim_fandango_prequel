import { marcarProgreso } from '../completo.js';
import * as THREE from 'three';
import { cursor } from '../capitulo1/iconos.js';
import { cuidarFluidez, repartirSombras } from '../rendimiento.js';
import { cargarPapeles, imagen, marcarPedido, papel } from './papeles.js';
import { precargarBolsillos } from '../precarga.js';
import { crearMusica } from '../musica.js';
import { crearEscenario, SALAS, TOMAS, AUTO, camaraEn, choca } from './escenario.js';
import { EVARISTO, TIZON, MALLAS, cargarPersonaje } from '../personajes.js';
import { apertura, callar, decir, hablante, saltar, texto } from './dialogos.js';
import { crearSonidos } from './sonidos.js';
import { acomodar } from '../postura.js';
import { objeto } from './modelos.js';
import { tr } from '../idioma.js';
document.getElementById('cargando').textContent = tr('Cargando…', 'Loading…'); document.title = tr(document.title, 'The Prequel · Chapter 4');
// Capítulo 4. Mismas reglas que el 2 y el 3. Lo nuevo: los objetos viajan por el tubo en las dos direcciones, los ruidos hay que apagarlos, y al final
// Manny y Glottis están en el mismo lugar: de Manny solo se ve la sombra (`fantasma`). Se cambia de personaje con Tab desde el paso 4.
// La partida se guarda sola después de cada acción.
const $ = id => document.getElementById(id), PRUEBA = import.meta.env.DEV && new URLSearchParams(location.search).has('prueba');
document.fonts.load('400 128px Limelight'); await Promise.all([precargarBolsillos(), cargarPapeles(), document.fonts.ready]);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .05, 80), esc = await crearEscenario(scene, renderer);
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }; addEventListener('resize', resize); resize();
const sonidos = crearSonidos(), sonar = (n, v) => sonidos.sonar(n, v), espera = s => esc.espera(s);

// ---- estado del capítulo ----
const NUEVO = () => ({ empezado: false, leidos: {}, contradiccionVista: false, tieneOrden: false, tienePedido: false, pedidoEnviado: false, llegaGaraje: [], llegaOficina: [], marcas: [], maquinaRara: false, tieneCera: false, tieneAceite: false, tieneHollin: false, mezcla: [], betunListo: false, betunEnviado: false, cambioLibre: false,
  betunRecibido: false, tieneBufanda: false, zapatosListos: false, dibujoVisto: false, bujiaVista: false, tieneReglamento: false, bujiaCambiada: false, bujiaEnviada: false, motorVisto: false, bujiaPuesta: false, correaTensa: false, escapeRemendado: false, motorSuave: false,
  firmaVista: false, ordenEnCarpeta: false, tieneCinta: false, carpetaUrgente: false, ventanaAbierta: false, carpetaEnRepisa: false, turnoCancelado: false, turnoRecuperado: false, compresorApagado: false, radioApagada: false, goteraApagada: false, silencio: false,
  maquinaInsulta: false, tieneCorneta: false, cornetaCaida: false, cornetaTomada: false, tieneLlave: false, ascensorLlamado: false, tienePera: false, tieneCapsula: false, bocinaPiezas: [], bocinaArmada: false, bocinaHaciaTubo: false, convergio: false, tieneGuadana: false, corbataAcomodada: false, golpes: false, terminado: false });
const estado = NUEVO();
const CLAVE = 'capitulo4', FICHAS = { eva: 'Eva', alma: 'Alma Buendía', domino: 'Domino' };
const [pjM, pjG, ...pjs] = await Promise.all([EVARISTO, TIZON, ...Object.entries(FICHAS).map(([archivo, nombre]) => ({ nombre, archivo, malla: MALLAS[archivo] }))].map(f => cargarPersonaje(f, scene)));
const BOLSILLOS = { evaristo: ['copia', 'recibo'], tizon: ['destornillador', 'llave_inglesa'] };
const quienes = { evaristo: { pj: pjM, sala: 'oficina', inv: [...BOLSILLOS.evaristo], rumbo: 0, aviso: false }, tizon: { pj: pjG, sala: 'garaje', inv: [...BOLSILLOS.tizon], rumbo: 0, aviso: false } };
const npc = Object.fromEntries(Object.keys(FICHAS).map((k, i) => [k, { pj: pjs[i], sala: null, rumbo: 0, clip: 'idle', habla: 'hablar', ruta: null }]));
let activo = 'evaristo', escena = false, pausa = true, detalle = null, toma = null, viajando = false, cortina = false, fantasma = false, postura = null;
const yo = () => quienes[activo], otro = () => (activo === 'evaristo' ? 'tizon' : 'evaristo'), libreParaCambiar = () => estado.cambioLibre && !estado.convergio && !estado.terminado;
const poner = (q, sala, x, z, rumbo, y = 0) => { q.sala = sala; if (sala) { esc.g[sala].add(q.pj.obj); q.pj.obj.position.set(x, y, z); } if (rumbo !== undefined) q.rumbo = rumbo; q.pj.obj.visible = !!sala; };
/** Regla de la historia: los dos protagonistas nunca se ven a la vez. En los primeros planos y en las escenas ajenas no se ve a ninguno. */
const vista = () => toma?.[0] ?? detalle?.[0] ?? yo().sala;
/** Qué juego de luces corresponde a un lugar: en el garaje hay uno por cámara. */
const luzDe = (sala, x) => Math.max(0, SALAS[sala].camaras.findIndex(c => x >= c.x[0] && x < c.x[1]));
function mostrar() { const v = vista(), t = toma ?? detalle; for (const k in quienes) quienes[k].pj.obj.visible = k === activo && (toma || !detalle) && !(toma && toma.sin) && quienes[k].sala === v; for (const k in npc) npc[k].pj.obj.visible = !!npc[k].sala; esc.ver(v, t ? luzDe(v, t[2][0]) : Math.max(0, SALAS[v].camaras.indexOf(cam))); document.body.classList.toggle('cine', cortina || estado.terminado || (escena && !!toma)); }

// ---- cámaras ----
const mira = new THREE.Vector3(); let cam = null;
const TOMA = (n, sin = false) => Object.assign([...TOMAS[n]], { nombre: n, sin });
function cortarA(sala, pos, m) { const [ox, oy] = SALAS[sala].o; camera.position.set(pos[0] + ox, pos[1] + oy, pos[2]); mira.set(m[0] + ox, m[1] + oy, m[2]); camera.lookAt(mira); }
function encuadrar() { const t = toma ?? detalle; if (t) { if (cam !== t) { cam = t; mostrar(); cortarA(...t); } return; } const c = fantasma ? SALAS.garaje.sombra : camaraEn(yo().sala, yo().pj.obj.position, cam); if (c !== cam) { cam = c; mostrar(); cortarA(yo().sala, c.pos, c.mira); } }
/** Pone una toma. `sin`: sin protagonistas. Con null vuelve a la cámara del ambiente. */
const plano = (n, sin) => { toma = n ? TOMA(n, sin) : null; cam = null; encuadrar(); hud(); };
const telon = async (si, seg = .35) => { $('telon').style.transitionDuration = seg + 's'; $('telon').classList.toggle('baja', si); await espera(seg); };
/** Cambia de personaje: la cámara sube o baja por el tubo. */
async function cambiar() {
  if (viajando) return; viajando = true; callar(); soltarGesto(); enMano = null; detalle = null; toma = null; yo().pj.animar('idle'); sonar('viaje_conducto'); hud(); const s = activo === 'evaristo' ? -1 : 1, p0 = camera.position.clone(), m0 = mira.clone();
  const fin = telon(true, .5); await esc.animar(.5, k => { camera.position.set(p0.x, p0.y + s * 2.6 * k * k, p0.z); camera.lookAt(m0.x, m0.y + s * 2.6 * k * k, m0.z); }); await fin; activo = otro(); yo().aviso = false; cam = null; encuadrar(); hud();
  const p1 = camera.position.clone(), m1 = mira.clone(), sale = telon(false, .55); await esc.animar(.7, k => { const q = (1 - k) ** 3 * -s * 2.2; camera.position.set(p1.x, p1.y + q, p1.z); camera.lookAt(m1.x, m1.y + q, m1.z); }); await sale; viajando = false; hud();
}
function avisar(quien) { if (quien === activo) return; quienes[quien].aviso = true; hud(); sonar('clank'); }
/** Pasa a otro ambiente por una puerta. */
async function pasar(sala, x, z, rumbo) { sonar('puerta'); await telon(true, .28); poner(yo(), sala, x, z, rumbo); detalle = null; toma = null; cam = null; encuadrar(); hud(); await telon(false, .28); }

// ---- gestos y caminata ----
let gesto = null, camino = null; const mano = new THREE.Vector3();
const girar = (q, a, dt, r = 11) => { const d = Math.atan2(Math.sin(a - q.rumbo), Math.cos(a - q.rumbo)); q.rumbo += d * (1 - Math.exp(-r * dt)); return d; };
/** Camino sin atravesar muebles: directo, en ángulo recto o por el frente de la sala. */
function ruta(q, x, z) { const p = q.pj.obj.position, frente = SALAS[q.sala].z[1] - .3; const libre = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .06) || 1; for (let i = 1; i <= n; i++) if (choca(q.sala, { x: a[0] + (b[0] - a[0]) * i / n, z: a[1] + (b[1] - a[1]) * i / n })) return false; return true; }; const ops = [[], [[p.x, z]], [[x, p.z]], [[p.x, frente], [x, frente]]].map(o => [...o, [x, z]]); return ops.find(o => o.every((b, i) => libre(i ? o[i - 1] : [p.x, p.z], b))) ?? ops[3]; }
function acercarse(p) { soltarGesto(); teclas.clear(); const q = yo(); return new Promise(listo => { camino = { q, pasos: p.quieto ? [[q.pj.obj.position.x, q.pj.obj.position.z]] : ruta(q, p.x, p.z), haciaX: p.haciaX ?? p.zona[3], haciaZ: p.haciaZ ?? p.zona[5], t: 0, listo }; }); }
function hacer(clip, { papel: pa, mitad, contacto, libre } = {}) { soltarGesto(); if (pa) esc.enMano.poner(pa); return new Promise(listo => { gesto = { q: yo(), clip, papel: pa, mitad, contacto, libre, t: 0, dur: yo().pj.duracion(clip), listo }; }); }
function soltarGesto() { const g = gesto; gesto = null; esc.enMano.visible = false; g?.listo(); }
function gesticular(dt) { const g = gesto; g.t += dt; const k = g.t / g.dur, antes = k < .5, h = esc.enMano; g.q.pj.mano(mano); h.visible = !!g.papel && g.q.pj.obj.visible && k > .1 && k < .92 && (g.mitad === 'primera' ? antes : g.mitad === 'segunda' ? !antes : true); h.position.copy(mano); h.rotation.set(0, g.q.rumbo, 0); h.position.x += Math.sin(g.q.rumbo) * .07; h.position.z += Math.cos(g.q.rumbo) * .07; if (!antes && g.contacto) { const f = g.contacto; g.contacto = null; f(); } if (k >= 1 && gesto === g) soltarGesto(); }
function caminar(dt) {
  const c = camino, { q } = c, p = q.pj.obj.position; c.t += dt; if (c.pasos.length > 1 && Math.hypot(c.pasos[0][0] - p.x, c.pasos[0][1] - p.z) < .05) c.pasos.shift(); const dx = c.pasos[0][0] - p.x, dz = c.pasos[0][1] - p.z, falta = Math.hypot(dx, dz);
  if (falta > .04 && c.t < 9 && !c.quieto) { const d = girar(q, Math.atan2(dx, dz), dt), v = Math.min(falta, q.pj.vel.walk * Math.max(0, Math.cos(d)) * dt), ax = p.x, az = p.z; p.x += dx / falta * v; if (choca(q.sala, p)) p.x = ax; p.z += dz / falta * v; if (choca(q.sala, p)) p.z = az; if (Math.abs(d) < .5 && Math.hypot(p.x - ax, p.z - az) < v * .3) c.trabado = (c.trabado ?? 0) + dt; if (c.trabado > .25) c.quieto = true; return 'walk'; }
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
const parar = (k, sala, x, z, r, y) => { poner(npc[k], sala, x, z, r, y); Object.assign(npc[k], { clip: 'idle', habla: 'hablar', ruta: null, meta: undefined }); }, sentar = (k, ...a) => { parar(k, ...a); Object.assign(npc[k], { clip: 'sentado', habla: 'sentado_hablar' }); };
function colocar() {
  const e = estado; for (const k in npc) { npc[k].sala = null; npc[k].gesto = null; npc[k].ruta = null; }
  sentar('eva', 'recepcion', 0, -1.44, 0, .07); if (!e.contradiccionVista) sentar('alma', 'oficina', -.78, -.48, Math.PI / 2, .16);
  if (e.maquinaInsulta && !e.cornetaCaida) { parar('domino', 'pasillo', -2.75, -.35, Math.PI + .1); npc.domino.clip = 'hablar'; } else if (e.turnoCancelado && !e.turnoRecuperado) parar('domino', 'pasillo', 1.75, .1, -1.2); else parar('domino', 'pasillo', 2.62, -2.2, .1);
  esc.aplicar(e); hacerSombra(e.convergio); mostrar();
}
/** La escena final: Manny deja de verse, pero sigue haciendo sombra. */
const nada = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), pieles = []; pjM.obj.traverse(o => { if (o.isMesh) pieles.push([o, o.material]); }); const guadana = objeto('guadana', scene); guadana.traverse(o => { if (o.isMesh) { o.material = nada; o.castShadow = true; } }); guadana.visible = false;
const LIMITES = [SALAS.garaje.x, SALAS.garaje.z]; const invisible = si => { for (const [o, m] of pieles) o.material = si ? nada : m; };
function hacerSombra(si) { si = !!si; fantasma = si; invisible(si); esc.modoSombra(si); [SALAS.garaje.x, SALAS.garaje.z] = si ? [[2.9, 7.9], [-2.0, -1.0]] : LIMITES; if (si) { quienes.tizon.sala = null; activo = 'evaristo'; cam = null; } }
// Glottis lleva la otra media corbata en la muñeca
{ const h = pjG.obj.getObjectByName('handL'), o = objeto('media_corbata', scene, 0, 0, 0, 0, .95), v = new THREE.Vector3(); pjG.obj.updateWorldMatrix(true, true); h.getWorldPosition(v); o.position.set(v.x + .05, v.y - .22, v.z + .02); o.rotation.y = Math.PI / 2; o.updateWorldMatrix(true, true); h.attach(o); }

// ---- interacciones ----
const quitar = o => { for (const k in quienes) { const i = quienes[k].inv.indexOf(o); if (i >= 0) quienes[k].inv.splice(i, 1); } }, dar = (...o) => { yo().inv.push(...o); hud(); };
const mirar = (...ids) => decir(...ids);
let conversando = false; const charlar = async (...ids) => { conversando = true; try { await decir(...ids); } finally { conversando = false; } };
/** Muestra un papel grande para leerlo. */
let cerrarLectura = null; const hojear = id => { const c = document.createElement('canvas'), o = papel(id); c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); $('hoja').replaceChildren(c); };
function leer(id, ...ids) { hojear(id); $('lectura').className = ''; $('lectura').hidden = false; sonar('papel'); hud(); decir(...ids); return new Promise(l => { cerrarLectura = () => { cerrarLectura = null; $('lectura').hidden = true; callar(); sonar('papel'); hud(); l(); }; }); }
$('lectura').onclick = () => cerrarLectura?.();
/** Bloquea los controles mientras dura una acción, y guarda la partida al terminar. */
let nivel = 0; async function enEscena(f) { nivel++; escena = true; hud(); try { return await f(); } finally { if (!--nivel) { escena = false; guardar(); } hud(); } }
const tomar = (id, frase, al) => enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto: al }); await decir(frase); });
const abrirDetalle = n => { soltarGesto(); detalle = TOMA(n); cam = null; encuadrar(); hud(); };
function cerrarDetalle() { if (!detalle || escena) return; detalle = null; enMano = null; cam = null; encuadrar(); hud(); }

const tiene = o => yo().inv.includes(o);
const recordar = (...ids) => ids.forEach(id => { if (!yo().inv.includes(id)) yo().inv.push(id); });
/** Usa un objeto que se gasta: se va del bolsillo en el momento en que toca su lugar. */
const gastar = (id, sonido, al) => hacer('alcanzar', { papel: id, mitad: 'primera', contacto() { quitar(id); sonar(sonido); al?.(); hud(); } });
const nadaDe = (frase, ...ids) => Object.fromEntries(ids.map(i => [i, () => mirar(frase)]));

// ---- el tubo: lo que se manda llega cuando se cambia de personaje ----
const JUNTO = { evaristo: ['oficina', 2.45, -.75], tizon: ['garaje', -3.1, -2.12] };
/** Entrega lo que esperaba al personaje activo. Se llama después de cada cambio. */
async function llegada() {
  const e = estado, clave = activo === 'tizon' ? 'llegaGaraje' : 'llegaOficina'; if (!e[clave].length) return;
  return enEscena(async () => { while (e[clave].length) { const q = e[clave].shift();
    if (q === 'corneta') { poner(yo(), 'garaje', -6.0, -1.5, -2.4); plano('caida'); await espera(.4); sonar('clank'); setTimeout(() => sonar('rebote'), 900); await esc.caerCorneta(); plano(null); continue; }
    const [sala, x, z] = JUNTO[activo]; poner(yo(), sala, x, z, Math.PI); plano(activo === 'tizon' ? 'correo' : 'tubo'); await espera(.3); sonar('llega'); await esc.recibir(sala);
    if (q === 'pedido') { await hacer('alcanzar', { papel: 'pedido', mitad: 'segunda' }); recordar('pedido'); await decir('c4_gl_crecio'); await leer('pedido', 'c4_gl_poema'); }
    if (q === 'betun') { await hacer('alcanzar', { papel: 'betun', mitad: 'segunda' }); recordar('betun', 'pedido'); e.betunRecibido = true; await decir('c4_ma_llego_betun'); $('novedad').textContent = texto('tab_libre'); $('novedad').hidden = false; setTimeout(() => { $('novedad').hidden = true; }, 5500); }
    if (q === 'bujia') { await hacer('alcanzar', { papel: 'bujia', mitad: 'segunda' }); recordar('bujia', 'pedido'); await decir('c4_gl_bujia'); }
    plano(null); } });
}

// ---- Manny: la oficina ----
async function hablarAlma() { return charlar('c4_al_examenes', 'c4_al_charla'); }
const leerDeAlma = (id, frase) => () => { estado.leidos[id] = true; return leer(id, frase); };
/** Muestra un papel al costado mientras se elige. */
const conPapel = async (id, f) => { hojear(id); $('lectura').className = 'pregunta'; $('lectura').hidden = false; try { return await f(); } finally { $('lectura').hidden = true; $('lectura').className = ''; } };
async function comparar() {
  const l = estado.leidos; if (!(l.ficha && l.meritos && l.copia)) return mirar('c4_ma_leer_antes');
  return enEscena(async () => {
    for (const [q, buena, ops, pa] of [['ficha', 'o_f_viaje', ['o_f_deudas', 'o_f_viaje', 'o_f_oficio'], 'ficha'], ['tabla', 'o_t_primera', ['o_t_barco', 'o_t_primera', 'o_t_pie'], 'meritos'], ['lista', 'o_l_hl', ['o_l_perdio', 'o_l_hl', 'o_l_cedio'], 'copia']]) await conPapel(pa, async () => { await decir(`c4_ma_q_${q}`); while (await preguntar(ops) !== buena) await decir(`c4_ma_no_${q}`); });
    detalle = null; poner(yo(), 'oficina', .35, .55, -2.2); plano('alma'); sonar('retrato'); await charlar('c4_ma_contradiccion', 'c4_al_error', 'c4_ma_error', 'c4_al_examenes', 'c4_ma_hotel', 'c4_al_chau');
    plano(null); parar('alma', 'oficina', -.15, .15, 1.2); const sale = andar('alma', [[1.2, .75], [3.3, .3], [3.72, -1.05]], { rumbo: Math.PI }); await sale; sonar('puerta'); npc.alma.sala = null; estado.contradiccionVista = true; colocar(); await decir('c4_ma_nadie');
  });
}
/** Llena el pedido y lo manda. Si algo está mal, vuelve lo que pidió. */
async function mandarPedido() { return enEscena(async () => {
  const m = []; marcarPedido(m); await conPapel('pedido', async () => { for (const ops of [['o_marron', 'o_cualquiera', 'o_negro'], ['o_mate', 'o_brillante'], ['o_interior', 'o_exterior']]) { m.push({ o_negro: 'negro', o_marron: 'marrón', o_cualquiera: 'cualquiera', o_brillante: 'brillante', o_mate: 'mate', o_exterior: 'exterior', o_interior: 'interior' }[await preguntar(ops)]); marcarPedido(m); hojear('pedido'); sonar('firma'); } await espera(.7); });
  plano('tubo'); hacer('alcanzar', { papel: 'pedido', mitad: 'primera' }); await espera(.5); sonar('aire'); decir('c4_ma_mandar'); await esc.mandar('oficina'); await espera(.8);
  const mal = m[0] !== 'negro' ? ['pintura_amarilla', 'c4_ma_pintura'] : m[1] !== 'brillante' ? ['carbon', 'c4_ma_carbon'] : m[2] !== 'exterior' ? ['aceite_ensalada', 'c4_ma_ensalada'] : null;
  if (mal) { sonar('llega'); await esc.recibir('oficina'); hacer('alcanzar', { papel: mal[0], mitad: 'segunda' }); await decir(mal[1]); marcarPedido([]); if (!estado.maquinaRara) { estado.maquinaRara = true; await decir('c4_ma_maquina_rara'); } plano(null); return; }
  quitar('pedido'); estado.marcas = m; estado.pedidoEnviado = true; estado.llegaGaraje.push('pedido'); plano(null); await cambiar(); await llegada();
}); }
function tuboManny() { const e = estado; return mirar(e.betunRecibido && e.dibujoVisto && !e.bujiaEnviada ? 'c4_ma_falta_bujia' : tiene('pedido') && !e.pedidoEnviado ? 'c4_ma_tubo' : e.tieneOrden && !e.pedidoEnviado ? 'c4_ma_sin_pedido' : e.pedidoEnviado ? 'c4_ma_tubo_vacio' : 'c4_ma_tubo'); }
const mandarBujia = () => enEscena(async () => { plano('tubo'); decir('c4_ma_mandar_bujia'); await gastar('bujia', 'clank', () => quitar('pedido')); sonar('aire'); await esc.mandar('oficina'); estado.bujiaEnviada = true; estado.llegaGaraje.push('bujia'); plano(null); avisar('tizon'); });

// ---- Manny: la recepción ----
async function hablarEva() {
  const e = estado; if (!e.tieneOrden) return enEscena(async () => { plano('eva'); await charlar('c4_ev_hola', 'c4_ma_turno', 'c4_ev_orden', 'c4_ma_y_si', 'c4_ev_paseo'); gestoNpc('eva', 'sentado_hablar', 1); hacer('alcanzar', { papel: 'orden', mitad: 'segunda' }); sonar('papel'); await espera(1.2); dar('orden'); e.tieneOrden = true; await charlar('c4_ev_zapatos', 'c4_ev_betun'); plano(null); await decir('c4_ma_orden'); });
  if (e.zapatosListos && e.turnoRecuperado && !e.tieneLlave) return enEscena(async () => { plano('eva'); if (e.cornetaCaida) await charlar('c4_ev_silencio'); await charlar('c4_ma_eva_llave', 'c4_ev_llave'); await hacer('alcanzar', { papel: 'llave_armario', mitad: 'segunda', contacto: () => sonar('clank') }); e.tieneLlave = true; dar('llave_armario'); plano(null); });
  if (e.zapatosListos && !e.firmaVista) return pedirFirma();
  if (e.dibujoVisto && !e.bujiaCambiada) { e.bujiaVista = true; return charlar('c4_ev_novela'); }
  if (!e.zapatosListos) return charlar('c4_ev_recuerda'); if (!e.ordenEnCarpeta) return charlar('c4_ev_carpeta'); if (!e.carpetaUrgente) return charlar('c4_ev_martes', 'c4_ev_carpeta'); if (!e.ventanaAbierta) return charlar('c4_ev_humo'); if (!e.turnoRecuperado) return charlar('c4_ev_duerme'); return charlar(e.cornetaCaida ? 'c4_ev_silencio' : 'c4_ev_falta');
}
const pedirFirma = () => enEscena(async () => { plano('eva'); await charlar('c4_ma_firma'); plano('intercom', true); esc.luzCopal(1); sonar('clank'); await decir('c4_co_urgente'); esc.luzCopal(0); plano('eva'); await charlar('c4_ev_martes', 'c4_ev_carpeta', 'c4_ev_humo'); estado.firmaVista = true; plano(null); });
const cambiarReglamento = () => enEscena(async () => { plano('eva'); await charlar('c4_ma_cambio', 'c4_ev_de_que', 'c4_ma_un_hombre'); await gastar('reglamento', 'trapo', () => { estado.bujiaCambiada = true; colocar(); }); await decir('c4_ev_terror'); await hacer('alcanzar', { papel: 'bujia', mitad: 'segunda', contacto: () => sonar('clank') }); dar('bujia'); plano(null); });
async function guardarOrden() { if (!estado.zapatosListos) return mirar('c4_ma_orden'); if (!estado.firmaVista) await pedirFirma(); return enEscena(async () => { plano('pila'); await gastar('orden', 'papel', () => { estado.ordenEnCarpeta = true; }); await decir('c4_ma_en_carpeta'); plano(null); }); }
async function ponerCinta() { if (!estado.ordenEnCarpeta) return mirar('c4_ma_cinta_sin_orden'); return enEscena(async () => { plano('pila'); await gastar('cinta_roja', 'trapo', () => { estado.carpetaUrgente = true; }); decir('c4_ma_cinta_puesta'); await esc.moverPila(estado); sonar('papel'); await espera(1.6); plano('eva'); await charlar('c4_ev_rojo'); plano(null); if (estado.ventanaAbierta) await alaRepisa(); else await charlar('c4_ev_humo'); }); }
const abrirVentana = () => enEscena(async () => { await hacer('alcanzar', { contacto: () => sonar('palanca') }); await esc.abrirVentana(); estado.ventanaAbierta = true; sonar('aire', .4); await decir('c4_ma_ventana'); if (estado.carpetaUrgente) await alaRepisa(); });
/** Con la ventana abierta y la carpeta arriba de todo, Eva pone la pila a salvo... justo al lado del tubo. */
async function alaRepisa() { plano('eva'); await charlar('c4_ev_vuelan'); plano('repisa', true); estado.carpetaEnRepisa = true; await esc.moverPila(estado); sonar('papel'); await decir('c4_ma_perfecta'); plano('humo', true); esc.luzCopal(1); await decir('c4_co_ronca'); esc.luzCopal(0); plano('eva'); await charlar('c4_ev_duerme', 'c4_ma_ronca'); plano(null); }

// ---- Manny: el pasillo ----
async function alPasillo() { await enEscena(async () => { await pasar('pasillo', -5.8, -.75, .5); if (estado.carpetaEnRepisa && !estado.turnoCancelado) await cancelar(); }); }
async function cancelar() {
  sonar('retrato'); parar('domino', 'pasillo', 1.1, .15, -1.5); const m = acercarse({ x: -.1, z: .15, zona: [0, 0, 0, 1.1, 1, .15] }); plano('domino'); poner(yo(), 'pasillo', .35, .2, Math.PI / 2); camino = null; m.catch?.(() => {}); parar('domino', 'pasillo', 1.75, .1, -1.55);
  await charlar('c4_do_cancele', 'c4_ma_cancelaste', 'c4_do_permiso'); estado.turnoCancelado = true; await discutir();
}
async function discutir() {
  plano('domino'); for (;;) { const o = await preguntar(['o_se', 'o_denuncia', 'o_recibo']); if (o === 'o_recibo') break; await charlar(o === 'o_se' ? 'c4_do_pagan' : 'c4_do_juez'); }
  hacer('entregar', { papel: 'recibo' }); sonar('papel'); await espera(1.1); npc.domino.gesto = 'pensar'; await charlar('c4_do_callado'); await espera(.5); npc.domino.gesto = null; await charlar('c4_do_noche', 'c4_ma_un_cliente'); quitar('recibo'); sonar('fosforo'); esc.soplar('pasillo', 1.35, 1.25, .25, { n: 12, tam: .16, fuerza: .6, color: '#ffb060' }); esc.soplar('pasillo', 1.35, 1.3, .25, { n: 8, tam: .2, fuerza: .5, color: '#55504c', vida: 2 }); await charlar('c4_do_quema');
  estado.turnoRecuperado = true; plano(null); await andar('domino', [[2.6, -.6], [2.62, -2.2]], { rumbo: .1 }); colocar(); await decir('c4_ma_sin_pruebas');
}
async function lustrar(con) {
  const e = estado; if (e.zapatosListos) return mirar('c4_ma_zapatos_ya'); if (!e.betunRecibido) return mirar('c4_ma_banquito');
  return enEscena(async () => { if (!con) { await decir('c4_ma_con_que'); con = await preguntar(['o_mano', 'o_folleto', ...(e.tieneBufanda ? ['o_bufanda'] : [])]); }
    plano('lustre'); sonar('frota'); await hacer('agacharse'); if (con === 'o_mano' || con === 'o_folleto') { await decir(con === 'o_mano' ? 'c4_ma_mano' : 'c4_ma_folleto'); return plano(null); }
    sonar('frota'); hacer('agacharse', { papel: 'bufanda' }); await decir('c4_ma_lustre'); quitar('betun'); quitar('bufanda'); e.zapatosListos = true; dar('bufanda_manchada'); sonar('estrella'); await decir('c4_ma_listos'); plano(null); });
}
const lustradora = () => enEscena(async () => { sonar('noEstrella'); await decir('c4_mq_estrella', 'c4_ma_estrella'); });
/** La lustradora insulta a Domino, y Domino no deja pasar un insulto. */
async function insultar() {
  if (!estado.turnoRecuperado) return mirar('c4_ma_maquina_antes');
  return enEscena(async () => { plano('lustradora'); esc.lustrar(true); await gastar('bufanda_manchada', 'motorito', () => { esc.E.bufandaMaquina.visible = true; }); await decir('c4_ma_dejo_ficha'); esc.lustrar(false); sonar('noEstrella'); decir('c4_mq_ya_no'); await espera(2.4); poner(yo(), 'pasillo', -1.2, .7, .9); plano(null); const corre = andar('domino', [[2.6, -.9], [-1.4, -.2], [-2.75, -.35]], { corre: true, rumbo: Math.PI + .1 }); await charlar('c4_do_que'); await corre; estado.maquinaInsulta = true; colocar(); plano('lustradora', true); await charlar('c4_mq_repite', 'c4_do_discute'); plano(null); });
}
async function gramofono() {
  const e = estado; if (!e.turnoRecuperado) return mirar('c4_ma_gramofono'); if (e.tieneCorneta) return mirar('c4_ma_corneta');
  const sacar = () => enEscena(async () => { plano('gramofono'); await hacer('alcanzar', { contacto() { sonar('llave'); } }); await hacer('alcanzar', { mitad: 'segunda', papel: 'corneta', contacto() { sonar('silencioso'); e.tieneCorneta = true; colocar(); } }); dar('corneta'); await espera(.6); await decir('c4_ma_corneta'); plano(null); }); if (e.maquinaInsulta) return sacar();
  return enEscena(async () => { await decir('c4_ma_gramofono'); const o = await preguntar(['o_bajar', 'o_disco', 'o_corneta', 'o_nada']); if (o === 'o_bajar') { npc.domino.gesto = 'saludar'; await charlar('c4_do_suben'); npc.domino.gesto = null; await decir('c4_co_nofirmo', 'c4_ma_ruido_copal'); } if (o === 'o_disco') await charlar('c4_do_discos'); if (o === 'o_corneta') { await charlar('c4_do_mirando'); await decir('c4_ma_mirar_otro'); } });
}
const tirarCorneta = () => enEscena(async () => { plano('tolva'); await gastar('corneta', 'clank'); sonar('rebote', .6); estado.cornetaCaida = true; estado.llegaGaraje.push('corneta'); await decir('c4_ma_tolva_corneta'); plano(null); await andar('domino', [[-1.6, .5], [2.5, .3], [2.6, -.9], [2.62, -2.2]], { rumbo: .1 }); colocar(); avisar('tizon'); });
const listoManny = () => { const e = estado; return e.zapatosListos && e.carpetaEnRepisa && e.turnoRecuperado && e.cornetaCaida && e.tieneLlave && e.ascensorLlamado; };
async function ascensor() {
  if (!estado.tieneLlave) return mirar('c4_ma_ascensor_no'); if (estado.ascensorLlamado) return mirar('c4_ma_espera');
  await enEscena(async () => { await hacer('alcanzar', { contacto: () => sonar('boton') }); sonar('cadena'); estado.ascensorLlamado = true; await decir('c4_ma_ascensor'); if (!estado.bocinaHaciaTubo) avisar('tizon'); }); if (listoManny() && estado.bocinaHaciaTubo) return convergencia();
}

// ---- Glottis: el betún ----
const juntar = (id, frase, marca, clip = 'alcanzar') => () => enEscena(async () => { await hacer(clip, { mitad: 'segunda', papel: id, contacto() { sonar('trapo'); estado[marca] = true; dar(id); esc.aplicar(estado); } }); await decir(frase); });
function lata() { const e = estado, n = ['cera', 'aceite_tibio', 'hollin'].filter(tiene).length; return mirar(!e.mezcla.length && !n ? 'c4_gl_lata' : 'c4_gl_falta_ingrediente'); }
const mezclar = id => enEscena(async () => {
  const e = estado, m = e.mezcla, orden = ['cera', 'aceite_tibio', 'hollin']; plano('mezcla', true); if (m.includes(id)) { await decir('c4_gl_no'); return plano(null); }
  sonar(id === 'aceite_tibio' ? 'liquido' : 'trapo'); if (id === orden[m.length]) { m.push(id); esc.mezclar(m); if (id === 'hollin') esc.soplar('garaje', -5.2, 1.0, -2.54, { n: 8, tam: .1, color: '#1a1a1c', fuerza: .2 }); await decir({ cera: 'c4_gl_va_cera', aceite_tibio: 'c4_gl_va_aceite', hollin: 'c4_gl_va_hollin' }[id]); if (m.length === 3) { sonar('frota'); await espera(1); e.betunListo = true; e.tieneCera = false; quitar('cera'); quitar('aceite_tibio'); quitar('hollin'); colocar(); dar('betun'); sonar('estrella'); } }
  else { esc.mezclar([...m, id]); if (id === 'hollin') esc.soplar('garaje', -5.2, 1.0, -2.54, { n: 18, tam: .16, color: '#1a1a1c', fuerza: .8 }); await decir(!m.length ? (id === 'hollin' ? 'c4_gl_primero_hollin' : 'c4_gl_primero_aceite') : 'c4_gl_segundo_hollin'); e.mezcla = []; esc.mezclar([]); }
  plano(null);
});
const espejito = () => enEscena(async () => { plano('guardabarros'); sonar('frota'); hacer('alcanzar', { papel: 'betun' }); await decir('c4_gl_espejo'); plano(null); });
const mandarBetun = () => enEscena(async () => { plano('correo'); decir('c4_gl_mandar_betun'); await gastar('betun', 'clank', () => quitar('pedido')); await espera(1.2); sonar('aire'); await esc.mandar('garaje'); const primera = !estado.cambioLibre; estado.betunEnviado = estado.cambioLibre = true; estado.llegaOficina.push('betun'); plano(null); colocar(); if (primera) { await cambiar(); await llegada(); } });
async function tuboGlottis() { if (estado.silencio && !estado.tieneCapsula) return enEscena(async () => { await hacer('alcanzar', { mitad: 'segunda', papel: 'capsula', contacto() { sonar('clank'); estado.tieneCapsula = true; esc.aplicar(estado); } }); dar('capsula'); await decir('c4_gl_capsula'); }); return mirar('c4_gl_tubo'); }

// ---- Glottis: el motor ----
const PARTES = { bujias: ['bujiaPuesta', 'c4_gl_o_bujias'], correa: ['correaTensa', 'c4_gl_o_correa'], escape: ['escapeRemendado', 'c4_gl_o_escape'], filtro: [null, 'c4_gl_o_filtro'], aspas: [null, 'c4_gl_o_aspas'] }; let oyendo = null;
const verMotor = () => estado.motorSuave ? mirar('c4_gl_auto_listo') : !tiene('bujia') && !estado.bujiaPuesta ? mirar(estado.betunEnviado ? 'c4_gl_auto_falta' : 'c4_gl_auto') : enEscena(async () => { detalle = TOMA('motor'); cam = null; encuadrar(); sonar('arranca'); await decir('c4_gl_suena_mal'); });
/** Destornillador al oído: se oye y se ve vibrar una sola parte. */
const escuchar = p => () => enEscena(async () => { oyendo = p; esc.escuchar(p); sonar('golpellave', .5); await espera(.5); await decir(PARTES[p][0] && estado[PARTES[p][0]] ? 'c4_gl_ya_sano' : PARTES[p][1]); await espera(.3); oyendo = null; esc.escuchar(null); });
const curar = (marca, frase, sonido, ...gasta) => enEscena(async () => { sonar(sonido); estado[marca] = true; quitar(gasta[0]); quitar(gasta[1]); esc.aplicar(estado); await decir(frase); if (!(estado.bujiaPuesta && estado.correaTensa && estado.escapeRemendado)) return; estado.motorSuave = true; await espera(.8); await decir('c4_gl_suave'); detalle = null; cam = null; encuadrar(); avisar('evaristo'); plano('ruidos', true); await espera(2.2); await decir('c4_gl_silencio'); plano(null); });
/** Tocar algo sano lo deshace todo y devuelve las piezas. */
const protesta = () => enEscena(async () => { sonar('protesta'); esc.temblarTodo(.6); const e = estado; if (e.bujiaPuesta) recordar('bujia'); if (e.escapeRemendado) recordar('pedido', 'cera'); e.bujiaPuesta = e.correaTensa = e.escapeRemendado = false; esc.aplicar(e); hud(); await decir('c4_gl_protesta'); });
const conLlave = p => () => p === 'correa' && !estado.correaTensa ? curar('correaTensa', 'c4_gl_a_correa', 'trinquete') : protesta(), parteCon = (p, extra = {}) => ({ destornillador: escuchar(p), llave_inglesa: conLlave(p), ...nadaDe('c4_gl_no_va', 'bujia', 'pedido', 'cera'), ...extra });

// ---- Glottis: el silencio y la bocina ----
const callarRuido = (marca, frase, papel, f) => enEscena(async () => { if (papel) await gastar(papel, 'trapo', () => { estado[marca] = true; esc.aplicar(estado); }); else { await hacer('alcanzar', { contacto: () => sonar('vacia') }); await f(); estado[marca] = true; } await decir(frase); await silencio(); });
async function silencio() {
  const e = estado; if (e.silencio || !(e.compresorApagado && e.radioApagada && e.goteraApagada)) return; if (!e.cornetaCaida) await decir('c4_gl_musica', 'c4_gl_musica2');
  await espera(.4); e.silencio = true; colocar(); poner(yo(), 'garaje', -4.9, -1.6, -2.8); plano('bocina', true); await espera(.6); sonar('cuac'); await espera(.5); await decir('c4_gl_pato'); plano(null); if (!e.cornetaCaida) avisar('evaristo');
}
const PIEZAS = ['pera_goma', 'capsula', 'corneta'];
const armar = id => enEscena(async () => { const P = estado.bocinaPiezas, n = P.length; plano('bocina', true); if (id !== PIEZAS[n]) { sonar('clank'); await decir(!n ? 'c4_gl_primero_pera' : 'c4_gl_no_calza'); return plano(null); } P.push(id); quitar(id); sonar('llave'); esc.aplicar(estado); await decir({ pera_goma: 'c4_gl_armar', capsula: 'c4_gl_union', corneta: 'c4_gl_armada' }[id]); if (n === 2) estado.bocinaArmada = true; plano(null); });
const verBocina = () => !estado.bocinaArmada ? enEscena(async () => { sonar('cuac'); await decir(estado.bocinaPiezas.length ? 'c4_gl_armar' : 'c4_gl_pato'); }) : estado.bocinaHaciaTubo ? tocar() : abrirDetalle('apuntar');
const apuntarBocina = (a, frase, eco) => () => enEscena(async () => { sonar('chirrido', .5); await esc.apuntar(a); sonar('bocinazo', .6); esc.temblarTodo(.5); await espera(1.2); if (eco) sonar(eco); await espera(.5); await decir(frase); });
const alTubo = () => enEscena(async () => { sonar('chirrido', .5); await esc.apuntar(.15); estado.bocinaHaciaTubo = true; await decir('c4_gl_al_tubo'); detalle = null; cam = null; encuadrar(); }).then(tocar);
/** La bocina espera a que Manny tenga todo listo arriba. */
const tocar = () => listoManny() ? convergencia() : enEscena(async () => { await decir('c4_gl_espero'); avisar('evaristo'); });

// ---- la convergencia ----
async function convergencia() { return enEscena(async () => {
  const e = estado; callar(); detalle = null; enMano = null; await telon(true, .5); activo = 'tizon'; colocar(); poner(quienes.tizon, 'garaje', -6.2, -1.6, 2.35); plano('eva', true); await telon(false, .5); await espera(.8); sonar('pagina'); await espera(1.4); plano('humo', true); await decir('c4_co_ronca');
  plano('flecha', true); sonar('ding'); await esc.flecha(1.8); plano('bocinazo'); await decir('c4_gl_uno'); sonar('bocinazo'); esc.temblarTodo(1.6); await hacer('alcanzar'); plano('vuelo', true); sonar('vuela'); await esc.volar(); sonar('papel'); plano('intercom', true); esc.luzCopal(1); await decir('c4_co_despierta'); esc.luzCopal(0);
  plano('firma', true); await espera(.4); await decir('c4_ev_si'); sonar('firma'); await espera(.7); esc.firmar(true); await espera(1.1); plano('repisa', true); sonar('aire'); await esc.mandar('recepcion');
  plano('luz', true); sonar('ding'); await espera(.4); sonar('puerta'); await esc.abrirAscensor(true); await espera(.7); plano('guante', true); sonar('llega'); await esc.recibir('garaje', true); await guante(); await decir('c4_ma_eficiencia');
  await telon(true, .6); quitar('orden'); recordarManny('orden_firmada'); e.convergio = true; toma = null; poner(quienes.evaristo, 'garaje', 7.4, -1.3, -Math.PI / 2); colocar(); encuadrar(); hud(); await telon(false, .9);
}); }
const recordarManny = id => { const q = quienes.evaristo; if (!q.inv.includes(id)) q.inv.push(id); };
/** Una mano con guante toma la cápsula y se va por donde vino. */
async function guante() { const h = esc.E.mano, c = esc.tubos.garaje.capsula; h.visible = true; const y = .93; await esc.animar(.8, k => { h.position.set(-2.2 - .72 * esc.suave(k), y, -2.52); }); sonar('trapo'); await espera(.25); const x0 = c.position.x, h0 = h.position.x; await esc.animar(.7, k => { const d = 1.5 * k * k; h.position.set(h0 + d, y + .1 * k, -2.52); c.position.x = x0 + d; c.position.y = .82 + .1 * k; }); h.visible = c.visible = false; }

// ---- la escena final ----
const nudo = new THREE.Vector3(); function corbata() { const o = pjM.obj; o.updateWorldMatrix(true, true); o.getObjectByName('neck')?.getWorldPosition(nudo); const r = o.rotation.y, f = [Math.sin(r), Math.cos(r)], t = performance.now() / 260; acomodar(pjM, { manos: [-1, 1].map(s => new THREE.Vector3(nudo.x + f[0] * .17 + f[1] * -s * (.045 + .012 * Math.sin(t)), nudo.y - .18 + .012 * Math.sin(t + s), nudo.z + f[1] * .17 - f[0] * -s * .045)) }); } corbata.clip = 'idle';
const taparse = () => enEscena(async () => { const q = yo(), { x, z } = q.pj.obj.position; postura = corbata; await espera(1.4); esc.espejoAbierto(true); invisible(false); poner(q, 'garaje', ESPEJO_X, -3.42, 0, .59); plano('espejo'); await espera(2.8); estado.corbataAcomodada = true; invisible(true); esc.espejoAbierto(false); poner(q, 'garaje', x, z, Math.PI); plano(null); await espera(.8); postura = null; }), ESPEJO_X = 4.95;
const sacarGuadana = () => estado.tieneGuadana ? undefined : enEscena(async () => { sonar('llave'); await hacer('alcanzar', { contacto: () => sonar('puerta') }); quitar('llave_armario'); await esc.abrirArmario(); await hacer('alcanzar', { contacto() { sonar('clank'); estado.tieneGuadana = true; esc.E.guadana.visible = false; } }); await espera(.4); });
const golpecitos = () => enEscena(async () => { const g = hacer('alcanzar'); await espera(.45); sonar('golpecito'); await espera(.28); sonar('golpecito'); estado.golpes = true; await g; });
/** Manny se va, y la cámara encuentra a quien estaba del otro lado del motor. */
async function final() {
  if (!estado.tieneGuadana) return mirar('c4_ma_eva_llave'); return enEscena(async () => {
    if (!estado.golpes) { await acercarse(PUNTOS.find(p => p.id === 'p_s_auto')); await golpecitos(); await acercarse(PUNTOS.find(p => p.id === 'p_s_salir')); } sonar('puerta'); await esc.abrirAscensor(true); await acercarse({ x: 7.75, z: -1.95, zona: [0, 0, 0, 7.75, 1, -3], quieto: false }); quienes.evaristo.sala = null; for (let i = 0; i < 4; i++) { sonar('golpecito', .25 - i * .05); await espera(.45); }
    await telon(true, .6); fantasma = false; activo = 'tizon'; const g = quienes.tizon; poner(g, 'garaje', 2.95, -1.28, -Math.PI / 2); postura = agachado; esc.modoSombra(2); plano('agachado'); await telon(false, .8); await espera(.9); for (const s of [0, .28, 1.1, 1.38]) setTimeout(() => sonar('golpellave'), s * 1000); await espera(2.3); await decir('c4_gl_tipo'); await espera(.7); plano('luz', true); sonar('cadena'); await esc.abrirAscensor(true, false); plano('agachado'); await espera(1.2); await decir('c4_gl_nah'); plano('final'); sonar('melodia'); await espera(7.6); cortina = true; await telon(true, 2.2); postura = null;
    cierre = true; musica.cambiar('audio/tema_final.mp3', { vuelve: false }); $('frase').textContent = texto('fin_frase'); $('frase').classList.add('ver'); await espera(5); $('frase').classList.remove('ver'); await espera(1.6); estado.terminado = true; localStorage.removeItem(CLAVE); terminar(); });
}
function agachado() { const g = quienes.tizon, x = 60 + 2.95, z = -1.28, t = performance.now() / 300; g.rumbo = g.pj.obj.rotation.y = -Math.PI / 2; const c = hablante() === 'tizon'; acomodar(g.pj, { cadera: new THREE.Vector3(x + .08, .56, z), inclina: .32, pies: [[-.05, .28], [.08, -.26]].map(([a, b]) => new THREE.Vector3(x + a, .1, z + b)), manos: [new THREE.Vector3(x - .62, .78 + .02 * Math.sin(t), z + .2), c ? new THREE.Vector3(x - .42, .95, z - .22) : new THREE.Vector3(x - .62, .80 + .03 * Math.sin(t * 1.7), z - .12)] }); } agachado.clip = 'idle';
const llevarGuadana = () => { guadana.visible = fantasma && estado.tieneGuadana && quienes.evaristo.sala === 'garaje' && pjM.obj.visible; if (!guadana.visible) return; pjM.mano(mano); guadana.position.set(mano.x, Math.max(0, mano.y - .85), mano.z); guadana.rotation.set(0, quienes.evaristo.rumbo, .08); };

// ---- lo que se oye: cada ruido con su volumen, según dónde esté uno y qué siga prendido ----
function ruidos() {
  const e = estado, v = vista(), o = {}, m = detalle?.nombre === 'motor'; esc.rugir(m ? 1 : 0); if (e.convergio) return o; if (!e.tieneCorneta) o.fiesta = { pasillo: .9, recepcion: .22, oficina: .07, garaje: .12 }[v]; if (v === 'recepcion' && e.carpetaEnRepisa) o.ronquido = .7;
  if (v === 'garaje') { const k = m ? .12 : e.motorSuave ? 1 : .45; if (!e.compresorApagado) o.compresor = .8 * k; if (!e.radioApagada) o.radio = .8 * k; if (!e.goteraApagada) o.gota = .9 * k; if (m) { const f = p => (oyendo ? (oyendo === p ? 1.5 : 0) : .7); if (!e.bujiaPuesta) o.tac = f('bujias'); if (!e.correaTensa) o.chillido = f('correa'); if (!e.escapeRemendado) o.silbido = f('escape'); o.ronroneo = oyendo === 'aspas' ? 1.4 : .6; if (oyendo === 'filtro') o.soplido = 1.4; } } return o;
}
/** Cuánta música de fondo: compite con la fiesta en el pasillo y se calla cuando el garaje consigue su silencio. */
let cierre = false; const fondoMusical = () => cierre ? 1 : estado.convergio ? 0 : vista() === 'garaje' && estado.silencio && estado.cornetaCaida ? 0 : vista() === 'pasillo' && !estado.tieneCorneta ? .15 : vista() === 'garaje' && (estado.motorSuave || detalle?.nombre === 'motor') ? .35 : 1;

const PUNTOS = [
  // ======== oficina de Manny ========
  { id: 'p_alma', sala: 'oficina', cursor: 'hablar', x: -.35, z: .35, haciaX: -.78, zona: [.6, 1.4, .6, -.78, .75, -.48], alcance: 2.6, si: () => !estado.contradiccionVista, usar: hablarAlma },
  { id: 'p_escritorio', sala: 'oficina', x: .75, z: .2, zona: [1.4, .3, .8, .75, .78, -.55], si: () => !estado.contradiccionVista, usar: () => abrirDetalle('papeles') },
  ...[['ficha', .49, 'c4_ma_ficha'], ['meritos', .75, 'c4_ma_meritos'], ['copia', 1.01, 'c4_ma_copia']].map(([n, x, f]) => ({ id: `p_${n}`, sala: 'oficina', detalle: 'papeles', cursor: 'mirar', zona: [.23, .03, .31, x, .80, -.41], usar: leerDeAlma(n, f) })), { id: 'p_comparar', sala: 'oficina', detalle: 'papeles', zona: [.16, .05, .24, 1.23, .81, -.41], usar: comparar },
  { id: 'p_cajon', sala: 'oficina', x: 1.25, z: .25, zona: [.42, .5, .2, 1.27, .42, -.2], usar: () => estado.tieneOrden && !estado.tienePedido ? enEscena(async () => { plano('cajon'); sonar('palanca'); await hacer('agacharse', { papel: 'pedido', mitad: 'segunda', contacto: () => sonar('papel') }); estado.tienePedido = true; marcarPedido([]); dar('pedido'); plano(null); await decir('c4_ma_pedido'); }) : mirar('c4_ma_cajon_nada') },
  { id: 'p_reglamento', sala: 'oficina', x: -.1, z: .25, zona: [.5, .36, .4, -.14, .12, -.28], si: () => !estado.tieneReglamento, usar: () => !estado.bujiaVista ? mirar('c4_ma_reglamento_ver') : enEscena(async () => { await hacer('agacharse', { papel: 'reglamento', mitad: 'segunda', contacto() { sonar('caida', .4); estado.tieneReglamento = true; dar('reglamento'); esc.aplicar(estado); } }); await decir('c4_ma_reglamento'); }) },
  { id: 'p_tubo', sala: 'oficina', x: 2.45, z: -.75, zona: [.5, 2.0, .5, 2.45, 1.2, -1.4], usar: tuboManny, con: { pedido: mandarPedido, bujia: mandarBujia, ...nadaDe('c4_ma_nada_tubo', 'betun', 'bufanda', 'bufanda_manchada', 'reglamento', 'orden', 'cinta_roja', 'corneta', 'llave_armario') } },
  { id: 'p_marco', sala: 'oficina', cursor: 'mirar', x: .1, z: .25, zona: [.55, .75, .1, .75, 1.95, -1.55], alcance: 2.6, usar: () => mirar('c4_ma_marco') },
  { id: 'p_velas', sala: 'oficina', cursor: 'mirar', x: -2.2, z: -.75, zona: [2.2, 1.7, .2, -2.15, 1.9, -1.5], usar: () => mirar('c4_ma_velas') }, { id: 'p_ventilador', sala: 'oficina', cursor: 'mirar', x: -3.6, z: -.5, zona: [.7, .7, .4, -4.1, 2.45, -1.4], alcance: 2.6, usar: () => mirar('c4_ma_ventilador') },
  { id: 'p_a_recepcion', sala: 'oficina', x: 3.72, z: -.85, zona: [1.05, 2.3, .2, 3.72, 1.15, -1.52], usar: () => estado.contradiccionVista ? enEscena(() => pasar('recepcion', -4.25, -1.55, .6)) : mirar('c4_pi_alma') },
  // ======== recepción de Eva ========
  { id: 'p_a_oficina', sala: 'recepcion', x: -4.25, z: -1.6, zona: [.95, 2.3, .2, -4.32, 1.15, -2.3], usar: () => enEscena(() => pasar('oficina', 3.72, -.85, -.4)) }, { id: 'p_a_pasillo', sala: 'recepcion', x: 4.25, z: -1.6, zona: [.95, 2.3, .2, 4.32, 1.15, -2.3], usar: alPasillo },
  { id: 'p_eva', sala: 'recepcion', cursor: 'hablar', x: .1, z: .1, haciaX: 0, zona: [.62, 1.0, .5, 0, 1.25, -1.44], alcance: 2.6, usar: hablarEva, con: { reglamento: () => estado.bujiaVista ? cambiarReglamento() : charlar('c4_ev_regalo_no'), ...nadaDe('c4_ev_regalo_no', 'betun', 'bufanda', 'bufanda_manchada', 'cinta_roja', 'corneta', 'pedido', 'copia', 'recibo'), orden: guardarOrden } },
  { id: 'p_pila', sala: 'recepcion', cursor: 'mirar', x: .55, z: .1, zona: [.42, .24, .5, .53, .90, -.72], alcance: 2.6, si: () => !estado.carpetaEnRepisa, usar: () => estado.ordenEnCarpeta ? mirar('c4_ma_orden_adentro') : mirar('c4_ma_pila'), con: { orden: guardarOrden, cinta_roja: ponerCinta } },
  { id: 'p_bujia', sala: 'recepcion', x: -.05, z: .1, zona: [.2, .2, .2, -.06, .86, -.48], alcance: 2.6, si: () => !estado.bujiaCambiada, usar: () => enEscena(async () => { await charlar('c4_ma_bujia_ver', 'c4_ev_recuerdo', 'c4_ma_cuanto', 'c4_ev_optimista'); if (estado.dibujoVisto) { estado.bujiaVista = true; await charlar('c4_ev_novela'); } }), con: { reglamento: cambiarReglamento } },
  { id: 'p_novela', sala: 'recepcion', cursor: 'mirar', x: -.2, z: .1, zona: [.24, .14, .3, -.28, .86, -.9], alcance: 2.6, si: () => !estado.bujiaCambiada, usar: () => { if (estado.dibujoVisto) estado.bujiaVista = true; return charlar('c4_ev_novela'); }, con: { reglamento: cambiarReglamento } },
  { id: 'p_intercom', sala: 'recepcion', cursor: 'mirar', x: -.5, z: .1, zona: [.26, .24, .24, -.52, .88, -.50], alcance: 2.6, usar: () => mirar('c4_ma_intercom') }, { id: 'p_copal', sala: 'recepcion', cursor: 'mirar', x: 1.4, z: .05, quieto: true, haciaX: 0, zona: [1.7, 2.4, .2, 0, 1.2, -2.32], alcance: 3.2, usar: () => mirar('c4_ma_puerta_copal') },
  { id: 'p_ventana', sala: 'recepcion', x: -2.9, z: -1.5, zona: [1.5, 1.8, .4, -2.9, 1.95, -2.2], usar: () => estado.ventanaAbierta ? mirar('c4_ma_ventana_ya') : estado.firmaVista ? abrirVentana() : mirar('c4_ma_ventana_antes') },
  { id: 'p_ofrenda', sala: 'recepcion', cursor: 'mirar', x: -1.6, z: -1.1, zona: [1.0, 1.5, .6, -1.6, .8, -2.0], usar: () => mirar('c4_ma_ofrenda') },
  { id: 'p_repisa', sala: 'recepcion', cursor: 'mirar', x: 2.4, z: -1.55, zona: [.66, .4, .4, 2.3, 1.2, -2.2], si: () => estado.carpetaEnRepisa, usar: () => mirar('c4_ma_repisa') }, { id: 'p_tubo', sala: 'recepcion', cursor: 'mirar', x: 3.0, z: -1.55, zona: [.5, 2, .5, 3.0, 1.2, -2.2], usar: () => mirar('c4_ma_tubo') },
  // ======== pasillo de Domino ========
  { id: 'p_a_recepcion', sala: 'pasillo', x: -5.8, z: -.8, zona: [1.0, 2.3, .2, -5.82, 1.15, -1.5], usar: () => enEscena(() => pasar('recepcion', 4.2, -1.55, -.6)) },
  { id: 'p_perchero', sala: 'pasillo', x: -4.55, z: -.55, zona: [.55, 1.9, .5, -4.62, 1.0, -1.15], si: () => !estado.tieneBufanda, usar: () => !estado.betunRecibido ? mirar('c4_ma_bufanda_antes') : tomar('bufanda', 'c4_ma_bufanda', () => { sonar('trapo'); estado.tieneBufanda = true; esc.E.bufanda.visible = false; dar('bufanda'); }) },
  { id: 'p_banquito', sala: 'pasillo', x: -3.75, z: -.45, zona: [.55, .75, .5, -3.72, .35, -1.05], usar: () => lustrar(), con: { betun: () => lustrar(), bufanda: () => estado.betunRecibido ? lustrar('o_bufanda') : lustrar() } },
  { id: 'p_lustradora', sala: 'pasillo', x: -2.7, z: -.45, zona: [.85, 1.9, .6, -2.88, .95, -1.25], usar: () => estado.maquinaInsulta && !estado.cornetaCaida ? charlar('c4_mq_repite', 'c4_do_discute') : lustradora(), con: { bufanda_manchada: insultar, ...nadaDe('c4_mq_estrella', 'betun') } },
  { id: 'p_tolva', sala: 'pasillo', x: -1.35, z: -.65, zona: [.85, 1.0, .5, -1.35, 1.4, -1.35], usar: () => mirar('c4_ma_tolva'), con: { corneta: tirarCorneta, ...nadaDe('c4_ma_tolva_no', 'betun', 'bufanda', 'bufanda_manchada', 'reglamento', 'orden', 'cinta_roja', 'llave_armario', 'bujia', 'pedido') } },
  { id: 'p_regalo', sala: 'pasillo', x: 1.35, z: -.5, zona: [.6, .75, .5, 1.48, .36, -1.25], si: () => !estado.tieneCinta, usar: () => !estado.firmaVista ? mirar('c4_ma_cinta_antes') : tomar('cinta_roja', 'c4_ma_cinta', () => { sonar('trapo'); estado.tieneCinta = true; esc.E.cintaRegalo.visible = false; dar('cinta_roja'); }) },
  { id: 'p_gramofono', sala: 'pasillo', x: 3.3, z: -.75, zona: [.7, 1.6, .6, 3.42, .9, -2.0], alcance: 2.4, usar: gramofono },
  { id: 'p_domino', sala: 'pasillo', cursor: 'hablar', x: 2.55, z: -.7, zona: [.6, 1.85, .5, 2.62, .95, -2.2], alcance: 2.4, si: () => !(estado.maquinaInsulta && !estado.cornetaCaida), usar: () => charlar(estado.turnoRecuperado ? 'c4_do_disfruta' : 'c4_do_fiesta') }, { id: 'p_domino', sala: 'pasillo', cursor: 'hablar', x: -2.1, z: .1, haciaX: -2.75, zona: [.6, 1.85, .5, -2.75, .95, -.35], si: () => estado.maquinaInsulta && !estado.cornetaCaida, usar: () => charlar('c4_do_discute') },
  { id: 'p_ascensor', sala: 'pasillo', x: 5.5, z: -.75, zona: [1.4, 2.6, .3, 5.5, 1.3, -1.45], usar: ascensor },
  // ======== garaje ========
  { id: 'p_bandeja', sala: 'garaje', x: -3.1, z: -2.1, zona: [.5, 2, .5, -3.1, 1.15, -2.75], usar: tuboGlottis, con: { betun: mandarBetun, ...nadaDe('c4_gl_tubo_no', 'pedido', 'cera', 'trapo', 'aceite_tibio', 'hollin', 'llave_inglesa', 'destornillador', 'bujia', 'corneta', 'pera_goma') } },
  { id: 'p_lata', sala: 'garaje', x: -5.2, z: -1.6, zona: [.22, .3, .24, -5.2, .97, -2.54], si: () => !estado.betunListo, usar: lata, con: { cera: () => mezclar('cera'), aceite_tibio: () => mezclar('aceite_tibio'), hollin: () => mezclar('hollin'), ...nadaDe('c4_gl_probar_antes', 'llave_inglesa', 'destornillador', 'pedido', 'trapo') } },
  { id: 'p_cera', sala: 'garaje', x: -5.55, z: -1.6, zona: [.24, .18, .24, -5.62, .91, -2.52], si: () => !estado.tieneCera && (estado.llegaGaraje.length || quienes.tizon.inv.includes('pedido') || estado.betunListo), usar: juntar('cera', 'c4_gl_cera', 'tieneCera') },
  { id: 'p_pera', sala: 'garaje', x: -5.85, z: -1.6, zona: [.22, .22, .24, -5.95, .92, -2.54], si: () => estado.silencio && !estado.tienePera, usar: juntar('pera_goma', 'c4_gl_pera', 'tienePera') },
  { id: 'p_pie', sala: 'garaje', x: -5.15, z: -1.6, zona: [.62, .5, .3, -5.15, 1.05, -2.5], si: () => estado.silencio, usar: verBocina, con: { pera_goma: () => armar('pera_goma'), capsula: () => armar('capsula'), corneta: () => armar('corneta') } },
  { id: 'p_radio', sala: 'garaje', x: -4.6, z: -1.6, zona: [.36, .34, .3, -4.5, 1.0, -2.6], usar: () => mirar(estado.radioApagada ? 'c4_gl_radio_ya' : 'c4_gl_radio_ver'), con: { trapo: () => estado.radioApagada ? mirar('c4_gl_radio_ya') : callarRuido('radioApagada', 'c4_gl_radio', 'trapo') } },
  { id: 'p_banco', sala: 'garaje', cursor: 'mirar', x: -5.2, z: -1.6, zona: [2.0, .7, .5, -5.2, .4, -2.6], usar: () => mirar(estado.motorSuave && !estado.silencio ? 'c4_gl_ruido' : 'c4_gl_lata') },
  { id: 'p_trapos', sala: 'garaje', x: -3.8, z: -1.85, zona: [.55, .6, .5, -3.76, .3, -2.55], usar: () => tiene('trapo') ? mirar('c4_gl_trapo_ya') : enEscena(async () => { await hacer('agacharse', { papel: 'trapo', mitad: 'segunda', contacto: () => sonar('trapo') }); dar('trapo'); await decir('c4_gl_trapos'); }) },
  { id: 'p_canasto', sala: 'garaje', x: -6.6, z: -1.6, haciaX: -7.0, zona: [.9, .8, .7, -7.0, .4, -2.48], usar: () => estado.cornetaCaida && !estado.cornetaTomada ? enEscena(async () => { await hacer('agacharse', { papel: 'corneta', mitad: 'segunda', contacto() { sonar('clank'); estado.cornetaTomada = true; esc.aplicar(estado); } }); dar('corneta'); await decir('c4_gl_corneta'); }) : mirar('c4_gl_canasto') },
  { id: 'p_musica', sala: 'garaje', cursor: 'mirar', x: -6.6, z: -1.5, haciaX: -7.0, zona: [.9, 1.5, .5, -7.0, 1.75, -2.7], alcance: 2.4, si: () => estado.motorSuave && !estado.cornetaCaida, usar: () => mirar('c4_gl_musica', 'c4_gl_musica2') },
  { id: 'p_gota', sala: 'garaje', x: -2.3, z: -1.7, zona: [.45, .5, .45, -2.2, .22, -2.38], usar: () => mirar(estado.goteraApagada ? 'c4_gl_gota_ya' : 'c4_gl_gota_ver'), con: { trapo: () => estado.goteraApagada ? mirar('c4_gl_gota_ya') : callarRuido('goteraApagada', 'c4_gl_gota', 'trapo') } },
  { id: 'p_escape', sala: 'garaje', x: -2.3, z: -.55, haciaX: -1.8, zona: [.55, .34, .4, -1.85, .27, -1.08], si: () => !estado.tieneHollin && quienes.tizon.inv.includes('pedido'), usar: juntar('hollin', 'c4_gl_hollin', 'tieneHollin', 'agacharse') },
  { id: 'p_auto', sala: 'garaje', x: 1.5, z: -.2, zona: [4.3, 1.3, 1.5, .3, .7, -1.5], alcance: 2.8, usar: verMotor, con: { betun: espejito, ...Object.fromEntries(['destornillador', 'bujia', 'llave_inglesa', 'pedido', 'cera'].map(i => [i, () => estado.motorSuave || (!tiene('bujia') && !estado.bujiaPuesta) ? verMotor() : (abrirDetalle('motor'), enMano = i, hud())])) } },
  { id: 'p_m_bujias', sala: 'garaje', detalle: 'motor', zona: [.62, .2, .14, 1.48, .92, -1.26], usar: escuchar('bujias'), con: parteCon('bujias', { bujia: () => curar('bujiaPuesta', 'c4_gl_a_bujia', 'llave', 'bujia') }) }, { id: 'p_m_correa', sala: 'garaje', detalle: 'motor', zona: [.46, .32, .1, 1.83, .70, -1.2], usar: escuchar('correa'), con: parteCon('correa') },
  { id: 'p_m_escape', sala: 'garaje', detalle: 'motor', zona: [.58, .22, .14, 1.27, .57, -1.2], usar: escuchar('escape'), con: parteCon('escape', { pedido: () => tiene('cera') ? curar('escapeRemendado', 'c4_gl_a_escape', 'papel', 'pedido', 'cera') : mirar('c4_gl_escape_cera'), cera: () => tiene('pedido') ? curar('escapeRemendado', 'c4_gl_a_escape', 'papel', 'pedido', 'cera') : mirar('c4_gl_escape_solo_cera') }) },
  { id: 'p_m_filtro', sala: 'garaje', detalle: 'motor', zona: [.34, .2, .3, 1.48, 1.12, -1.6], usar: escuchar('filtro'), con: parteCon('filtro') }, { id: 'p_m_aspas', sala: 'garaje', detalle: 'motor', zona: [.12, .36, .36, 2.12, .84, -1.52], usar: escuchar('aspas'), con: parteCon('aspas') },
  { id: 'p_dibujo', sala: 'garaje', cursor: 'mirar', x: 1.4, z: -.2, zona: [.95, 1.1, .1, 1.15, 2.2, -2.95], alcance: 3.2, usar: () => mirar(estado.motorSuave ? 'c4_gl_dibujo' : 'c4_gl_dibujo_ver') },
  { id: 'p_aceite', sala: 'garaje', x: 3.3, z: -1.65, zona: [.2, .36, .22, 3.44, 1.14, -2.58], alcance: 2.4, si: () => !estado.tieneAceite && quienes.tizon.inv.includes('pedido'), usar: juntar('aceite_tibio', 'c4_gl_aceite', 'tieneAceite') },
  { id: 'p_compresor', sala: 'garaje', x: 3.7, z: -1.65, zona: [1.1, 1.0, .6, 3.55, .5, -2.55], usar: () => estado.compresorApagado ? mirar('c4_gl_compresor_ya') : !estado.motorSuave ? mirar('c4_gl_compresor_ver') : callarRuido('compresorApagado', 'c4_gl_compresor', null, () => esc.vaciar()), con: nadaDe('c4_gl_compresor_ver', 'trapo') },
  { id: 'p_apunta_pared', sala: 'garaje', detalle: 'apuntar', zona: [1.5, 1.2, .1, -5.4, 2.1, -2.95], usar: apuntarBocina(Math.PI / 2, 'c4_gl_pared', 'rebote') }, { id: 'p_apunta_rampa', sala: 'garaje', detalle: 'apuntar', zona: [.2, 2.4, 2.4, -8.5, 1.4, -.8], usar: apuntarBocina(Math.PI + .25, 'c4_gl_rampa', 'ladrido') }, { id: 'p_apunta_tubo', sala: 'garaje', detalle: 'apuntar', zona: [.6, 2.0, .5, -3.1, 1.2, -2.75], usar: alTubo },
  // ======== la escena final: solo la sombra ========
  { id: 'p_s_armario', sala: 'garaje', sombra: true, x: 6.05, z: -1.8, zona: [1.6, 2.1, .6, 6.08, 1.05, -2.7], alcance: 9, si: () => !estado.tieneGuadana, usar: sacarGuadana }, { id: 'p_s_espejo', sala: 'garaje', sombra: true, x: 4.95, z: -1.8, zona: [.75, .75, .2, 4.95, 1.45, -2.95], alcance: 9, usar: taparse },
  { id: 'p_s_auto', sala: 'garaje', sombra: true, x: 3.0, z: -1.45, haciaX: 2.0, haciaZ: -1.5, zona: [1.6, 1.3, 1.4, 1.9, .8, -1.5], alcance: 9, usar: golpecitos }, { id: 'p_s_salir', sala: 'garaje', sombra: true, x: 7.6, z: -1.7, zona: [1.4, 2.5, .3, 7.75, 1.25, -2.8], alcance: 9, usar: final },
];
/** Opciones de diálogo: se cumple con el id elegido. */
function preguntar(ids) { return new Promise(listo => { const caja = $('opciones'); caja.replaceChildren(...ids.map(id => { const b = document.createElement('button'); b.textContent = texto(id); b.dataset.id = id; b.onpointerenter = () => b.focus(); b.onclick = () => { sonar('menu_elegir'); caja.hidden = true; listo(id); }; return b; })); caja.hidden = false; caja.querySelector('button').focus(); for (const b of caja.children) b.onfocus = () => sonar('menu_pasar'); }); }

// ---- objetivo ----
function objetivo() {
  const e = estado; if (e.convergio) return 'ob_sombra';
  if (activo === 'evaristo') return !e.contradiccionVista ? 'ob_alma' : !e.tieneOrden ? 'ob_orden' : !e.betunRecibido ? 'ob_betun_m' : !e.zapatosListos ? 'ob_lustrar' : !e.bujiaEnviada ? 'ob_bujia' : !e.carpetaEnRepisa ? 'ob_firma' : !e.turnoRecuperado ? 'ob_turno' : !e.cornetaCaida ? 'ob_musica' : !e.ascensorLlamado ? 'ob_guadana' : 'ob_espera';
  return !e.betunEnviado ? 'ob_betun' : !e.bujiaEnviada ? 'ob_esperar_bujia' : !e.motorSuave ? 'ob_motor' : !e.silencio ? 'ob_silencio' : !e.cornetaCaida ? 'ob_corneta' : !e.bocinaHaciaTubo ? 'ob_bocina' : 'ob_tocar';
}
/** A los tres minutos sin avanzar, un comentario. Si lo que falta depende del otro, se enciende la luz de aviso. */
const PISTAS = { ob_alma: 'c4_pi_alma', ob_orden: 'c4_pi_orden', ob_betun_m: 'c4_pi_zapatos', ob_lustrar: 'c4_pi_lustrar', ob_bujia: 'c4_pi_bujia', ob_firma: 'c4_pi_firma', ob_turno: 'c4_pi_turno', ob_musica: 'c4_pi_musica', ob_guadana: 'c4_pi_guadana', ob_betun: 'c4_pi_betun', ob_motor: 'c4_pi_motor', ob_silencio: 'c4_pi_silencio', ob_bocina: 'c4_pi_bocina' }; let meta = '', demora = 0;
function pista(dt) { const o = objetivo(); if (o !== meta) { meta = o; demora = 0; } demora += dt; if (demora < 180 || !libre() || hablante()) return; demora = 0; if (['ob_esperar_bujia', 'ob_corneta', 'ob_tocar'].includes(o)) return avisar('evaristo'); if (o === 'ob_espera') return avisar('tizon'); if (PISTAS[o]) decir(o === 'ob_bujia' && estado.bujiaVista ? 'c4_pi_cambio' : PISTAS[o]); }
// ---- guardar ----
function guardar() { if (PRUEBA || !estado.empezado || estado.terminado) return; try { localStorage.setItem(CLAVE, JSON.stringify({ estado, activo, quienes: Object.fromEntries(Object.entries(quienes).map(([k, q]) => [k, { sala: q.sala, x: q.pj.obj.position.x, z: q.pj.obj.position.z, inv: q.inv }])) })); } catch { /* sin espacio: se juega igual */ } }
function cargar(p) { Object.assign(estado, NUEVO(), p.estado); marcarPedido(estado.marcas); activo = p.activo; for (const k in quienes) { const q = p.quienes[k]; quienes[k].inv = [...q.inv]; poner(quienes[k], q.sala, q.x, q.z); } detalle = toma = null; cam = null; postura = null; colocar(); encuadrar(); hud(); }
const guardada = () => { try { const p = JSON.parse(localStorage.getItem(CLAVE)); return p?.estado?.empezado ? p : null; } catch { return null; } };

// ---- mouse ----
const ALCANCE = 2, rayo = new THREE.Raycaster(), raton = { x: 0, y: 0, dentro: false };
const zonas = PUNTOS.map(q => { const [w, h, d, x, y, z] = q.zona, o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); o.position.set(x, y, z); o.visible = false; o.userData.punto = q; esc.g[q.sala].add(o); return o; });
/** Camina hasta lo que se tocó desde donde esté (como en el capítulo 1). Si algo lo frena antes de llegar, lo dice. */
const alcanzable = q => { const p = yo().pj.obj.position; return q.quieto || Math.hypot(q.x - p.x, q.z - p.z) < (q.alcance ?? ALCANCE) + .3; };
let apuntado = null, alcanza = false, enMano = null, ultimoCursor = ''; const libre = () => !pausa && !escena && !viajando && $('mochila').hidden && $('opciones').hidden && $('lectura').hidden;
const disponible = q => !!q.sombra === fantasma && q.sala === vista() && (q.detalle ?? null) === (detalle?.nombre ?? null) && (!q.si || q.si());
function apuntar() {
  apuntado = null; if (raton.dentro && libre()) { rayo.setFromCamera(new THREE.Vector2(raton.x / innerWidth * 2 - 1, 1 - raton.y / innerHeight * 2), camera); apuntado = rayo.intersectObjects(zonas.filter(o => disponible(o.userData.punto))).map(i => i.object.userData.punto)[0] ?? null; }
  const p = yo().pj.obj.position; alcanza = !!apuntado; const c = cursor(enMano ?? (apuntado ? apuntado.cursor ?? 'usar' : 'flecha'), false, imagen); if (c !== ultimoCursor) renderer.domElement.style.cursor = ultimoCursor = c;
  const e = $('etiqueta'); e.hidden = !apuntado; if (!apuntado) return; const n = texto(apuntado.id); e.textContent = enMano ? `${texto('usar')} ${texto(enMano)} → ${n}` : n; e.style.left = Math.min(raton.x + 26, innerWidth - e.offsetWidth - 12) + 'px'; e.style.top = Math.min(raton.y + 22, innerHeight - e.offsetHeight - 12) + 'px';
}
/** Usa un punto, con lo que haya en la mano. */
async function usar(q) { const llevaba = enMano, f = llevaba ? q.con?.[llevaba] : () => q.usar(); enMano = null; if (!f) { hud(); return mirar(activo === 'evaristo' ? 'c4_ma_no' : 'c4_gl_no'); } callar(); if (!detalle) { await enEscena(() => acercarse(q)); if (!alcanzable(q)) return mirar(activo === 'evaristo' ? 'c4_ma_lejos' : 'c4_gl_lejos'); } await f(); if (!escena) guardar(); }
const seguir = e => { raton.x = e.clientX; raton.y = e.clientY; raton.dentro = true; };
renderer.domElement.addEventListener('pointermove', seguir); renderer.domElement.addEventListener('pointerleave', () => { raton.dentro = false; });
renderer.domElement.addEventListener('click', e => { seguir(e); apuntar(); if (apuntado && alcanza) usar(apuntado); });
addEventListener('contextmenu', e => { e.preventDefault(); if (enMano) { enMano = null; hud(); } else cerrarDetalle(); }); $('volver').onclick = () => cerrarDetalle();

// ---- inventario ----
function abrirInventario() { teclas.clear(); enMano = null; $('mtitulo').textContent = `${texto('bolsillos')} ${texto(activo)}`; $('mdetalle').textContent = texto(yo().inv.length ? 'elegir' : 'vacio'); $('objetos').className = yo().inv.length > 8 ? 'lleno' : yo().inv.length > 4 ? 'muchos' : ''; $('objetos').replaceChildren(...yo().inv.map(id => { const b = document.createElement('button'), i = new Image(), n = document.createElement('span'); b.dataset.id = id; i.src = imagen(id, 520); i.alt = ''; n.textContent = texto(id); b.append(i, n); b.onpointerenter = b.onfocus = () => { $('mdetalle').textContent = texto('d_' + id); }; b.onclick = () => { cerrarInventario(); if (id === 'recibo') return leer('recibo'); if (id === 'copia') return leer('copia', 'c4_ma_copia'); if (id === 'pedido' && activo === 'evaristo' && estado.betunRecibido) { estado.dibujoVisto = true; return leer('dorso', 'c4_ma_dorso').then(guardar); } enMano = id; hud(); }; return b; })); sonar('inventario_abrir'); $('mochila').className = activo; $('mochila').hidden = false; hud(); $('objetos').querySelector('button')?.focus(); }
function cerrarInventario() { sonar('inventario_cerrar'); $('mochila').hidden = true; hud(); } $('mochila').onclick = e => { if (e.target === $('mochila')) cerrarInventario(); };

// ---- interfaz ----
function hud() {
  $('inv').textContent = `${texto(activo)} · ` + (enMano ? `${texto('en_mano')}: ${texto(enMano)} (${texto('guardar')})` : texto('abrir_inv') + (libreParaCambiar() ? ' · ' + texto('tecla_tab') : '')); $('objetivo').textContent = `${texto('objetivo')}: ${texto(objetivo())}`; $('aviso').hidden = !quienes[otro()].aviso || viajando; $('aviso').lastChild.textContent = texto(libreParaCambiar() ? 'aviso' : 'aviso_solo'); $('volver').hidden = !detalle || escena; document.body.classList.toggle('cine', cortina || estado.terminado || (escena && !!toma));
}
const parrafos = l => $('ptexto').replaceChildren(...l.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
function panel(titulo, textos, a, b) { pausa = true; teclas.clear(); $('ptitulo').textContent = titulo; parrafos(textos); for (const [id, [t, f]] of [['seguir', a], ['salir', b]]) { $(id).textContent = t; $(id).onclick = f; } $('panel').hidden = false; $('seguir').focus(); }
const reanudar = () => { $('panel').hidden = true; pausa = false; reloj.update(); }, alMenu = () => { location.href = 'index.html'; };
const abrirPanel = () => panel(texto('titulo'), [`${texto('objetivo')}: ${texto(objetivo())}`, texto('teclas'), ...(libreParaCambiar() ? [texto('tecla_tab')] : [])], [texto('seguir'), reanudar], [texto('menu'), alMenu]);
function terminar() { marcarProgreso(0); panel(texto('fin_titulo'), [texto('fin_texto')], [texto('fin_otra'), () => location.reload()], [texto('menu'), alMenu]); const p = document.createElement('p'), a = document.createElement('a'); a.href = 'https://www.gog.com/en/game/grim_fandango_remastered'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = texto('fin_tienda'); p.append(a); const q = document.createElement('p'), v = document.createElement('a'); v.href = 'video.html?v=final'; v.textContent = texto('fin_video'); q.append(v); $('ptexto').append(p, q); }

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
  else if (x || z) { if (gesto) soltarGesto(); if (!ejes) { camera.getWorldDirection(fw); fw.y = 0; ejes = fw.normalize().clone(); } mv.copy(ejes).multiplyScalar(z); mv.x += -ejes.z * x; mv.z += ejes.x * x; const d = girar(q, Math.atan2(mv.x, mv.z), dt); quiere = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 'run' : 'walk'; const v = pj.vel[quiere] * Math.max(0, Math.cos(d)) * dt, p = pj.obj.position, ax = p.x, az = p.z; p.x += Math.sin(q.rumbo) * v; if (choca(q.sala, p)) p.x = ax; p.z += Math.cos(q.rumbo) * v; if (choca(q.sala, p)) p.z = az; if (Math.hypot(p.x - ax, p.z - az) < v * .15 && Math.abs(d) < .3) quiere = 'idle'; } else ejes = null;
  pj.animar(quiere);
}
function paso(dt, t) {
  mover(dt); for (const k in quienes) { const q = quienes[k]; q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt); } postura?.(); for (const k in npc) { moverNpc(k, dt); }
  const quiere = apertura(t); boca += (quiere - boca) * (1 - Math.exp(-(quiere > boca ? 40 : 30) * dt)); for (const [k, q] of [...Object.entries(quienes), ...Object.entries(npc)]) q.pj.boca(k === hablante() ? boca : 0);
  sonidos.actualizar(cortina ? null : vista(), cortina ? {} : ruidos()); llevarGuadana(); if (!detalle && vista() === yo().sala) sonidos.pisar(activo, yo().pj.actual, dt); const tiembla = esc.actualizar(t); if (!viajando) { encuadrar(); if (tiembla) { const [ox, oy] = SALAS[vista()].o, p = cam.pos ?? cam[1]; camera.position.set(p[0] + ox + Math.sin(t * 61) * .02 * tiembla, p[1] + oy + Math.sin(t * 47) * .02 * tiembla, p[2]); } } pista(dt);
}
poner(quienes.evaristo, 'oficina', .15, .35, -1.9); poner(quienes.tizon, 'garaje', 3.0, -.2, -1.2); colocar();
// se preparan los materiales de cada ambiente antes de empezar, para que no se trabe al cambiar
for (const s in SALAS) { esc.ver(s, 0); const c = SALAS[s].camaras[0]; cortarA(s, c.pos, c.mira); renderer.render(scene, camera); } cam = null; encuadrar(); hud(); renderer.render(scene, camera); $('cargando').hidden = true;
const sombras = repartirSombras(scene), fluidez = cuidarFluidez(renderer);
let atenuada = 1, reloj2 = 0; renderer.setAnimationLoop(ahora => { fluidez(ahora); reloj.update(); apuntar(); { const f = fondoMusical() * (hablante() ? .5 : 1); if (f !== atenuada) musica?.atenuar(atenuada = f); } if (!pausa) { const d = Math.min(reloj.getDelta(), .1); for (let i = 0; i < prisa; i++) paso(d, reloj2 += d); } sombras(); renderer.render(scene, camera); });
/** Escena de apertura: Manny frente a la ciudad encendida, Glottis colgando papel picado, y una clienta que espera. */
const comenzar = () => { reanudar(); estado.empezado = true; return enEscena(async () => {
  const m = quienes.evaristo, g = quienes.tizon; poner(m, 'oficina', -2.35, -.7, Math.PI); plano('ciudad', true); await espera(1.6); plano('ventana'); await decir('c4_ma_apertura'); await telon(true, .5); activo = 'tizon'; poner(g, 'garaje', 2.0, -.25, Math.PI + .3); plano('colgar'); await telon(false, .5); hacer('alcanzar'); sonar('papel'); await espera(1.1); await decir('c4_gl_apertura');
  await telon(true, .5); poner(g, 'garaje', 3.0, -.2, -1.2); activo = 'evaristo'; poner(m, 'oficina', .15, .5, -2.3); plano('alma'); await telon(false, .5); await charlar('c4_al_hola', 'c4_ma_caminar', 'c4_al_charla'); plano(null);
}); };
musica = crearMusica('audio/capitulo4.mp3', () => {}, .5);
{ const p = guardada(); if (p) panel(texto('titulo'), [texto('intro')], [texto('continuar'), () => { cargar(p); reanudar(); }], [texto('empezar'), () => { localStorage.removeItem(CLAVE); comenzar(); }]); else panel(texto('titulo'), [texto('intro'), texto('teclas')], [texto('capitulo') + tr(': empezar', ': start'), comenzar], [texto('menu'), alMenu]); }
if (import.meta.env.DEV) window.__cap4 = { estado, quienes, npc, esc, scene, camera, renderer, PUNTOS, TOMAS, SALAS, choca, plano, colocar, cargar, NUEVO, BOLSILLOS, usar, llegada, convergencia, final, invisible, preguntar, disponible, saltar, cerrarDetalle, abrirDetalle, cambiar, poner, decir, leer, objetivo, prisa(n) { prisa = n; }, enMano(x) { enMano = x; hud(); }, lectura: () => cerrarLectura, ruta,
  /** Para probar: un píxel desde el que se puede tocar el punto `id`, o null si no se ve. */
  tocable(id) { camera.updateMatrixWorld(); const r = []; for (let y = .98; y > 0; y -= .02) for (let x = .01; x < 1; x += .0125) { rayo.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera); if (rayo.intersectObjects(zonas.filter(o => disponible(o.userData.punto)))[0]?.object.userData.punto.id === id) r.push([x * innerWidth, y * innerHeight]); } return r[r.length >> 1] ?? null; }, get activo() { return activo; }, set activo(v) { activo = v; cam = null; }, get escena() { return escena; }, get detalle() { return detalle?.nombre ?? null; }, get toma() { return toma?.nombre ?? null; }, get fantasma() { return fantasma; }, get viajando() { return viajando; }, get pausa() { return pausa; } };
