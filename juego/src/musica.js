// Música de fondo en bucle. El navegador solo deja sonar tras un gesto del usuario, así que si no lo permite de entrada, arranca con la primera tecla o clic.
// `clave` guarda si está prendida o apagada; cada página puede tener la suya (el menú no hereda la M del capítulo).
export function crearMusica(url, alCambiar, VOLUMEN = .3, clave = 'musica') {
  let ctx, gan, si = localStorage.getItem(clave) !== 'no', k = 1;
  async function iniciar() {
    if (ctx) ctx.resume(); if (ctx || !si) return;
    ctx = new AudioContext(); gan = ctx.createGain(); gan.gain.value = 0; gan.connect(ctx.destination);
    try {
      const r = await fetch(url); if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const f = ctx.createBufferSource(); f.buffer = await ctx.decodeAudioData(await r.arrayBuffer());
      f.loop = true; f.connect(gan); f.start(); volumen();
    } catch (e) { console.warn('No se pudo cargar la música:', e); }
  }
  const volumen = (s = .4) => gan?.gain.setTargetAtTime(si ? VOLUMEN * k : 0, ctx.currentTime, s);
  for (const e of ['pointerup', 'keydown']) addEventListener(e, iniciar, { once: true });
  if (navigator.userActivation?.hasBeenActive) iniciar();
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  alCambiar(si);
  return { /** Baja el volumen hasta el silencio. */ apagar(seg) { si = false; gan?.gain.cancelScheduledValues(ctx.currentTime); gan?.gain.setTargetAtTime(0, ctx.currentTime, seg / 4); },
    /** Multiplica el volumen por `f` (1 = normal), con una transición suave. */ atenuar(f) { k = f; volumen(.25); },
    alternar() { si = !si; localStorage.setItem(clave, si ? 'si' : 'no'); iniciar(); volumen(); alCambiar(si); }, estado: () => ({ si, audio: ctx?.state, volumen: gan?.gain.value }) };
}
