// Fotos del inventario: si una no baja, se vuelve a pedir y, si tampoco, el juego sigue con un paquete dibujado en su lugar. Antes una sola imagen cortada dejaba el capítulo en «Cargando…».
const ESPERAS = [0, 400, 1500];
/** La imagen lista para dibujar, o null si no se pudo bajar. */
export async function cargarFoto(src) {
  for (const [n, ms] of ESPERAS.entries()) { if (ms) await new Promise(r => setTimeout(r, ms)); const i = new Image(); i.src = n ? `${src}?otra=${n}` : src; try { await i.decode(); return i; } catch { /* otra vez */ } }
  console.warn('Sin imagen', src); return null;
}
/** Paquete de papel madera atado con hilo, a 600 × 800, para un objeto sin foto. */
export function paquete(g) {
  g.fillStyle = '#a9814f'; g.beginPath(); g.roundRect(110, 230, 380, 340, 18); g.fill(); g.fillStyle = '#8d6a3e'; g.beginPath(); g.moveTo(110, 248); g.lineTo(300, 350); g.lineTo(490, 248); g.fill();
  g.strokeStyle = '#e8dcc0'; g.lineWidth = 9; g.beginPath(); g.moveTo(300, 230); g.lineTo(300, 570); g.moveTo(110, 400); g.lineTo(490, 400); g.stroke(); g.beginPath(); g.ellipse(265, 205, 42, 22, .5, 0, 7); g.ellipse(335, 205, 42, 22, -.5, 0, 7); g.stroke();
}
