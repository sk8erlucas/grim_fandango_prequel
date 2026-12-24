import * as THREE from 'three';
import { acomodar } from '../postura.js';
import { mezcla, tramo } from './estudio.js';
import { BRONCE, NEGRO, bola, box, brillo, escena, foco, gorra, hojaDeuda, humo, instanciar, lamina, letra, lugar, luz, madera, mat, pon, postal, salon } from './decorados.js';
import { hormigon, paredTorre, pisoTorre } from '../capitulo2/escenografia.js';
// Video 1 → 2: un año de fila. El libreto está en docs/VIDEOS.md.
const v = (x, y, z) => new THREE.Vector3(x, y, z), GENTE = ['tacio', 'eva', 'cuna', 'florian', 'remedios', 'taxista', 'alma', 'marinero', 'tuerca', 'callado', 'olmedo', 'domino'];
const sombrero = () => { const g = new THREE.Group(), m = mat('#3a2a20', { roughness: .8 }); pon(g, new THREE.CylinderGeometry(.21, .22, .02, 28), m); pon(g, new THREE.CylinderGeometry(.11, .125, .13, 24), m, 0, .07, 0); pon(g, new THREE.CylinderGeometry(.127, .127, .03, 24), NEGRO, 0, .025, 0); return g; };
/** La fila: los de adelante son personajes, los del fondo son siluetas. Avanza `paso` lugares. */
async function fila(s, e, { x = 0, desde = -.2, n = 9, lejos = 46, sep = 1.02 }) {
  const cerca = []; for (let i = 0; i < n; i++) { const pj = await s.actor(GENTE[i % GENTE.length], e, i >= GENTE.length ? 1 : 0); s.actuar(pj, 'idle', i * .37, 0, 0, Math.PI); cerca.push(pj); }
  const mats = cerca.slice(0, 7).map(pj => postal(s, pj, Math.PI)), geo = new THREE.PlaneGeometry(1.2, 2.2).translate(0, 1.0, 0), lejanos = Array.from({ length: lejos }, (_, i) => { const o = new THREE.Mesh(geo, mats[(i * 3 + 1) % mats.length]); o.scale.setScalar(.94 + (i * 7 % 5) * .03); e.add(o); return o; });
  return (avance, dt, t) => { const lugar = i => { const q = i - avance, p = Math.floor(q); return desde - q * sep + 0 * p; }; cerca.forEach((pj, i) => { const z = lugar(i); s.actuar(pj, 'idle', dt, x + Math.sin(i * 5.1) * .1, z, Math.PI + Math.sin(i * 3.3) * .16 + Math.sin(t * .5 + i * 2) * .06); pj.obj.visible = z < 6; }); lejanos.forEach((o, i) => { o.position.set(x + Math.sin(i * 4.3) * .13, 0, lugar(n + i)); }); };
}
export default [
  // 1. Las manos de Manny, el expediente, y la deuda que no para de caer
  async s => {
    const m3 = await s.objetos(3), e = escena(s, { k: .3 }); lamina(e, 6, 6, pisoTorre(6, 6), 0, 0, 0, 'piso'); foco(e, '#ffd6a0', 60, 9, [-1.2, 4.2, .9], [.1, .6, -.1], .5); luz(e, '#5f8fe6', 2, 6, 2, 3, -1);
    const carton = mat('#b0844c', { side: THREE.DoubleSide }), hoja = hojaDeuda(), carpeta = new THREE.Group(); carpeta.position.set(0, 1.15, .12); carpeta.rotation.x = .16; e.add(carpeta); for (const q of [-1, 1]) { const t = box(carpeta, .36, .008, .46, carton, q * .182, 0, 0); t.rotation.z = q * .12; } const pila = Array.from({ length: 9 }, (_, i) => { const o = lamina(carpeta, .3, .4, hoja, .172 + i * .002, .034 + i * .0035, i * .002, 'piso'); o.rotation.z = Math.sin(i * 9) * .03; return o; }); { const o = lamina(carpeta, .3, .4, hoja, -.175, .034, 0, 'piso'); o.rotation.z = .02; }
    for (const q of [1, -1]) { const lado = new THREE.Group(); lado.scale.x = q; e.add(lado); m3.objeto('mano', lado, -.33, 1.14, .30, -1.15, 1).rotation.x = .2; }
    const caen = Array.from({ length: 11 }, (_, i) => { const o = pon(e, new THREE.PlaneGeometry(.3, .4, 4, 5), hoja); o.rotation.order = 'YXZ'; o.d = [Math.sin(i * 4.7), Math.cos(i * 3.1), -.3 + i * .5]; return o; }), cam = s.camara([0, 0, 0], [[0, 2.42, .52], [0, .9, .04]], [[0, 2.3, .5], [.05, .85, .02]], 42);
    for (let i = 0; i < 7; i++) lamina(e, .3, .4, hoja, Math.sin(i * 2.3) * .95, .012 + i * .002, -.25 + Math.cos(i * 3.7) * .55, 'piso').rotation.z = i * 2.1;
    return (t, k) => { cam(k); caen.forEach((o, i) => { const u = t - o.d[2]; o.visible = u > 0; if (!o.visible) return; const y = Math.max(.02 + i * .003, 1.2 - Math.max(0, u - .25) * .62), z = 1 - y / 1.2, q = Math.min(1, u / .25); o.position.set(.18 + q * .16 + o.d[0] * .5 * z + Math.sin(u * 3 + i) * .12 * (y > .05), y, .04 - q * .1 - z * .35 + o.d[1] * .3 * z); o.rotation.set(-Math.PI / 2 + (y > .05 ? Math.sin(u * 3.4 + i) * .45 : 0), o.d[0] * u * .9 * (y > .05 ? 1 : 0) + (y > .05 ? 0 : i), (y > .05 ? Math.cos(u * 2.8) * .3 : 0)); }); pila.forEach((o, i) => { o.visible = i < 9 - caen.filter(c => t > c.d[2]).length * .7; }); };
  },
  // 2. La fila entera
  async s => {
    const m2 = await s.objetos(2), { e, vidrio } = salon(s, m2); luz(e, '#ffd6a0', 26, 12, -2.6, 4.4, 1.6, true); luz(e, '#ffd6a0', 20, 13, 1.5, 4.6, -7); luz(e, '#ffd6a0', 20, 14, 0, 4.6, -18); luz(e, '#7f9fe0', 16, 9, 3.2, 2.6, 3.6); vidrio.emissive.set('#8fb0e6'); vidrio.emissiveIntensity = .8;
    const ma = await s.actor('evaristo', e), mover = await fila(s, e, { desde: -1.2 }), cam = s.camara([0, 0, 0], [[.55, 1.62, 1.5], [.02, 1.3, -3]], [[1.75, 2.75, 5.0], [-.1, 1.25, -5]], 42);
    return (t, k, dt) => { cam(s.suave(k) * .6 + k * .4); s.actuar(ma, 'idle', dt, 0, 0, Math.PI + .05); const c = ma.obj.getObjectByName('head'); c.rotation.x += .5 * (1 - tramo(t, .4, 1.8)); mover(0, dt, t); };
  },
  // 3. Un año en siete segundos
  async s => {
    const m2 = await s.objetos(2), { e, vidrio, haz } = salon(s, m2), sol = foco(e, '#ffd9a0', 0, 22, [-5.6, 5, 2], [.6, .8, -1.6], .6), l1 = luz(e, '#ffd6a0', 14, 11, 2, 4, 1.4), l2 = luz(e, '#ffd6a0', 14, 14, 0, 4.6, -12); luz(e, '#8fa0d0', 6, 8, 3.6, 2, 2.6);
    const ma = await s.actor('evaristo', e), viejo = await s.actor('tacio', e, 2), otro = await s.actor('alma', e, 2), mover = await fila(s, e, { x: .1, desde: -3.4, n: 7, lejos: 40 }), so = sombrero(); e.add(so);
    // telarañas: del sombrero al hombro, y del hombro al piso
    const tela = dibujoTela(), hojas = [[-.02, 1.62, 1.0, .75, .4], [.34, 1.2, .8, .9, -.5], [-.36, 1.05, .8, .8, 2.4]].map(([x, y, w, h, r]) => { const o = lamina(e, w, h, tela, 0, 0, 0); o.receiveShadow = false; o.d = [x, y, r]; return o; });
    const cam = s.camara([0, 0, 0], [[2.9, 1.5, 1.9], [-.35, 1.12, -1.35]], [[2.82, 1.48, 1.82], [-.35, 1.12, -1.35]], 40);
    return (t, k, dt) => {
      cam(k); const vel = 1 + tramo(t, 1, 5) * 1.8, d = (t * .55 + tramo(t, 1, 6) * t * .55) * Math.PI * 2, dia = Math.max(0, Math.sin(d)), noche = 1 - dia; sol.intensity = 260 * dia; sol.position.set(-5.6, 4.6 + 1.4 * dia, 4 - 7 * ((d / Math.PI / 2) % 1) * 1.6); vidrio.emissive.set('#5f7fd0').lerp(new THREE.Color('#ffd49a'), dia); vidrio.emissiveIntensity = .35 + 1.9 * dia; haz.opacity = .22 * dia; e.hemi.intensity = .3 + .5 * dia; l1.intensity = 8 + 10 * noche; l2.intensity = 8 + 10 * noche;
      mover(.10 * tramo(t % 1, 0, .22) * (1 - tramo(t % 1, .5, .9)), dt * vel, t);
      // Manny cambia de postura con cada mes que pasa
      const pose = Math.floor(t) % 4; s.actuar(ma, pose === 1 ? 'pensar' : 'idle', dt * vel, 0, -1.2, Math.PI + [.5, .25, -.35, .8][pose] * 1); const sp = ma.obj.getObjectByName('spine'); sp.rotation.z += [0, .04, .16, -.14][pose]; sp.rotation.x += [0, 0, .16, .05][pose]; ma.obj.getObjectByName('head').rotation.x += [0, .1, .4, -.35][pose];
      s.actuar(viejo, 'idle', dt * .1, .05, -2.5, Math.PI + .5); s.seguir(so, viejo, 'head', [0, .32, 0]); so.rotation.set(.05, 0, -.12); s.actuar(otro, 'idle', dt * vel, 0, .15, Math.PI - .15); hojas.forEach((o, i) => { o.position.set(.05 + o.d[0], o.d[1] + .02, -2.38 + i * .05); o.rotation.y = .7; o.rotation.z = o.d[2]; }); tela.opacity = .9 * tramo(t, 1.6, 6.4); hojas.forEach((o, i) => o.scale.setScalar(.35 + .75 * tramo(t, 1.4 + i * .8, 6.2)));
    };
  },
  // 4. El sótano: Glottis lustra la caldera y el formulario sigue tapando la fuga
  async s => {
    const { scene, esc } = await s.mundo(1); s.scene = scene; esc.tapar(); esc.palancaAire(false); const gl = await s.actor('tizon', scene), m2 = await s.objetos(2), trapo = m2.objeto('trapo', scene, 0, 0, 0, 0, .9); trapo.rotation.order = 'YXZ';
    const cam = s.camara([0, 0, 0], [[.9, 1.75, 2.5], [-2.35, 1.55, -1.9]], [[-.42, 1.52, -.62], [-1.02, 1.3, -2]], 42); const l = luz(scene, '#ffca80', 0, 3, -.5, 1.9, -1.2), nubes = humo(scene, 9, { x: -1.7, y: 2.5, z: -2, sube: .7, vida: 2.4, tam: .3, op: .22 });
    for (let i = 0; i < 40; i++) esc.actualizar(i * .05, s.camera); let q = 2;
    return (t, k, dt) => { cam(tramo(t, 1.4, 6.6)); q += dt; esc.actualizar(q, s.camera); nubes(t); l.intensity = 5 * tramo(t, 3, 6); s.actuar(gl, 'idle', dt, -2.45, -1.0, Math.PI + .52); const a = t * 5.2, m = v(-3.0 + Math.cos(a) * .22, 1.62 + Math.sin(a) * .2, -1.42); acomodar(gl.obj && gl, { inclina: .1 + Math.sin(a) * .02, manos: [v(-3.35, 1.05, -1.45), m] }); gl.obj.getObjectByName('head').rotation.z += Math.sin(a) * .04; trapo.position.copy(m).add(v(-.02, -.05, -.06)); trapo.rotation.set(1.3, .5, Math.sin(a) * .3); s.hablar(gl, t, 3.5, 6.4); };
  },
  // 5. La gorra
  async s => {
    const { scene, esc, o } = await s.mundo(2); s.scene = scene; const [ox, oy] = o('garaje'); esc.aplicar({ combinacion: [0, 0, 0], tornillos: [], cables: [] }); esc.ver('garaje', 0); esc.E.triciclo.visible = false; const g = esc.g.garaje, gl = await s.actor('tizon', g), go = gorra(); go.traverse(q => { if (q.isMesh) q.castShadow = true; }); g.add(go);
    const cerca = s.camara([ox, oy, 0], [[4.2, 1.72, 2.6], [5.62, 1.72, -.1]], [[4.35, 1.78, 2.2], [5.6, 1.85, -.1]], 40), atras = s.camara([ox, oy, 0], [[7.0, 2.05, .9], [3.4, 1.35, .15]], [[5.6, 2.05, 1.0], [-1.4, 1.05, .2]], 42), luzT = brillo(g, '#ffd9a0', -2.0, 1.2, .4, 5, 0);
    return (t, k, dt) => {
      esc.actualizar(10 + t); if (t < 3) { cerca(t / 3); s.actuar(gl, 'idle', dt, 5.6, -.15, -.45); const u = tramo(t, .2, 1.7), m = v(5.6 + mezcla(-.62, -.10, u), mezcla(1.25, 2.28, u), mezcla(.55, .32, u)); if (t < 2.3) acomodar(gl, { manos: [null, m.clone().add(v(-.03, -.03, 0))] }); if (t < 1.75) { go.position.copy(m).add(v(.05, .02, .02)); go.rotation.set(0, -.45, .1); } else { s.seguir(go, gl, 'head', [0, .17, .03]); go.rotation.set(-.06, -.45, .05 * Math.sin(t * 9) * Math.max(0, 2.6 - t)); } gl.boca(tramo(t, 1.9, 2.3) * .5); }
      else { const u = t - 3; atras(tramo(u, 0, 3)); s.actuar(gl, 'walk', dt, 4.4 - u * 1.25, .2, -Math.PI / 2); s.seguir(go, gl, 'head', [0, .17, .03]); go.rotation.set(-.06, -Math.PI / 2, 0); s.hablar(gl, t, 3.2, 5.6); luzT.material.opacity = .5 * tramo(u, 1, 3); }
    };
  },
  // 6. Tres ruedas
  async s => {
    const m2 = await s.objetos(2), e = escena(s, { k: .28 }); lamina(e, 14, 9, (await import('../capitulo2/escenografia.js')).pisoGaraje(14, 9), 0, 0, 1, 'piso'); lamina(e, 14, 4.4, hormigon(14, 4.4), 0, 2.2, -2.6); foco(e, '#ffe6bc', 150, 11, [.6, 5.2, 1.4], [0, .2, 0], .38); luz(e, '#4f86d8', 9, 8, -3.6, 2, 2);
    const tr = m2.objeto('triciclo', e, 0, 0, 0, .35), tor = new THREE.Group(); pon(tor, new THREE.CylinderGeometry(.012, .012, .06, 12), BRONCE); pon(tor, new THREE.CylinderGeometry(.026, .026, .014, 6), BRONCE, 0, .034, 0); e.add(tor); const gl = await s.actor('tizon', e), go = gorra(); e.add(go);
    const c1 = s.camara([0, 0, 0], [[.5, 1.15, 3.0], [0, .55, 0]], [[.75, .34, 1.35], [.3, .08, .45]], 40), c2 = s.camara([0, 0, 0], [[1.3, 1.5, 3.5], [-.1, 1.0, 0]], [[1.15, 1.45, 3.2], [-.1, 1.02, 0]], 40);
    return (t, k, dt) => {
      const cae = Math.max(0, t - .55); let y = .62 - 4.9 * cae * cae, x = .42, giro = cae * 14; const t1 = .356; if (cae > t1) { const u = cae - t1, h = .5; y = u < h ? 1.225 * u * 2 * .5 - 4.9 * u * u * .5 : 0; x += Math.min(u, .5) * .12; giro = Math.min(5 + u * 8, 7.85); } tor.position.set(x, Math.max(.026, y), .5); tor.rotation.set(0, .4, giro); gl.obj.visible = go.visible = t > 2;
      if (t < 2) { c1(tramo(t, .4, 1.3)); return; } c2((t - 2) / 3); const u = tramo(t, 2.1, 3.0); s.actuar(gl, 'idle', dt, -.42, -.62 + u * .1, .32); acomodar(gl, { inclina: .22 + .30 * u + Math.sin(t * 5) * .03, manos: [v(mezcla(.4, .52, u), mezcla(1.3, .78, u), mezcla(.4, .34, u)), v(mezcla(-1, -.62, u), mezcla(1.3, .72, u), mezcla(.3, .42, u))] }); tr.rotation.z = Math.sin(t * 5) * .025 * u; s.seguir(go, gl, 'head', [0, .17, .08]); go.rotation.set(.45, .32, 0); s.hablar(gl, t, 2.2, 4.7);
    };
  },
  // 7. El escritorio
  async s => {
    const m2 = await s.objetos(2), e = escena(s, { cielo: '#c9b48a', k: .5, niebla: ['#0d0f0e', 10, 44] }); const D = 40; for (let i = 0; i < 4; i++) for (const x of [-10, 10]) lamina(e, 20, 10, pisoTorre(10, 5), x, 0, 3 + i * 10, 'piso'); lamina(e, 40, 5, paredTorre(20, 2.5), 0, 2.5, -1.0);
    const ma = await s.actor('evaristo', e), mesa = m2.objeto('escritorio', e, 0, 0, -.55, Math.PI, .62), silla = m2.objeto('silla_sola', e, 0, 0, .18, Math.PI, .8), camp = new THREE.Group(); camp.position.set(.16, .50, -.42); e.add(camp); pon(camp, new THREE.CylinderGeometry(.075, .08, .015, 24), NEGRO); pon(camp, new THREE.SphereGeometry(.065, 24, 12, 0, 6.3, 0, 1.57), BRONCE, 0, .01, 0); pon(camp, new THREE.CylinderGeometry(.01, .01, .03, 10), BRONCE, 0, .085, 0);
    const L = []; for (let f = 0; f < 11; f++) for (let c = -6; c <= 6; c++) if (f || c) L.push([c * 1.75, f * 2.1]); instanciar(e, m2.objeto('escritorio', null, 0, 0, -.55, Math.PI, .62), L.map(([x, z]) => lugar(x, 0, z))); instanciar(e, m2.objeto('silla_sola', null, 0, 0, .18, Math.PI, .8), L.map(([x, z]) => lugar(x, 0, z)), false);
    foco(e, '#ffd6a0', 130, 14, [1.4, 5.6, 2.6], [0, .4, -.3], .5); luz(e, '#ffd6a0', 22, 13, -5, 4.4, 6); luz(e, '#ffd6a0', 22, 13, 5, 4.4, 9); luz(e, '#7f9fe0', 14, 10, -3.2, 2.4, 1.6); luz(e, '#ffd6a0', 20, 14, 0, 4.4, 15);
    const cerca = s.camara([0, 0, 0], [[-1.75, 1.25, 1.35], [.02, .68, -.4]], [[-1.65, 1.22, 1.25], [.04, .66, -.4]], 38), lejos = s.camara([0, 0, 0], [[-.5, 1.6, 2.4], [0, .7, -.4]], [[-7.4, 7.4, 20], [.6, .2, 5.0]], 42);
    return (t, k, dt) => { if (t < 2.4) cerca(t / 2.4); else lejos(tramo(t, 2.4, 6.2)); s.actuar(ma, 'idle', dt, 0, .2, Math.PI); const baja = t > 5.75 ? tramo(t, 5.75, 5.95) : 0, toca = t > 5.2 ? tramo(t, 5.2, 5.75) : 0, y = mezcla(mezcla(.54, .72, toca), .60, baja); acomodar(ma, { cadera: v(0, .46, .16), inclina: .12, pies: [v(-.17, .07, -.22), v(.17, .07, -.22)], manos: [v(-.2, .54, -.36), v(mezcla(.02, .16, toca), y, -.36)] }); return t > 6.05; };
  },
];
function dibujoTela() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.strokeStyle = '#e8e6dc'; const R = Array.from({ length: 11 }, (_, i) => i * Math.PI * 2 / 11 + Math.sin(i * 5) * .12); g.lineWidth = 2; for (const a of R) { g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250); g.stroke(); } g.lineWidth = 1.5; for (let r = 24; r < 246; r += 19) { g.beginPath(); R.forEach((a, i) => { const b = R[(i + 1) % 11] + (i === 10 ? Math.PI * 2 : 0), m = (a + b) / 2, p = [256 + Math.cos(b) * r, 256 + Math.sin(b) * r]; if (!i) g.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); g.quadraticCurveTo(256 + Math.cos(m) * r * .82, 256 + Math.sin(m) * r * .82, ...p); }); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }); }
