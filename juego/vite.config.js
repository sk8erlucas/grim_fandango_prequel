import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
// Las páginas: el menú (index), el simulador y los capítulos (del 2 al 4, en /capitulo2, /capitulo3 y /capitulo4, sin enlace desde el menú). target esnext por los await de nivel superior.
// video.html es el reproductor de los videos entre capítulos. cine.html (el estudio que los filma) solo existe en desarrollo. Three.js va en su propio archivo: así el navegador lo baja una sola vez para todos los capítulos.
// Al compilar, esos tres se copian también a dist/<capítulo>/index.html: así la ruta abre en cualquier servidor, aunque no complete el .html solo. La copia lleva <base href="../"> para que sus rutas relativas sigan apuntando a la raíz.
// base './' y rutas sin barra inicial en el código: itch.io sirve el juego dentro de una carpeta (html.itch.zone/html/<id>/), no en la raíz del dominio.
const rutas = { name: 'rutas-capitulos', apply: 'build', writeBundle({ dir }) { for (const c of ['capitulo2', 'capitulo3', 'capitulo4']) { mkdirSync(`${dir}/${c}`, { recursive: true }); writeFileSync(`${dir}/${c}/index.html`, readFileSync(`${dir}/${c}.html`, 'utf8').replace('<head>', '<head><base href="../">')); } } };
// itch.io admite 1000 archivos por juego y las voces solas son más: al compilar se juntan de a 12, en el orden de la historia, en voces/<idioma>/<capítulo>_<n>.bin. voces/paquetes.json dice qué trae cada uno y entre qué bytes.
const paquetes = { name: 'paquetes-de-voces', apply: 'build', writeBundle({ dir }) {
  const V = `${dir}/voces`, indice = { es: [], en: [] };
  for (const c of [1, 2, 3, 4]) {
    const voces = JSON.parse(readFileSync(`${V}/voces${c > 1 ? c : ''}.json`, 'utf8')), textos = readFileSync(`src/capitulo${c}/textos.js`, 'utf8'), lugar = id => textos.search(new RegExp(`\\b${id}:`));
    for (const i in indice) {
      const ids = Object.keys(voces[i] ?? {}).filter(id => lugar(id) >= 0).sort((a, b) => lugar(a) - lugar(b));
      for (let n = 0; n * 12 < ids.length; n++) {
        const q = { archivo: `${c}_${n}.bin`, voces: {} }, partes = []; let a = 0;
        for (const id of ids.slice(n * 12, n * 12 + 12)) { const b = readFileSync(`${V}/${i}/${id}.mp3`); q.voces[id] = [a, a += b.length]; partes.push(b); }
        writeFileSync(`${V}/${i}/${q.archivo}`, Buffer.concat(partes)); indice[i].push(q);
      }
    }
  }
  for (const i in indice) for (const f of existsSync(`${V}/${i}`) ? readdirSync(`${V}/${i}`) : []) if (f.endsWith('.mp3')) rmSync(`${V}/${i}/${f}`); // solo en dist: los sueltos siguen en public
  writeFileSync(`${V}/paquetes.json`, JSON.stringify(indice));
} };
export default defineConfig({ base: './', plugins: [rutas, paquetes], build: { target: 'esnext', rolldownOptions: { input: ['index.html', 'video.html', 'simulador.html', 'capitulo1.html', 'capitulo2.html', 'capitulo3.html', 'capitulo4.html'], output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/](?!.*(FBXLoader|curves|fflate))/ }] } } }, chunkSizeWarningLimit: 800 } });
