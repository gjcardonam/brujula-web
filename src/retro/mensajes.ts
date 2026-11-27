// Mensajes de la retroalimentación. Cada mensaje de error tiene dos partes:
// qué pasó (según el tipo de error) y qué hacer (según el tipo y la competencia de la pregunta).
// {componente} se reemplaza con el componente del ejercicio.

export type TipoDeError = 'Error cognitivo' | 'Error de hábito' | 'Error de ansiedad'

export type Competencia = 'Interpretación y representación' | 'Formulación y ejecución' | 'Argumentación'

interface Textos {
  quePaso: string[]
  queHacer: Record<Competencia, string[]>
  seguidos: string
}

export const POR_TIPO: Record<TipoDeError, Textos> = {
  'Error cognitivo': {
    quePaso: [
      'Todavía no tienes suficientes aciertos en este tema. Lo más probable es que falte entender una idea.',
      'Este error viene de una idea que aún no tienes clara.',
    ],
    queHacer: {
      'Interpretación y representación': [
        'Lee en la explicación qué dato de la tabla o gráfica había que usar y por qué.',
        'Antes de leer valores, mira qué representa cada eje, columna o color.',
      ],
      'Formulación y ejecución': [
        'Mira en la explicación cuál era el procedimiento y en qué paso se separa del tuyo.',
        'Anota la fórmula o regla que se usaba aquí y resuelve otro sin mirar.',
      ],
      'Argumentación': [
        'Lee por qué la opción correcta es cierta y en qué falla cada una de las otras.',
      ],
    },
    seguidos: 'Van varios seguidos en {componente} que no salen. Repasa el tema antes de seguir.',
  },
  'Error de hábito': {
    quePaso: [
      'Venías acertando preguntas como esta. Seguro se te pasó un detalle.',
      'Este tema lo vienes respondiendo bien. Fue un descuido.',
    ],
    queHacer: {
      'Interpretación y representación': [
        'Vuelve a la gráfica o tabla y revisa la escala, las unidades y de dónde sacaste el dato.',
        'Fíjate si te piden un total, una diferencia o un porcentaje.',
      ],
      'Formulación y ejecución': [
        'Revisa signos, unidades y la última operación.',
        'Antes de marcar, mira si el resultado tiene sentido con los datos.',
      ],
      'Argumentación': [
        'Lee la pregunta otra vez buscando palabras como «no», «siempre», «solo» o «excepto».',
      ],
    },
    seguidos: 'Van varios descuidos seguidos. Puede ser cansancio: descansa cinco minutos.',
  },
  'Error de ansiedad': {
    quePaso: [
      'Marcaste que estabas seguro y la respuesta era otra. Hay una idea que das por cierta y no lo es.',
      'Estabas seguro de esta. Encuentra exactamente dónde está el error: es de los que más se recuerdan.',
    ],
    queHacer: {
      'Interpretación y representación': [
        'Compara el dato que leíste con el que usa la explicación.',
      ],
      'Formulación y ejecución': [
        'Compara tu procedimiento paso por paso con el de la explicación hasta ver dónde cambia.',
      ],
      'Argumentación': [
        'Antes de confirmar, di por qué las otras opciones son falsas. Si no puedes, todavía no estás seguro.',
      ],
    },
    seguidos: 'Van varias en {componente} que dabas por seguras y no salieron. Baja la velocidad y revisa antes de confirmar.',
  },
}

export const AL_ACERTAR = {
  dudando: 'Acertaste, pero no estabas seguro. Lee la explicación para que la próxima vez lo sepas.',
  seguro: 'Correcto.',
  despuesDeUnError: 'Esta sí salió.',
}

export const MOMENTOS = {
  primerEjercicio: 'Marca con sinceridad qué tan seguro estás. Con eso se sabe si un error fue por una idea que falta, por un descuido o por confiarte.',
  pausa: 'Llevas un buen rato practicando. Descansa cinco minutos y sigue.',
  regreso: 'Qué bueno verte otra vez. Empieza con uno de {componente}.',
}

export function esTipoConTarjeta(tipo: string | null): tipo is TipoDeError {
  return tipo !== null && tipo in POR_TIPO
}

export function consejosPara(tipo: TipoDeError, competencia: string): string[] {
  const porCompetencia = POR_TIPO[tipo].queHacer
  return porCompetencia[competencia as Competencia] ?? Object.values(porCompetencia).flat()
}

export function rellenar(texto: string, datos: { componente: string }) {
  return texto.split('{componente}').join(datos.componente)
}

/** Mensaje fijo para revisar un error después (resultado del simulacro): siempre el mismo para el mismo intento. */
export function mensajeFijo(tipo: TipoDeError, competencia: string, componente: string, semilla: number): string {
  const quePaso = POR_TIPO[tipo].quePaso
  const consejos = consejosPara(tipo, competencia)
  return rellenar(`${quePaso[semilla % quePaso.length]} ${consejos[semilla % consejos.length]}`, { componente })
}
