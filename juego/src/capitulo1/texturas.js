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
    C,
    /** rectángulo: color (c), rugosidad (r) y relieve (z) de 0 a 1, opcionales */
    caja(x, y, a, b, { c, r, z, alfa = 1 }) {
      for (const [g, f] of [[C, c], [R, r != null && gris(r)], [B, z != null && gris(z)]]) if (f) { g.globalAlpha = alfa; g.fillStyle = f; g.fillRect(x * ppm, H - (y + b) * ppm, a * ppm, b * ppm); g.globalAlpha = 1; }
    },
    ruido(tam, alfa) {
      const n = nube(w / tam + 2, h / tam + 2);
      for (const g of [C, R, B]) { g.save(); g.globalAlpha = alfa; g.globalCompositeOperation = 'overlay'; g.imageSmoothingQuality = 'high'; g.drawImage(n, 0, 0, W, H); g.restore(); }
    },
    /** mancha irregular hecha de gotas suaves. r = rugosidad (baja = mojado) */
    mancha(x, y, radio, { c = '#1c1a14', alfa = .25, r, alto = 1 }) {
      for (let i = 0; i < 26; i++) {
        const a = azar(0, 6.28), d = radio * Math.sqrt(azar()) * .8, px = (x + Math.cos(a) * d) * ppm, py = H - (y + Math.sin(a) * d * alto) * ppm, q = radio * azar(.2, .5) * ppm;
        for (const [g, f, al] of [[C, c, alfa * .35], [R, r != null && gris(r), .4]]) if (f) {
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
      for (const [g, f] of [[C, '#00000070'], [B, '#000']]) { g.strokeStyle = f; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x * ppm, H - y * ppm); }
      for (let i = 0; i < n; i++) { x += azar(-.06, .09); y -= azar(.02, .1); for (const g of [C, B]) g.lineTo(x * ppm, H - y * ppm); }
      C.stroke(); B.stroke();
    },
  };
  pintar?.(p);
  const tex = (g, srgb) => { const t = new THREE.CanvasTexture(g.canvas); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshStandardMaterial({ map: tex(C, true), roughnessMap: tex(R), bumpMap: tex(B), bumpScale: relieve, roughness: 1 });
}

// ---- pasillo ----
export const GOTERA = { x: -1.75, z: .35 }; // acá llueve adentro
/** `gotera`: distancia desde el borde izquierdo a la que chorrea el agua */
export const paredPasillo = (w, h, gotera) => superficie(w, h, { color: '#a8a07c', pintar(p) {
  p.ruido(1.3, .4); p.ruido(.25, .22); p.ruido(.02, .16);
  for (let x = .1; x < w; x += .42) p.caja(x, 1.1, .015, h, { c: '#6f6b50', alfa: .22 }); // empapelado a rayas
  p.caja(0, 0, w, 1.05, { c: '#2f4a45', r: .55 });
  for (let x = .1; x < w; x += .7) { p.caja(x, .28, .56, .62, { c: '#1c302d', z: .25 }); p.caja(x + .03, .31, .5, .56, { c: '#37564f', z: .6 }); } // paneles de madera
  p.ruido(.08, .2); p.humedad(.55); p.humedad(.2);
  for (let i = 0; i < w * 1.5; i++) p.mancha(azar(0, w), azar(1.2, h), azar(.1, .35), { c: '#5b4a24', alfa: .16, r: .7 });
  if (gotera != null) {
    for (let i = 0; i < 4; i++) p.mancha(gotera + azar(-.3, .3), h - azar(0, .5), azar(.3, .65), { c: '#3d3218', alfa: .42, r: .35 });
    for (let i = 0; i < 16; i++) p.chorro(gotera + azar(-.65, .65), h - azar(0, .2), azar(.6, 2.7), azar(.02, .07));
    p.mancha(gotera, .15, .6, { c: '#12140e', alfa: .5, r: .25, alto: .5 });
  }
  for (let i = 0; i < w / 4; i++) p.grieta(azar(0, w), azar(2, h));
} });
export const pisoPasillo = (w, h) => superficie(w, h, { color: '#26332f', rugosidad: .5, pintar(p) {
  const t = .4;
  for (let i = 0; i * t < w; i++) for (let k = 0; k * t < h; k++) p.caja(i * t + .006, k * t + .006, t - .012, t - .012, { c: (i + k) % 2 ? '#9c9376' : '#3b5751', r: azar(.42, .62), z: azar(.55, .7) });
  p.ruido(.9, .45); p.ruido(.12, .25); p.ruido(.02, .12);
  for (let i = 0; i < 26; i++) p.mancha(azar(0, w), azar(0, h), azar(.15, .5), { c: '#15120c', alfa: .3, r: .75 });
  for (let x = 0; x < w; x += .3) p.mancha(x, h, .3, { alfa: .5, r: .7, alto: .5 }); // mugre contra la pared
  const gx = GOTERA.x + w / 2, gy = h / 2 - GOTERA.z; // charco: oscuro y casi espejo
  for (let i = 0; i < 4; i++) p.mancha(gx + azar(-.25, .25), gy + azar(-.12, .12), .6, { c: '#0c1312', alfa: .5, r: .04, alto: .55 });
} });

