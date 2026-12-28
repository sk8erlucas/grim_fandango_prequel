// Los papeles del capítulo, dibujados por código a 600 × 800. El mismo dibujo se usa en el inventario, en el cursor y en la mano del personaje.
// Si hay una imagen en public/inventario/<id>.webp (600 × 800, fondo transparente), se usa esa. Las que tienen texto escrito solo valen en español: en inglés se dibujan.
import { idioma, tr } from '../idioma.js';
const CON_TEXTO = new Set(['formulario', 'duplicado']);
const W = 600, H = 800, hechos = {};
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function hoja(g, r, base, sombra, borde) {
  g.beginPath(); // contorno apenas irregular
  const p = []; for (let i = 0; i <= 12; i++) p.push([18 + i * 47, 16 + r() * borde]); for (let i = 1; i <= 16; i++) p.push([582 - r() * borde, 16 + i * 48]); for (let i = 1; i <= 12; i++) p.push([582 - i * 47, 784 - r() * borde]); for (let i = 1; i < 16; i++) p.push([18 + r() * borde, 784 - i * 48]);
  p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = base; g.fill(); g.clip();
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > .5 ? '#ffffff0d' : '#0000000a'; g.fillRect(r() * W, r() * H, 2 + r() * 26, 1 + r() * 1.5); } // fibras
  const v = g.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 540); v.addColorStop(0, '#0000'); v.addColorStop(1, sombra); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
