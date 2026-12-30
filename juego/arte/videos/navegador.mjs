// Abre el estudio (juego/cine.html) en un Chromium sin ventana. Necesita `npm run dev` andando y Playwright instalado (npm i -g playwright).
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const pedir = createRequire(import.meta.url); let pw; try { pw = pedir(process.env.PLAYWRIGHT ?? 'playwright'); } catch { pw = pedir(execSync('npm root -g').toString().trim() + '/playwright'); }
export const URL_CINE = process.env.CINE ?? 'http://localhost:5173/cine.html';
export async function abrir() {
  const args = process.env.GPU ? [...(process.platform === 'win32' ? ['--use-angle=gl'] : []), '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const browser = await pw.chromium.launch({ args }), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.setDefaultTimeout(+(process.env.ESPERA ?? 45000));
  page.on('pageerror', e => console.error('error en la página:', e.message)); page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|favicon|404/.test(m.text())) console.error(m.text().slice(0, 400)); });
  await page.goto(URL_CINE); await page.waitForFunction(() => window.cine?.listo); return { browser, page };
}
