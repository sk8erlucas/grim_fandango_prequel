// Los videos entre capítulos. Es la única fuente de tiempos y subtítulos: la usan el reproductor (src/video.js), el estudio que los filma (src/cine/) y el que los sonoriza (arte/videos/sonido.py).
// `planos`: segundos de cada plano. `lineas`: [plano (desde 1), segundo dentro del plano, duración, quién, id de la voz, texto, subtítulo en inglés].
// `cortes`: planos que por dentro tienen un corte, con los segundos de cada parte (a y b). `enteros`: clips más largos que su plano que se aceleran para que entren completos, en vez de recortarse. El libreto y el guion de cada video están en docs/videos/.
export const VIDEOS = {
  cap1_cap2: { titulo: 'Un año de fila', en: 'A Year in Line', siguiente: 'capitulo2.html', planos: [8, 7, 7, 8, 6, 5, 7], cortes: { 5: [3, 3], 6: [2, 3] }, enteros: [3], lineas: [
    [1, .35, 6.4, 'evaristo', 'v12_ma_morirse', 'Pensé que lo peor de morirse era la parte de morirse.', 'I thought the worst part of dying was the dying part.'],
    [4, 3.4, 4.5, 'tizon', 'v12_gl_arruga', 'Un año, y ni una arruga. Ojalá yo.', 'A year, and not a single wrinkle. I wish I could say the same.'],
    [5, 3.2, 2.4, 'tizon', 'v12_gl_ruedas', '¿Con ruedas? ¿Mío?', 'With wheels? Mine?'],
    [6, 1.6, 3.4, 'tizon', 'v12_gl_tres', 'Tiene tres. ¡Una más que una moto!', 'It’s got three. One more than a motorcycle!'],
  ] },
  cap2_cap3: { titulo: 'Un folleto cambia de manos', en: 'A Brochure Changes Hands', siguiente: 'capitulo3.html', planos: [6, 6, 6, 6, 6, 7, 6, 7], lineas: [
    [3, .8, 2.3, 'lemans', 'v23_le_vendio', '¿Y vendió el bastón?', 'And he sold the cane?'],
    [3, 3.5, 2.1, 'callado', 'v23_ca_pared', 'Rompió una pared.', 'It broke a wall.'],
    [4, 1, 4.8, 'lemans', 'v23_le_suerte', 'Un hombre con suerte. Hay que darle trabajo antes de que se dé cuenta.', 'A lucky man. Let’s give him work before he notices.'],
    [6, 2.1, 3.9, 'tizon', 'v23_gl_auto', 'Le falta un auto alrededor.', 'It just needs a car around it.'],
  ] },
  cap3_cap4: { titulo: 'La caja llega', en: 'The Box Arrives', siguiente: 'capitulo4.html', planos: [6, 6, 6, 7, 6, 6, 6, 6, 6], lineas: [
    [3, 2.4, 3.2, 'lemans', 'v34_le_jardin', 'Todo negocio necesita un jardín.', 'Every business needs a garden.'],
    [5, .2, 5.8, 'tizon', 'v34_gl_tarjeta', 'Mecánico oficial. Tengo tarjeta. La tarjeta es más chica que mi dedo.', 'Official mechanic. I have a card. The card is smaller than my finger.'],
    [6, 3.4, 2.3, 'evaristo', 'v34_ma_ascenso', 'Mi primer ascenso.', 'My first promotion.'],
  ] },
  final: { titulo: 'La mañana siguiente', en: 'The Next Morning', siguiente: 'index.html?creditos', planos: [6, 6, 7, 7, 7, 7], lineas: [
    [3, 4.3, 2.3, 'tizon', 'vf_gl_escuchando', '¡Estaba escuchando!', 'I was listening!'],
    [5, 3.2, 3.8, 'evaristo', 'vf_ma_conozco', 'Qué raro. Esa la conozco.', 'How odd. I know that one.'],
  ] },
};
export const NOMBRES = { evaristo: 'Manny', tizon: 'Glottis', callado: 'El Callado', lemans: 'LeMans' };
/** Las líneas de un video con sus tiempos absolutos. */
export function guion(id) { const { planos, lineas } = VIDEOS[id]; return lineas.map(([p, t, seg, quien, voz, texto, en]) => { const ini = planos.slice(0, p - 1).reduce((a, b) => a + b, 0) + t; return { ini, fin: ini + seg, quien, voz, texto, en }; }); }
