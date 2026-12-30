// Hoja de contactos de un video, para revisar los encuadres antes de filmar: node prueba.mjs <video> [planos, ej: 1,3] [momentos, ej: .1,.5,.9] [salida.jpg]
import { abrir } from './navegador.mjs'; import { writeFileSync } from 'node:fs';
const [id, planos = '', momentos = '.08,.5,.92', salida = `/tmp/${id}.jpg`] = process.argv.slice(2), { browser, page } = await abrir(), W = +(process.env.ANCHO ?? 480), H = Math.round(W * 9 / 16), ks = momentos.split(',').map(Number);
const n = await page.evaluate(id => cine.VIDEOS[id].planos.length, id), lista = planos ? planos.split(',').map(x => x - 1) : [...Array(n).keys()];
const r = await page.evaluate(async ([id, lista, ks, W, H]) => {
  const c = document.createElement('canvas'); c.width = W * ks.length; c.height = H * lista.length; const g = c.getContext('2d'), errores = [], ms = [];
  for (const [f, i] of lista.entries()) try { const seg = await cine.preparar(id, i, W, H); for (let q = 0, t = 0; q < ks.length; q++) { const meta = ks[q] * seg; for (; t < meta - .05; t += .05) cine.mover(t); const a = performance.now(); const im = new Image(); im.src = cine.foto(meta, .92); await im.decode(); g.drawImage(im, q * W, f * H); ms.push(Math.round(performance.now() - a)); t = meta; } g.fillStyle = '#ff0'; g.font = '16px sans-serif'; g.fillText('plano ' + (i + 1), 6, f * H + 18); } catch (e) { errores.push(`plano ${i + 1}: ${e.stack}`); }
  return { url: c.toDataURL('image/jpeg', .88), errores, ms };
}, [id, lista, ks, W, H]);
writeFileSync(salida, Buffer.from(r.url.split(',')[1], 'base64')); console.log(r.errores.join('\n') || 'sin errores', '| ms por cuadro', r.ms.join(' ')); await browser.close();
