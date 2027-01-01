// Sonidos del capítulo (public/sonidos, preparados por arte/sonidos/sonidos.py): ambiente de cada sala, fuego, aire de la rejilla y pasos.
// Van por su propio canal, más fuerte que la música.
const ARCHIVOS = ['amb_pasillo', 'amb_taller', 'fuego', 'rejilla_aire', 'paso_manny_baldosa', 'paso_glottis_cemento',
  'cajon_abrir', 'cajon_cerrar', 'gota_aceite', 'gota_agua', 'inventario_abrir', 'inventario_cerrar', 'menu_pasar', 'menu_elegir', 'sello_golpe', 'timbre', 'viaje_conducto',
  'tos', 'firma_pluma', 'puerta_batiente', 'golpe_conducto', 'papel_agarrar', 'parche_fuga',
  'papel_cae', 'papel_aterriza', 'papel_mojado', 'reloj', 'objeto_no', 'trapo_balde', 'sello_chirria', 'golpe_papel', 'tostada_quemada'];
/** Los efectos grabados. Se cargan después que los de arriba, sin hacerlos esperar: mientras llegan, o si alguno falta, suena el sintetizado. */
const EFECTOS = [
  'aceite', 'caida', 'chirrido', 'chispa', 'clank', 'palanca', 'quema', 'traba'];
const BUCLES = { amb_pasillo: 'pasillo', amb_taller: 'taller', fuego: 'taller', rejilla_aire: 'pasillo', reloj: 'pasillo' };
const PASOS = { evaristo: 'paso_manny_baldosa', tizon: 'paso_glottis_cemento' };

export function crearSonidos() {
  let ctx, salida, listo = false; const buf = {}, bucles = {};
  /** Arranca con el primer gesto del usuario (los navegadores no dejan sonar antes). */
  async function iniciar() {
    if (ctx) return ctx.resume();
    ctx = new AudioContext(); salida = ctx.createGain(); salida.gain.value = .55; salida.connect(ctx.destination);
    await Promise.all(ARCHIVOS.map(async n => { try { buf[n] = await ctx.decodeAudioData(await (await fetch(`sonidos/${n}.mp3`)).arrayBuffer()); } catch (e) { console.warn('Sin sonido', n, e); } }));
    for (const n in BUCLES) if (buf[n]) {
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; s.start(0, Math.random() * buf[n].duration); g.gain.value = 0; s.connect(g).connect(salida); bucles[n] = g;
    }
    listo = true; for (const n of EFECTOS) fetch(`sonidos/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { buf[n] = b; }).catch(e => console.warn('Sin sonido', n, e));
  }
  for (const e of ['pointerup', 'keydown']) addEventListener(e, iniciar, { once: true });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  let paso = 0;
  return {
    /** Si ya está cargado. */ tiene: n => listo && !!buf[n],
    /** Una vez por cuadro. `cerca`: 0 a 1 según la distancia a la caldera, a la rejilla y al reloj. */
    actualizar(sala, { caldera = 0, rejilla = 0, reloj = 0 }) {
      if (!listo) return; const t = ctx.currentTime, a = (n, v) => bucles[n]?.gain.setTargetAtTime(v, t, .35);
      a('amb_pasillo', sala === 'pasillo' ? .9 : 0); a('amb_taller', sala === 'taller' ? .8 : 0);
      a('fuego', sala === 'taller' ? .25 + .75 * caldera : 0); a('rejilla_aire', sala === 'pasillo' ? .15 + .85 * rejilla : 0); a('reloj', sala === 'pasillo' ? .1 + .7 * reloj : 0);
    },
    /** Un sonido suelto. `v`: volumen, 1 = como quedó preparado. */
    tocar(n, v = 1) { if (!listo || !buf[n] || v <= 0) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; g.gain.value = v; s.connect(g).connect(salida); s.start(); },
    /** Pasos: se llama cada cuadro con la animación del personaje; suena dos veces por ciclo de `walk` o `run`. */
    pisar(quien, anim, dt) {
      if (!listo || !PASOS[quien] || (anim !== 'walk' && anim !== 'run')) { paso = 0; return; }
      paso -= dt; if (paso > 0) return; paso = anim === 'run' ? .28 : .46;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[PASOS[quien]]; if (!s.buffer) return;
      s.playbackRate.value = .92 + Math.random() * .16; g.gain.value = anim === 'run' ? .28 : .22; s.connect(g).connect(salida); s.start(); // los pasos, bien por debajo de todo
    },
  };
}
