// Saca los retratos de los subtítulos (public/retratos/<nombre>.webp) con la malla del juego. Necesita `npm run dev` andando, Playwright y ffmpeg.
// Uso, desde esta carpeta: node retratos.mjs <nombre> [nombre...]   (los nombres son los de MALLAS, en src/personajes.js)
import { createRequire } from 'node:module'; import { execSync, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const pedir = createRequire(import.meta.url); let pw; try { pw = pedir(process.env.PLAYWRIGHT ?? 'playwright'); } catch { pw = pedir(execSync('npm root -g').toString().trim() + '/playwright'); }
const b = await pw.chromium.launch({ args: [...(process.platform === 'win32' ? ['--use-angle=gl'] : []), '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message));
await p.route('**/vacia', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })); await p.goto('http://localhost:5173/vacia');
for (const n of process.argv.slice(2)) {
  const png = await p.evaluate(async n => {
    const THREE = await import('/node_modules/.vite/deps/three.js'), { MALLAS, cargarPersonaje } = await import('/src/personajes.js'), e = new THREE.Scene(); e.background = new THREE.Color('#2a1608');
    const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(1024, 1024); R.toneMapping = THREE.ACESFilmicToneMapping; e.add(new THREE.HemisphereLight('#ffe9cc', '#5a4030', 1.7));
    for (const [c, i, ...q] of [['#fff0d8', 3, 1.5, 1.6, 3], ['#ffb060', 3, -3, 1, -1.5], ['#7fa8ff', 2.4, 3, 1.5, -2.5]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(...q); e.add(l); }
    const pj = await cargarPersonaje({ nombre: n, archivo: n, malla: MALLAS[n] }, e); pj.actualizar(.1); pj.obj.updateMatrixWorld(true);
    // encuadre: de un poco debajo del mentón a la punta del sombrero
    const c = pj.obj.getObjectByName('head').getWorldPosition(new THREE.Vector3()), H = MALLAS[n].altura, techo = H * ({ eva: .95 }[n] ?? 1), piso = c.y - .085 * H, alto = (techo - piso) * 1.1, k = new THREE.PerspectiveCamera(14, 1, .05, 50), d = alto / 2 / Math.tan(7 * Math.PI / 180), y = (techo + piso) / 2;
    k.position.set(c.x + Math.sin(.32) * d, y, c.z + Math.cos(.32) * d); k.lookAt(c.x, y, c.z + .02 * H); R.render(e, k); return R.domElement.toDataURL('image/png');
  }, n);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', '-', '-vf', 'scale=256:256:flags=lanczos', '-quality', '90', fileURLToPath(new URL(`../../public/retratos/${n}.webp`, import.meta.url))], { input: Buffer.from(png.split(',')[1], 'base64') }); console.log('listo', n);
}
await b.close();
