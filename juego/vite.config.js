import { cpSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vite';
// Cuatro páginas: el menú (index), el simulador, el capítulo 1 y el capítulo 2 (en /capitulo2, sin enlace desde el menú). target esnext por los await de nivel superior.
// Al compilar, el capítulo 2 se copia también a dist/capitulo2/index.html: así /capitulo2 abre en cualquier servidor, aunque no complete el .html solo.
const rutaCapitulo2 = { name: 'ruta-capitulo2', apply: 'build', writeBundle({ dir }) { mkdirSync(`${dir}/capitulo2`, { recursive: true }); cpSync(`${dir}/capitulo2.html`, `${dir}/capitulo2/index.html`); } };
export default defineConfig({ plugins: [rutaCapitulo2], build: { target: 'esnext', rolldownOptions: { input: ['index.html', 'simulador.html', 'capitulo1.html', 'capitulo2.html'] } } });
