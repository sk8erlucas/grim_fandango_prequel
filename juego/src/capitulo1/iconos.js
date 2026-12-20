// Cursores e iconos de objetos, en SVG. El mismo dibujo sirve para el inventario y para el cursor cuando el objeto está en la mano.
const L = 'stroke="#1a1420" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const svg = (cuerpo, t = 40, op = 1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 40 40"><g opacity="${op}">${cuerpo}</g></svg>`;
const hoja = (c, extra = '') => `<path d="M9 4h16l7 7v25H9z" fill="${c}" ${L}/><path d="M25 4v7h7M13 17h14M13 22h14M13 27h9" fill="none" ${L}/>${extra}`;
const OBJETOS = {
  formulario: hoja('#e9dfba', `<path d="M30 24c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z" fill="#6fb3d9" ${L}/>`),
  duplicado: hoja('#f0a3b4'),
};
// dibujo y punto activo (x, y)
const CURSORES = {
  flecha: [`<path d="M5 3l22 13-10 2-5 10z" fill="#f3e6c8" ${L}/>`, 5, 3],
  mirar: [`<path d="M3 20c7-11 27-11 34 0-7 11-27 11-34 0z" fill="#f3e6c8" ${L}/><circle cx="20" cy="20" r="6.5" fill="#f5a21b" ${L}/><circle cx="20" cy="20" r="2.5" fill="#1a1420"/>`, 20, 20],
  hablar: [`<path d="M4 7h32v20H19l-8 8v-8H4z" fill="#f5a21b" ${L}/><g fill="#1a1420"><circle cx="13" cy="17" r="2.4"/><circle cx="20" cy="17" r="2.4"/><circle cx="27" cy="17" r="2.4"/></g>`, 11, 34],
  usar: [`<path d="M15 37c-4-5-8-10-9-13 0-3 3-3 5-1l2 2V7c0-4 5-4 5 0v10c0-3 5-3 5 0v2c0-3 5-2 5 0v2c0-2 5-2 5 1v7c0 4-2 6-3 8z" fill="#f5a21b" ${L}/>`, 15, 5],
};
export const icono = (id, t = 72) => svg(OBJETOS[id], t);
/** Valor CSS de cursor. `lejos` lo muestra apagado. */
export function cursor(id, lejos = false) {
  const [dibujo, x, y] = CURSORES[id] ?? [OBJETOS[id], 20, 20];
  return `url("data:image/svg+xml,${encodeURIComponent(svg(dibujo, 40, lejos ? .5 : 1))}") ${x} ${y}, ${id === 'flecha' ? 'default' : 'pointer'}`;
}
