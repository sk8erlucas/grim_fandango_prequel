import { abierto, marcarProgreso } from '../completo.js';
import * as THREE from 'three';
import { cursor } from '../capitulo1/iconos.js';
import { cuidarFluidez, repartirSombras } from '../rendimiento.js';
import { cargarPapeles, imagen, papel, PIZARRA } from './papeles.js';
import { precargarBolsillos } from '../precarga.js';
import { crearMusica } from '../musica.js';
import { crearEscenario, SALAS, TOMAS, camaraEn, choca } from './escenario.js';
import { EVARISTO, TIZON, MALLAS, cargarPersonaje } from '../personajes.js';
import { apertura, callar, decir, hablante, pausarEn, saltar, texto } from './dialogos.js';
import { crearSonidos } from './sonidos.js';
import { acomodar } from '../postura.js';
import { tr } from '../idioma.js';
document.getElementById('cargando').textContent = tr('Cargando…', 'Loading…'); document.title = tr(document.title, 'The Prequel · Chapter 2');
// Capítulo 2. Mismas reglas que el capítulo 1, y tres cosas nuevas: los secundarios se mueven (NPC), hay primeros planos donde se trabaja con las manos (`detalle`)
// y, desde que ruge el motor, se cambia de personaje con Tab. La partida se guarda sola después de cada acción.
const $ = id => document.getElementById(id), PRUEBA = import.meta.env.DEV && new URLSearchParams(location.search).has('prueba');
document.fonts.load('400 128px Limelight'); await Promise.all([precargarBolsillos(), cargarPapeles(), document.fonts.ready]);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .05, 80), esc = await crearEscenario(scene, renderer);
const resize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }; addEventListener('resize', resize); resize();
const sonidos = crearSonidos(), sonar = (n, v) => sonidos.sonar(n, v), espera = s => esc.espera(s);

// ---- estado del capítulo ----
const NUEVO = () => ({ empezado: false, tieneMercaderia: false, fichaLeida: false, tacioEscuchado: false, tieneCredencial: false, tieneCorrea: false, tricicloEnRodillos: false, correaPuesta: false, limusinaArriba: false, exencionPedida: false, exencionFirmada: false, comandaLeida: false, mesaEscuchada: false, tazaCorrecta: false,
  tornillos: [], carburadorSacado: false, tieneLata: false, tieneTrapo: false, tieneCafetera: false, lataLlena: false, cafeteraPuesta: false, combustible: false, placaLimpia: false, cables: [], motorRuge: false,
  notaLeida: false, pizarraVista: false, retratoCorrido: false, combinacion: [0, 0, 0], cajaAbierta: false, tieneCarbon: false, folletoEnMesa: false, carbonEnMesa: false, listaEnMesa: false, listaCopiada: false, copiaEscondida: false, tacioSaludo: false, cafeVisto: false, limusinaPedida: false, tieneBombilla: false, faroPuesto: false, terminado: false });
const estado = NUEVO();
const CLAVE = 'capitulo2', FICHAS = { domino: 'Domino', tacio: 'Don Tacio', remedios: 'Remedios', cuna: 'Cuña', callado: 'El Callado' };
const [pjM, pjG, ...pjs] = await Promise.all([EVARISTO, TIZON, ...Object.entries(FICHAS).map(([archivo, nombre]) => ({ nombre, archivo, malla: MALLAS[archivo] }))].map(f => cargarPersonaje(f, scene)));
const quienes = { evaristo: { pj: pjM, sala: 'oficinas', inv: [], rumbo: .6, aviso: false }, tizon: { pj: pjG, sala: 'garaje', inv: [], rumbo: 0, aviso: false } };
const npc = Object.fromEntries(Object.keys(FICHAS).map((k, i) => [k, { pj: pjs[i], sala: null, rumbo: 0, clip: 'idle', habla: 'hablar', ruta: null }]));
let activo = 'evaristo', escena = false, pausa = true, detalle = null, toma = null, viajando = false, cortina = false;
const yo = () => quienes[activo], otro = () => (activo === 'evaristo' ? 'tizon' : 'evaristo'), libreParaCambiar = () => estado.motorRuge && !estado.terminado;
const poner = (q, sala, x, z, rumbo, y = 0) => { q.sala = sala; if (sala) { esc.g[sala].add(q.pj.obj); q.pj.obj.position.set(x, y, z); } if (rumbo !== undefined) q.rumbo = rumbo; q.pj.obj.visible = !!sala; };
/** Regla de la historia: los dos protagonistas nunca se ven a la vez. En los primeros planos y en las escenas ajenas no se ve a ninguno. */
const vista = () => toma?.[0] ?? detalle?.[0] ?? yo().sala;
function mostrar() { const v = vista(); for (const k in quienes) quienes[k].pj.obj.visible = k === activo && !detalle && !(toma && toma.sin) && quienes[k].sala === v; for (const k in npc) npc[k].pj.obj.visible = !!npc[k].sala; esc.E.guardabarros.visible = esc.E.ruedasLimo[1].visible = v !== 'garaje' || (toma ?? detalle)?.nombre !== 'motor'; esc.ver(v); document.body.classList.toggle('cine', cortina || (escena && !!toma)); } // el guardabarros de adelante taparía los cables

// ---- cámaras ----
const mira = new THREE.Vector3(); let cam = null;
const TOMA = (n, sin = false) => Object.assign([...TOMAS[n]], { nombre: n, sin });
function cortarA(sala, pos, m) { const [ox, oy] = SALAS[sala].o; camera.position.set(pos[0] + ox, pos[1] + oy, pos[2]); mira.set(m[0] + ox, m[1] + oy, m[2]); camera.lookAt(mira); }
function encuadrar() { const t = toma ?? detalle; if (t) { if (cam !== t) { cam = t; mostrar(); cortarA(...t); } return; } const c = camaraEn(yo().sala, yo().pj.obj.position, cam); if (c !== cam) { cam = c; mostrar(); cortarA(yo().sala, c.pos, c.mira); } }
/** Pone una toma. `sin`: sin protagonistas. Con null vuelve a la cámara del ambiente. */
const plano = (n, sin) => { toma = n ? TOMA(n, sin) : null; cam = null; encuadrar(); hud(); };
const telon = async (si, seg = .35) => { $('telon').style.transitionDuration = seg + 's'; $('telon').classList.toggle('baja', si); await espera(seg); };
/** Cambia de personaje: la cámara se hunde o sube por el edificio. */
async function cambiar() {
  if (viajando) return; viajando = true; callar(); soltarGesto(); enMano = null; detalle = null; toma = null; yo().pj.animar('idle'); sonar('viaje_conducto'); hud(); const s = activo === 'evaristo' ? -1 : 1, y0 = camera.position.y, m0 = mira.y;
  const fin = telon(true, .5); await esc.animar(.5, k => { camera.position.y = y0 + s * 2.4 * k * k; camera.lookAt(mira.x, m0 + s * 2.4 * k * k, mira.z); }); await fin; activo = otro(); yo().aviso = false; cam = null; encuadrar(); hud();
  const y1 = camera.position.y, m1 = mira.y, sale = telon(false, .55); await esc.animar(.7, k => { const q = (1 - k) ** 3 * -s * 2.2; camera.position.y = y1 + q; camera.lookAt(mira.x, m1 + q, mira.z); }); await sale; viajando = false; hud();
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
  const q = npc[k]; if (!q.sala) return; const p = q.pj.obj.position, r = q.ruta; let clip = q.clip;
  if (r) { const [x, z] = r.pasos[0], dx = x - p.x, dz = z - p.z, f = Math.hypot(dx, dz); if (f < .05) { r.pasos.shift(); if (!r.pasos.length) { q.ruta = null; if (r.rumbo !== undefined) q.meta = r.rumbo; r.listo(); } } else { const d = girar(q, Math.atan2(dx, dz), dt, 9), v = Math.min(f, q.pj.vel[r.corre ? 'run' : 'walk'] * (r.corre ? .8 : .8) * Math.max(.1, Math.cos(d)) * dt); p.x += dx / f * v; p.z += dz / f * v; } clip = r.corre ? 'run' : 'walk'; q.meta = undefined; }
  else if (q.meta !== undefined && Math.abs(girar(q, q.meta, dt, 6)) < .01) q.meta = undefined;
  if (!r && hablante() === k && q.clip !== 'toser') clip = q.habla; q.pj.animar(q.gesto ?? clip); q.pj.obj.rotation.y = q.rumbo; q.bebe?.soltar(); q.pj.actualizar(dt); q.bebe?.seguir(dt); if (k === 'tacio' && clip.startsWith('sentado') && !q.gesto) sentadoTacio(q, clip !== 'sentado');
}
/** Don Tacio sentado: las manos en las rodillas y un vaivén de respiración. Cuando habla, la derecha queda libre para gesticular. */
const rodilla = new THREE.Vector3(), cadera = new THREE.Vector3(); function sentadoTacio(q, habla) { const o = q.pj.obj, t = performance.now() / 1000, columna = o.getObjectByName('spine'); q.columna ??= columna.quaternion.clone(); columna.quaternion.copy(q.columna); acomodar(q.pj, { inclina: -.32 + .02 * Math.sin(t * 1.7), manos: ['L', 'R'].map((s, i) => { if (habla && i) return null; o.getObjectByName('thigh' + s).getWorldPosition(cadera); o.getObjectByName('shin' + s).getWorldPosition(rodilla); return cadera.lerp(rodilla, .7).clone().add(new THREE.Vector3(0, .07 + .008 * Math.sin(t * 1.7 + i), 0)); }) }); }
const BOCA = new THREE.Vector3(0, -.045, .15), HUESOS = ['spine', 'head', 'upperarmR', 'forearmR', 'handR'];
/** Separa el platito de la taza (vienen en una sola malla): lo deja en la mesa y devuelve cómo volver a unirlos. */
function dejarPlato(taza) {
  const plato = taza.clone(), mallas = []; taza.parent.add(plato); taza.traverse(m => { if (m.isMesh) mallas.push(m); }); const copias = []; plato.traverse(m => { if (m.isMesh) copias.push(m); }); taza.updateWorldMatrix(true, true); const v = new THREE.Vector3(), enteras = mallas.map(m => m.geometry);
  mallas.forEach((m, j) => { const g = m.geometry, p = g.attributes.position, n = g.index ? g.index.count : p.count, partes = [[], []]; for (let a = 0; a < n; a += 3) { const t = [0, 1, 2].map(b => g.index ? g.index.getX(a + b) : a + b), esPlato = t.every(b => taza.worldToLocal(m.localToWorld(v.fromBufferAttribute(p, b))).y < .0148); partes[+esPlato].push(...t); } [m, copias[j]].forEach((o, b) => { o.geometry = g.clone(); o.geometry.setIndex(partes[b]); }); });
  return () => { mallas.forEach((m, j) => { m.geometry.dispose(); copias[j].geometry.dispose(); m.geometry = enteras[j]; }); plato.removeFromParent(); };
}
/**
 * Un secundario sentado toma de su taza: la agarra, la deja en alto para brindar y, cuando se llama a `beber()`, se la lleva a la boca y la apoya. La taza hace el recorrido y la mano la sigue.
 * `alto` se cumple cuando la taza está en alto; `fin`, cuando vuelve a la mesa.
 */
