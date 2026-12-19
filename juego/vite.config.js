import { defineConfig } from 'vite';
// Dos páginas: el pueblo (index) y el capítulo 1. target esnext por los await de nivel superior.
export default defineConfig({ build: { target: 'esnext', rolldownOptions: { input: ['index.html', 'capitulo1.html'] } } });
