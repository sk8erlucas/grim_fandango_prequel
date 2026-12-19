import { LINEAS, UI } from './textos.js';
// Subtítulos y voces son independientes: se puede escuchar en un idioma y leer en otro.
// Para sumar una voz: guardar public/voces/<idioma>/<id>.mp3 y anotar el id en VOCES.
const VOCES = { es: new Set(), en: new Set() };
export const opciones = { subtitulos: true, idiomaTexto: 'es', idiomaVoz: 'es' };
export const texto = id => UI[id][opciones.idiomaTexto] ?? UI[id].es;

const caja = document.getElementById('sub');
let turno = 0, cortar = null;
const lectura = t => 1200 + t.length * 55; // ms en pantalla cuando no hay voz

function esperar(id, t) {
  return new Promise(listo => {
    let audio, reloj;
    const fin = () => { clearTimeout(reloj); audio?.pause(); cortar = null; listo(); };
    const porTiempo = () => { clearTimeout(reloj); reloj = setTimeout(fin, lectura(t)); };
    cortar = fin;
    if (!VOCES[opciones.idiomaVoz].has(id)) return porTiempo();
    audio = new Audio(`/voces/${opciones.idiomaVoz}/${id}.mp3`);
    audio.onended = fin; audio.onerror = porTiempo; audio.play().catch(porTiempo);
  });
}
/** Dice una o más líneas seguidas. Si empieza otra conversación, esta se abandona. */
export async function decir(...ids) {
  const mio = ++turno; cortar?.();
  for (const id of ids) {
    const l = LINEAS[id], t = l[opciones.idiomaTexto] ?? l.es, b = document.createElement('b');
    b.textContent = texto(l.quien) + ': '; caja.replaceChildren(b, t);
    caja.className = 'caja ' + l.quien; caja.hidden = !opciones.subtitulos;
    await esperar(id, t);
    if (mio !== turno) return;
  }
  caja.hidden = true;
}
export const saltar = () => cortar?.();
export function callar() { turno++; cortar?.(); caja.hidden = true; }