function tomarTaza(k, i) {
  const q = npc[k], o = q.pj.obj, taza = esc.E.tazasMesa[i], mesa = taza.position.clone(), giro = taza.rotation.y, h = HUESOS.map(n => o.getObjectByName(n)), limpio = h.map(b => b.quaternion.clone()), boca = new THREE.Vector3(), alto = new THREE.Vector3(), muneca = new THREE.Vector3(), centro = new THREE.Vector3(), unir = dejarPlato(taza);
  const tramo = (t, a, b) => esc.suave(Math.min(1, Math.max(0, (t - a) / (b - a)))); let t = 0, bebe = null, arriba, fin; const r = { alto: new Promise(l => { arriba = l; }), fin: new Promise(l => { fin = l; }), beber() { bebe ??= t; } };
  q.bebe = {
    soltar() { h.forEach((b, j) => b.quaternion.copy(limpio[j])); }, // la animación no reescribe los huesos que no se mueven: se le devuelven como los dejó
    seguir(dt) {
      t += dt; h.forEach((b, j) => limpio[j].copy(b.quaternion)); const s = bebe === null ? -1 : t - bebe, sube = tramo(t, .5, 1.1), lleva = tramo(s, 0, .55) - tramo(s, 1.65, 2.1), baja = tramo(s, 1.8, 2.4), vuelca = tramo(s, .4, .95) - tramo(s, 1.45, 1.8), peso = tramo(t, 0, .5) - tramo(s, 2.45, 2.9);
      acomodar(q.pj, { inclina: .03 + .3 * (1 - sube * (1 - baja)) }); h[1].rotateX(-.22 * vuelca); h[1].updateWorldMatrix(false, true);
      const c = Math.cos(q.rumbo), n = Math.sin(q.rumbo); h[1].getWorldPosition(boca).add(centro.set(BOCA.z * n, BOCA.y, BOCA.z * c)); esc.g[q.sala].worldToLocal(boca); alto.copy(mesa).add(centro.set(-.22 * n, .3, -.22 * c)); taza.position.copy(mesa).lerp(alto, sube * (1 - baja)).lerp(boca, lleva); taza.rotation.set(-.75 * vuelca, giro, 0);
      taza.updateWorldMatrix(true, false); taza.getWorldPosition(centro).y += .04; muneca.set(-.1 * c - .05 * n, -.01, .1 * n - .05 * c).add(centro); acomodar(q.pj, { manos: [null, muneca], dedos: [null, centro] }); h.forEach((b, j) => b.quaternion.copy(limpio[j].clone().slerp(b.quaternion, peso)));
      if (sube === 1) arriba(); if (baja === 1) fin(); if (s > 2.9) { this.soltar(); unir(); taza.position.copy(mesa); taza.rotation.set(0, giro, 0); q.bebe = null; }
    },
  }; return r;
}
async function gestoNpc(k, clip, seg) { npc[k].gesto = clip; await espera(seg ?? npc[k].pj.duracion(clip)); npc[k].gesto = null; }

// ---- dónde está cada uno según el estado (al cargar y al terminar cada escena) ----
const SILLA = { cuna: [3.72, -.72, 1.05, .115], domino: [4.6, -1.32, 0, .0], callado: [5.46, -.74, -1.0, 0] };
const sentar = k => { const [x, z, r, y] = SILLA[k]; poner(npc[k], 'cafe', x, z, r, y); Object.assign(npc[k], { clip: 'sentado', habla: 'sentado_hablar', ruta: null, meta: undefined }); };
const parar = (k, sala, x, z, r) => { poner(npc[k], sala, x, z, r); Object.assign(npc[k], { clip: 'idle', habla: 'hablar', ruta: null, meta: undefined }); };
function colocar() {
  const e = estado; for (const k in npc) { npc[k].sala = null; npc[k].gesto = null; }
  parar('remedios', 'cafe', -1.55, -1.0, 0); npc.remedios.clip = 'limpiar'; sentar('cuna'); sentar('callado');
  if (!e.tacioEscuchado) { parar('tacio', 'oficinas', -3.65, -.55, -.8); poner(npc.tacio, 'oficinas', -3.66, -.62, -.72, .23); Object.assign(npc.tacio, { clip: 'sentado', habla: 'sentado_hablar' }); }
  if (e.limusinaArriba && !e.motorRuge) sentar('domino'); if (e.listaCopiada && !e.copiaEscondida) parar('domino', 'oficinas', .9, .35, 1.2);
  esc.aplicar(e); e.combinacion.forEach((n, i) => esc.girarRueda(i, n)); mostrar();
}

// ---- interacciones ----
const quitar = o => { for (const k in quienes) { const i = quienes[k].inv.indexOf(o); if (i >= 0) quienes[k].inv.splice(i, 1); } }, dar = (...o) => { yo().inv.push(...o); hud(); };
const mirar = (...ids) => decir(...ids);
let conversando = false; const charlar = async (...ids) => { conversando = true; try { await decir(...ids); } finally { conversando = false; } };
/** Muestra un papel grande para leerlo. */
let cerrarLectura = null; function leer(id, ...ids) { const c = document.createElement('canvas'), o = papel(id); c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); $('hoja').replaceChildren(c); $('lectura').hidden = false; sonar('papel'); hud(); decir(...ids); return new Promise(l => { cerrarLectura = () => { cerrarLectura = null; $('lectura').hidden = true; callar(); sonar('papel'); hud(); l(); }; }); }
$('lectura').onclick = () => cerrarLectura?.();
/** Bloquea los controles mientras dura una acción, y guarda la partida al terminar. */
let nivel = 0; async function enEscena(f) { nivel++; escena = true; hud(); try { return await f(); } finally { if (!--nivel) { escena = false; guardar(); } hud(); } }
const tomar = (id, frase, al) => enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto: al }); await decir(frase); });
const abrirDetalle = n => { soltarGesto(); detalle = TOMA(n); cam = null; encuadrar(); hud(); };
function cerrarDetalle() { if (!detalle || escena) return; detalle = null; enMano = null; cam = null; encuadrar(); hud(); }
const opuesto = i => (i + 2) % 4, ORDEN = [0, 2, 3, 1];