// ---- taller ----
/** `hollin`: distancia desde el borde izquierdo a la que está la caldera */
export const paredTaller = (w, h, hollin) => superficie(w, h, { color: '#3a3029', ppm: 110, relieve: 3, pintar(p) {
  const a = .3, b = .1;
  for (let k = 0; k * b < h; k++) for (let i = -1; i * a < w; i++) p.caja(i * a + (k % 2) * a / 2 + .006, k * b + .006, a - .012, b - .012, { c: `hsl(${azar(10, 22)},${azar(22, 36)}%,${azar(24, 34)}%)`, r: azar(.8, .95), z: azar(.6, .8) });
  p.ruido(1.6, .5); p.ruido(.3, .25); p.ruido(.03, .2); p.humedad(1.1); p.humedad(.3);
  for (let i = 0; i < w; i++) p.mancha(azar(0, w), azar(.5, h), azar(.15, .5), { c: '#8d8674', alfa: .13 }); // salitre
  if (hollin != null) for (let i = 0; i < 7; i++) p.mancha(hollin + azar(-1.2, 1.2), azar(2, h), azar(.6, 1.2), { c: '#070605', alfa: .5 });
  for (let i = 0; i < w / 2; i++) p.chorro(azar(0, w), h, azar(.6, 2.2), azar(.03, .1), { c: '#15130e' });
} });
export const pisoTaller = (w, h) => superficie(w, h, { color: '#5c5a54', rugosidad: .8, ppm: 110, pintar(p) {
  p.ruido(1.4, .5); p.ruido(.3, .3); p.ruido(.02, .22);
  for (let x = 0; x < w; x += 2) p.caja(x, 0, .02, h, { c: '#1b1a18', z: .1 });
  for (let y = 0; y < h; y += 1.75) p.caja(0, y, w, .02, { c: '#1b1a18', z: .1 });
  for (let i = 0; i < 40; i++) p.mancha(azar(0, w), azar(0, h), azar(.15, .6), { c: '#0d0b09', alfa: .35, r: azar(.2, .8) });
  for (let i = 0; i < 8; i++) p.mancha(w / 2 - 3.5 + azar(-1.6, 1.6), h / 2 + 1.4 + azar(-.7, .9), .6, { c: '#050404', alfa: .5, r: .9 }); // carbonilla
  for (let i = 0; i < 8; i++) p.grieta(azar(0, w), azar(1, h), 16);
} });

// ---- materiales de objetos ----
export const madera = (c = '#5a3a24', w = 1, h = 1) => superficie(w, h, { color: c, rugosidad: .65, pintar(p) {
  for (let y = 0; y < h; y += azar(.006, .03)) p.caja(0, y, w, azar(.002, .008), { c: azar() > .5 ? '#1a0f08' : '#a9774a', alfa: azar(.08, .3), z: azar(.3, .6) });
  p.ruido(.3, .4); p.ruido(.04, .2); for (let i = 0; i < 4; i++) p.mancha(azar(0, w), azar(0, h), .15, { alfa: .3 });
} });
export const chapa = (c = '#4c5a50', w = 1, h = 1) => superficie(w, h, { color: c, rugosidad: .5, pintar(p) {
  p.ruido(.5, .2); p.ruido(.05, .16); p.humedad(h * .2, { c: '#3b1f0f', alfa: .5 });
  for (let i = 0; i < 4; i++) p.mancha(azar(0, w), azar(0, h), azar(.015, .05), { c: '#5c2f16', alfa: .55, r: .95 }); // óxido
  for (let i = 0; i < 12; i++) p.caja(azar(0, w), azar(0, h), azar(.02, .15), .003, { c: '#c9c4ae', alfa: .35 });
} });

// ---- carteles ----
export function cartel(w, h, { fondo = '#d8c79a', tinta = '#2a1d14', ppm = 500 }, dibujar) {
  return superficie(w, h, { color: fondo, rugosidad: .8, ppm, relieve: .4, pintar(p) {
    const x = p.C; x.fillStyle = x.strokeStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
    dibujar(x, w * ppm, h * ppm); p.ruido(.2, .3); p.ruido(.012, .14);
    for (let i = 0; i < 6; i++) p.mancha(azar(0, w), azar() > .5 ? 0 : h, azar(.05, w * .25), { c: '#5d4218', alfa: .3 }); // bordes amarillentos
    p.caja(0, h * .5, w, .002, { c: '#000', alfa: .25 }); p.caja(w * .5, 0, .002, h, { c: '#000', alfa: .2 }); // pliegues
  } });
}
export const letra = (x, t, px, py, tam, { peso = 'bold', max } = {}) => { x.font = `${peso} ${tam}px Georgia, serif`; x.fillText(t, px, py, max); };
