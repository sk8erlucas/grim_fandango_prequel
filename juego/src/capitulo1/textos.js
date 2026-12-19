// Todos los textos del capítulo, por id. Para traducir: agregar `en` al lado de `es`. Si falta un idioma se usa el español.
// El id de cada línea es también el nombre de su archivo de voz (ver dialogos.js).
export const LINEAS = {
  ev_inicio: { quien: 'evaristo', es: 'Me llovió encima. Adentro de un edificio. Y ahora resulta que el formulario tiene que estar seco.' },
  ev_inicio2: { quien: 'evaristo', es: 'Algo tibio tiene que haber en este pasillo.' },
  ev_reglamento: { quien: 'evaristo', es: 'Reglamento interno. Artículo 12: «Todo útil sin uso en cuarenta años es basura». No voy a tomármelo como algo personal.' },
  ev_archivador_antes: { quien: 'evaristo', es: 'Los cajones están ordenados por excusa. Todavía no necesito ninguna.' },
  ev_rejilla1: { quien: 'evaristo', es: 'Aire caliente. Un minuto acá y queda como nuevo.' },
  ev_rejilla2: { quien: 'evaristo', es: 'No. No, no, no. ¡Devolvémelo!' },
  ev_rejilla_despues: { quien: 'evaristo', es: 'Este edificio come papel. Con razón está tan gordo.' },
  ev_archivador: { quien: 'evaristo', es: '«Se lo comió el perro»... «Nunca me llegó»... Acá está: «Se lo tragó el edificio».' },
  ev_duplicado: { quien: 'evaristo', es: 'Un duplicado rosa. Seco, en blanco y con olor a otra persona.' },
  ev_archivador_vacio: { quien: 'evaristo', es: 'Ya tengo mi duplicado. No quiero abusar de las excusas.' },
  ti_papel: { quien: 'tizon', es: '¡Uy! ¡La caldera me escribió una carta!' },
  ti_recoger: { quien: 'tizon', es: '«Este documento no puede ser destruido, solo demorado». Qué romántica.' },
  ti_fuga_antes: { quien: 'tizon', es: 'Pierde aceite, pobrecita. Necesito algo que no se queme.' },
  ti_banco: { quien: 'tizon', es: 'Trapos. Probé tapar la fuga con uno y ahora tengo un trapo menos.' },
  ti_tostadora: { quien: 'tizon', es: 'Tostada de carbón, vuelta y vuelta. La paciencia es el ingrediente secreto.' },
  ti_tapar: { quien: 'tizon', es: 'Ni se quema, ni se rompe, ni se entiende. ¡Qué papel!' },
  ti_fuga_despues: { quien: 'tizon', es: 'Sequita. Ahora falta que cante.' },
};
export const UI = {
  titulo: { es: 'El sótano y la ventanilla' },
  teclas: { es: 'WASD o flechas: caminar · Shift: correr · E: usar · Espacio: saltar texto · M: música' },
  tab: { es: 'Tab: cambiar de personaje' },
  aviso: { es: 'Algo pasó del otro lado (Tab)' },
  llevas: { es: 'Llevás' }, nada: { es: 'nada' },
  evaristo: { es: 'Evaristo' }, tizon: { es: 'Tizón' },
  formulario: { es: 'formulario mojado' }, duplicado: { es: 'duplicado rosa' },
  rejilla: { es: 'Rejilla tibia' }, archivador: { es: 'Archivador de excusas' }, reglamento: { es: 'Reglamento' },
  papel: { es: 'Papel misterioso' }, fuga: { es: 'Fuga de aceite' }, banco: { es: 'Banco de trabajo' }, tostadora: { es: 'Tostadora de carbón' },
};
