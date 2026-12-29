// Acabado de cámara sobre la imagen de los capítulos: grano fino de película y bordes apenas más oscuros. Rompe los colores planos y las superficies demasiado limpias.
// Son dos capas de la página, sin pasada extra de dibujo; quedan debajo de los textos y del inventario.
export function ponerPelicula(lienzo) {
  const c = document.createElement('canvas'), n = c.width = c.height = 256, x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() + Math.random() - 1; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(v) * 21; }
  x.putImageData(d, 0, 0); const e = document.createElement('style'), o = document.createElement('div'); o.id = 'pelicula'; o.setAttribute('aria-hidden', 'true');
  e.textContent = `#pelicula{position:fixed;inset:0;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse 78% 78% at 50% 48%,#0000 58%,#0a060466 100%)}#pelicula::after{content:"";position:absolute;inset:-128px;background:url(${c.toDataURL()});animation:grano .7s steps(1) infinite}
@keyframes grano{0%{transform:none}17%{transform:translate(61px,-47px)}34%{transform:translate(-83px,29px)}51%{transform:translate(37px,97px)}68%{transform:translate(-19px,-101px)}85%{transform:translate(103px,53px)}}@media(prefers-reduced-motion:reduce){#pelicula::after{animation:none}}`;
  document.head.append(e); lienzo.after(o);
}
