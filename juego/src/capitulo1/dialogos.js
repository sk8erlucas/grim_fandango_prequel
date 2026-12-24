import { LINEAS, UI } from './textos.js';
import { silabas } from '../silabas.js';
import { precargarVoces } from '../precarga.js';
import { idioma } from '../idioma.js';
// Subtítulos y voces son independientes: se puede escuchar en un idioma y leer en otro.
// Para sumar voces: ver docs/VOCES.md. arte/voces/voces.py las prepara y anota cuáles hay en voces.json.
const VOCES = { es: new Set(), en: new Set() }, URL_VOZ = {};
// Solo se usa una voz si se grabó con el texto actual.
fetch('voces/voces.json').then(r => r.json()).then(v => { for (const i in v) VOCES[i] = new Set(Object.keys(v[i]).filter(id => LINEAS[id]?.[i] === v[i][id])); URL_VOZ.es = precargarVoces(Object.keys(LINEAS).filter(id => VOCES.es.has(id)), 'voces/es'); }).catch(e => console.warn('Sin voces:', e));
// Los textos siguen el idioma del menú; las voces, por ahora, siempre en español (no hay grabaciones en inglés).
export const opciones = { subtitulos: true, idiomaTexto: idioma, idiomaVoz: 'es' };
export const texto = id => UI[id][opciones.idiomaTexto] ?? UI[id].es;

const caja = document.getElementById('sub'), RETRATOS = new Set(['evaristo', 'tizon', 'ventanillero', 'secretaria']); // public/retratos/<quien>.webp
let turno = 0, cortar = null, habla = null;
/** Quién está hablando ahora, o null. */
export const hablante = () => habla;
const lectura = t => 1200 + t.length * 55; // ms en pantalla cuando no hay voz

// La voz pasa por un analizador para mover la boca con el volumen. Sin voz grabada, la boca sigue un ritmo de sílabas.
let ctx, analizador, muestras, conVoz = false;
function analizar(audio) {
  try {
    ctx ??= new AudioContext(); if (ctx.state !== 'running') ctx.resume();
    if (!analizador) { analizador = ctx.createAnalyser(); analizador.fftSize = 1024; muestras = new Float32Array(analizador.fftSize); analizador.connect(ctx.destination); }
    ctx.createMediaElementSource(audio).connect(analizador); return true;
  } catch { return false; }
}
/** Cuánto abrir la boca ahora, de 0 a 1. */
export function apertura(t) {
  if (!habla) return 0;
  const silaba = silabas(t); if (!conVoz) return silaba;
  analizador.getFloatTimeDomainData(muestras); let s = 0; for (const m of muestras) s += m * m;
  return Math.min(1, Math.max(0, (Math.sqrt(s / muestras.length) - .015) * 10) * (.25 + silaba));
}

function esperar(id, t) {
  return new Promise(listo => {
    let audio, reloj;
    const fin = () => { clearTimeout(reloj); audio?.pause(); conVoz = false; cortar = null; listo(); };
    const porTiempo = () => { clearTimeout(reloj); conVoz = false; reloj = setTimeout(fin, lectura(t)); };
    cortar = fin;
    if (!VOCES[opciones.idiomaVoz].has(id)) return porTiempo();
    audio = new Audio(URL_VOZ[opciones.idiomaVoz]?.(id) ?? `voces/${opciones.idiomaVoz}/${id}.mp3`);
    conVoz = analizar(audio) && ctx.state === 'running';
    audio.onended = fin; audio.onerror = porTiempo; audio.play().catch(porTiempo);
  });
}
/** Dice una o más líneas seguidas. Si empieza otra conversación, esta se abandona. */
export async function decir(...ids) {
  const mio = ++turno; cortar?.();
  for (const id of ids) {
    const l = LINEAS[id], t = l[opciones.idiomaTexto] ?? l.es, b = document.createElement('b');
    b.textContent = texto(l.quien) + ': '; caja.replaceChildren(b, t);
    if (RETRATOS.has(l.quien)) { const r = new Image(); r.src = `retratos/${l.quien}.webp`; r.alt = ''; caja.prepend(r); }
    habla = l.quien; caja.className = 'caja ' + l.quien; caja.hidden = !opciones.subtitulos;
    await esperar(id, t);
    if (mio !== turno) return;
  }
  habla = null; caja.hidden = true;
}
export const saltar = () => cortar?.();
export function callar() { turno++; cortar?.(); habla = null; caja.hidden = true; }
