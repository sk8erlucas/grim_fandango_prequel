// Colisiones y caminos de los cuatro capítulos. Cada sala tiene límites (`x`, `z`) y `cajas` en planta [x0, x1, z0, z1]; los límites ya dejan un cuerpo angosto lejos de las paredes.
/** Radio mínimo: con este se llega a los puntos de uso, pegados a los muebles. */
export const JUSTO = .27;
/** Lo que ocupa de verdad cada protagonista. Glottis es el doble de ancho que Manny: con el radio justo, los brazos se le meten en las paredes. */
export const CUERPO = { evaristo: .33, tizon: .56 };
/** Aire libre alrededor de un punto, en metros: distancia al mueble o a la pared más cercanos (negativa, adentro). El frente de la sala no tiene pared: ahí solo cuenta el límite. */
export function aire(s, p) {
  let a = Math.min(p.x - s.x[0], s.x[1] - p.x, p.z - s.z[0]) + JUSTO; if (p.z > s.z[1]) a = Math.min(a, JUSTO - (p.z - s.z[1]));
  for (const [x0, x1, z0, z1] of s.cajas) { const dx = Math.max(x0 - p.x, p.x - x1), dz = Math.max(z0 - p.z, p.z - z1); a = Math.min(a, dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz)); }
  return a;
}
/** Mueve `p` lo que se pide, un eje por vez para resbalar contra los muebles. Un paso solo se frena si acerca el cuerpo a algo: así siempre se puede salir de donde se haya quedado.
 *  Quien ya está más apretado que `r` (llegó con un clic a un rincón angosto, como la bombilla del capítulo 2) sale con el radio justo; si no, quedaba encerrado. */
export function avanzar(s, p, dx, dz, r = JUSTO) {
  const { x, z } = p, R = aire(s, p) < r - 1e-6 ? Math.min(r, JUSTO) : r, paso = Math.hypot(dx, dz);
  for (const [eje, d] of [['x', dx], ['z', dz]]) { if (!d) continue; const antes = p[eje], a = aire(s, p); p[eje] += d; const b = aire(s, p); if (b < R && b < a - 1e-6) p[eje] = antes; }
  if (r <= JUSTO || !paso || Math.hypot(p.x - x, p.z - z) > paso * .1) return;
  // con el teclado, clavado contra una esquina: si a menos de 40 cm al costado se puede seguir, la rodea
  const u = dx / paso, v = dz / paso, lados = [1, -1].map(l => { for (let k = .04; k <= .4; k += .04) { const q = { x: x - v * l * k, z: z + u * l * k }; if (aire(s, q) < Math.min(R, aire(s, p)) - .01) break; if (aire(s, { x: q.x + u * .15, z: q.z + v * .15 }) >= R) return [k, l]; } return [9, l]; }).sort((a, b) => a[0] - b[0])[0];
  if (lados[0] < 9) { const q = { x: x - v * lados[1] * paso * .7, z: z + u * lados[1] * paso * .7 }; if (aire(s, q) >= Math.min(R, aire(s, { x, z })) - 1e-6) { p.x = q.x; p.z = q.z; } } // nunca más apretado que antes
}
/** Camino de `p` hasta (x, z) sin atravesar muebles, como lista de puntos [x, z]. Va derecho si hay lugar; si no, busca en una grilla de 12 cm, prefiriendo pasar con el cuerpo entero libre, y deja solo las esquinas necesarias. */
export function camino(s, p, x, z, r = JUSTO) {
  const de = [p.x, p.z], a = [x, z], punta = Math.min(aire(s, p), aire(s, { x, z })), cerca = (u, v) => Math.min(Math.hypot(u - de[0], v - de[1]), Math.hypot(u - x, v - z));
  // cerca de las puntas alcanza con el aire que haya en ellas; en el medio, el radio pedido
  const pasa = (u, v, q) => { const l = aire(s, { x: u, z: v }), c = cerca(u, v); return l >= q - .01 || (c < q + .25 && l >= Math.min(JUSTO, punta) - .02 + Math.max(0, c - .3) * .5); };
  const libre = (m, n, q) => { const k = Math.ceil(Math.hypot(n[0] - m[0], n[1] - m[1]) / .05) || 1; for (let i = 1; i < k; i++) if (!pasa(m[0] + (n[0] - m[0]) * i / k, m[1] + (n[1] - m[1]) * i / k, q)) return false; return true; };
  for (const q of r > JUSTO ? [r, JUSTO] : [r]) {
    if (libre(de, a, q)) return [a];
    const G = .12, clave = (i, j) => i + ',' + j, punto = (i, j) => [de[0] + i * G, de[1] + j * G], antes = new Map([['0,0', null]]), cola = [[0, 0]];
    for (let n = 0; n < cola.length && n < 12000; n++) {
      const [i, j] = cola[n], aca = punto(i, j);
      if (Math.hypot(aca[0] - x, aca[1] - z) < G * 1.5 && libre(aca, a, q)) {
        const todo = [a]; for (let c = [i, j]; c; c = antes.get(clave(...c))) todo.unshift(punto(...c));
        const pasos = []; for (let k = 0; k < todo.length - 1;) { let m = todo.length - 1; while (m > k + 1 && !libre(todo[k], todo[m], q)) m--; pasos.push(todo[m]); k = m; } return pasos;
      }
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const c = clave(i + u, j + v), [cx, cz] = punto(i + u, j + v); if (!antes.has(c) && cz <= s.z[1] && pasa(cx, cz, q)) { antes.set(c, [i, j]); cola.push([i + u, j + v]); } }
    }
  }
  return null;
}