const PUNTOS = [
  // ======== oficinas (Manny) ========
  { id: 'p_cajon', sala: 'oficinas', x: -4.9, z: .15, zona: [.44, .62, .2, -4.91, .42, -.28], usar() { if (estado.tieneMercaderia) return mirar('c2_ma_cajon_vacio'); return enEscena(async () => { await hacer('agacharse', { contacto() { sonar('cajon_abrir'); } }); estado.tieneMercaderia = true; dar('baston', 'zapatos', 'folleto'); await decir('c2_ma_cajon'); }); } },
  { id: 'p_ficha', sala: 'oficinas', cursor: 'mirar', x: -5.15, z: .15, zona: [.34, .1, .36, -5.09, .84, -.45], usar() { estado.fichaLeida = true; return leer('ficha', 'c2_ma_ficha'); } },
  { id: 'p_campana', sala: 'oficinas', x: -4.85, z: .15, zona: [.17, .18, .2, -4.85, .85, -.72], usar: () => enEscena(async () => { sonar('campana'); esc.tocarCampana(); await decir('c2_ma_campana'); }) },
  { id: 'p_tacio', sala: 'oficinas', cursor: 'hablar', x: -4.3, z: .2, zona: [.75, 1.35, .6, -3.65, .75, -.6], si: () => !estado.tacioEscuchado, usar: atenderTacio, con: { baston: atenderTacio, folleto: () => charlar('c2_ta_pie'), zapatos: () => charlar('c2_ta_barato') } },
  { id: 'p_credencial', sala: 'oficinas', x: -6.65, z: -.5, haciaX: -6.65, zona: [.4, .45, .3, -6.62, 1.42, -1.05], si: () => !estado.tieneCredencial, usar: () => tomar('credencial', 'c2_ma_credencial', () => { esc.E.credencial.visible = false; estado.tieneCredencial = true; dar('credencial'); }) },
  { id: 'p_cafetera', sala: 'oficinas', cursor: 'mirar', x: -2.95, z: -.4, zona: [.6, 1.5, .5, -2.93, .75, -1.2], usar: () => mirar(estado.limusinaArriba ? 'c2_ma_cafetera_muerta' : 'c2_ma_cafetera') },
  { id: 'p_pizarra', sala: 'oficinas', cursor: 'mirar', x: .45, z: -.7, zona: [1.2, 1.25, .12, .45, 1.62, -1.52], usar() { estado.pizarraVista = true; return leer('pizarra', 'c2_ma_pizarra'); } },
  { id: 'p_puerta_domino', sala: 'oficinas', x: 2.35, z: -.75, zona: [1.1, 2.3, .2, 2.35, 1.15, -1.5], usar: () => !estado.motorRuge || estado.copiaEscondida ? mirar('c2_ma_puerta_domino') : enEscena(async () => { const primera = !estado.notaLeida && !estado.retratoCorrido && !estado.tieneCarbon; await pasar('despacho', -1.75, -.6, .4); if (primera) await decir('c2_ma_despacho'); }) },
  { id: 'p_salida', sala: 'oficinas', x: 4.35, z: -.75, zona: [1.1, 2.3, .2, 4.35, 1.15, -1.5], usar: () => !estado.tacioEscuchado ? mirar('c2_ma_sin_mercaderia') : enEscena(async () => { await pasar('cafe', -6.0, -.4, .7); if (!estado.cafeVisto) { estado.cafeVisto = true; await decir('c2_ma_cafe'); } }) },
  { id: 'p_montacargas', sala: 'oficinas', x: 6.3, z: -.8, zona: [1.8, 2.5, .3, 6.3, 1.25, -1.5], usar: () => !estado.copiaEscondida ? mirar('c2_ma_montacargas_antes') : estado.faroPuesto ? cruce() : enEscena(async () => { await decir('c2_ma_montacargas_espera'); avisar('tizon'); }) },
  { id: 'p_domino', sala: 'oficinas', cursor: 'hablar', x: .2, z: .8, zona: [.6, 1.9, .5, .9, .95, .35], si: () => estado.listaCopiada && !estado.copiaEscondida, usar: () => encuentro() },
  // ======== despacho de Domino (Manny) ========
  { id: 'p_salir', sala: 'despacho', x: -1.75, z: -.75, zona: [1.05, 2.3, .2, -1.75, 1.15, -1.5], usar: () => estado.cajaAbierta && !estado.listaCopiada ? mirar('c2_ma_salir_despacho') : enEscena(async () => { await pasar('oficinas', 2.35, -.6, 0); if (estado.listaCopiada && !estado.copiaEscondida) await encuentro(); }) },
  { id: 'p_nota', sala: 'despacho', cursor: 'mirar', x: -.4, z: .1, zona: [.4, .12, .4, -.42, .83, -.58], si: () => !estado.folletoEnMesa || estado.listaCopiada || true, usar() { if (estado.listaEnMesa && !estado.listaCopiada) return mirar(estado.carbonEnMesa ? 'c2_ma_falta_peso' : 'c2_ma_falta_carbon'); estado.notaLeida = true; return leer('nota', 'c2_ma_nota'); }, con: { folleto: () => copiar('folleto'), carbon: () => copiar('carbon'), baston: () => copiar('baston') } },
  { id: 'p_retrato1', sala: 'despacho', cursor: 'mirar', x: -.55, z: -.1, quieto: true, zona: [.62, .8, .1, -.55, 1.85, -1.52], usar: () => mirar('c2_ma_retrato1') }, { id: 'p_retrato2', sala: 'despacho', cursor: 'mirar', x: .5, z: -.1, quieto: true, zona: [.62, .8, .1, .5, 1.85, -1.52], usar: () => mirar('c2_ma_retrato2') },
  { id: 'p_retrato3', sala: 'despacho', x: 1.78, z: -.75, zona: [.86, 1.05, .12, 1.78, 1.55, -1.44], si: () => !estado.retratoCorrido, usar: () => enEscena(async () => { await decir('c2_ma_retrato3'); await hacer('alcanzar', { contacto() { sonar('retrato'); esc.correrRetrato(); } }); await espera(.5); estado.retratoCorrido = true; await decir('c2_ma_caja'); }) },
  { id: 'p_caja', sala: 'despacho', x: 1.78, z: -.7, zona: [.8, .8, .2, 1.78, 1.5, -1.3], si: () => estado.retratoCorrido && !estado.cajaAbierta, usar: () => abrirDetalle('caja') },
  ...[0, 1, 2].map(i => ({ id: `p_rueda${i}`, sala: 'despacho', detalle: 'caja', zona: [.13, .2, .08, 1.78 + (i - 1) * .155, 1.63, -1.52], usar() { estado.combinacion[i] = (estado.combinacion[i] + 1) % 10; esc.girarRueda(i, estado.combinacion[i]); sonar('rueda'); } })),
  { id: 'p_manija', sala: 'despacho', detalle: 'caja', zona: [.3, .3, .1, 1.78, 1.36, -1.44], usar: probarCaja },
  { id: 'p_lista', sala: 'despacho', x: 1.78, z: -.7, zona: [.7, .7, .3, 1.78, 1.5, -1.3], si: () => estado.cajaAbierta && !(estado.listaEnMesa && !estado.listaCopiada), usar() { if (estado.listaCopiada) return mirar('c2_ma_lista_lista'); if (!estado.folletoEnMesa && !estado.carbonEnMesa) return leer('lista', 'c2_ma_lista_ver'); return copiar('lista'); }, con: { carbon: () => copiar('carbon'), folleto: () => copiar('folleto'), baston: () => copiar('baston') } },
  { id: 'p_papelera', sala: 'despacho', x: .95, z: -.35, haciaX: .82, zona: [.4, .5, .4, .82, .25, -.95], usar() { if (estado.tieneCarbon) return mirar('c2_ma_papelera_vacia'); return enEscena(async () => { await hacer('agacharse', { papel: 'carbon', mitad: 'segunda', contacto() { sonar('papel'); } }); estado.tieneCarbon = true; dar('carbon'); await decir('c2_ma_papelera'); }); } },
  // ======== La Última Gota (Manny) ========
  { id: 'p_oficinas', sala: 'cafe', x: -6.05, z: -.7, zona: [1.1, 2.3, .2, -6.1, 1.15, -1.5], usar: () => enEscena(() => pasar('oficinas', 4.35, -.6, -.3)) },
  { id: 'p_remedios', sala: 'cafe', cursor: 'hablar', x: -1.35, z: .5, zona: [.62, 1.0, .5, -1.55, 1.62, -.95], usar: hablarRemedios, con: { credencial: () => mostrarle('credencial'), folleto: () => mostrarle('folleto') } },
  { id: 'p_comanda', sala: 'cafe', cursor: 'mirar', x: -1.45, z: .42, zona: [.24, .3, .22, -1.45, 1.2, -.16], si: () => estado.limusinaArriba && !estado.tazaCorrecta, usar() { estado.comandaLeida = true; return leer('comanda', 'c2_ma_comanda'); } },
  { id: 'p_tazas', sala: 'cafe', x: -2.42, z: .42, haciaX: -2.3, zona: [.95, .26, .3, -2.3, 1.16, -.2], si: () => estado.limusinaArriba && !estado.tazaCorrecta, usar() { abrirDetalle('tazas'); return decir('c2_ma_tazas'); }, con: { pimienta() { abrirDetalle('tazas'); enMano = 'pimienta'; hud(); return decir('c2_ma_tazas'); } } },
  ...[0, 1, 2].map(i => ({ id: `p_taza${i}`, sala: 'cafe', detalle: 'tazas', zona: [.2, .18, .2, -2.62 + i * .32, 1.13, -.22], usar: () => mirar(estado.exencionFirmada ? 'c2_ma_taza_no' : 'c2_ma_plan'), con: { pimienta: () => condimentar(i) } })),
  { id: 'p_mesa', sala: 'cafe', cursor: 'mirar', x: 1.4, z: .6, zona: [2.7, 1.5, 1.4, 4.6, .85, -.7], alcance: 9, quieto: true, usar: escucharMesa },
  { id: 'p_gramola', sala: 'cafe', cursor: 'mirar', x: 2.0, z: -.42, zona: [.65, 1.5, .5, 2.02, .8, -1.15], usar: () => mirar('c2_ma_gramola') }, { id: 'p_callejon', sala: 'cafe', cursor: 'mirar', x: 6.1, z: .65, zona: [.8, 2.2, .2, 6.12, 1.1, -1.5], alcance: 3, usar: () => mirar('c2_ma_callejon') },
  // ======== garaje (Glottis) ========
  { id: 'p_boton', sala: 'garaje', x: 4.3, z: -1.35, zona: [.6, .5, .35, 4.3, 1.02, -2.4], alcance: 2.6, si: () => !estado.motorRuge, usar: () => estado.limusinaArriba ? mirar('c2_gl_arriba') : enEscena(async () => { await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('palanca'); sonar('zumbido'); esc.probarElevador(); } }); await decir('c2_gl_boton'); }) },
  { id: 'p_tambor', sala: 'garaje', x: 4.3, z: -1.35, zona: [.55, .5, .3, 4.3, .46, -2.2], alcance: 2.6, si: () => !estado.limusinaArriba, usar: () => mirar(estado.correaPuesta ? 'c2_gl_unido' : 'c2_gl_tambor'), con: { correa: ponerCorrea } },
  { id: 'p_cartel', sala: 'garaje', cursor: 'mirar', x: 3.9, z: 0, quieto: true, zona: [.75, .36, .1, 3.35, 2.1, -3.36], alcance: 4.5, usar: () => mirar('c2_gl_cartel') },
  { id: 'p_ventilador', sala: 'garaje', x: -4.15, z: -2.05, zona: [1.15, 1.3, .3, -4.35, 2.3, -3.25], alcance: 2.4, usar() { if (estado.tieneCorrea) return mirar('c2_gl_ventilador'); return tomar('correa', 'c2_gl_correa', () => { sonar('trapo'); esc.E.correaPuesta.visible = false; estado.tieneCorrea = true; dar('correa'); }); } },
  { id: 'p_triciclo', sala: 'garaje', x: -2.1, z: 1.1, zona: [1.6, 1.0, .9, -2.05, .55, .55], si: () => !estado.tricicloEnRodillos, usar: () => enEscena(async () => { await hacer('alcanzar', { mitad: 'primera' }); postura = empujando; empujando.clip = 'walk'; plano('elevador'); sonar('empujar'); await esc.empujarTriciclo(); postura = null; sonar('clank'); poner(yo(), 'garaje', 5.6, -.6, Math.PI); plano(null); estado.tricicloEnRodillos = true; await decir('c2_gl_empujar'); }) },
  { id: 'p_triciclo', sala: 'garaje', x: 5.6, z: -.75, zona: [1.6, 1.1, .8, 5.98, .65, -1.6], si: () => estado.tricicloEnRodillos, alcance: 2.6, usar: pedalear, con: { correa: ponerCorrea } },
  { id: 'p_limusina', sala: 'garaje', cursor: 'mirar', x: .2, z: .1, zona: [5.6, 1.5, 1.0, .5, .95, -1.6], si: () => !estado.faroPuesto && !estado.limusinaArriba && !estado.motorRuge, alcance: 4, quieto: true, usar: () => mirar('c2_gl_limusina') },
  { id: 'p_motor', sala: 'garaje', x: 2.0, z: .05, zona: [2.0, 1.0, .8, 2.15, 2.0, -1.4], si: () => estado.limusinaArriba && !estado.motorRuge, alcance: 2.6, usar() { abrirDetalle('motor'); if (!estado.carburadorSacado && !estado.tornillos.length) return decir('c2_gl_motor'); }, con: Object.fromEntries(['llave_maestra', 'cafetera', 'lata_llena', 'trapo'].map(o => [o, () => { abrirDetalle('motor'); enMano = o; hud(); }])) },
  { id: 'p_faro', sala: 'garaje', x: 3.75, z: -.2, haciaX: 3.2, zona: [.45, .45, .45, 3.2, 1.0, -.94], alcance: 2.4, si: () => estado.motorRuge && !estado.faroPuesto, usar: () => mirar('c2_gl_faro', 'c2_gl_faro_sin'), con: { bombilla: () => entregarLimusina() } },
  { id: 'p_estante', sala: 'garaje', x: -6.95, z: -2.1, zona: [1.9, 2.0, .5, -7.05, 1.0, -3.1], alcance: 2.4, usar() { if (estado.tieneCafetera) return mirar('c2_gl_estante_vacio'); return enEscena(async () => { await decir('c2_gl_estante'); await hacer('alcanzar', { mitad: 'primera', contacto() { sonar('taza'); esc.E.cafetera.visible = false; } }); estado.tieneCafetera = true; dar('cafetera'); await decir('c2_gl_cafetera'); }); } },
  { id: 'p_banco', sala: 'garaje', x: -5.3, z: -2.1, zona: [1.9, 1.3, .8, -5.35, .7, -3.0], alcance: 2.4, usar() { if (estado.tieneLata) return mirar(estado.motorRuge && !estado.tieneBombilla ? 'c2_gl_linterna' : 'c2_gl_banco_vacio'); return tomar('lata', 'c2_gl_banco', () => { sonar('clank'); esc.E.lata.visible = esc.E.trapo.visible = false; estado.tieneLata = estado.tieneTrapo = true; dar('lata', 'trapo'); }); } },
  { id: 'p_cano', sala: 'garaje', x: -3.0, z: -2.3, zona: [.5, 1.1, .5, -3.0, 1.1, -3.05], alcance: 2.4, usar: () => mirar(!estado.tazaCorrecta ? 'c2_gl_cano_antes' : estado.lataLlena ? 'c2_gl_cano' : 'c2_gl_cano_mano'), con: { lata: () => !estado.tazaCorrecta ? mirar('c2_gl_cano_antes') : enEscena(async () => { await hacer('alcanzar', { papel: 'lata', contacto() { sonar('liquido'); } }); quitar('lata'); estado.lataLlena = true; dar('lata_llena'); await decir('c2_gl_cano', 'c2_gl_llena'); }) } },
  { id: 'p_porton', sala: 'garaje', cursor: 'mirar', x: -7.3, z: -.6, zona: [.2, 2.9, 2.6, -8.2, 1.45, -1.5], alcance: 3, usar: () => mirar('c2_gl_porton') },
  { id: 'p_bombilla', sala: 'garaje', x: 6.9, z: -2.2, zona: [.44, .44, .2, 6.62, 2.17, -3.04], alcance: 2.6, si: () => !estado.tieneBombilla, usar: () => !estado.motorRuge ? mirar('c2_gl_bombilla_no') : enEscena(async () => { await hacer('alcanzar', { contacto() { sonar('quema'); } }); await decir('c2_gl_bombilla_quema'); }), con: { trapo: () => !estado.motorRuge ? mirar('c2_gl_bombilla_no') : tomar('bombilla', 'c2_gl_bombilla', () => { sonar('tornillo'); esc.sacarBombilla(); estado.tieneBombilla = true; dar('bombilla'); }) } },
  { id: 'p_montacargas', sala: 'garaje', x: 6.9, z: -2.2, zona: [1.8, 2.5, .3, 6.9, 1.25, -3.3], alcance: 2.6, usar: () => !estado.faroPuesto ? mirar('c2_gl_montacargas') : estado.copiaEscondida ? cruce() : enEscena(async () => { await decir('c2_gl_espera'); avisar('evaristo'); }) },
  // primer plano del motor
  ...[0, 1, 2, 3].map(i => ({ id: 'p_tornillo', sala: 'garaje', detalle: 'motor', zona: [.075, .075, .06, 1.46 + .098 * Math.cos(Math.PI / 2 * i + Math.PI / 4), 2.1 + .098 * Math.sin(Math.PI / 2 * i + Math.PI / 4), -1.3], si: () => !estado.carburadorSacado && !estado.tornillos.includes(i), usar: () => mirar('c2_gl_tornillo_mano'), con: { llave_maestra: () => destornillar(i) } })),
  { id: 'p_carburador', sala: 'garaje', detalle: 'motor', cursor: 'mirar', zona: [.2, .24, .04, 1.46, 2.1, -1.36], si: () => !estado.carburadorSacado, usar: () => mirar('c2_gl_tornillo_mano') },
  { id: 'p_hueco', sala: 'garaje', detalle: 'motor', zona: [.28, .34, .2, 1.46, 2.1, -1.3], si: () => estado.carburadorSacado && !estado.cafeteraPuesta, usar: () => mirar('c2_gl_hueco'), con: { cafetera: () => enEscena(async () => { quitar('cafetera'); await esc.ponerCafetera(); sonar('clank'); estado.cafeteraPuesta = true; hud(); await decir('c2_gl_cafetera_puesta'); }), carburador: () => mirar('c2_gl_carburador') } },
  { id: 'p_tanque', sala: 'garaje', detalle: 'motor', zona: [.28, .4, .2, 2.82, 1.93, -1.28], usar: () => mirar(estado.combustible ? 'c2_gl_tanque_lleno' : 'c2_gl_tanque'), con: { lata_llena: () => !estado.cafeteraPuesta ? mirar('c2_gl_hueco') : enEscena(async () => { sonar('liquido'); quitar('lata_llena'); await espera(.9); estado.combustible = true; esc.toser(); hud(); await decir('c2_gl_cargado'); }) } },
  { id: 'p_placa', sala: 'garaje', detalle: 'motor', cursor: 'mirar', zona: [.26, .2, .06, 2.13, 1.79, -1.3], usar: () => estado.placaLimpia ? leer('placa', 'c2_gl_placa') : mirar('c2_gl_placa_sucia'), con: { trapo: () => estado.placaLimpia ? leer('placa', 'c2_gl_placa') : enEscena(async () => { sonar('trapo'); await esc.limpiarPlaca(); estado.placaLimpia = true; sonar('motivo'); await decir('c2_gl_placa'); }) } },
  ...[0, 1, 2, 3].map(i => ({ id: `p_cable${i}`, sala: 'garaje', detalle: 'motor', zona: [.16, .26, .12, 1.80 + i * .25 - .02, 2.17, -1.26], si: () => !estado.cables.includes(i), usar: () => conectar(i) })),
];