const pliegue = (g, x0, y0, x1, y1, f = 1) => { // una cara con luz y la otra con sombra
  const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * 26, ny = (x1 - x0) / l * 26;
  for (const [s, c] of [[1, '0,0,0'], [-1, '255,255,255']]) {
    const d = g.createLinearGradient(x0, y0, x0 + nx * s, y0 + ny * s); d.addColorStop(0, `rgba(${c},${.2 * f})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1 + nx * s, y1 + ny * s); g.lineTo(x0 + nx * s, y0 + ny * s); g.fill();
  }
};
const letra = (g, t, x, y, px, estilo = '', al = 'left') => { g.font = `${estilo} ${px}px Georgia, serif`; g.textAlign = al; g.fillText(t, x, y); };
function impreso(g, tinta, titulo, numero) {
  g.fillStyle = g.strokeStyle = tinta; g.lineWidth = 2;
  g.save(); g.translate(92, 92); // escudo: calavera entre laureles
  g.beginPath(); g.arc(0, 0, 38, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 33, 0, 7); g.stroke(); g.beginPath(); g.arc(0, -5, 17, 0, 7); g.rect(-10, 6, 20, 13); g.fill();
  g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 7, -4, 4.5, 6, 0, 0, 7); g.fill(); } for (const x of [-4, 1, 6]) g.fillRect(x - 1.5, 11, 2, 8); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#cdbf95'; g.fillRect(-36, -36, 72, 72); g.restore();
  g.fillStyle = tinta; letra(g, tr('DIRECCIÓN GENERAL DE TRÁMITES', 'BUREAU OF PROCEDURES'), 148, 72, 21, 'bold'); letra(g, tr('Mesa de Entradas · Ventanilla Única', 'Front Desk · Service Window'), 148, 98, 17, 'italic'); letra(g, numero, 552, 126, 17, 'bold', 'right');
  g.fillRect(48, 142, 504, 4); g.fillRect(48, 149, 504, 1); letra(g, titulo, W / 2, 190, 30, 'bold', 'center');
}
function campos(g, tinta, lista, y0 = 238, paso = 58) { g.strokeStyle = g.fillStyle = tinta; lista.forEach((t, i) => { const y = y0 + i * paso; letra(g, t, 52, y, 16); g.fillRect(52 + g.measureText(t).width + 10, y + 3, 490 - g.measureText(t).width, 1.4); }); }
const CAMPOS = tr(['Nombre:', 'Motivo:', 'Fecha de defunción:', 'Útil en uso:', 'Observaciones:'], ['Name:', 'Reason:', 'Date of death:', 'Tool in use:', 'Remarks:']), FIRMA = tr('firma', 'signature'), SELLO = tr('sello', 'stamp'), SOLICITUD = tr('SOLICITUD DE TRÁMITE', 'PROCEDURE REQUEST');
function recuadro(g, x, y, w, h, t) { g.setLineDash([7, 5]); g.lineWidth = 1.6; g.strokeRect(x, y, w, h); g.setLineDash([]); letra(g, t, x + w / 2, y + h - 10, 14, 'italic', 'center'); }
const PIE = tr(['Este documento no puede ser destruido,', 'solo demorado.'], ['This document cannot be destroyed,', 'only delayed.']);

const DIBUJOS = {
  formulario(g) {
    const r = azar(41); hoja(g, r, '#d9c999', '#6b4a1ca8', 9); impreso(g, '#3a3020', SOLICITUD, tr('N.º 0000017', 'No. 0000017'));
    campos(g, '#3a3020', CAMPOS);
    recuadro(g, 52, 540, 230, 120, FIRMA); recuadro(g, 318, 540, 230, 120, SELLO); letra(g, PIE[0], W / 2, 715, 17, 'italic', 'center'); letra(g, PIE[1], W / 2, 738, 17, 'italic', 'center');
    // lo escrito a mano, con la tinta corrida hacia abajo
    const mano = [['Manuel Calavera', 130, 232], [tr('viaje', 'travel'), 130, 290], [tr('ayer (creo)', 'yesterday (I think)'), 222, 348], [tr('traje gris', 'gray suit'), 170, 406], [tr('un charco', 'a puddle'), 190, 464]];
    for (let k = 26; k >= 0; k--) { g.globalAlpha = k ? .05 * (1 - k / 27) + .012 : .62; g.fillStyle = '#1f3f7a'; g.font = 'italic 32px "Segoe Script", "Brush Script MT", cursive'; g.textAlign = 'left'; for (const [t, x, y] of mano) g.fillText(t, x + Math.sin(k * .5) * k * .12, y + k * 2.5); }
    g.globalAlpha = 1;
    for (const [x, y, w, h] of [[168, 250, 46, 170], [300, 300, 34, 210], [250, 420, 60, 190], [380, 240, 26, 130]]) { const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, '#1f3f7a3d'); d.addColorStop(1, '#1f3f7a00'); g.fillStyle = d; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 4, y + h * .5, x - w * .3, y + h * .8, x + w * .3, y + h); g.bezierCurveTo(x + w, y + h * .8, x + w * .7, y + h * .4, x + w * .8, y); g.fill(); }
    // zonas mojadas, con su borde más oscuro
    for (const [x, y, a, b, gi] of [[430, 300, 190, 150, .4], [120, 640, 170, 190, -.3], [470, 700, 130, 110, .1], [250, 130, 110, 60, .2]]) {
      g.save(); g.translate(x, y); g.rotate(gi); g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, m = 1 + .09 * Math.sin(t * 3 + x) + .05 * Math.sin(t * 7 + y); g.lineTo(Math.cos(t) * a * m, Math.sin(t) * b * m); } g.closePath();
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a08a5a66'; g.fill(); g.lineJoin = 'round'; for (const [w, c] of [[9, '#7a5a2420'], [4, '#7a5a2440'], [1.5, '#5e421877']]) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.restore();
    }
    for (const [a, b, c, d, f] of [[0, 402, 600, 392, 1.3], [298, 0, 305, 800, .9], [0, 250, 270, 400, .7], [305, 395, 600, 610, .8], [90, 800, 300, 400, .6], [420, 0, 600, 190, .9], [0, 620, 180, 800, .9]]) pliegue(g, a, b, c, d, f);
    for (let i = 0; i < 34; i++) { // gotas con brillo
      const x = 40 + r() * 520, y = 40 + r() * 720, s = 4 + r() * r() * 15, q = g.createRadialGradient(x - s * .3, y - s * .4, 0, x, y, s); q.addColorStop(0, '#ffffff30'); q.addColorStop(.7, '#6d552a38'); q.addColorStop(1, '#3d2c1088');
      g.fillStyle = q; g.beginPath(); g.ellipse(x, y, s, s * 1.12, 0, 0, 7); g.fill(); g.fillStyle = '#ffffffd8'; g.beginPath(); g.ellipse(x - s * .35, y - s * .42, s * .22, s * .14, -.6, 0, 7); g.fill();
    }
  },
  duplicado(g) {
    const r = azar(97); hoja(g, r, '#e2a0ab', '#8a3f5090', 3);
    g.save(); g.translate(W / 2, 450); g.rotate(-.62); g.globalAlpha = .13; g.fillStyle = '#7a1f38'; letra(g, tr('DUPLICADO', 'DUPLICATE'), 0, 0, 112, 'bold', 'center'); g.restore();
    impreso(g, '#5a2434', SOLICITUD, tr('N.º 0000017 bis', 'No. 0000017-B')); campos(g, '#5a2434', CAMPOS);
    recuadro(g, 52, 540, 230, 120, FIRMA); recuadro(g, 318, 540, 230, 120, SELLO); letra(g, tr('Archivado en: «Se lo tragó el edificio»', 'Filed under: “The building swallowed it”'), W / 2, 715, 17, 'italic', 'center'); letra(g, tr('Copia rosa para el interesado', 'Pink copy for the applicant'), W / 2, 738, 15, '', 'center');
    for (const [x, y] of [[300, 36]]) for (const s of [-70, 70]) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + s, y, 9, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
    for (const [a, b, c, d, f] of [[0, 268, 600, 266, 1], [0, 534, 600, 536, 1], [540, 800, 600, 730, 1.3]]) pliegue(g, a, b, c, d, f);
  },
  // el duplicado con la firma de la secretaria, y después con el sello de bronce
  duplicado_firmado(g) {
    DIBUJOS.duplicado(g); g.strokeStyle = '#1b2a6b'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); // rúbrica con un rulo de lechuza
    g.moveTo(74, 618); g.bezierCurveTo(100, 560, 130, 640, 150, 596); g.bezierCurveTo(165, 566, 190, 566, 186, 598); g.bezierCurveTo(182, 630, 150, 616, 176, 594); g.bezierCurveTo(205, 570, 230, 628, 262, 584); g.stroke();
    g.beginPath(); g.moveTo(82, 634); g.quadraticCurveTo(170, 612, 268, 630); g.stroke();
  },
  duplicado_sellado(g) {
    DIBUJOS.duplicado_firmado(g); g.save(); g.translate(433, 600); g.rotate(-.14); g.globalAlpha = .82; g.strokeStyle = g.fillStyle = '#7d1a12'; g.lineWidth = 5;
    g.strokeRect(-100, -44, 200, 88); g.lineWidth = 2; g.strokeRect(-92, -36, 184, 72); letra(g, tr('APROBADO', 'APPROVED'), 0, 13, 36, 'bold', 'center');
    g.globalCompositeOperation = 'destination-out'; const r = azar(5); for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(-100 + r() * 200, -44 + r() * 88, 1 + r() * 2.5, 0, 7); g.fill(); } g.restore(); // tinta despareja
  },
};
/** Brillo metálico vertical para objetos redondeados. */
const metal = (g, x0, x1, oscuro, medio, claro) => { const d = g.createLinearGradient(x0, 0, x1, 0); d.addColorStop(0, oscuro); d.addColorStop(.35, claro); d.addColorStop(.55, medio); d.addColorStop(1, oscuro); return d; };
// Objetos que no son papeles: mismo lienzo de 600 × 800, fondo transparente.
Object.assign(DIBUJOS, {
  sello(g) {
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(300, 700, 200, 34, 0, 0, 7); g.fill();
    g.fillStyle = metal(g, 110, 490, '#5a3a14', '#a9803a', '#f1d08a'); g.beginPath(); g.roundRect(110, 520, 380, 150, 18); g.fill(); // base
    g.fillStyle = '#3a2410'; g.fillRect(110, 640, 380, 30); g.fillStyle = '#e6c276'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.fillText(tr('APROBADO', 'APPROVED'), 300, 610);
    g.fillStyle = metal(g, 250, 350, '#5a3a14', '#a9803a', '#f1d08a'); g.beginPath(); g.moveTo(260, 520); g.lineTo(275, 330); g.lineTo(325, 330); g.lineTo(340, 520); g.fill(); // cuello
    const r = g.createRadialGradient(270, 220, 10, 300, 260, 120); r.addColorStop(0, '#fbe3a8'); r.addColorStop(.5, '#b98a42'); r.addColorStop(1, '#4a2e10'); g.fillStyle = r; g.beginPath(); g.arc(300, 260, 110, 0, 7); g.fill(); // mango
    g.strokeStyle = '#ffffff55'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(300, 260); g.lineTo(300 + Math.cos(i * .7) * 150, 260 + Math.sin(i * .7) * 150); g.stroke(); } // telaraña
    g.beginPath(); for (const k of [50, 95, 140]) g.arc(300, 260, k, 0, 7); g.stroke();
  },
  aceitera(g) {
    g.fillStyle = '#0006'; g.beginPath(); g.ellipse(270, 720, 170, 30, 0, 0, 7); g.fill();
    g.fillStyle = metal(g, 110, 430, '#4a1e0c', '#9a5230', '#f0a878'); g.beginPath(); g.moveTo(130, 470); g.lineTo(410, 470); g.lineTo(430, 700); g.lineTo(110, 700); g.fill(); // cuerpo
    g.beginPath(); g.moveTo(140, 470); g.quadraticCurveTo(270, 330, 400, 470); g.fill(); // tapa
    g.strokeStyle = metal(g, 300, 560, '#4a1e0c', '#9a5230', '#f0a878'); g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(330, 430); g.lineTo(540, 120); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(540, 120); g.lineTo(568, 82); g.stroke(); // pico
    g.lineWidth = 22; g.strokeStyle = '#6b2f14'; g.beginPath(); g.moveTo(120, 520); g.bezierCurveTo(20, 520, 20, 660, 115, 660); g.stroke(); // asa
    g.fillStyle = '#2a1a0c'; g.beginPath(); g.ellipse(560, 96, 6, 10, .6, 0, 7); g.fill(); g.fillStyle = '#1a1208cc'; g.beginPath(); g.ellipse(566, 112, 7, 14, 0, 0, 7); g.fill(); // gota
    g.fillStyle = '#ffffff40'; g.fillRect(160, 500, 20, 180);
  },
  trapo: g => trapo(g, false),
  trapo_humedo: g => trapo(g, true),
  /** El sello, encendido de calor, sobre el trapo mojado. */
  sello_rojo(g) {
    if (imagenes.trapo_humedo) g.drawImage(imagenes.trapo_humedo, 0, 0, W, H); else trapo(g, true); const s = document.createElement('canvas'); s.width = W; s.height = H; const x = s.getContext('2d');
    x.drawImage(papel('sello'), 0, 0); x.globalCompositeOperation = 'source-atop'; const r = x.createRadialGradient(300, 560, 40, 300, 480, 420); r.addColorStop(0, '#ffe08acc'); r.addColorStop(.45, '#ff5a14b0'); r.addColorStop(1, '#8a120090'); x.fillStyle = r; x.fillRect(0, 0, W, H);
    g.save(); g.shadowColor = '#ff6a1c'; g.shadowBlur = 60; g.drawImage(s, 60, -40, 480, 640); g.restore();
    g.strokeStyle = '#ffffff55'; g.lineWidth = 6; g.lineCap = 'round'; for (const [x0, y0] of [[210, 120], [300, 90], [390, 130]]) { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 - 30, y0 - 40, x0 + 30, y0 - 70, x0, y0 - 110); g.stroke(); } // vapor
  },
});
/** Trapo arrugado de rayas; mojado es más oscuro, brilla y gotea. */
function trapo(g, mojado) {
  const r = azar(mojado ? 13 : 12); g.fillStyle = '#0006'; g.beginPath(); g.ellipse(300, 720, 230, 34, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI * 2, m = 1 + .1 * Math.sin(t * 5) + .06 * Math.sin(t * 9 + 1); g.lineTo(300 + Math.cos(t) * 240 * m, 560 + Math.sin(t) * 150 * m); } g.closePath(); g.clip();
  g.fillStyle = mojado ? '#5d6670' : '#b9ad92'; g.fillRect(0, 0, W, H);
  g.fillStyle = mojado ? '#3c3448' : '#8a3a2a'; for (let y = 400; y < 740; y += 46) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 30) g.lineTo(x, y + Math.sin(x * .02 + y) * 12); g.lineTo(W, y + 14); for (let x = W; x >= 0; x -= 30) g.lineTo(x, y + 14 + Math.sin(x * .02 + y) * 12); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = 80 + r() * 440, y = 430 + r() * 250; pliegue(g, x, y, x + 60 + r() * 90, y + (r() - .5) * 120, 1.6); } // arrugas
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > .5 ? '#ffffff12' : '#0000001a'; g.fillRect(r() * W, 380 + r() * 360, 2 + r() * 8, 1.5); } g.restore();
  if (!mojado) return;
  g.fillStyle = '#ffffff30'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(120 + r() * 360, 470 + r() * 170, 12 + r() * 30, 4 + r() * 6, -.2, 0, 7); g.fill(); } // brillo del agua
  for (const x of [170, 300, 410]) { g.fillStyle = '#8fb6d0cc'; g.beginPath(); g.ellipse(x, 742, 7, 11, 0, 0, 7); g.fill(); g.fillStyle = '#ffffffaa'; g.beginPath(); g.arc(x - 2, 738, 2.5, 0, 7); g.fill(); } // gotas
}
const imagenes = {};
/** Carga las imágenes de public/inventario; el papel que no tenga imagen se dibuja por código. */
export const cargarPapeles = () => Promise.all(Object.keys(DIBUJOS).filter(id => idioma === 'es' || !CON_TEXTO.has(id)).map(async id => { const i = new Image(); i.src = `inventario/${id}.webp`; try { await i.decode(); imagenes[id] = i; } catch { /* queda el dibujo */ } }));
/** Lienzo con el papel pedido (se prepara una sola vez). */
export function papel(id) {
  if (!hechos[id]) { const c = hechos[id] = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.save(); if (imagenes[id]) g.drawImage(imagenes[id], 0, 0, W, H); else DIBUJOS[id](g); g.restore(); }
  return hechos[id];
}
/** El mismo papel como imagen PNG, reducido a `alto` píxeles y opcionalmente transparente. */
export function imagen(id, alto, opacidad = 1) {
  const c = document.createElement('canvas'), o = papel(id); c.height = alto; c.width = Math.round(alto * W / H); const g = c.getContext('2d'); g.globalAlpha = opacidad; g.imageSmoothingQuality = 'high'; g.drawImage(o, 0, 0, c.width, c.height); return c.toDataURL();
}
