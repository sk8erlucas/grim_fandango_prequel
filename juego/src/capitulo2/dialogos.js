import { LINEAS, UI } from './textos.js';
import { crearDialogos } from '../dialogos.js';
// Para sumar voces: ver docs/VOCES_2.md. arte/capitulo2/voces2.py las prepara y anota cuáles hay en voces2.json. Los retratos están en public/retratos/<quien>.webp.
export const { apertura, callar, decir, hablante, opciones, pausarEn, saltar, texto } = crearDialogos({ LINEAS, UI, voces: 'voces2.json', retratos: ['evaristo', 'tizon', 'domino', 'tacio', 'remedios', 'cuna', 'callado', 'copal'] });
