import { LINEAS, UI } from './textos.js';
import { crearDialogos } from '../dialogos.js';
// Para sumar voces: ver docs/VOCES_4.md. arte/capitulo4/voces4.py las prepara y anota cuáles hay en voces4.json. Los retratos están en public/retratos/<quien>.webp.
export const { apertura, callar, decir, hablante, opciones, saltar, texto } = crearDialogos({ LINEAS, UI, voces: 'voces4.json', retratos: ['evaristo', 'tizon', 'domino', 'eva', 'alma', 'copal'] });
