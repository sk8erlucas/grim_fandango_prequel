import * as THREE from 'three';
import { superficie } from '../capitulo1/texturas.js';
// La oficina de Manny, con diseño propio: paredes berenjena con zócalo de nogal, piso en damero, vigas a la vista, faroles de papel y un escritorio de puntas redondas.
// Las texturas se pintan acá y los muebles se arman por código. Las medidas del escritorio y de las sillas son las que usan PUNTOS, TOMAS y SALAS.
const azar = (s => (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; })(7919);
const ZOCALO = 1.02;
/** Pared pintada de berenjena arriba y revestida de tablas de nogal abajo. */
export const paredOficina = (w, h) => superficie(w, h, { color: '#5a3348', rugosidad: .84, ppm: 120, relieve: 3, pintar(p) {
  p.ruido(2, .24); p.ruido(.02, .08); for (let i = 0; i < w * 2; i++) p.mancha(azar(0, w), azar(ZOCALO, h), azar(.1, .4), { c: i % 3 ? '#33192a' : '#85506a', alfa: .14 });
  for (let x = 0; x < w; x += .16) p.caja(x + .004, 0, .152, ZOCALO, { c: `hsl(${azar(20, 26)},${azar(42, 50)}%,${azar(16, 21)}%)`, r: azar(.4, .55), z: .6 }); p.ruido(.01, .08);
} });
/** Tablas oscuras entre las vigas. */
export const techoOficina = (w, h) => superficie(w, h, { color: '#2e1d14', rugosidad: .7, ppm: 80, relieve: 2, pintar(p) { for (let y = 0; y < h; y += .2) p.caja(0, y + .004, w, .192, { c: `hsl(24,38%,${azar(11, 15)}%)`, z: .6 }); p.ruido(.6, .2); } });
/** Damero de baldosas teja y hueso, gastado. */
export const pisoOficina = (w, h) => superficie(w, h, { color: '#3a2a22', rugosidad: .4, ppm: 90, relieve: 1.5, pintar(p) {
  const t = .42; for (let i = 0; i * t < w; i++) for (let j = 0; j * t < h; j++) p.caja(i * t + .004, j * t + .004, t - .008, t - .008, { c: (i + j) % 2 ? `hsl(${azar(12, 17)},${azar(46, 54)}%,${azar(25, 30)}%)` : `hsl(40,${azar(20, 28)}%,${azar(52, 58)}%)`, r: azar(.3, .45), z: .6 });
  p.ruido(1.4, .3); p.ruido(.06, .12); for (let i = 0; i < 30; i++) p.mancha(azar(0, w), azar(0, h), azar(.1, .45), { c: '#1c110b', alfa: .2, r: .6 });
} });
const sarape = () => superficie(1, 1, { color: '#1f6a6c', rugosidad: .95, ppm: 200, relieve: 1, pintar(p) { const c = ['#1f6a6c', '#d9a02c', '#7a2350', '#e6d8b5', '#1f6a6c', '#c4532b']; for (let i = 0; i < 18; i++) p.caja(i / 18, 0, 1 / 18, 1, { c: c[i % 6], z: .5 + (i % 2) * .1 }); p.ruido(.006, .2); } });

