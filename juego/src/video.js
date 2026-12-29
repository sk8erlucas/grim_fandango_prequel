import { NOMBRES, VIDEOS, guion } from './videos.js';
import { tr } from './idioma.js';
// Reproductor de los videos entre capítulos: /video.html?v=cap2_cap3. Muestra los subtítulos de videos.js, se puede saltar y al final sigue con el capítulo siguiente.
// Mientras tanto, baja lo que ese capítulo va a necesitar. Para cambiar un video alcanza con reemplazar public/video/<id>.mp4.
const id = new URLSearchParams(location.search).get('v'), datos = VIDEOS[id], $ = i => document.getElementById(i), video = document.querySelector('video'), sub = $('sub'), ver = $('ver');
let fin = false;
function seguir() { if (fin) return; fin = true; document.body.classList.add('sale'); setTimeout(() => { video.pause(); location.replace(datos?.siguiente ?? 'index.html'); }, 500); }
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

if (!datos) location.replace('index.html'); else {
  const titulo = tr(datos.titulo, datos.en); document.title = `${titulo} - Grim Fandango - ${tr('La precuela', 'The Prequel')}`; ver.textContent = titulo; $('saltar').textContent = tr('Saltar (Espacio)', 'Skip (Space)'); video.src = `video/${id}.mp4`;
  const lineas = guion(id); let puesta = null;
  const subtitular = () => { const t = video.currentTime, l = lineas.find(q => t >= q.ini && t < q.fin) ?? null; if (l !== puesta) { puesta = l; sub.hidden = !l; if (l) { sub.dataset.quien = l.quien; const b = document.createElement('b'); b.textContent = NOMBRES[l.quien] + ': '; sub.replaceChildren(b, tr(l.texto, l.en)); } } if (!fin) requestAnimationFrame(subtitular); }; subtitular();
  video.onended = video.onerror = seguir; $('saltar').onclick = seguir;
  // algunos navegadores no dejan arrancar con sonido sin un clic en la página: en ese caso se pide
  const arrancar = () => video.play().then(() => { ver.hidden = true; }).catch(e => { if (e.name === 'NotAllowedError') { ver.hidden = false; ver.focus(); } });
  ver.onclick = arrancar; arrancar();
  addEventListener('keydown', e => { if (e.repeat || !['Space', 'Enter', 'Escape'].includes(e.code)) return; e.preventDefault(); ver.hidden || e.code === 'Escape' ? seguir() : arrancar(); });
  video.addEventListener('canplaythrough', () => adelantar(datos.siguiente), { once: true });
}
/** Baja de antemano la página siguiente, su código y los dos protagonistas. Si algo falla no importa: se baja al llegar. */
async function adelantar(url) {
  if (!url.endsWith('.html') || navigator.connection?.saveData) return;
  const html = await fetch(url).then(r => r.text()).catch(() => ''), pagina = new DOMParser().parseFromString(html, 'text/html'), lista = [...pagina.querySelectorAll('script[src],link[rel=modulepreload]')].map(q => q.getAttribute('src') ?? q.getAttribute('href'));
  for (const q of ['evaristo', 'tizon']) lista.push(...['modelo.glb', 'color.jpg', 'normal.jpg', 'roughness.jpg', 'metallic.jpg'].map(f => `personajes/${q}/malla/${f}`)); lista.push('personajes/evaristo/evaristo.glb');
  for (const href of lista) document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href }));
}
