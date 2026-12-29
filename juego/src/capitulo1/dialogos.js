import { LINEAS, UI } from './textos.js';
import { silabas } from '../silabas.js';
import { precargarVoces } from '../precarga.js';
import { idioma } from '../idioma.js';
// Subtítulos y voces son independientes: se puede escuchar en un idioma y leer en otro.
// Para sumar voces: ver docs/VOCES.md. arte/voces/voces.py las prepara y anota cuáles hay en voces.json.
const VOCES = { es: new Set(), en: new Set() }, URL_VOZ = {};
// Solo se usa una voz si se grabó con el texto actual.
fetch('voces/voces.json').then(r => r.json()).then(v => { for (const i in v) VOCES[i] = new Set(Object.keys(v[i]).filter(id => LINEAS[id]?.[i] === v[i][id])); const i = opciones.idiomaVoz, ids = Object.keys(LINEAS); URL_VOZ.es = precargarVoces(ids.filter(id => VOCES.es.has(id) && (i === 'es' || !VOCES[i].has(id))), 'es'); if (i !== 'es') URL_VOZ[i] = precargarVoces(ids.filter(id => VOCES[i].has(id)), i); }).catch(e => console.warn('Sin voces:', e));
// Los textos y las voces siguen el idioma del menú.
export const opciones = { subtitulos: true, idiomaTexto: idioma, idiomaVoz: idioma };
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
    const voz = VOCES[opciones.idiomaVoz].has(id) ? opciones.idiomaVoz : 'es'; if (!VOCES[voz].has(id)) return porTiempo();   // sin voz en ese idioma, la de español
    const url = URL_VOZ[voz](id); audio = new Audio(); if (typeof url === 'string') audio.src = url;
    conVoz = analizar(audio) && ctx.state === 'running';
    audio.onended = fin; audio.onerror = porTiempo;
    if (audio.src) audio.play().catch(porTiempo);
    else { let tarde = false; const espera = setTimeout(() => { tarde = true; if (cortar === fin) porTiempo(); }, 5000); url.then(u => { clearTimeout(espera); if (cortar !== fin || tarde) return; audio.src = u; audio.play().catch(porTiempo); }, () => { clearTimeout(espera); if (cortar === fin && !tarde) porTiempo(); }); } // todavía bajando: se la espera un poco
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
