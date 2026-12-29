import * as THREE from 'three';
// Texturas pintadas por código: color, rugosidad y relieve del tamaño exacto de cada superficie, así las manchas caen donde se quiere.
// Las coordenadas de pintura están en metros, con el origen abajo a la izquierda.
let sem = 11; const azar = (a = 0, b = 1) => { sem = (sem * 16807) % 2147483647; return a + (b - a) * sem / 2147483647; };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const gris = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
function nube(w, h) { // ruido blanco chico; al agrandarlo con suavizado queda en manchas
  const c = lienzo(w, h), x = c.getContext('2d'), d = x.createImageData(c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = azar() * 255; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
}
export function superficie(w, h, { color, rugosidad = .9, ppm = 130, relieve = 1.5, pintar }) {
  const W = w * ppm, H = h * ppm, [C, R, B] = [0, 0, 0].map(() => lienzo(W, H).getContext('2d'));
  for (const [x, f] of [[C, color], [R, gris(rugosidad)], [B, gris(.5)]]) { x.fillStyle = f; x.fillRect(0, 0, W, H); }
  const p = {
    C, B,
    /** rectángulo: color (c), rugosidad (r) y relieve (z) de 0 a 1, opcionales */
    caja(x, y, a, b, { c, r, z, alfa = 1 }) {
      for (const [g, f] of [[C, c], [R, r != null && gris(r)], [B, z != null && gris(z)]]) if (f) { g.globalAlpha = alfa; g.fillStyle = f; g.fillRect(x * ppm, H - (y + b) * ppm, a * ppm, b * ppm); g.globalAlpha = 1; }
    },
    ruido(tam, alfa) {
      const n = nube(w / tam + 2, h / tam + 2);
      for (const g of [C, R, B]) { g.save(); g.globalAlpha = alfa; g.globalCompositeOperation = 'overlay'; g.imageSmoothingQuality = 'high'; g.drawImage(n, 0, 0, W, H); g.restore(); }
    },
    /** fibra de la madera: ruido estirado a lo largo de la tabla */
    fibra(ancho, largo, alfa, parada) {
      const n = parada ? nube(w / ancho + 2, h / largo + 2) : nube(w / largo + 2, h / ancho + 2);
      for (const g of [C, R, B]) { g.save(); g.globalAlpha = alfa; g.globalCompositeOperation = 'overlay'; g.imageSmoothingQuality = 'high'; g.drawImage(n, 0, 0, W, H); g.restore(); }
    },
    /** mancha irregular hecha de gotas suaves. r = rugosidad (baja = mojado) */
    mancha(x, y, radio, { c = '#1c1a14', alfa = .25, r, alto = 1 }) {
      for (let i = 0; i < 26; i++) {
        const a = azar(0, 6.28), d = radio * Math.sqrt(azar()) * .8, px = (x + Math.cos(a) * d) * ppm, py = H - (y + Math.sin(a) * d * alto) * ppm, q = radio * azar(.2, .5) * ppm;
        for (const [g, f, al] of [[C, c, alfa * .28], [R, r != null && gris(r), .4]]) if (f) {
          const s = g.createRadialGradient(px, py, 0, px, py, q); s.addColorStop(0, f); s.addColorStop(.6, f); s.addColorStop(1, f.startsWith('#') ? f + '00' : f.replace('rgb', 'rgba').replace(')', ',0)'));
          g.globalAlpha = al; g.fillStyle = s; g.fillRect(px - q, py - q, q * 2, q * 2); g.globalAlpha = 1;
        }
      }
    },
    /** chorreadura que baja desde (x, y) */
    chorro(x, y, largo, ancho, { c = '#2a2416', alfa = .3, r = .45 } = {}) {
      for (const [g, f, al] of [[C, c, alfa], [R, gris(r), .6]]) {
        const s = g.createLinearGradient(0, H - y * ppm, 0, H - (y - largo) * ppm); s.addColorStop(0, f); s.addColorStop(.5, f); s.addColorStop(1, f.startsWith('#') ? f + '00' : f.replace('rgb', 'rgba').replace(')', ',0)'));
        g.fillStyle = s; for (const k of [1, .7, .4]) { g.globalAlpha = al * .45; g.fillRect((x - ancho * k / 2) * ppm, H - y * ppm, ancho * k * ppm, largo * ppm); } g.globalAlpha = 1;
      }
    },
    /** suciedad que sube desde el piso */
    humedad(alto, { c = '#1d1c12', alfa = .6 } = {}) {
      const s = C.createLinearGradient(0, H, 0, H - alto * ppm); s.addColorStop(0, c); s.addColorStop(1, c + '00');
      C.globalAlpha = alfa; C.fillStyle = s; C.fillRect(0, H - alto * ppm, W, alto * ppm); C.globalAlpha = 1;
      for (let x = 0; x < w; x += azar(.25, .8)) p.mancha(x, azar(0, alto * .5), azar(.12, .4), { c, alfa: .4, r: .5 });
    },
    grieta(x, y, n = 9) {
      // fisura fina: baja a los quiebres cortos, se afina hacia la punta y se abre en ramas
      const rama = (x, y, a, pasos, grosor) => { for (let i = 0; i < pasos; i++) {
        const x1 = x + Math.cos(a) * azar(.012, .045), y1 = y - Math.sin(a) * azar(.015, .05), k = grosor * (1 - i / pasos) + .3;
        for (const [g, f] of [[C, '#1a0e0680'], [B, '#000']]) { g.strokeStyle = f; g.lineWidth = k; g.beginPath(); g.moveTo(x * ppm, H - y * ppm); g.lineTo(x1 * ppm, H - y1 * ppm); g.stroke(); }
        x = x1; y = y1; a += azar(-.55, .55); a += (1.5 - a) * .12; if (pasos > 6 && azar() < .13) rama(x, y, a + (azar() < .5 ? -1 : 1) * azar(.5, 1), Math.round(pasos * azar(.25, .5)), k * .7);
      } }; rama(x, y, azar(1, 2), n * 3, 1.5);
    },
  };
  pintar?.(p);
  const tex = (g, srgb) => { const t = new THREE.CanvasTexture(g.canvas); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshStandardMaterial({ map: tex(C, true), roughnessMap: tex(R), bumpMap: tex(B), bumpScale: relieve, roughness: 1 });
}

// ---- pasillo ----
export const GOTERA = { x: -1.75, z: .35 }; // gotera del techo, de decoración
const OCRE = '#b8945f', VERDE = '#2f6450';
/** Abanico art déco de arcos concéntricos con rayos, en relieve. (x, y): centro de la base, en metros. */
function abanico(g, ppm, H, x, y, r, trazo) {
  g.strokeStyle = trazo; g.lineWidth = .018 * ppm; const px = x * ppm, py = H - y * ppm;
  for (const k of [1, .78, .56, .34]) { g.beginPath(); g.arc(px, py, r * k * ppm, Math.PI, 0); g.stroke(); }
  for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; g.beginPath(); g.moveTo(px + Math.cos(a) * r * .34 * ppm, py - Math.sin(a) * r * .34 * ppm); g.lineTo(px + Math.cos(a) * r * ppm, py - Math.sin(a) * r * ppm); g.stroke(); }
}
/** Friso tallado: abanicos y galones alternados. */
export const friso = (w, h = .62) => superficie(w, h, { color: VERDE, rugosidad: .55, ppm: 220, relieve: 6, pintar(p) {
  const H = h * 220, n = Math.round(w / 1.15), paso = w / n;
  for (const [g, claro, oscuro] of [[p.C, '#5b9279', '#17392d'], [p.B, '#fff', '#000']]) for (let i = 0; i < n; i++) {
    const x = (i + .5) * paso; for (const [d, t] of [[.012, oscuro], [0, claro]]) {
      abanico(g, 220, H, x + d, .05 - d, paso * .33, t); g.lineWidth = .02 * 220; g.strokeStyle = t;
      for (let k = 0; k < 4; k++) { g.beginPath(); const a = x + paso / 2, y = .1 + k * .12 - d; g.moveTo((a - .16 + d) * 220, H - y * 220); g.lineTo((a + d) * 220, H - (y + .13) * 220); g.lineTo((a + .16 + d) * 220, H - y * 220); g.stroke(); }
    }
  }
  p.ruido(.6, .16); p.ruido(.05, .08); for (let i = 0; i < w; i++) p.mancha(azar(0, w), azar(0, h), azar(.08, .2), { c: '#0c2415', alfa: .3 });
} });
/** `gotera`: distancia desde el borde izquierdo a la que chorrea el agua */
export const paredPasillo = (w, h, gotera) => superficie(w, h, { color: OCRE, rugosidad: .82, pintar(p) {
  p.ruido(2.2, .22); p.ruido(.4, .1); p.ruido(.015, .07);
  p.caja(0, 0, w, 1.02, { c: '#6a4730', alfa: .55, r: .6 }); // mitad baja más oscura
  for (let i = 0; i < w * 1.3; i++) p.mancha(azar(0, w), azar(1.4, h - .5), azar(.12, .4), { c: '#d9c49a', alfa: .2, r: .95 }); // pintura lavada por los años
  // guarda de galones estarcida
  for (const y of [1.02, 1.27]) p.caja(0, y, w, .022, { c: '#40210f', r: .5, z: .35 });
  { const g = p.C, q = 130, H = h * q; g.strokeStyle = '#4a2611'; g.lineWidth = .02 * q; g.lineJoin = 'miter'; for (const d of [0, .045]) { g.beginPath(); for (let i = 0; i * .08 <= w + .08; i++) g.lineTo(i * .08 * q, H - (1.085 + d + (i % 2) * .09) * q); g.stroke(); } }
  // sombra pintada: arriba, abajo y en las esquinas, como los fondos de época
  const { C } = p, W = C.canvas.width, H = C.canvas.height;
  for (const [x0, y0, x1, y1, a] of [[0, 0, 0, H * .4, .5], [0, H, 0, H * .66, .62], [0, 0, 160, 0, .5], [W, 0, W - 160, 0, .5]]) { const g = C.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(38,16,6,${a})`); g.addColorStop(1, 'rgba(38,16,6,0)'); C.fillStyle = g; C.fillRect(0, 0, W, H); }
  for (let i = 0; i < w * .8; i++) p.mancha(azar(0, w), azar(.1, h), azar(.1, .3), { c: '#5b3010', alfa: .12 });
  if (gotera != null) {
    for (let i = 0; i < 3; i++) p.mancha(gotera + azar(-.25, .25), h - azar(.5, .9), azar(.3, .55), { c: '#4a2a10', alfa: .4, r: .35 });
    for (let i = 0; i < 14; i++) p.chorro(gotera + azar(-.55, .55), h - .5, azar(.5, 2.1), azar(.02, .06), { c: '#3d200c' });
  }
  for (let i = 0; i < w / 5; i++) p.grieta(azar(0, w), azar(1.6, h - .7), 6);
} });
/** `fondo`: z del borde trasero, para ubicar el charco */
export const pisoPasillo = (w, h, fondo) => superficie(w, h, { color: '#0e1512', rugosidad: .3, ppm: 170, pintar(p) {
  const t = .6;
  for (let i = 0; i * t < w; i++) for (let k = 0; k * t < h; k++) {
    const x = i * t, y = h - (k + 1) * t; p.caja(x + .006, y + .006, t - .012, t - .012, { c: (i + k) % 2 ? '#7c5a33' : '#1f3d33', r: azar(.24, .38), z: azar(.56, .64) });
    const g = p.C, q = 170, cx = (x + t / 2) * q, cy = g.canvas.height - (y + t / 2) * q; g.fillStyle = (i + k) % 2 ? '#1f3d33' : '#a37b45'; g.beginPath(); for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) g.lineTo(cx + a * .085 * q, cy + b * .085 * q); g.fill();
  }
  p.ruido(1.5, .26); p.ruido(.1, .1);
  for (let i = 0; i < 22; i++) p.mancha(azar(0, w), azar(0, h), azar(.2, .6), { c: '#080604', alfa: .25, r: .55 });
  for (let x = 0; x < w; x += .3) p.mancha(x, h, .35, { c: '#080604', alfa: .5, r: .6, alto: .6 });
  const gx = GOTERA.x + w / 2, gy = h - (GOTERA.z - fondo);
  for (let i = 0; i < 4; i++) p.mancha(gx + azar(-.25, .25), gy + azar(-.12, .12), .6, { c: '#0b1a16', alfa: .2, r: .06, alto: .55 });
} });
/** Cielorraso de paneles con estrellas en relieve. */
export const techo = (w, h) => superficie(w, h, { color: '#b07c3c', rugosidad: .75, ppm: 80, relieve: 5, pintar(p) {
  const t = 1.15, q = 80;
  for (const [g, luz, som, base] of [[p.C, '#d9a35a', '#6b4119', '#a8753a'], [p.B, '#fff', '#222', '#888']]) for (let i = 0; i * t < w; i++) for (let k = 0; k * t < h; k++) {
    const cx = (i + .5) * t * q, cy = (k + .5) * t * q, r = t * q / 2; g.fillStyle = som; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); g.fillStyle = base; g.fillRect(cx - r + 5, cy - r + 5, 2 * r - 10, 2 * r - 10);
    for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4, l = n % 2 ? r * .55 : r * .86; for (const [d, c] of [[-.39, luz], [.39, som]]) { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.lineTo(cx + Math.cos(a + d) * r * .24, cy + Math.sin(a + d) * r * .24); g.fill(); } }
  }
  p.ruido(.8, .25);
} });

// ---- taller ----
/** `hollin`: distancia desde el borde izquierdo a la que está la caldera */
export const paredTaller = (w, h, hollin) => superficie(w, h, { color: '#2a1a14', ppm: 110, relieve: 3, pintar(p) {
  const a = .42, b = .15;
  for (let k = 0; k * b < h; k++) for (let i = -1; i * a < w; i++) { const bajo = k * b < 1.3; p.caja(i * a + (k % 2) * a / 2 + .008, k * b + .008, a - .016, b - .016, { c: bajo ? `hsl(158,${azar(26, 34)}%,${azar(16, 21)}%)` : `hsl(${azar(13, 21)},${azar(38, 50)}%,${azar(25, 33)}%)`, r: bajo ? .5 : .85, z: azar(.62, .78) }); }
  p.caja(0, 1.3, w, .07, { c: '#c08a3c', r: .5 }); p.caja(0, 1.41, w, .025, { c: '#c08a3c', r: .5 });
  p.ruido(2, .32); p.ruido(.3, .12); p.ruido(.02, .08); p.humedad(.35, { c: '#0a0705' });
  if (hollin != null) for (let i = 0; i < 7; i++) p.mancha(hollin + azar(-1.2, 1.2), azar(2.2, h), azar(.6, 1.2), { c: '#070403', alfa: .45 });
  const { C } = p, g = C.createLinearGradient(0, 0, 0, C.canvas.height * .45); g.addColorStop(0, 'rgba(10,5,3,.8)'); g.addColorStop(1, 'rgba(10,5,3,0)'); C.fillStyle = g; C.fillRect(0, 0, C.canvas.width, C.canvas.height);
  for (let i = 0; i < w / 3; i++) p.chorro(azar(0, w), h, azar(.6, 2.2), azar(.03, .08), { c: '#100a06' });
} });
export const pisoTaller = (w, h) => superficie(w, h, { color: '#4b4238', rugosidad: .55, ppm: 100, pintar(p) {
  const t = 1.2; for (let i = 0; i * t < w; i++) for (let k = 0; k * t < h; k++) p.caja(i * t + .012, h - (k + 1) * t + .012, t - .024, t - .024, { c: `hsl(${azar(26, 34)},${azar(14, 20)}%,${azar(22, 28)}%)`, r: azar(.42, .65), z: azar(.58, .68) });
  p.ruido(1.8, .34); p.ruido(.2, .14); p.ruido(.015, .1);
  for (let i = 0; i < 34; i++) p.mancha(azar(0, w), azar(0, h), azar(.15, .6), { c: '#0a0705', alfa: .3, r: azar(.15, .7) });
  for (let i = 0; i < 8; i++) p.mancha(w / 2 - 3.5 + azar(-1.6, 1.6), h - 3 + azar(-.7, .9), .6, { c: '#040302', alfa: .5, r: .9 }); // carbonilla frente a la caldera
} });

// ---- materiales de objetos ----
/** Madera barnizada: veta fina y poco contraste, a lo largo de una tabla de VETA metros. Las cajas la reciben con `vetear`, para que la veta tenga siempre el mismo tamaño y siga el largo de cada pieza. */
const VETA = [.6, 2.4];
export const madera = (c = '#5a3a24') => {
  const [w, h] = VETA, m = superficie(w, h, { color: c, rugosidad: .56, ppm: 400, relieve: .35, pintar(p) {
    p.fibra(.09, 1.8, .2, true); p.fibra(.014, 1.1, .13, true); p.fibra(.004, .3, .1, true);
    // dibujo del corte: anillos muy tenues que se cierran en punta
    const g = p.C, q = 400; g.lineWidth = 1.6; for (const cx of [.17, .47]) { const y0 = azar(.5, 1.6); for (let k = 0; k < 9; k++) { const a = .012 + k * .014, b = .16 + k * .15; g.strokeStyle = '#1a0d06'; g.globalAlpha = .1 - k * .007; g.beginPath(); g.ellipse((cx + azar(-.003, .003)) * q, y0 * q, a * q, b * q, azar(-.012, .012), 0, 6.3); g.stroke(); } } g.globalAlpha = 1;
    for (let i = 0; i < 420; i++) p.caja(azar(0, w), azar(0, h), .0025, azar(.01, .05), { c: '#140a05', alfa: azar(.05, .16) }); // poros
  } });
  for (const t of [m.map, m.roughnessMap, m.bumpMap]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; m.userData.veta = true; return m;
};
/** Pone la madera a escala en una caja: la veta corre por el lado más largo, y cada pieza toma otro pedazo de la tabla. */
export function vetear(geo, material) {
  if (!material.userData?.veta) return geo; const { width, height, depth } = geo.parameters, L = [width, height, depth], largo = L.indexOf(Math.max(...L)), p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, a = azar(0, 2), b = azar(0, 2);
  for (let i = 0; i < p.count; i++) { const N = [n.getX(i), n.getY(i), n.getZ(i)].findIndex(v => Math.abs(v) > .5), P = [p.getX(i), p.getY(i), p.getZ(i)], ejes = [0, 1, 2].filter(e => e !== N), v = ejes.includes(largo) ? largo : ejes[1], u = ejes.find(e => e !== v); uv.setXY(i, P[u] / VETA[0] + a, P[v] / VETA[1] + b); }
  return geo;
}
export const chapa = (c = '#4c5a50', w = 1, h = 1) => superficie(w, h, { color: c, rugosidad: .5, pintar(p) {
  p.ruido(.5, .16); p.ruido(.05, .07); p.humedad(h * .12, { c: '#1c0f08', alfa: .45 });
  for (let i = 0; i < 4; i++) p.mancha(azar(0, w), azar(0, h), azar(.015, .05), { c: '#5c2f16', alfa: .55, r: .95 }); // óxido
  for (let i = 0; i < 12; i++) p.caja(azar(0, w), azar(0, h), azar(.02, .15), .003, { c: '#c9c4ae', alfa: .35 });
} });

// ---- carteles ----
/** Retrato de un empleado del más allá. `n` elige la variante. */
export const retrato = (w, h, n) => cartel(w, h, { fondo: '#2a1710', tinta: '#e6d3a4' }, (g, W, H) => {
  const x = W / 2, y = H * .42, r = W * .2, col = ['#c46a24', '#2c7546', '#8a2b22'][n % 3]; g.fillStyle = '#5a3418'; g.beginPath(); g.arc(x, y, W * .4, 0, 7); g.fill();
  g.fillStyle = '#14100e'; g.beginPath(); g.moveTo(W * .08, H); g.lineTo(W * .24, H * .72); g.lineTo(W * .76, H * .72); g.lineTo(W * .92, H); g.fill(); g.fillStyle = col; g.beginPath(); g.moveTo(x, H * .7); g.lineTo(x + W * .07, H * .8); g.lineTo(x, H); g.lineTo(x - W * .07, H * .8); g.fill();
  g.fillStyle = '#e6d3a4'; g.beginPath(); g.ellipse(x, y, r, r * 1.35, 0, 0, 7); g.fill(); g.fillRect(x - r * .62, y + r * .7, r * 1.24, r * .95); g.fillStyle = '#14100e';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * .42, y - r * .05, r * .28, r * .36, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(x, y + r * .4); g.lineTo(x + r * .14, y + r * .68); g.lineTo(x - r * .14, y + r * .68); g.fill();
  for (let i = -3; i <= 3; i++) g.fillRect(x + i * r * .17 - 1, y + r * .98, 2, r * .5);
  if (n % 3 === 0) { g.fillRect(x - r * 1.5, y - r * 1.05, r * 3, r * .18); g.fillRect(x - r * .85, y - r * 1.9, r * 1.7, r * .95); } if (n % 3 === 1) { g.lineWidth = 3; g.strokeStyle = '#14100e'; g.beginPath(); g.arc(x - r * .95, y + r * .7, r * .5, -.6, 1); g.stroke(); }
});
export function cartel(w, h, { fondo = '#d8c79a', tinta = '#2a1d14', ppm = 500 }, dibujar) {
  return superficie(w, h, { color: fondo, rugosidad: .8, ppm, relieve: .4, pintar(p) {
    const x = p.C; x.fillStyle = x.strokeStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
    dibujar(x, w * ppm, h * ppm); p.ruido(.2, .3); p.ruido(.012, .14);
    for (let i = 0; i < 6; i++) p.mancha(azar(0, w), azar() > .5 ? 0 : h, azar(.05, w * .25), { c: '#5d4218', alfa: .3 }); // bordes amarillentos
    p.caja(0, h * .5, w, .002, { c: '#000', alfa: .25 }); p.caja(w * .5, 0, .002, h, { c: '#000', alfa: .2 }); // pliegues
  } });
}
export const letra = (x, t, px, py, tam, { peso = 'bold', max } = {}) => { x.font = `${peso} ${tam}px Georgia, serif`; x.fillText(t, px, py, max); };
