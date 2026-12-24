import { LINEAS, UI } from './textos.js';
import { crearDialogos } from '../dialogos.js';
// Para sumar voces: ver docs/VOCES_3.md. arte/capitulo3/voces3.py las prepara y anota cuáles hay en voces3.json. Los retratos están en public/retratos/<quien>.webp.
export const { apertura, callar, decir, hablante, opciones, saltar, texto } = crearDialogos({ LINEAS, UI, voces: 'voces3.json', retratos: ['evaristo', 'tizon', 'florian', 'tuerca', 'taxista', 'olmedo'] });