// ---- paso 1 ----
function atenderTacio() {
  if (!estado.tieneMercaderia) return mirar('c2_ma_sin_mercaderia');
  return enEscena(async () => {
    if (!estado.tacioSaludo) { estado.tacioSaludo = true; await charlar('c2_ma_hola_tacio', 'c2_ta_hola'); }
    const o = await preguntar(['o_elegante', 'o_barato', 'o_pie', ...(estado.fichaLeida ? ['o_busca'] : [])]); if (o !== 'o_busca') { await charlar({ o_elegante: 'c2_ta_elegante', o_barato: 'c2_ta_barato', o_pie: 'c2_ta_pie' }[o]); if (!estado.fichaLeida) await decir('c2_ma_no_escucho'); return; }
    await charlar('c2_ma_que_busca', 'c2_ta_busca', 'c2_ta_madera', 'c2_ma_pudrio', 'c2_ta_decepcion');
    // entra Domino y se lo lleva
    parar('domino', 'oficinas', 2.35, -.9, -Math.PI / 2); mostrar(); sonar('puerta'); plano('entrada'); await andar('domino', [[1.6, .35], [-2.4, .35], [-2.9, .1]], { rumbo: -1.3 }); await charlar('c2_do_cafe', 'c2_ta_gratis'); npc.tacio.clip = 'idle'; npc.tacio.habla = 'hablar'; npc.tacio.pj.obj.position.set(-3.55, 0, -.05);
    const va = andar('tacio', [[-2.7, .75], [3.6, .6], [4.35, -.8]]); await espera(.6); await charlar('c2_do_campeon'); await gestoNpc('domino', 'saludar', 1.6); plano(null); await Promise.race([andar('domino', [[1.6, .35], [2.35, -.9]]), espera(4.5)]); await Promise.race([va, espera(2)]); sonar('puerta');
    estado.tacioEscuchado = true; colocar(); await decir('c2_ma_lista'); await cambiar(); await decir('c2_gl_ascenso', 'c2_gl_limusina');
  });
}
// ---- paso 2 ----
/** Glottis sobre el triciclo (o empujándolo desde atrás): se acomoda en cada cuadro, siguiendo los pedales y el manubrio. */
let postura = null; const punto = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z));
function montado() { const t = esc.E.triciclo, g = quienes.tizon, p = esc.E.pedales; t.updateWorldMatrix(true, true); g.rumbo = g.pj.obj.rotation.y = t.rotation.y + Math.PI / 2; acomodar(g.pj, { cadera: punto(t, -.46, 1.14, 0), inclina: .16, pies: [punto(p, .15, 0, -.17), punto(p, -.15, 0, .17)].map(v => v.setY(v.y + .10)), manos: [punto(t, -.14, 1.02, -.33), punto(t, -.14, 1.02, .33)] }); }
function empujando() { const t = esc.E.triciclo, g = quienes.tizon, o = g.pj.obj; t.updateWorldMatrix(true, true); const c = t.rotation.y; g.rumbo = o.rotation.y = c + Math.PI / 2; o.position.set(t.position.x - Math.cos(c) * 1.45, 0, t.position.z + Math.sin(c) * 1.45); acomodar(g.pj, { inclina: .22, manos: [punto(t, -.5, .92, -.2), punto(t, -.5, .92, .2)] }); }
function ponerCorrea() { if (!estado.tricicloEnRodillos) return mirar('c2_gl_tambor_antes'); return enEscena(async () => { await hacer('agacharse', { contacto() { sonar('trapo'); sonar('clank'); esc.E.correaUnida.visible = true; } }); quitar('correa'); estado.correaPuesta = true; hud(); await decir('c2_gl_unido'); }); }
const bajarse = () => { postura = null; poner(quienes.tizon, 'garaje', 5.6, -.6, Math.PI); };
function pedalear() {
  if (estado.limusinaArriba) return mirar('c2_gl_triciclo');
  return enEscena(async () => {
    postura = montado; plano('pedal'); esc.pedalear(1); sonar('empujar'); await espera(1.2); if (!estado.correaPuesta) { await espera(.8); esc.pedalear(0); bajarse(); plano(null); return decir('c2_gl_pedalear_solo'); }
    const g = decir('c2_gl_pedalear'); esc.pedalear(1.8); await espera(1.4); plano('elevador'); sonar('elevador'); esc.titilar(3); await esc.subir(3.2); sonar('clank'); esc.pedalear(0); await g; await esc.abrirMotor(); estado.limusinaArriba = true; bajarse(); plano(null); await decir('c2_gl_arriba');
    // arriba salta el fusible y Domino muda la reunión
    await telon(true); poner(quienes.evaristo, 'oficinas', -.9, .75, 1.5); parar('domino', 'oficinas', 2.35, -.9, 0); estado.limusinaArriba = false; esc.aplicar({ ...estado, limusinaArriba: false }); plano('cafetera', true); await telon(false); await espera(.5); sonar('apagon'); esc.E.testigo.visible = false; await esc.apagon(); await espera(.4); sonar('puerta'); plano('pasillo', true); await andar('domino', [[2.1, .3]], { rumbo: -.6 }); await decir('c2_do_apagon'); await andar('domino', [[4.3, .2], [4.35, -.9]], { corre: true }); sonar('puerta');
    estado.limusinaArriba = true; activo = 'evaristo'; colocar(); plano(null); await decir('c2_ma_apagon');
  });
}
// ---- pasos 3 y 4 ----
async function hablarRemedios() {
  if (estado.motorRuge) return charlar('c2_re_despues'); if (estado.exencionFirmada) return charlar(estado.tazaCorrecta ? 'c2_re_ocupada' : 'c2_re_ya');
  return enEscena(async () => { if (!estado.exencionPedida) { await charlar('c2_ma_hola_remedios', 'c2_re_pimienta', 'c2_ma_quiero', 'c2_re_exencion', 'c2_ma_muerto', 'c2_re_probar'); estado.exencionPedida = true; } else await charlar('c2_re_probar'); const o = await preguntar(['o_cara', 'o_volver']); if (o === 'o_cara') await charlar('c2_re_flaco'); });
}
function mostrarle(id) {
  if (!estado.exencionPedida) return hablarRemedios(); if (estado.exencionFirmada) return charlar('c2_re_ya');
  return enEscena(async () => { hacer('entregar', { papel: id }); if (id === 'folleto') return charlar('c2_re_folleto'); await charlar('c2_re_credencial'); await gestoNpc('remedios', 'entregar'); sonar('taza'); estado.exencionFirmada = true; esc.E.folletoMesa.visible = true; dar('pimienta'); await charlar('c2_ma_firma'); });
}
function escucharMesa() { if (estado.motorRuge) return mirar('c2_ma_mesa_despues'); if (estado.tazaCorrecta) return mirar('c2_ma_mesa_no'); return enEscena(async () => { await decir('c2_ma_escuchar'); plano('mesa', true); await espera(.4); await decir('c2_cu_leche', 'c2_do_solo', 'c2_cu_doble', 'c2_ka_mira'); estado.mesaEscuchada = true; plano(null); }); }
/** Pimienta en una taza: 0 con leche (Cuña), 1 doble (El Callado), 2 solo (Domino). */
function condimentar(i) {
  if (!estado.comandaLeida || !estado.mesaEscuchada) return mirar('c2_ma_taza_no');
  return enEscena(async () => {
    sonar('taza'); esc.soplar('cafe', -2.62 + i * .32, 1.2, -.22, { n: 6, color: '#c9ffe8', tam: .08, fuerza: .3 }); await espera(1); await decir('c2_re_mesa'); await telon(true); detalle = null; esc.servir(); plano('mesa', true); await telon(false); await espera(.6);
    if (i !== 2) { await decir('c2_cu_falta', 'c2_ka_nada', 'c2_re_otra'); await telon(true); esc.recoger(); plano(null); await telon(false); return decir('c2_ma_error'); }
    quitar('pimienta'); // brinda con la taza en alto, bebe en la pausa después de "señores" y la pimienta lo agarra a mitad de la frase
    const taza = tomarTaza('domino', 2); let trago; const beber = () => trago ??= (async () => { await taza.alto; plano('domino', true); taza.beber(); await espera(.8); sonar('sorbo'); await taza.fin; sonar('taza'); await espera(.3); })();
    pausarEn('c2_do_brindis', tr(2.4, 2.8), beber); await decir('c2_do_brindis'); await beber(); npc.domino.clip = 'toser'; sonar('tos'); await espera(1.4); Object.assign(npc.domino, { clip: 'idle', habla: 'hablar' }); npc.domino.pj.obj.position.set(5.1, 0, .55); plano('corre', true); const queja = decir('c2_do_tos'); /* ya de pie, repite el ¡AGH! del brindis y sale corriendo */ await espera(.45); await andar('domino', [[6.0, .7], [6.12, -.9]], { corre: true }); sonar('portazo'); await queja;
    parar('domino', 'callejon', -3.2, -.7, 1); plano('callejon', true); await andar('domino', [[-1.2, .7], [-.35, .62]], { corre: true, rumbo: 1.3 }); npc.domino.clip = 'toser'; sonar('tos'); await espera(1.3); plano('alcantarilla', true); sonar('alcantarilla'); await esc.caerEnAlcantarilla(); await espera(.4);
    plano('fregadero', true); npc.remedios.clip = 'idle'; await andar('remedios', [[.05, -1.0]], { rumbo: 0 }); sonar('desague'); await gestoNpc('remedios', 'alcanzar'); await decir('c2_re_cano'); estado.tazaCorrecta = true; plano(null); await cambiar(); colocar();
    const p = yo(); poner(p, 'garaje', -4.75, .35, .2); cam = null; plano('caida'); await espera(.5); const ay = esc.caerLlave(); await espera(.5); sonar('caida'); hacer('susto'); await ay; await decir('c2_gl_llave'); plano(null); await hacer('agacharse', { papel: 'llave_maestra', mitad: 'segunda' }); dar('llave_maestra'); await decir('c2_gl_llave2');
  });
}
// ---- pasos 5, 6 y 7 ----
function destornillar(i) {
  const e = estado; return enEscena(async () => {
    enMano = 'llave_maestra'; sonar('tornillo'); await esc.sacarTornillo(i); const n = e.tornillos.length, bien = n % 2 === 0 || i === opuesto(e.tornillos[n - 1]);
    if (!bien) { e.tornillos = []; sonar('traba'); await esc.trabarTornillos(); enMano = null; return decir('c2_gl_tornillo_mal'); }
    e.tornillos.push(i); if (n < 3) { if (n < 2) await decir(n ? 'c2_gl_tornillo2' : 'c2_gl_tornillo1'); enMano = 'llave_maestra'; return; }
    enMano = null; await esc.sacarCarburador(); sonar('clank'); e.carburadorSacado = true; quitar('llave_maestra'); dar('carburador'); await decir('c2_gl_carburador');
  });
}
function conectar(i) {
  const e = estado; if (!e.combustible) return mirar('c2_gl_cables_antes');
  return enEscena(async () => { sonidos.cilindro(i); await esc.conectar(i); if (ORDEN[e.cables.length] !== i) { await espera(.35); e.cables = []; sonar('tosemotor'); esc.toser(); esc.soltarCables(); return decir('c2_gl_cables_mal'); } e.cables.push(i); await espera(.25); if (e.cables.length === 4) await rugir(); });
}
async function rugir() {
  sonar('motivo'); await espera(1.3); sonidos.motor(1); esc.rugir(1); await espera(.5); detalle = null; plano('elevador', true); await decir('c2_gl_ruge');
  sentar('domino'); npc.domino.pj.obj.visible = true; plano('mesa', true); esc.temblarTodo(4); sonar('trueno'); await espera(.7); esc.derramar(); sonar('taza'); await decir('c2_cu_piso', 'c2_do_seda', 'c2_re_era', 'c2_do_bano'); npc.domino.clip = 'idle'; npc.domino.pj.obj.position.set(4.1, 0, .6); plano('corre', true); await andar('domino', [[1.2, 1.0], [-1.5, 1.2]], { corre: true });
  sonidos.motor(0); esc.rugir(0); estado.motorRuge = true; await telon(true); colocar(); poner(quienes.evaristo, 'cafe', 2.75, .95, .5); poner(quienes.tizon, 'garaje', 1.6, .3, .2); activo = 'evaristo'; plano(null); await telon(false); await decir('c2_ma_libre'); $('novedad').textContent = texto('tab_libre'); $('novedad').hidden = false; setTimeout(() => { $('novedad').hidden = true; }, 7000); avisar('tizon');
}
// ---- pasos 8 y 9 ----
const MEJORES = PIZARRA.ventas.filter(v => [...PIZARRA.ventas].sort((a, b) => b - a).slice(0, 3).includes(v)); let fallos = 0;
function probarCaja() { return enEscena(async () => { const c = estado.combinacion; if (c.every((n, i) => n === MEJORES[i])) { sonar('caja'); await esc.abrirCaja(); estado.cajaAbierta = true; detalle = null; cam = null; encuadrar(); return decir('c2_ma_caja_abre', 'c2_ma_lista_ver'); } sonar('manija_no'); await esc.probarManija(); fallos++; if ([...c].sort().join() === [...MEJORES].sort().join()) return decir('c2_ma_caja_orden'); return decir('c2_ma_caja_mal', ...(fallos % 3 ? [] : [estado.notaLeida ? 'c2_ma_pizarra' : 'c2_ma_nota'])); }); }
/** Copiar la lista: folleto abajo, carbón en el medio, la lista arriba y el bastón de rodillo. */
function copiar(que) {
  const e = estado; if (!e.cajaAbierta || e.listaCopiada) return mirar(e.listaCopiada ? 'c2_ma_lista_lista' : 'c2_ma_no'); if (que === 'baston' && !(e.folletoEnMesa && e.carbonEnMesa)) return mirar(e.folletoEnMesa ? 'c2_ma_falta_carbon' : 'c2_ma_falta_papel');
  return enEscena(async () => {
    const mesa = { x: .0, z: .1, zona: [0, 0, 0, .0, .8, -.6] }; if (que === 'lista') { await hacer('alcanzar', { papel: 'lista', mitad: 'segunda', contacto() { esc.E.lista.visible = false; } }); }
    if (que !== 'baston') { await acercarse(mesa); await hacer('alcanzar', { papel: que, mitad: 'primera', contacto() { sonar('papel'); esc.apilar(['folleto', 'carbon', 'lista'].indexOf(que)); } }); if (que === 'folleto') { e.folletoEnMesa = true; quitar('folleto'); } if (que === 'carbon') { e.carbonEnMesa = true; quitar('carbon'); } if (que === 'lista') e.listaEnMesa = true; hud(); }
    if (e.folletoEnMesa && e.carbonEnMesa && !e.listaEnMesa) { await acercarse({ x: 1.6, z: -.6, zona: [0, 0, 0, 1.78, 1.5, -1.4] }); await hacer('alcanzar', { papel: 'lista', mitad: 'segunda', contacto() { esc.E.lista.visible = false; } }); await acercarse(mesa); await hacer('alcanzar', { papel: 'lista', mitad: 'primera', contacto() { sonar('papel'); esc.apilar(2); } }); e.listaEnMesa = true; }
    if (que !== 'baston') return decir(!e.folletoEnMesa ? 'c2_ma_falta_papel' : !e.carbonEnMesa ? 'c2_ma_falta_carbon' : 'c2_ma_falta_peso');
    await acercarse(mesa); sonar('rodillo'); const g = decir('c2_ma_copia'); await esc.pasarRodillo(); await g; e.listaCopiada = true; dar('copia'); colocar(); await leer('copia', 'c2_ma_iniciales', 'c2_ma_sospecha');
  });
}
// ---- paso 10 ----
/** La primera vez que se vuelve al garaje con el motor andando, el altavoz pide la limusina. */
function pedidoDelJefe() { if (activo !== 'tizon' || !estado.motorRuge || estado.limusinaPedida) return; return enEscena(async () => { estado.limusinaPedida = true; await espera(.3); sonar('altavoz'); await decir('c2_co_limusina'); }); }
function entregarLimusina() { return enEscena(async () => {
  await hacer('alcanzar', { contacto() { sonar('tornillo'); } }); quitar('bombilla'); hud(); esc.prenderFaros(true); plano('faro', true); await decir('c2_gl_faro_puesto'); poner(yo(), 'garaje', 5.4, .7, -1.7); plano('salida', true); sonidos.motor(.6); sonar('porton'); await esc.salir(); sonidos.motor(0); sonar('porton'); estado.faroPuesto = true; plano(null); await espera(.5); sonar('altavoz'); await decir('c2_co_toco', 'c2_gl_subir'); avisar('evaristo');
}); }
// ---- paso 11 ----
function encuentro() { return enEscena(async () => {
  plano('encuentro'); await acercarse({ x: 2.0, z: .55, zona: [0, 0, 0, .9, 1, .35] }); npc.domino.meta = Math.atan2(1.1, .2); await charlar('c2_do_que_llevas', 'c2_ma_esconder');
  for (;;) { const o = await preguntar(['o_bolsillo', 'o_escritorio', 'o_baston', 'o_zapatos']); if (o === 'o_zapatos') break; await charlar({ o_bolsillo: 'c2_do_bolsillo', o_escritorio: 'c2_do_escritorio', o_baston: 'c2_do_sombrero' }[o]); }
  hacer('entregar', { papel: 'zapatos', libre: true }); await charlar('c2_do_zapatos', 'c2_ma_zapatos', 'c2_do_adios'); estado.copiaEscondida = true; await andar('domino', [[1.1, -.35], [2.35, -.6], [2.35, -.95]]); sonar('puerta'); npc.domino.sala = null; plano(null); await decir('c2_ma_bajar'); if (!estado.faroPuesto) avisar('tizon');
}); }
// ---- paso 12: el cruce a oscuras y el final ----
async function cruce() { return enEscena(async () => {
  if (activo === 'tizon') await cambiar(); const m = quienes.evaristo; poner(m, 'oficinas', 6.3, -.6, Math.PI); cam = null; encuadrar(); sonar('reja'); await esc.moverReja(false, true); await decir('c2_ma_oscuro'); cortina = true; await telon(true, .6); sonar('reja'); await espera(.8); sonar('montacargas'); await espera(2.4); sonar('clank'); await espera(.4); sonar('reja'); await espera(.7); sonar('pesado'); await espera(1.3); sonar('montacargas'); sonar('tarareo'); await espera(3.2);
  await decir('c2_ma_noches', 'c2_gl_mm1', 'c2_ma_resfriado', 'c2_gl_mm2'); sonar('trueque'); await espera(.7); await decir('c2_ma_permiso', 'c2_gl_mm3'); await espera(.4); sonar('clank'); sonar('reja'); quitar('baston'); m.inv.push('llave_inglesa');
  // muelle de carga: la primera venta
  poner(m, 'callejon', 2.35, -.9, 0); poner(quienes.tizon, 'garaje', 4.75, .3, .75); parar('tacio', 'callejon', .0, .1, 1.2); plano('callejon'); cortina = false; SALAS.callejon.cajas.length = 0; await telon(false, .6); await acercarse({ x: 1.35, z: .3, zona: [0, 0, 0, 0, 1, .1] }); await decir('c2_ma_salida', 'c2_ta_gasta'); hacer('entregar', { papel: 'llave_inglesa' }); await charlar('c2_ma_acero', 'c2_ta_cuanto', 'c2_ma_nosotros');
  quitar('llave_inglesa'); plano('pared'); await andar('tacio', [[.12, -.75]], { rumbo: Math.PI }); const t = npc.tacio; const ll = esc.enMano; t.gesto = 'alcanzar'; await espera(.75); sonar('pared'); esc.temblarTodo(.5); await esc.romperPared(); await espera(.4); t.gesto = null; t.meta = .7; ll.visible = false; await espera(.6); await charlar('c2_ta_pared', 'c2_ta_llevo'); await decir('c2_ma_primera'); await espera(.3);
  await telon(true); npc.tacio.sala = null; plano('campana', true); await telon(false); await espera(.4); sonar('campana'); esc.tocarCampana(); await espera(.9); sonar('altavoz'); await decir('c2_co_campana');
  await telon(true); activo = 'tizon'; estado.terminado = true; plano('baston'); await telon(false); hacer('pensar', { papel: 'baston' }); await decir('c2_gl_baston'); soltarGesto(); sonar('clank'); const v = esc.marchas(); sonar('palanca'); setTimeout(() => sonar('palanca'), 1200); await decir('c2_gl_marchas'); await v;
  await telon(true, .7); npc.remedios.sala = null; mostrar(); plano('mesa_final', true); await telon(false, .7); await espera(.6); await decir('c2_cu_nos_sirve'); npc.callado.meta = -1.25; await espera(.7); await decir('c2_ka_otro', 'c2_cu_quien', 'c2_ka_calavera'); await espera(.5); cortina = true; await telon(true, 1.6); sonar('motivo'); localStorage.removeItem(CLAVE); terminar();
}); }
/** Opciones de diálogo: se cumple con el id elegido. */
function preguntar(ids) { return new Promise(listo => { const caja = $('opciones'); caja.replaceChildren(...ids.map(id => { const b = document.createElement('button'); b.textContent = texto(id); b.dataset.id = id; b.onpointerenter = () => b.focus(); b.onclick = () => { sonar('menu_elegir'); caja.hidden = true; listo(id); }; return b; })); caja.hidden = false; caja.querySelector('button').focus(); for (const b of caja.children) b.onfocus = () => sonar('menu_pasar'); }); }