/** Arma lo que no es un objeto de Blender. Recibe las herramientas del escenario y devuelve el grupo del escritorio. */
export function amoblar(p, { pon, box, cano, mat, objeto }, { F, W, H, D }) {
  const nogal = superficie(1, 1, { color: '#4a2b1a', rugosidad: .42, ppm: 200, relieve: 1, pintar(q) { for (let i = 0; i < 26; i++) q.caja(0, azar(), 1, azar(.004, .02), { c: i % 2 ? '#3a2012' : '#5c3823', z: .5 }); q.ruido(.02, .14); } }), bronce = mat('#b58a45', { metalness: .85, roughness: .32, envMapIntensity: 2 }), papel = mat('#cbb98a', { roughness: 1 }), viga = mat('#3b2417', { roughness: .65 });
  const mostaza = superficie(.5, .5, { color: '#b98a24', rugosidad: .9, ppm: 200, relieve: 2, pintar(q) { q.ruido(.15, .2); q.ruido(.006, .25); } });
  const grupo = (x, y, z, giro = 0, padre = p) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = giro; padre.add(g); return g; };
  const torno = (g, perfil, m, x, y, z, n = 40) => pon(new THREE.LatheGeometry(perfil.map(q => new THREE.Vector2(...q)), n), m, x, y, z, g);
  /** Bloque acostado de puntas redondas: `r` en planta y `c` en los cantos. */
  const bloque = (g, w, h, d, r, m, x, y, z, c = Math.min(.03, h * .4)) => { const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const geo = new THREE.ExtrudeGeometry(s, { depth: h - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelOffset: -c, bevelSegments: 5, curveSegments: 14 }); geo.rotateX(Math.PI / 2); return pon(geo, m, x, y + h - c, z, g); };
  const pata = (g, x, z, alto, y = 0) => torno(g, [[0, 0], [.022, 0], [.03, .03], [.02, .06], [.034, alto * .4], [.04, alto * .7], [.026, alto * .86], [.04, alto * .9], [.04, alto], [0, alto]], nogal, x, y, z, 24);

  // remate del zócalo, moldura y vigas
  const zc = F + D / 2; for (const [y, a, s] of [[ZOCALO, .05, .05], [.07, .14, .03], [H - .05, .1, .07]]) { box(p, W, a, s, viga, 0, y, F + s / 2).castShadow = false; for (const q of [-1, 1]) box(p, s, a, D, viga, q * (W / 2 - s / 2), y, zc).castShadow = false; }
  for (let x = -3.9; x < W / 2; x += 1.56) box(p, .16, .2, D, viga, x, H - .1, zc).castShadow = false;
  // faroles de papel, con sus aros de alambre
  for (const x of [.4, -2.9]) { const g = grupo(x, H - .62, .6); cano(g, .005, .42, bronce, 0, .41, 0); const f = pon(new THREE.SphereGeometry(.21, 32, 20), mat('#f3dcae', { emissive: '#ffbf72', emissiveIntensity: .9, roughness: 1 }), 0, 0, 0, g); f.scale.y = .86; f.castShadow = false; for (let i = -3; i <= 3; i++) { const y = i * .048, o = pon(new THREE.TorusGeometry(Math.sqrt(1 - (y / .181) ** 2) * .211, .0025, 6, 40), viga, 0, y, 0, g); o.rotation.x = Math.PI / 2; o.castShadow = false; } }

  // ---- el escritorio: tapa de nogal de puntas redondas con un paño verde agua. La tapa queda a .79, donde se apoyan los papeles; la pata corta va sobre el reglamento ----
  const mesa = grupo(.75, 0, -.55); bloque(mesa, 1.76, .05, .80, .18, nogal, 0, .739, 0, .012); bloque(mesa, 1.56, .004, .62, .1, mat('#2b5f5c', { roughness: .95 }), 0, .7865, 0, .001); bloque(mesa, 1.58, .08, .64, .1, nogal, 0, .665, 0, .01);
  for (const s of [-1, 1]) for (const z of [-.24, .24]) { const q = s < 0 && z > 0 ? .09 : 0; pata(mesa, s * .78, z, .67 - q, q); }
  { const c = grupo(.50, 0, .02, 0, mesa); bloque(c, .40, .52, .60, .05, nogal, 0, .16, 0, .012); for (let i = 0; i < 3; i++) { box(c, .33, .14, .02, viga, 0, .25 + i * .165, .30); pon(new THREE.SphereGeometry(.016, 16, 12), bronce, 0, .25 + i * .165, .325, c); } }
  // lámpara de bronce con pantalla de tela: la luz puntual de la sala queda debajo
  { const g = grupo(-.66, .79, -.16, 0, mesa); torno(g, [[0, 0], [.08, 0], [.08, .015], [.03, .03], [.018, .07], [.035, .12], [.018, .17], [.01, .30], [0, .30]], bronce, 0, 0, 0); const t = torno(g, [[.15, .25], [.075, .42]], mat('#7a2350', { emissive: '#a8365e', emissiveIntensity: .5, roughness: 1, side: THREE.DoubleSide }), 0, 0, 0); t.castShadow = false; }

  // ---- la silla de Manny: respaldo alto de paño mostaza y patas de madera ----
  { const g = grupo(.75, 0, -1.18, -.1); bloque(g, .54, .12, .50, .09, mostaza, 0, .39, .02); const r = bloque(g, .54, .11, .66, .2, mostaza, 0, 0, 0); r.rotation.x = Math.PI / 2 - .1; r.position.set(0, .80, -.20); for (const s of [-1, 1]) { bloque(g, .07, .05, .40, .03, nogal, s * .29, .62, .0); cano(g, .014, .2, nogal, s * .29, .53, .14); } for (const x of [-.21, .21]) for (const z of [-.18, .2]) pata(g, x, z, .40); }
  // ---- la del cliente: la silla de madera de toda la Torre ----
  objeto('silla_sola', p, -.78, 0, -.5, Math.PI / 2);
  // ---- banco con un sarape, debajo de la ventana ----
  { const g = grupo(-3.0, 0, -1.2); bloque(g, .86, .07, .50, .05, nogal, 0, .36, 0, .012); bloque(g, .80, .09, .46, .06, sarape(), 0, .43, 0); for (const s of [-1, 1]) for (const z of [-.17, .17]) pata(g, s * .36, z, .36); }

  // ---- repisas sobre la pared derecha, con biblioratos y cajas ----
  { const g = grupo(W / 2 - .19, 0, .42), colores = ['#7a2350', '#1f6a6c', '#26344a', '#b98a24', '#3a2a20', '#7a6a4a'].map(c => mat(c, { roughness: .8 })); for (const y of [.5, .95, 1.4]) { box(g, .34, .035, 1.5, nogal, 0, y, 0); for (const z of [-.6, .6]) box(g, .28, .09, .02, bronce, .03, y - .06, z);
      for (let z = -.68; z < .66;) { if (azar() < .22) { const w = azar(.2, .28); let b = y + .018; for (let i = 0; i < 4; i++) { const a = azar(.025, .05), o = box(g, .24, a, w, colores[Math.floor(azar(0, 6))], azar(-.01, .03), b + a / 2, z + w / 2); o.rotation.y = azar(-.12, .12); b += a; } z += w + .03; } else { const w = azar(.03, .065), a = azar(.2, .31); if (z + w > .72) break; box(g, .2, a, w, colores[Math.floor(azar(0, 6))], .03, y + .018 + a / 2, z + w / 2); box(g, .012, .05, w * .6, papel, -.074, y + .03 + a * .55, z + w / 2).castShadow = false; z += w + .004; } } } }
  return mesa;
}
