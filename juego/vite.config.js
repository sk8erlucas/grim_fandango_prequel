import { cpSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vite';
// Las páginas: el menú (index), el simulador y los capítulos (del 2 al 4, en /capitulo2, /capitulo3 y /capitulo4, sin enlace desde el menú). target esnext por los await de nivel superior.
// video.html es el reproductor de los videos entre capítulos. cine.html (el estudio que los filma) solo existe en desarrollo. Three.js va en su propio archivo: así el navegador lo baja una sola vez para todos los capítulos.
// Al compilar, esos tres se copian también a dist/<capítulo>/index.html: así la ruta abre en cualquier servidor, aunque no complete el .html solo.
const rutas = { name: 'rutas-capitulos', apply: 'build', writeBundle({ dir }) { for (const c of ['capitulo2', 'capitulo3', 'capitulo4']) { mkdirSync(`${dir}/${c}`, { recursive: true }); cpSync(`${dir}/${c}.html`, `${dir}/${c}/index.html`); } } };
export default defineConfig({ plugins: [rutas], build: { target: 'esnext', rolldownOptions: { input: ['index.html', 'video.html', 'simulador.html', 'capitulo1.html', 'capitulo2.html', 'capitulo3.html', 'capitulo4.html'], output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/](?!.*(FBXLoader|curves|fflate))/ }] } } }, chunkSizeWarningLimit: 800 } });
