// Los capítulos 1 y 2 están abiertos para todos y se juegan seguidos. Con la contraseña de los créditos (modo debug) también se abren el 3 y el 4. Sin ella, el capítulo 2 termina en su panel.
const CLAVE = 'juego_completo';
export const LISTOS = 2;   // hasta qué capítulo se juega sin contraseña
export const completo = () => localStorage.getItem(CLAVE) === 'si';
export const activarCompleto = si => (si ? localStorage.setItem(CLAVE, 'si') : localStorage.removeItem(CLAVE));
/** Si un capítulo se puede jugar. */
export const abierto = n => n <= LISTOS || completo();
/** Progreso entre capítulos: al terminar uno se anota cuál sigue. Cada capítulo del 2 al 4 guarda además su propia partida (localStorage, una clave por capítulo). */
export const marcarProgreso = n => (n ? localStorage.setItem('progreso', n) : localStorage.removeItem('progreso'));
/** A dónde lleva «Continuar» en el menú, o null si no hay nada guardado. No ofrece los capítulos que todavía están cerrados. */
export function continuar() {
  for (const n of [4, 3, 2].filter(abierto)) { try { const p = JSON.parse(localStorage.getItem('capitulo' + n)); if (p?.estado?.empezado && !p.estado.terminado) return `capitulo${n}.html`; } catch { /* partida rota: se ignora */ } }
  const n = +localStorage.getItem('progreso'); return n >= 2 && n <= 4 && abierto(n) ? `capitulo${n}.html` : null;
}