// ---- objetivo ----
function objetivo() {
  const e = estado; if (e.faroPuesto && e.copiaEscondida) return 'ob_fin'; if (activo === 'evaristo') return !e.tacioEscuchado ? 'ob_venta' : !e.motorRuge ? 'ob_domino' : !e.listaCopiada ? 'ob_lista' : !e.copiaEscondida ? 'ob_salir' : 'ob_bajar'; return !e.limusinaArriba ? 'ob_limusina' : !e.motorRuge ? 'ob_motor' : !e.faroPuesto ? 'ob_faro' : 'ob_subir';
}
// ---- guardar ----
function guardar() { if (PRUEBA || !estado.empezado || estado.terminado) return; try { localStorage.setItem(CLAVE, JSON.stringify({ estado, activo, quienes: Object.fromEntries(Object.entries(quienes).map(([k, q]) => [k, { sala: q.sala, x: q.pj.obj.position.x, z: q.pj.obj.position.z, inv: q.inv }])) })); } catch { /* sin espacio: se juega igual */ } }
function cargar(p) { Object.assign(estado, NUEVO(), p.estado); activo = p.activo; for (const k in quienes) { const q = p.quienes[k]; quienes[k].inv = [...q.inv]; poner(quienes[k], q.sala, q.x, q.z); } detalle = toma = null; cam = null; colocar(); encuadrar(); hud(); }
const guardada = () => { try { const p = JSON.parse(localStorage.getItem(CLAVE)); return p?.estado?.empezado ? p : null; } catch { return null; } };

