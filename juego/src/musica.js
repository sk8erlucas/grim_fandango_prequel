// Música de fondo en bucle. El navegador solo deja sonar tras un gesto del usuario, así que si no lo permite de entrada, arranca con la primera tecla o clic.
// `clave` guarda si está prendida o apagada; cada página puede tener la suya (el menú no hereda la M del capítulo).
/** A cuánto queda la música mientras alguien habla: unos 17 dB por debajo de la voz. Baja rápido y vuelve despacio, para no subir entre una línea y la otra. */
export const BAJO_VOZ = .3;
export function crearMusica(url, alCambiar, VOLUMEN = .3, clave = 'musica') {
  let ctx, gan, fuente, si = localStorage.getItem(clave) !== 'no', k = 1, desde = 0, bucle = true;
  async function iniciar() {
    if (ctx) ctx.resume(); if (ctx || !si) return;
    ctx = new AudioContext(); gan = ctx.createGain(); gan.gain.value = 0; gan.connect(ctx.destination);
    tocar();
  }
  async function tocar() {
    const u = url;
    try {
      const r = await fetch(u); if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const f = ctx.createBufferSource(); f.buffer = await ctx.decodeAudioData(await r.arrayBuffer()); if (u !== url) return; // mientras bajaba se pidió otro tema
      f.loop = bucle; f.connect(gan); fuente?.stop(); fuente = f; f.start(0, desde); volumen();
    } catch (e) { console.warn('No se pudo cargar la música:', e); }
  }
  const volumen = (s = .4) => gan?.gain.setTargetAtTime(si ? VOLUMEN * k : 0, ctx.currentTime, s);
  for (const e of ['pointerup', 'keydown']) addEventListener(e, iniciar, { once: true });
  if (navigator.userActivation?.hasBeenActive) iniciar();
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  alCambiar(si);
  return { /** Baja el volumen hasta el silencio. */ apagar(seg) { si = false; gan?.gain.cancelScheduledValues(ctx.currentTime); gan?.gain.setTargetAtTime(0, ctx.currentTime, seg / 4); },
    /** Multiplica el volumen por `f` (1 = normal), con una transición suave. */ atenuar(f) { const sube = f > k; k = f; volumen(sube ? .9 : .15); },
    /** Pasa a otro tema. `inicio`: desde qué segundo; `vuelve`: si se repite al terminar. */ cambiar(otro, { inicio = 0, vuelve = true } = {}) { if (otro === url) return; url = otro; desde = inicio; bucle = vuelve; if (ctx) tocar(); },
    alternar() { si = !si; localStorage.setItem(clave, si ? 'si' : 'no'); iniciar(); volumen(); alCambiar(si); }, estado: () => ({ si, audio: ctx?.state, volumen: gan?.gain.value }) };
}
