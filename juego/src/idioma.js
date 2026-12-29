// Idioma del juego: interfaz, subtítulos, carteles, papeles y voces. Están los cuatro capítulos; una línea que no tiene voz en inglés suena en español.
// Se elige en el menú y queda guardado en el navegador. La primera vez se usa el del navegador: español si empieza con «es» y, si no, inglés.
export const IDIOMAS = ['es', 'en'];
const guardado = (() => { try { return localStorage.getItem('idioma'); } catch { return null; } })();
export const idioma = IDIOMAS.includes(guardado) ? guardado : (navigator.language ?? '').toLowerCase().startsWith('es') ? 'es' : 'en';
document.documentElement.lang = idioma;
export function elegirIdioma(i) { try { localStorage.setItem('idioma', i); } catch { /* sin almacenamiento: dura lo que dura la página */ } }
/** El texto en el idioma elegido: `tr('Hola', 'Hello')`. */
export const tr = (es, en) => (idioma === 'en' ? en : es);
