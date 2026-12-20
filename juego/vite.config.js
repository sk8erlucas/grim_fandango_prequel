import { defineConfig } from 'vite';
// Tres páginas: el menú (index), el simulador y el capítulo 1. target esnext por los await de nivel superior.
export default defineConfig({ build: { target: 'esnext', rolldownOptions: { input: ['index.html', 'simulador.html', 'capitulo1.html'] } } });
