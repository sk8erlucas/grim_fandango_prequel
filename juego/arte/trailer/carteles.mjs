// Los carteles del tráiler (PNG de 1920 × 1080 con fondo transparente), en los dos idiomas: node carteles.mjs <carpeta de salida>
import { createRequire } from 'node:module'; import { mkdirSync, readFileSync } from 'node:fs';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright'), salida = process.argv[2], b64 = r => readFileSync(new URL(`../../public/${r}`, import.meta.url)).toString('base64');
const TEXTOS = {
  es: { facil: 'Morirse fue la parte fácil', arriba: 'Arriba, el papeleo', abajo: 'Abajo, el vapor', dos: 'Dos empleados', uno: 'Un mismo edificio', nunca: 'Nunca se van a ver', sub: 'La precuela', gratis: 'Capítulos 1 y 2', donde: 'Gratis, en tu navegador', legal: 'Proyecto de fans, sin fines de lucro. No es un producto oficial ni está afiliado a Lucasfilm, Disney o Double Fine.' },
  en: { facil: 'Dying was the easy part', arriba: 'Upstairs, paperwork', abajo: 'Downstairs, steam', dos: 'Two employees', uno: 'One building', nunca: 'They will never meet', sub: 'The Prequel', gratis: 'Chapters 1 & 2', donde: 'Free, in your browser', legal: 'Non-profit fan project. Not an official product, nor affiliated with Lucasfilm, Disney or Double Fine.' } };
const ESTILO = `@font-face{font-family:L;src:url(data:font/woff2;base64,${b64('fuentes/limelight.woff2')})}*{margin:0}body{width:1920px;height:1080px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:L;color:#f3e3bd;text-align:center;text-shadow:0 3px 26px #000,0 0 6px #000a}
.c{font-size:104px;letter-spacing:.02em}.c::before,.c::after{content:"";display:block;width:340px;height:3px;margin:34px auto;background:linear-gradient(90deg,#0000,#d79a3c,#0000)}
.logo{position:relative;width:1250px;height:448px;filter:drop-shadow(0 8px 30px #000)}.logo img{position:absolute;inset:0;width:100%}.en img{clip-path:polygon(0 0,100% 0,100% 100%,80% 100%,80% 62%,47% 62%,47% 66%,32% 66%,32% 62%,25% 62%,25% 100%,0 100%)}.logo p{position:absolute;left:0;right:0;top:292px;font-size:98px;color:#e9dcc0}
.g{font-size:58px;margin-top:34px}.d{font-size:42px;margin-top:14px;color:#e8a640}.l{position:fixed;bottom:24px;font:22px Georgia,serif;color:#cdbf9f}`;
const b = await pw.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
for (const [i, t] of Object.entries(TEXTOS)) { mkdirSync(`${salida}/${i}`, { recursive: true });
  const foto = async (n, h) => { await p.setContent(`<style>${ESTILO}</style>${h}`); await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(x => x.decode())])); await p.screenshot({ path: `${salida}/${i}/${n}.png`, omitBackground: true }); };
  for (const n of ['facil', 'arriba', 'abajo', 'dos', 'uno', 'nunca']) await foto(n, `<div class="c">${t[n]}</div>`);
  await foto('final', `<div class="logo ${i}"><img src="data:image/webp;base64,${b64('menu/titulo.webp')}">${i === 'en' ? `<p>${t.sub}</p>` : ''}</div><div class="g">${t.gratis}</div><div class="d">${t.donde}</div><div class="l">${t.legal}</div>`); }
await b.close();
