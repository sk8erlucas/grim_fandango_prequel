// Filma tomas del juego para el tráiler, cuadro por cuadro y a 1920 × 1080, con un reloj propio: el resultado sale fluido aunque la computadora tarde.
//   node filmar.mjs <carpeta de salida> <toma> [toma...]      (necesita `npm run dev`; PLAYWRIGHT y URL_JUEGO se pueden pasar por variable de entorno)
// Cada toma deja <toma>.mp4 (sin sonido) y <toma>.json: en qué segundo empieza cada voz. PRUEBA=1 guarda una hoja de contactos en vez del video.
// IDIOMA=en filma con el juego en inglés. Solo las tomas con `habla` usan la duración de las voces en inglés: las demás duran igual en los dos idiomas, así el montaje es el mismo.
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { TOMAS } from './tomas.mjs';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright'), BASE = process.env.URL_JUEGO ?? 'http://localhost:5173/', PRUEBA = !!process.env.PRUEBA, FPS = 24, IDIOMA = process.env.IDIOMA ?? 'es';
const [salida, ...cuales] = process.argv.slice(2); mkdirSync(salida, { recursive: true });
const VOCES = {}; // texto de la línea → [id, segundos]
for (const f of ['voces', 'voces2']) for (const [id, t] of Object.entries(JSON.parse(readFileSync(new URL(`../../public/voces/${f}.json`, import.meta.url), 'utf8'))[IDIOMA])) VOCES[t] = id;
let habla = false; const dura = id => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', new URL(`../../public/voces/${habla ? IDIOMA : 'es'}/${id}.mp3`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1')]);