// ---- mouse ----
const ALCANCE = 2, rayo = new THREE.Raycaster(), raton = { x: 0, y: 0, dentro: false };
const zonas = PUNTOS.map(q => { const [w, h, d, x, y, z] = q.zona, o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); o.position.set(x, y, z); o.visible = false; o.userData.punto = q; esc.g[q.sala].add(o); return o; });
/** Camina hasta lo que se tocó desde donde esté (como en el capítulo 1). Si algo lo frena antes de llegar, lo dice. */
const alcanzable = q => { const p = yo().pj.obj.position; return q.quieto || Math.hypot(q.x - p.x, q.z - p.z) < (q.alcance ?? ALCANCE) + .3; };
let apuntado = null, alcanza = false, enMano = null, ultimoCursor = ''; const libre = () => !pausa && !escena && !viajando && $('mochila').hidden && $('opciones').hidden && $('lectura').hidden;
const disponible = q => q.sala === vista() && (q.detalle ?? null) === (detalle?.nombre ?? null) && (!q.si || q.si());
function apuntar() {
  apuntado = null; if (raton.dentro && libre()) { rayo.setFromCamera(new THREE.Vector2(raton.x / innerWidth * 2 - 1, 1 - raton.y / innerHeight * 2), camera); apuntado = rayo.intersectObjects(zonas.filter(o => disponible(o.userData.punto))).map(i => i.object.userData.punto)[0] ?? null; }
  const p = yo().pj.obj.position; alcanza = !!apuntado; const c = cursor(enMano ?? (apuntado ? apuntado.cursor ?? 'usar' : 'flecha'), false, imagen); if (c !== ultimoCursor) renderer.domElement.style.cursor = ultimoCursor = c;
  const e = $('etiqueta'); e.hidden = !apuntado; if (!apuntado) return; const n = texto(apuntado.id); e.textContent = enMano ? `${texto('usar')} ${texto(enMano)} → ${n}` : n; e.style.left = Math.min(raton.x + 26, innerWidth - e.offsetWidth - 12) + 'px'; e.style.top = Math.min(raton.y + 22, innerHeight - e.offsetHeight - 12) + 'px';
}
/** Usa un punto, con lo que haya en la mano. */
async function usar(q) { const llevaba = enMano, f = llevaba ? q.con?.[llevaba] : () => q.usar(); enMano = null; if (!f) { hud(); return mirar(activo === 'evaristo' ? 'c2_ma_no' : 'c2_gl_no'); } callar(); if (!detalle) { await enEscena(() => acercarse(q)); if (!alcanzable(q)) return mirar(activo === 'evaristo' ? 'c2_ma_lejos' : 'c2_gl_lejos'); } await f(); if (!escena) guardar(); }
const seguir = e => { raton.x = e.clientX; raton.y = e.clientY; raton.dentro = true; };
renderer.domElement.addEventListener('pointermove', seguir); renderer.domElement.addEventListener('pointerleave', () => { raton.dentro = false; });
renderer.domElement.addEventListener('click', e => { seguir(e); apuntar(); if (apuntado && alcanza) usar(apuntado); });
addEventListener('contextmenu', e => { e.preventDefault(); if (enMano) { enMano = null; hud(); } else cerrarDetalle(); }); $('volver').onclick = cerrarDetalle;

