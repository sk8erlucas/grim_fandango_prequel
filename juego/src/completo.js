// Modo de prueba: con la contraseña de los créditos se juega todo seguido, del capítulo 1 al 4. Sin ella, el capítulo 1 termina en su panel.
const CLAVE = 'juego_completo';
export const completo = () => localStorage.getItem(CLAVE) === 'si';
export const activarCompleto = si => (si ? localStorage.setItem(CLAVE, 'si') : localStorage.removeItem(CLAVE));