/** Corre en la página antes que el juego: hasta `filma.empezar()` el tiempo es el de siempre; después avanza solo con `filma.cuadro()`. */
function preparar(VOCES) {
  const ahora = performance.now.bind(performance), raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window), ct = clearTimeout.bind(window);
  let virtual = false, t = 0, n = 1e6, cola = [], relojes = new Map(), fluido = 0; const duras = {}, voces = [];
  performance.now = () => virtual ? t : ahora();
  window.requestAnimationFrame = f => { if (!virtual) return raf(x => virtual ? cola.push(f) : f(x)); cola.push(f); return ++n; };
  window.setTimeout = (f, ms = 0, ...a) => { if (!virtual) return st(f, ms, ...a); relojes.set(++n, { en: t + Math.max(0, ms), f: () => f(...a) }); return n; };
  window.clearTimeout = id => { relojes.delete(id); ct(id); };
  class Voz extends EventTarget { // la voz no suena: solo dura lo que dura y queda anotada
    constructor() { super(); this.volume = 1; this.base = 0; this.desde = null; }
    get currentTime() { return this.base + (this.desde === null ? 0 : (t - this.desde) / 1000); } set currentTime(v) { this.base = v; }
    async play() { const sub = document.getElementById('sub'), texto = [...sub.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join(''), id = VOCES[texto]; this.d ??= duras[id] ??= id ? await window.__dura(id) : 1.5; voces.push({ id: id ?? texto, t: (t - filma.t0) / 1000, desde: this.base }); this.desde = t; this.r = window.setTimeout(() => this.onended?.(), (this.d - this.base) * 1000); }
    pause() { if (this.desde !== null) { this.base = this.currentTime; this.desde = null; window.clearTimeout(this.r); } }
  }
  window.Audio = Voz;
  window.filma = { voces, t0: 0, corte: 0, camara: null, avance: 0,
    empezar() { t = ahora(); virtual = true; },
    marcar() { filma.t0 = t; voces.length = 0; filma.corte = t; },
    /** Se pone antes de cada dibujo: `camara(s, THREE-like cam)` la mueve a mano; si no, `avance` empuja despacio la del juego. */
    enganchar(api, V) { const r = api.renderer, dib = r.render.bind(r), c = api.camera, p = new V(), q0 = c.quaternion.clone(), ult = new V(1e9), dir = new V(); r.setPixelRatio(1); r.setPixelRatio = () => {};
      r.render = (e, k) => { if (k !== c || !virtual) return dib(e, k); p.copy(c.position); q0.copy(c.quaternion); const fov = c.fov; if (ult.distanceTo(p) > .15) filma.corte = t; ult.copy(p);
        const s = (t - filma.t0) / 1000; if (filma.camara) { const [pos, mira, f] = filma.camara(s); c.position.set(...pos); c.lookAt(...mira); if (f) { c.fov = f; c.updateProjectionMatrix(); } } else if (filma.avance) { c.getWorldDirection(dir); c.position.addScaledVector(dir, filma.avance * (t - filma.corte) / 1000); }
        c.updateMatrixWorld(); dib(e, k); c.position.copy(p); c.quaternion.copy(q0); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); }; },
    async cuadro(foto) { t += 1000 / 24; for (;;) { const v = [...relojes].filter(([, r]) => r.en <= t).sort((a, b) => a[1].en - b[1].en)[0]; if (!v) break; relojes.delete(v[0]); v[1].f(); await null; }
      const c = cola; cola = []; fluido += 10; for (const f of c) f(fluido); const u = foto ? document.querySelector('body > canvas').toDataURL('image/jpeg', .96) : null; await new Promise(r => st(r, 0)); return u; } };
}
const browser = await pw.chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
async function abrir(cap) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, locale: IDIOMA }); page.setDefaultTimeout(90000); page.on('pageerror', e => console.error('  error:', e.message.slice(0, 200)));
  await page.exposeFunction('__dura', dura); await page.addInitScript(preparar, VOCES); await page.goto(`${BASE}capitulo${cap}.html${cap > 1 ? '?prueba' : ''}`); await page.waitForFunction(c => window[`__cap${c}`], cap);
  await page.evaluate(async cap => { const api = window.api = window[`__cap${cap}`]; api.renderer.getSize; filma.enganchar(api, api.camera.position.constructor); await new Promise(r => setTimeout(r, 1500)); window.di = (await import(`/src/capitulo${cap}/dialogos.js`)); filma.empezar(); if (cap === 1) di.callar(); }, cap);
  return page;
}
for (const nombre of cuales) {
  const { cap, prepara, calienta = 24, seg, desde = 0, accion, durante } = TOMAS[nombre]; habla = !!TOMAS[nombre].habla; const page = await abrir(cap), t0 = Date.now();
  if (nombre === cuales[0]) console.log(await page.evaluate(() => { const g = api.renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?'; }));
  if (prepara) await page.evaluate(prepara); for (let i = 0; i < calienta; i++) await page.evaluate(async salta => { if (salta) di.saltar(); await filma.cuadro(); }, cap === 2 && calienta > 24);
  await page.evaluate(() => filma.marcar()); if (accion) await page.evaluate(accion);
  for (let i = 0; i < desde * FPS; i++) await page.evaluate(() => filma.cuadro()); // lo que no hace falta filmar
  const n = Math.round(seg * FPS), cada = PRUEBA ? Math.max(1, Math.floor(n / 12)) : 1, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'mjpeg', '-r', String(FPS), '-i', '-', ...(PRUEBA ? ['-vf', 'scale=480:-1,tile=4x3', '-frames:v', '1', `${salida}/${nombre}.jpg`] : ['-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-r', String(FPS), `${salida}/${nombre}.mp4`])]);
  ff.stderr.on('data', d => console.error(String(d))); const fin = new Promise(r => ff.on('close', r));
  for (let i = 0; i < n; i++) { if (durante) await page.evaluate(durante, i / FPS); const foto = !(i % cada) && (!PRUEBA || i / cada < 12), u = await page.evaluate(f => filma.cuadro(f), foto); if (foto) ff.stdin.write(Buffer.from(u.slice(23), 'base64')); }
  ff.stdin.end(); await fin; const v = await page.evaluate(() => filma.voces); writeFileSync(`${salida}/${nombre}.json`, JSON.stringify(v)); console.log(nombre, `${((Date.now() - t0) / 1000).toFixed(0)} s`, v.map(x => `${x.id}@${x.t.toFixed(2)}`).join(' ')); await page.close();
}
await browser.close();
