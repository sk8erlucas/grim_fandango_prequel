import { cpSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vite';
// Las páginas: el menú (index), el simulador y los capítulos (del 2 al 4, en /capitulo2, /capitulo3 y /capitulo4, sin enlace desde el menú). target esnext por los await de nivel superior.
// Al compilar, esos tres se copian también a dist/<capítulo>/index.html: así la ruta abre en cualquier servidor, aunque no complete el .html solo.
const rutas = { name: 'rutas-capitulos', apply: 'build', writeBundle({ dir }) { for (const c of ['capitulo2', 'capitulo3', 'capitulo4']) { mkdirSync(`${dir}/${c}`, { recursive: true }); cpSync(`${dir}/${c}.html`, `${dir}/${c}/index.html`); } } };
export default defineConfig({ plugins: [rutas], build: { target: 'esnext', rolldownOptions: { input: ['index.html', 'simulador.html', 'capitulo1.html', 'capitulo2.html', 'capitulo3.html', 'capitulo4.html'] } } });
