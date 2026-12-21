/** Cuánto abrir la boca, de 0 a 1: abre y cierra unas 5 veces por segundo, con un ritmo que no se repite igual. */
export const silabas = t => Math.min(1, Math.max(0, Math.sin(t * 31) * .7 + Math.sin(t * 19.3) * .5));
