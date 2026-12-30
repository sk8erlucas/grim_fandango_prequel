// Filma los planos de un video cuadro por cuadro con el estudio (juego/cine.html) y los deja en tomas/. Después, sonido.py los une y les pone música, efectos y voces.
// node filmar.mjs [video=todos] [planos, ej: 1,3] — con `npm run dev` andando. Variables: GPU=1 (usa la placa de video: mucho más rápido), MUESTRAS (por cuadro, 16), MANOS (navegadores a la vez), CUADROS (por segundo; 24 si no se dice otra cosa).
import { abrir } from './navegador.mjs'; import { spawn } from 'node:child_process'; import { mkdirSync, renameSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { VIDEOS } from '../../src/videos.js';
const [cual, planos] = process.argv.slice(2), FPS = +(process.env.CUADROS ?? 24), MANOS = +(process.env.MANOS ?? 3), tomas = fileURLToPath(new URL('./tomas/', import.meta.url)); mkdirSync(tomas, { recursive: true });
const cola = (cual && cual !== 'todos' ? [cual] : Object.keys(VIDEOS)).flatMap(id => VIDEOS[id].planos.map((seg, i) => ({ id, i, seg }))).filter(p => !planos || planos.split(',').includes(String(p.i + 1)));
async function filmar(page, { id, i, seg }) {
  const salida = `${tomas}${id}_${i + 1}.mp4`, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-r', '24', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', salida + '.parte.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }), fin = new Promise((ok, mal) => ff.on('close', c => c ? mal(new Error('ffmpeg ' + c)) : ok()));
  const a = Date.now(); await page.evaluate(([id, i]) => cine.preparar(id, i, 1280, 720), [id, i]);
  for (let f = 0; f < seg * FPS; f++) { const url = await page.evaluate(([t, m, fps]) => cine.foto(t, .95, m, fps), [f / FPS, +(process.env.MUESTRAS ?? 16), FPS]); if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(ok => ff.stdin.once('drain', ok)); }
  ff.stdin.end(); await fin; renameSync(salida + '.parte.mp4', salida); console.log(id, i + 1, ((Date.now() - a) / 1000).toFixed(0) + ' s');
}
await Promise.all(Array.from({ length: Math.min(MANOS, cola.length) }, async () => { const { browser, page } = await abrir(); for (let p; p = cola.shift();) await filmar(page, p).catch(e => { console.error('FALLÓ', p.id, p.i + 1, e.message); process.exitCode = 1; }); await browser.close(); }));
