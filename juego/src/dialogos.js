import { silabas } from './silabas.js';
import { precargarVoces } from './precarga.js';
// Diálogos de los capítulos 2 a 4: subtítulos, voces, retratos y boca. Cada capítulo pone sus textos en su propio dialogos.js.
// Subtítulos y voces son independientes: se puede escuchar en un idioma y leer en otro. `voces` es el .json que anota qué voces hay y con qué texto se grabaron.
export function crearDialogos({ LINEAS, UI, voces, retratos }) {
  const VOCES = { es: new Set(), en: new Set() }, URL_VOZ = {};
  // Solo se usa una voz si se grabó con el texto actual.
  fetch('voces/' + voces).then(r => r.json()).then(v => { for (const i in v) VOCES[i] = new Set(Object.keys(v[i]).filter(id => LINEAS[id]?.[i] === v[i][id])); URL_VOZ.es = precargarVoces(Object.keys(LINEAS).filter(id => VOCES.es.has(id)), 'voces/es'); }).catch(e => console.warn('Sin voces:', e));
  const opciones = { subtitulos: true, idiomaTexto: 'es', idiomaVoz: 'es' };
  const texto = id => UI[id][opciones.idiomaTexto] ?? UI[id].es;

  const caja = document.getElementById('sub'), RETRATOS = new Set(retratos); // public/retratos/<quien>.webp
  let turno = 0, cortar = null, habla = null, pausa = null;
  /** Quién está hablando ahora, o null. */
  const hablante = () => habla;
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
  function apertura(t) {
    if (!habla) return 0;
    const silaba = silabas(t); if (!conVoz) return silaba;
    analizador.getFloatTimeDomainData(muestras); let s = 0; for (const m of muestras) s += m * m;
    return Math.min(1, Math.max(0, (Math.sqrt(s / muestras.length) - .015) * 10) * (.25 + silaba));
  }

  /** La próxima vez que se diga `id`, la voz se detiene en el segundo `seg`, espera a que termine `f` y sigue. Si se salta la línea antes, `f` no se llama. */
  const pausarEn = (id, seg, f) => { pausa = { id, seg, f }; };

  function esperar(id, t) {
    return new Promise(listo => {
      let audio, reloj; const pa = pausa?.id === id ? pausa : null; if (pa) pausa = null;
      const fin = () => { clearTimeout(reloj); audio?.pause(); conVoz = false; cortar = null; listo(); };
      const porTiempo = () => { clearTimeout(reloj); conVoz = false; reloj = pa ? setTimeout(async () => { await pa.f(); if (cortar === fin) reloj = setTimeout(fin, lectura(t) / 2); }, pa.seg * 1000) : setTimeout(fin, lectura(t)); };
      cortar = fin;
      if (!VOCES[opciones.idiomaVoz].has(id)) return porTiempo();
      audio = new Audio(URL_VOZ[opciones.idiomaVoz]?.(id) ?? `voces/${opciones.idiomaVoz}/${id}.mp3`);
      conVoz = analizar(audio) && ctx.state === 'running';
      audio.onended = fin; audio.onerror = porTiempo; audio.play().catch(porTiempo);
      if (pa) { const mirar = async () => { if (cortar !== fin || !conVoz && reloj) return; if (audio.currentTime < pa.seg) return void setTimeout(mirar, 25); audio.pause(); await pa.f(); if (cortar === fin) audio.play(); }; mirar(); }
    });
  }
  /** Dice una o más líneas seguidas. Si empieza otra conversación, esta se abandona. */
  async function decir(...ids) {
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
  const saltar = () => cortar?.();
  function callar() { turno++; cortar?.(); habla = null; caja.hidden = true; }
  return { apertura, callar, decir, hablante, opciones, pausarEn, saltar, texto };
}