// ---- inventario ----
function abrirInventario() { teclas.clear(); enMano = null; $('mtitulo').textContent = `${texto('bolsillos')} ${texto(activo)}`; $('mdetalle').textContent = texto(yo().inv.length ? 'elegir' : 'vacio'); $('objetos').className = yo().inv.length > 4 ? 'muchos' : ''; $('objetos').replaceChildren(...yo().inv.map(id => { const b = document.createElement('button'), i = new Image(), n = document.createElement('span'); b.dataset.id = id; i.src = imagen(id, 520); i.alt = ''; n.textContent = texto(id); b.append(i, n); b.onpointerenter = b.onfocus = () => { $('mdetalle').textContent = texto('d_' + id); }; b.onclick = () => { enMano = id; cerrarInventario(); }; return b; })); sonar('inventario_abrir'); $('mochila').className = activo; $('mochila').hidden = false; hud(); $('objetos').querySelector('button')?.focus(); }
function cerrarInventario() { sonar('inventario_cerrar'); $('mochila').hidden = true; hud(); } $('mochila').onclick = e => { if (e.target === $('mochila')) cerrarInventario(); };

// ---- interfaz ----
function hud() {
  $('inv').textContent = `${texto(activo)} · ` + (enMano ? `${texto('en_mano')}: ${texto(enMano)} (${texto('guardar')})` : texto('abrir_inv') + (libreParaCambiar() ? ' · ' + texto('tecla_tab') : '')); $('objetivo').textContent = `${texto('objetivo')}: ${texto(objetivo())}`; $('aviso').hidden = !quienes[otro()].aviso || viajando; $('aviso').lastChild.textContent = texto(libreParaCambiar() ? 'aviso' : 'aviso_solo'); $('volver').hidden = !detalle || escena; document.body.classList.toggle('cine', cortina || (escena && !!toma));
}
const parrafos = l => $('ptexto').replaceChildren(...l.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
function panel(titulo, textos, a, b) { pausa = true; teclas.clear(); $('ptitulo').textContent = titulo; parrafos(textos); for (const [id, [t, f]] of [['seguir', a], ['salir', b]]) { $(id).textContent = t; $(id).onclick = f; } $('panel').hidden = false; $('seguir').focus(); }
const reanudar = () => { $('panel').hidden = true; pausa = false; reloj.update(); }, alMenu = () => { location.href = 'index.html'; };
const abrirPanel = () => panel(texto('titulo'), [`${texto('objetivo')}: ${texto(objetivo())}`, texto('teclas'), ...(libreParaCambiar() ? [texto('tecla_tab')] : [])], [texto('seguir'), reanudar], [texto('menu'), alMenu]);
/** El resumen del capítulo y, de ahí, el video que lleva al siguiente (public/video/cap2_cap3.mp4). */
function terminar() {
  marcarProgreso(3); if (!abierto(3)) return panel(texto('fin_titulo'), [texto('fin_texto'), texto('fin_pronto')], [texto('menu'), alMenu], [texto('empezar'), () => location.reload()]);   // el capítulo 3 todavía no está listo
  panel(texto('fin_titulo'), [texto('fin_texto')], [texto('fin_seguir'), () => { location.href = 'video.html?v=cap2_cap3'; }], [texto('menu'), alMenu]);
}

// ---- controles ----
const teclas = new Set(), DIR = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }; let musica, saxo, piano;
addEventListener('keydown', e => {
  if (pausa) { if (e.code === 'Escape' && !e.repeat && estado.empezado && !estado.terminado) $('seguir').click(); return; }
  if (cerrarLectura) { if (['Escape', 'Space', 'Enter'].includes(e.code) && !e.repeat) { e.preventDefault(); cerrarLectura(); } return; }
  if (!$('mochila').hidden) { if (['Escape', 'KeyI'].includes(e.code) && !e.repeat) cerrarInventario(); return; }
  if (e.code === 'Escape') { if (enMano) { enMano = null; return hud(); } if (detalle && !escena) return cerrarDetalle(); return abrirPanel(); }
  if (!$('opciones').hidden) { const b = [...$('opciones').querySelectorAll('button')], p = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code]; if (p) { e.preventDefault(); const i = b.indexOf(document.activeElement); b[i < 0 ? 0 : (i + p + b.length) % b.length].focus(); } else if (!e.repeat) b[+e.key - 1]?.click(); return; }
  if (DIR[e.code] || e.code === 'Tab' || e.code === 'Space') e.preventDefault(); teclas.add(e.code); if (e.repeat) return;
  if (e.code === 'Space') saltar(); if (e.code === 'KeyM') { musica?.alternar(); saxo?.alternar(); piano?.alternar(); } if (e.code === 'KeyI' && libre()) abrirInventario(); if (e.code === 'Tab' && libre() && libreParaCambiar()) cambiar().then(pedidoDelJefe).then(guardar);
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
  mover(dt); for (const k in quienes) { const q = quienes[k]; q.pj.obj.rotation.y = q.rumbo; q.pj.actualizar(dt); } postura?.(); for (const k in npc) moverNpc(k, dt);
  const quiere = apertura(t); boca += (quiere - boca) * (1 - Math.exp(-(quiere > boca ? 40 : 30) * dt)); for (const [k, q] of [...Object.entries(quienes), ...Object.entries(npc)]) q.pj.boca(k === hablante() ? boca : 0);
  sonidos.actualizar(cortina ? null : vista()); if (!detalle) sonidos.pisar(activo, yo().pj.actual, dt); const tiembla = esc.actualizar(t); if (!viajando) { encuadrar(); if (tiembla) { const [ox, oy] = SALAS[vista()].o, p = cam.pos ?? cam[1]; camera.position.set(p[0] + ox + Math.sin(t * 61) * .02 * tiembla, p[1] + oy + Math.sin(t * 47) * .02 * tiembla, p[2]); } }
}
poner(quienes.evaristo, 'oficinas', -5.6, .6, .5); poner(quienes.tizon, 'garaje', -.6, .7, .2); colocar();
// se preparan los materiales de cada ambiente antes de empezar, para que no se trabe al cambiar
for (const s in SALAS) { esc.ver(s); const c = SALAS[s].camaras[0]; cortarA(s, c.pos, c.mira); renderer.render(scene, camera); } cam = null; encuadrar(); hud(); renderer.render(scene, camera); $('cargando').hidden = true;
const sombras = repartirSombras(scene), fluidez = cuidarFluidez(renderer);
let atenuada = false, sonando = null, reloj2 = 0; renderer.setAnimationLoop(ahora => { fluidez(ahora); reloj.update(); apuntar(); const toca = PISTA[vista()] ?? sonando ?? musica; if (!!hablante() !== atenuada || toca !== sonando) { atenuada = !!hablante(); sonando = toca; for (const m of PISTAS) m?.atenuar(m === toca ? (atenuada ? .5 : 1) : 0); } if (!pausa) { const d = Math.min(reloj.getDelta(), .1); for (let i = 0; i < prisa; i++) paso(d, reloj2 += d); } sombras(); renderer.render(scene, camera); });
/** Escena de apertura. */
const comenzar = () => { reanudar(); estado.empezado = true; return enEscena(async () => { plano('entrada'); await espera(.4); await decir('c2_ma_inicio'); sonar('altavoz'); await decir('c2_co_venta', 'c2_ma_que_vendo', 'c2_co_cajon'); plano(null); }); };
musica = crearMusica('audio/capitulo2.mp3', () => {}, .5); saxo = crearMusica('audio/bar.mp3', () => {}, .45); piano = crearMusica('audio/noir.mp3', () => {}, .5);
/** Cada lugar con su música: piano noir en las oficinas y el despacho, saxo en la cafetería y la de siempre en el garaje. Se funden al cambiar. */
const PISTAS = [musica, saxo, piano], PISTA = { oficinas: piano, despacho: piano, cafe: saxo, garaje: musica }; for (const m of PISTAS) m.atenuar(0);
{ const p = guardada(); if (p) panel(texto('titulo'), [texto('intro')], [texto('continuar'), () => { cargar(p); reanudar(); }], [texto('empezar'), () => { localStorage.removeItem(CLAVE); comenzar(); }]); else panel(texto('titulo'), [texto('intro'), texto('teclas')], [texto('capitulo') + tr(': empezar', ': start'), comenzar], [texto('menu'), alMenu]); }
if (import.meta.env.DEV) window.__cap2 = { estado, quienes, npc, esc, scene, camera, renderer, PUNTOS, TOMAS, SALAS, choca, plano, colocar, cargar, NUEVO, usar, preguntar, disponible, saltar, cerrarDetalle, cambiar, poner, error: null, prisa(n) { prisa = n; }, enMano(x) { enMano = x; hud(); }, lectura: () => cerrarLectura, ruta, get activo() { return activo; }, set activo(v) { activo = v; cam = null; }, get escena() { return escena; }, get detalle() { return detalle?.nombre ?? null; }, get toma() { return toma?.nombre ?? null; }, get viajando() { return viajando; }, get pausa() { return pausa; } };
