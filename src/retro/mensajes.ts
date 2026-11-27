// Textos de la retroalimentación por tipo de error.
// {componente} y {confianza} se reemplazan con los datos del ejercicio y del intento.

export type TipoDeError = 'Error cognitivo' | 'Error de hábito' | 'Error de ansiedad'

interface Textos {
  normales: string[]
  seguidos: string[]
  anecdotas: string[]
}

export const POR_TIPO: Record<TipoDeError, Textos> = {
  'Error cognitivo': {
    normales: [
      'Revisa la explicación con calma y fíjate en qué paso tu opción se separa de la correcta.',
      'Esta confusión es muy común en {componente}. Lee la explicación y prueba con otro parecido.',
      'Compara tu opción con la correcta: ¿qué hiciste distinto?',
      'Lee el porqué antes de seguir. Si lo entiendes ahora, te sirve para varias preguntas.',
      'Te faltó una idea para resolverla. Está en la explicación.',
      'Antes de pasar al siguiente, intenta decir con tus palabras por qué la correcta es la correcta.',
      'Tu opción tenía sentido, pero aquí no aplica. La explicación te dice por qué.',
      'Anota la regla que te confundió y repásala. Así no se te vuelve a escapar.',
      'Vale la pena repasar este tema de {componente}. Después de leer la explicación, prueba con otro.',
      'Equivocarse aquí está bien, para eso es la práctica. Lee el porqué y sigue.',
    ],
    seguidos: [
      'Llevas varios seguidos en {componente} que no salen. Lee esta explicación con calma, puede que ahí esté lo que te falta.',
      '{componente} te está costando hoy. Repasa el tema un momento antes de seguir.',
    ],
    anecdotas: [
      'Un error muy común: pensar que si el lado de un cuadrado se duplica, el área también. En realidad queda cuatro veces más grande.',
      'A muchos les pasa que usan el promedio cuando hay un dato muy grande que lo sube. En esos casos la mediana describe mejor los datos.',
    ],
  },
  'Error de hábito': {
    normales: [
      'Este tema lo manejas. Seguro se te pasó un detalle: un signo, una unidad o un "no" en la pregunta.',
      'Vuelve a leer qué te preguntan. A veces uno termina respondiendo otra cosa.',
      'Antes de confirmar, revisa signos y unidades. Son pocos segundos.',
      'En el Saber, un descuido cuenta igual que no saber. Revisa antes de marcar.',
      'En el siguiente, lee la pregunta hasta el final antes de mirar las opciones.',
      'Fue un descuido. Mira el enunciado otra vez y lo vas a encontrar.',
      'Ojo con palabras como "excepto", "a lo sumo" o "por lo menos". Cambian la respuesta.',
      'Ya sabes cómo se hace. Solo te falta ir un poco más despacio.',
      'Revisa la última operación. Muchas veces el error está ahí.',
      'Si te sobra tiempo, úsalo para revisar. Los descuidos se ven en la segunda lectura.',
    ],
    seguidos: [
      'Van varios descuidos seguidos. Si llevas rato practicando, descansa unos minutos.',
      'En los próximos ejercicios, lee la pregunta dos veces antes de responder.',
    ],
    anecdotas: [
      'Un descuido muy común: leer "mayor" donde dice "menor". Subrayar esa palabra ayuda.',
      'A muchos les pasa que hacen todo bien y al final olvidan pasar de centímetros a metros. Revisa las unidades al terminar.',
    ],
  },
  'Error de ansiedad': {
    normales: [
      'Estabas seguro y no salió. Estos errores se corrigen rápido porque sorprenden. Lee la explicación.',
      'Cuando una respuesta sale muy rápido, vale la pena revisarla una vez más.',
      'Mira en qué paso tu razonamiento se fue por otro lado.',
      'Si dudas, márcalo. Así tus estadísticas muestran mejor qué repasar.',
      'Una respuesta no define cómo te va a ir. Revisa la explicación y sigue.',
      'Si una pregunta se ve demasiado fácil, léela otra vez. A veces tiene una trampa.',
      'Antes de confirmar, pregúntate por qué descartaste las otras opciones.',
      'Lee la explicación con calma. Con una idea clara para el siguiente es suficiente.',
      'Confiar en ti está bien. Solo agrega una última revisión antes de confirmar.',
      'Tómate unos segundos más en el próximo, sobre todo si te parece obvio.',
    ],
    seguidos: [
      'Ya van varias en {componente} que parecían claras y no salieron. Puede que haya una idea que das por segura y no lo es. Lee despacio la explicación.',
      'En el próximo, antes de confirmar, explica en una frase por qué esa es la respuesta.',
    ],
    anecdotas: [
      'Pasa mucho en los simulacros: responder las primeras preguntas muy rápido y fallar varias. Revisar la última operación ayuda.',
      'Un truco que sirve: cuando una pregunta se ve muy fácil, cuenta hasta cinco antes de marcar.',
    ],
  },
}

export const AL_ACERTAR = {
  confianzaBaja: [
    'Acertaste aunque dudabas. Lee la explicación para estar seguro la próxima vez.',
    'Bien. Sabes más de {componente} de lo que crees.',
    'Correcto. Revisa el porqué para quitarte la duda.',
  ],
  confianzaMedia: [
    'Bien resuelto.',
    'Correcto. Sigue así.',
  ],
  confianzaAlta: [
    'Bien, lo tenías claro.',
    'Correcto. Vamos con el siguiente.',
    'Muy bien.',
    'Así es.',
  ],
  despuesDeUnError: [
    'Esta sí salió.',
    'Bien, ahora sí.',
    'Correcto. Ya le estás cogiendo el tiro.',
  ],
}

export const MOMENTOS = {
  primerEjercicio: 'Aquí no hay reloj. Si fallas, verás por qué y qué repasar.',
  pausa: 'Llevas un buen rato practicando. Descansa cinco minutos y sigue.',
  regreso: 'Qué bueno verte otra vez. Empieza con uno de {componente}.',
}

export function esTipoConTarjeta(tipo: string | null): tipo is TipoDeError {
  return tipo !== null && tipo in POR_TIPO
}

export function rellenar(texto: string, datos: { componente: string; confianza: number }) {
  return texto.split('{componente}').join(datos.componente).split('{confianza}').join(String(datos.confianza))
}
