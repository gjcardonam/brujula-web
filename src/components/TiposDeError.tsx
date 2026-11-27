import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpen, ChevronLeft, ChevronRight, BookOpenText, CheckCheck, CircleHelp, ClipboardList, Coffee, Hand, Highlighter, Hourglass,
  Lightbulb, ListX, MessageCircle, PenLine, RefreshCw, Repeat, Ruler, ScanSearch, Search, SkipForward, Table, Target,
  Timer, Wind, type LucideIcon,
} from 'lucide-react'
import { cn } from 'cn'
import { api, mensajeDe } from '@/api/client'
import type { ErroresDelEstudiante } from '@/api/types'
import { Aviso } from '@/components/Aviso'
import { IconoComponente } from '@/components/Componente'
import { EstadoVacio } from '@/components/EstadoVacio'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { pct } from '@/utils/formato'

interface Recomendacion { icono: LucideIcon; titulo: string; texto: string; pasos: string[]; ejemplo: string }

const RECOMENDACIONES: Record<string, { practica: Recomendacion[]; examen: Recomendacion[] }> = {
  'Error cognitivo': {
    practica: [
      { icono: BookOpen, titulo: 'Repasa el tema desde la base', texto: 'Cuando una idea no está clara, practicar más ejercicios no ayuda mucho. Busca la definición o la fórmula del tema, mira un ejemplo resuelto y cópialo paso a paso en tu cuaderno, diciendo en voz baja qué haces en cada paso.', pasos: ['Busca la definición o la fórmula del tema.', 'Mira un ejemplo resuelto completo.', 'Cópialo en tu cuaderno explicando cada paso.'], ejemplo: 'Si fallaste en áreas, repasa primero qué es el área y por qué se mide en unidades cuadradas.' },
      { icono: PenLine, titulo: 'Aprende de cada error', texto: 'Después de fallar, lee la explicación completa de la opción correcta y escribe en una frase qué idea te faltó, por ejemplo: «el área se multiplica, no se suma». Ese cuaderno de errores es lo mejor para repasar antes del examen.', pasos: ['Lee la explicación de la opción correcta.', 'Escribe en una frase la idea que te faltó.', 'Repasa esas frases antes de cada simulacro.'], ejemplo: '«Para pasar de cm² a m² se divide entre 10.000, no entre 100.»' },
      { icono: Repeat, titulo: 'Practica en bloque', texto: 'Elige un componente y haz ejercicios seguidos de ese mismo tema. Cuando aciertes 4 de 5 seguidos, cambia de tema. Así la idea se fija antes de mezclarla con otras.', pasos: ['Elige un solo componente.', 'Haz ejercicios seguidos de ese tema.', 'Cuando aciertes 4 de 5, cambia de tema.'], ejemplo: 'Hoy solo Geometría hasta acertar 4 de 5; mañana Estadística.' },
      { icono: MessageCircle, titulo: 'Explícaselo a alguien', texto: 'Intenta explicarle el tema a un compañero o a alguien de tu casa sin mirar el cuaderno. Si te trabas, ahí está lo que te falta repasar.', pasos: ['Elige un tema que creas que ya entendiste.', 'Explícalo en voz alta sin mirar el cuaderno.', 'Donde te trabes, ahí está lo que debes repasar.'], ejemplo: 'Explícale a alguien cómo se calcula un promedio y por qué a veces engaña.' },
    ],
    examen: [
      { icono: SkipForward, titulo: 'Empieza por lo que sabes', texto: 'En el examen todas las preguntas valen lo mismo. Si una te bloquea más de un par de minutos, márcala, sigue con las que sí sabes y vuelve a ella al final con más calma.', pasos: ['Lee la pregunta una vez con calma.', 'Si en dos minutos no ves el camino, márcala.', 'Sigue con las demás y vuelve al final.'], ejemplo: 'Responder cinco preguntas que sabes vale más que quedarte diez minutos en una.' },
      { icono: ListX, titulo: 'Descarta lo imposible', texto: 'Aunque no sepas el procedimiento, casi siempre puedes descartar opciones que no tienen sentido con los datos: un valor negativo, un porcentaje mayor a 100 o una unidad que no corresponde. Entre dos opciones tienes más probabilidad que entre cuatro.', pasos: ['Lee las cuatro opciones.', 'Tacha las que no tienen sentido con los datos.', 'Decide entre las que quedan.'], ejemplo: 'Si te piden una probabilidad, cualquier opción mayor que 1 está descartada.' },
      { icono: Table, titulo: 'Usa lo que te dan', texto: 'Antes de pensar en fórmulas, mira bien la tabla, la gráfica o el texto. Muchas preguntas del Saber traen ahí el dato o la pista que necesitas.', pasos: ['Mira títulos, ejes y unidades de la tabla o la gráfica.', 'Ubica el dato que se relaciona con la pregunta.', 'Úsalo antes de buscar fórmulas.'], ejemplo: 'En una gráfica de barras, muchas veces la respuesta sale de comparar dos barras.' },
    ],
  },
  'Error de hábito': {
    practica: [
      { icono: ClipboardList, titulo: 'Lleva la cuenta de tus descuidos', texto: 'Cada vez que falles por un descuido, anota cuál fue: un signo, una unidad, un porcentaje mal leído. En una semana vas a ver cuál se te repite, y ese es el que debes revisar siempre.', pasos: ['Cada vez que falles por un descuido, anota qué fue.', 'Al final de la semana, cuenta cuál se repite.', 'Ese es el que vas a revisar siempre.'], ejemplo: '«Signo: 4 veces. Unidades: 2 veces.» Ya sabes qué revisar primero.' },
      { icono: Target, titulo: 'Una revisión fija', texto: 'Crea una costumbre: antes de confirmar cualquier respuesta, vuelve a leer la última línea de la pregunta. Si haces siempre lo mismo, en el examen te sale sin pensarlo.', pasos: ['Antes de confirmar, vuelve a la última línea de la pregunta.', 'Pregúntate: ¿respondí eso?', 'Hazlo en todos los ejercicios, aunque parezcan fáciles.'], ejemplo: 'Te piden el área y calculaste el perímetro: la revisión fija lo detecta a tiempo.' },
      { icono: Coffee, titulo: 'No practiques cansado', texto: 'Los descuidos aumentan con el cansancio. Si empiezas a fallar cosas que sabes, para cinco minutos, toma agua y vuelve. Rinde más practicar 30 minutos concentrado que una hora cansado.', pasos: ['Practica en bloques de 25 a 30 minutos.', 'Si fallas dos cosas que sabes, para.', 'Descansa cinco minutos y vuelve.'], ejemplo: 'Mejor tres bloques cortos en el día que una hora seguida al final de la noche.' },
    ],
    examen: [
      { icono: Highlighter, titulo: 'Subraya qué te piden', texto: 'Antes de resolver, subraya lo que te piden: un total, una diferencia, un porcentaje, el mayor o el menor. Muchos descuidos vienen de responder bien otra pregunta.', pasos: ['Lee la pregunta completa.', 'Subraya lo que piden: total, diferencia, porcentaje.', 'Resuelve con eso a la vista.'], ejemplo: '«¿Cuántos estudiantes NO aprobaron?»: subraya el NO antes de calcular.' },
      { icono: Search, titulo: 'Ojo con las palabras pequeñas', texto: 'Palabras como «no», «excepto», «a lo sumo» o «por lo menos» cambian por completo la respuesta. Cuando las veas, enciérralas para no pasarlas por alto.', pasos: ['Busca «no», «excepto», «a lo sumo» o «por lo menos».', 'Enciérralas.', 'Vuelve a leer la pregunta con ellas en mente.'], ejemplo: '«A lo sumo 3» incluye 0, 1, 2 y 3.' },
      { icono: Ruler, titulo: 'Revisa las unidades', texto: 'Antes de marcar, mira en qué unidades te piden el resultado: centímetros o metros, minutos u horas, número o porcentaje. Varias opciones incorrectas son la respuesta correcta en otra unidad.', pasos: ['Mira en qué unidad viene cada dato.', 'Mira en qué unidad piden la respuesta.', 'Convierte antes de marcar.'], ejemplo: 'Si los datos están en centímetros y la respuesta en metros, divide entre 100.' },
      { icono: CheckCheck, titulo: '¿Tiene sentido?', texto: 'Compara tu resultado con los datos: un precio negativo, una edad de 200 años o un porcentaje de 150 te avisan que algo falló en el camino.', pasos: ['Cuando tengas un resultado, compáralo con los datos.', 'Pregúntate si el tamaño es razonable.', 'Si no lo es, revisa la última operación.'], ejemplo: 'Si un descuento te da un precio mayor que el original, algo falló.' },
    ],
  },
  'Error de ansiedad': {
    practica: [
      { icono: Lightbulb, titulo: 'Corrige la idea equivocada', texto: 'Cuando falles estando seguro, no basta con ver la respuesta correcta. Escribe la regla que creías cierta y, al lado, cómo es en realidad. Así esa idea equivocada no vuelve a aparecer.', pasos: ['Escribe la regla que creías cierta.', 'Al lado, escribe cómo es en realidad.', 'Resuelve otro ejercicio usando la regla correcta.'], ejemplo: 'Creía: «si el lado se duplica, el área se duplica». En realidad: «el área queda cuatro veces más grande».' },
      { icono: CircleHelp, titulo: 'Marca tu confianza con honestidad', texto: 'Marca «Seguro» solo si podrías explicar por qué esa es la respuesta. Si marcas con honestidad, tus estadísticas te muestran lo que de verdad sabes y lo que todavía no.', pasos: ['Antes de marcar «Seguro», piensa si podrías explicarlo.', 'Si dudas, marca «Casi seguro» o «Más o menos».', 'Revisa en tus estadísticas dónde te confías.'], ejemplo: 'Si aciertas solo la mitad de lo que marcas «Seguro», te estás confiando.' },
      { icono: Timer, titulo: 'Haz simulacros', texto: 'Los simulacros te acostumbran a responder con el reloj encima sin precipitarte. Empieza con uno corto de 30 minutos y aumenta el tiempo cuando te sientas cómodo.', pasos: ['Empieza con uno de 30 minutos.', 'Al final, revisa las que fallaste estando seguro.', 'Sube el tiempo cuando te sientas cómodo.'], ejemplo: 'Un simulacro por semana basta para acostumbrarte al reloj.' },
    ],
    examen: [
      { icono: Hand, titulo: 'Frena cuando parezca obvio', texto: 'Si una respuesta te salió en segundos, sospecha un poco. Lee la pregunta otra vez completa antes de marcar: a veces la trampa está en una palabra.', pasos: ['Si respondiste en segundos, detente.', 'Lee la pregunta completa otra vez.', 'Confirma solo si sigue teniendo sentido.'], ejemplo: 'Las preguntas que parecen regaladas a veces tienen una palabra que cambia todo.' },
      { icono: ListX, titulo: 'Descarta con razones', texto: 'Antes de marcar, di por qué cada una de las otras opciones es falsa. Si no puedes descartar alguna, todavía no estás tan seguro como crees.', pasos: ['Mira las otras opciones.', 'Di por qué cada una es falsa.', 'Si no puedes descartar alguna, revisa de nuevo.'], ejemplo: '«La B no puede ser porque da negativo y estamos hablando de distancias.»' },
      { icono: Wind, titulo: 'Respira y sigue', texto: 'Si una pregunta te pone nervioso, respira hondo un par de veces, pasa a la siguiente y vuelve después. Una pregunta difícil no debe dañar las que siguen.', pasos: ['Si te sientes nervioso, respira hondo tres veces.', 'Pasa a la siguiente pregunta.', 'Vuelve a la difícil al final.'], ejemplo: 'Una pregunta difícil al principio no define cómo te va en el resto del examen.' },
    ],
  },
}

const COLORES_DIBUJO_EXAMEN: Record<string, [string, string, string]> = {
  'Error cognitivo': ['#5a45d6', '#1c1559', '#ffd84d'],
  'Error de hábito': ['#13a08f', '#043a35', '#ffb057'],
  'Error de ansiedad': ['#d9791a', '#4f2a03', '#7aa6ff'],
}

const COLORES_DIBUJO: Record<string, [string, string, string]> = {
  'Error cognitivo': ['#a493ff', '#3b2fa8', '#ffd84d'],
  'Error de hábito': ['#5fe0cf', '#0b6b63', '#ffb057'],
  'Error de ansiedad': ['#ffc56b', '#8a4b06', '#7aa6ff'],
}

function Ilustracion({ icono: Icono, colores, examen = false }: { icono: LucideIcon; colores: [string, string, string]; examen?: boolean }) {
  const [claro, oscuro, acento] = colores
  return (
    <div className="relative h-[180px] overflow-hidden" style={{ background: `linear-gradient(140deg, ${claro}, ${oscuro})` }}>
      <svg viewBox="0 0 500 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        {examen ? (
          <g>
            <g transform="translate(34 26) rotate(-8)" opacity="0.9">
              <rect width="96" height="128" rx="8" fill="white" opacity="0.16" />
              {[0, 1, 2, 3, 4].map(f => (
                <g key={f} transform={`translate(14 ${18 + f * 22})`}>
                  {[0, 1, 2, 3].map(c => (
                    <circle key={c} cx={c * 20} cy="0" r="6" fill={c === (f * 3 + 1) % 4 ? acento : 'none'} stroke="white" strokeWidth="2" opacity={c === (f * 3 + 1) % 4 ? 1 : 0.5} />
                  ))}
                </g>
              ))}
            </g>
            <g transform="translate(410 58)">
              <circle r="38" fill="white" opacity="0.14" />
              <circle r="38" fill="none" stroke="white" strokeWidth="3" opacity="0.55" />
              <path d="M0 -24 V0 L16 10" stroke={acento} strokeWidth="4" strokeLinecap="round" fill="none" />
              <rect x="-8" y="-50" width="16" height="8" rx="2" fill="white" opacity="0.55" />
            </g>
            <path d="M330 150 l10 10 l20 -24" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
          </g>
        ) : (
          <g>
            <circle cx="70" cy="40" r="60" fill="white" opacity="0.10" />
            <circle cx="440" cy="160" r="90" fill="white" opacity="0.08" />
            <g transform="translate(36 98) rotate(-6)" opacity="0.85">
              <rect width="110" height="70" rx="6" fill="white" opacity="0.16" />
              {[0, 1, 2, 3].map(n => <path key={n} d={`M12 ${16 + n * 14} H98`} stroke="white" strokeWidth="2" opacity="0.45" />)}
            </g>
            <g transform="translate(372 46) rotate(35)">
              <rect width="70" height="12" rx="3" fill={acento} />
              <path d="M70 0 L84 6 L70 12 Z" fill="white" opacity="0.85" />
              <rect x="-10" width="10" height="12" rx="2" fill="white" opacity="0.6" />
            </g>
            <path d="M150 52 l6 0 m-3 -3 l0 6" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
            <path d="M330 150 q20 -18 40 0 t40 0" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className={cn('grid size-24 place-items-center rounded-[28px] bg-white shadow-[0_14px_30px_-10px_rgb(0_0_0/0.45)]', examen ? 'rotate-3' : '-rotate-6')} style={{ color: oscuro }}>
          <Icono className="size-12" strokeWidth={2.2} aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}

const TIPOS = [
  {
    tipo: 'Error cognitivo', nombre: 'Ideas por aclarar', etiqueta: 'Cognitivo', icono: BookOpenText, significa: 'Te falta entender una idea del tema.', barra: 'bg-violeta-600',
    color: 'var(--color-violeta-600)', fondo: 'bg-violeta-50', borde: 'border-violeta-200', texto: 'text-violeta-700',
    descripcion: 'No venías acertando en ese tema. Lo más probable es que haga falta repasar la teoría.',
    pista: 'Repasa el concepto antes de seguir practicando.',
    consejo: 'Estos errores salen de temas que todavía estás armando. Lee la explicación de los que fallaste y resuelve uno parecido sin mirar la respuesta.',
    pasos: ['Abre el ejercicio en tu historial y lee por qué tu opción no era la correcta.', 'Repasa el tema: la definición, la fórmula o el procedimiento.', 'Resuelve otro ejercicio del mismo componente.'],
  },
  {
    tipo: 'Error de hábito', nombre: 'Lo sabes, pero se te escapan detalles', etiqueta: 'Hábito', icono: ScanSearch, significa: 'Sabes el tema y se te pasó un detalle.', barra: 'bg-teal-600',
    color: 'var(--color-teal-600)', fondo: 'bg-teal-50', borde: 'border-teal-200', texto: 'text-teal-700',
    descripcion: 'Fallaste en un tema en el que venías acertando. Suele ser un signo, una unidad o una pregunta leída muy rápido.',
    pista: 'Lee el enunciado con calma antes de responder.',
    consejo: 'Antes de marcar, vuelve a leer qué te piden y revisa signos, unidades y porcentajes.',
    pasos: ['Identifica qué te piden calcular antes de empezar.', 'Revisa signos, unidades, decimales y porcentajes.', 'Antes de confirmar, mira si el resultado tiene sentido.'],
  },
  {
    tipo: 'Error de ansiedad', nombre: 'Con confianza, pero no salió', etiqueta: 'Ansiedad', icono: Hourglass, significa: 'Estabas seguro y la respuesta era otra.', barra: 'bg-ocre-600',
    color: 'var(--color-ocre-600)', fondo: 'bg-ocre-50', borde: 'border-ocre-200', texto: 'text-ocre-700',
    descripcion: 'Marcaste que estabas seguro y la respuesta era otra. Hay una idea que das por cierta y no lo es.',
    pista: 'Antes de confirmar, explica por qué descartas las otras opciones.',
    consejo: 'Busca en la explicación la idea que dabas por cierta y, antes de confirmar, explica por qué descartas las otras opciones.',
    pasos: ['Abre el ejercicio en tu historial y encuentra el paso donde tu respuesta se separa de la correcta.', 'Antes de confirmar, explica por qué descartas cada una de las otras opciones.', 'Si dudas, márcalo: así se sabe mejor qué repasar.'],
  },
] as const


function CargandoErrores() {
  return <div role="status" className="overflow-hidden rounded-panel bg-superficie lg:grid lg:grid-cols-[320px_1fr]">
    <span className="sr-only">Cargando tus errores</span>
    <div className="flex gap-px bg-hueso lg:flex-col">
      {TIPOS.map(t => (
        <div key={t.tipo} className="flex flex-1 items-center gap-4 px-6 py-6 lg:h-[151px]">
          <Skeleton className="size-12 shrink-0 rounded-full bg-white" />
          <div className="flex-1 space-y-2"><Skeleton className="h-7 w-32 bg-white" /><Skeleton className="h-4 w-24 bg-white" /></div>
        </div>
      ))}
    </div>
    <div className="space-y-6 px-8 py-7">
      <div className="grid gap-6 xl:grid-cols-2">
        {[0, 1].map(c => (
          <div key={c} className="space-y-4">
            <Skeleton className="h-3 w-28" />
            {[0, 1, 2].map(n => <div key={n} className="flex gap-3.5"><Skeleton className="size-10 shrink-0 rounded-control" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-full" /></div></div>)}
          </div>
        ))}
      </div>
    </div>
  </div>
}

export function TiposDeError({ inicial = null }: { inicial?: ErroresDelEstudiante | null }) {
  const [componente, setComponente] = useState('')
  const [datos, setDatos] = useState<ErroresDelEstudiante | null>(inicial)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(inicial === null)
  const usarInicial = useRef(inicial !== null)
  const refBloque = useRef<HTMLDivElement>(null)
  const altoAnterior = useRef(0)
  const [abierta, setAbierta] = useState<{ tipo: string; indice: number } | null>(null)
  const [reintento, setReintento] = useState(0)
  const [elegido, setElegido] = useState<string | null>(null)

  useEffect(() => {
    if (usarInicial.current) { usarInicial.current = false; return }
    altoAnterior.current = refBloque.current?.offsetHeight ?? 0
    const controller = new AbortController()
    setCargando(true)
    setError(null)
    api<ErroresDelEstudiante>(`/estadisticas/errores${componente ? `?componente=${componente}` : ''}`, { signal: controller.signal })
      .then(d => {
        if (controller.signal.aborted) return
        setDatos(d)
      })
      .catch(e => { if (!controller.signal.aborted) setError(mensajeDe(e)) })
      .finally(() => { if (!controller.signal.aborted) setCargando(false) })
    return () => controller.abort()
  }, [componente, reintento])

  const practica = componente ? `/banco?componente=${componente}` : '/banco'
  const clasificados = datos ? datos.totalIncorrectos - datos.sinClasificar : 0
  const nombreComponente = datos?.componentesConIntentos.find(c => String(c.id) === componente)?.nombre

  return <div className="space-y-5">
    <section aria-labelledby="patrones-titulo" className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><h2 id="patrones-titulo" className="text-xl font-bold text-white sm:text-2xl">Tipos de error</h2></div>
        <div role="group" aria-label="Filtrar por componente" className="flex flex-wrap gap-2">
          {[{ id: '', nombre: 'Todos' }, ...(datos?.componentesConIntentos ?? []).map(c => ({ id: String(c.id), nombre: c.nombre }))].map(c => {
            const activo = componente === c.id
            return (
              <button
                key={c.id || 'todos'}
                type="button"
                aria-pressed={activo}
                onClick={() => setComponente(c.id)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition-colors',
                  activo ? 'border-ambar-500 bg-ambar-500 text-marino-800' : 'border-white/25 text-white hover:border-white/60',
                )}
              >
                {c.id && <IconoComponente nombre={c.nombre} className="size-4" />}
                {c.nombre}
              </button>
            )
          })}
        </div>
      </div>

      <div aria-busy={cargando}>
        {cargando && !datos && <CargandoErrores />}
        {!cargando && error && <div className="panel space-y-4 p-6"><Aviso>{error}</Aviso><Button onClick={() => setReintento(n => n + 1)} variant="contorno"><RefreshCw aria-hidden="true" /> Volver a intentar</Button></div>}
        {cargando && datos && <div aria-hidden="true" className="overflow-hidden rounded-panel bg-superficie lg:grid lg:grid-cols-[320px_1fr]" style={{ height: altoAnterior.current || undefined }}><div className="h-full bg-hueso" /></div>}
        {!cargando && !error && datos && <div ref={refBloque}>
          <p role="status" className="sr-only">{datos.totalIncorrectos} respuestas incorrectas{nombreComponente ? ` en ${nombreComponente}` : ''}; {clasificados} clasificadas.</p>
          {datos.totalIncorrectos === 0 ? <EstadoVacio
            titulo={componente ? `No tienes respuestas incorrectas en ${nombreComponente ?? 'este componente'}` : 'Aún no hay suficiente información'}
            descripcion={componente ? 'Aún no hay suficiente información para mostrar tus errores en este componente.' : 'Cuando respondas mal algún ejercicio, aquí vas a ver por qué pudo pasar y qué puedes hacer.'}
            accion={<div className="flex flex-wrap justify-center gap-3"><Button asChild variant="acento"><Link to={practica}>Ir a practicar <ArrowRight aria-hidden="true" /></Link></Button>{componente && <Button variant="contorno" onClick={() => setComponente('')}>Ver todos</Button>}</div>}
          /> : <div className="space-y-5">
            {(() => {
              const ordenados = [...TIPOS].sort((a, b) => (datos.distribucion.find(d => d.tipo === b.tipo)?.cantidad ?? 0) - (datos.distribucion.find(d => d.tipo === a.tipo)?.cantidad ?? 0))
              const masFrecuente = (datos.distribucion.find(d => d.tipo === ordenados[0].tipo)?.cantidad ?? 0) > 0 ? ordenados[0].tipo : null
              const activo = TIPOS.find(t => t.tipo === elegido) ?? ordenados[0]
              return (
                <div className="overflow-hidden rounded-panel bg-superficie shadow-[0_18px_40px_-24px_rgb(0_0_0/0.6)] lg:grid lg:grid-cols-[320px_1fr]">
                  <div role="tablist" aria-label="Tipos de error" className="flex bg-hueso lg:grid lg:grid-rows-3">
                    {ordenados.map(t => {
                      const d = datos.distribucion.find(x => x.tipo === t.tipo)
                      const cantidad = d?.cantidad ?? 0
                      const Icono = t.icono
                      const seleccionado = activo.tipo === t.tipo
                      return (
                        <button
                          key={t.tipo}
                          type="button"
                          role="tab"
                          id={`pestana-${t.etiqueta}`}
                          aria-selected={seleccionado}
                          aria-controls="panel-tipo-error"
                          onClick={() => setElegido(t.tipo)}
                          className={cn(
                            'relative flex flex-1 flex-col items-start gap-2 px-4 py-4 text-left transition-colors sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:gap-4',
                            seleccionado ? 'bg-superficie' : 'text-texto-suave hover:bg-white/50',
                          )}
                        >
                          {seleccionado && <span aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-1 lg:inset-y-0 lg:right-auto lg:h-auto lg:w-1.5', t.barra)} />}
                          <span className={cn('grid size-10 shrink-0 place-items-center rounded-full sm:size-12', seleccionado ? cn(t.fondo, t.texto) : 'bg-superficie')}>
                            <Icono className="size-5 sm:size-6" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className={cn('block font-titular text-xl leading-none font-bold sm:text-[28px]', seleccionado ? t.texto : 'text-marino-800/70')}>{t.etiqueta}</span>
                            <span className="mt-1.5 block text-xs text-texto-suave sm:text-sm">{cantidad} {cantidad === 1 ? 'vez' : 'veces'} · {pct(d?.porcentaje ?? 0)}</span>
                            {masFrecuente === t.tipo && (
                              <span className={cn('mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold', t.fondo, t.texto)}>El que más te pasa</span>
                            )}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="grid">
                    {ordenados.map(t => {
                      const visible = activo.tipo === t.tipo
                      return (
                        <div
                          key={t.tipo}
                          id={visible ? 'panel-tipo-error' : undefined}
                          role="tabpanel"
                          aria-labelledby={`pestana-${t.etiqueta}`}
                          aria-hidden={!visible}
                          className={cn('flex flex-col [grid-area:1/1]', !visible && 'invisible')}
                        >
                          <div className="grid flex-1 content-start gap-7 px-6 py-7 sm:px-8 xl:grid-cols-2">
                            {([['practica', 'Cuando practicas'], ['examen', 'En el examen']] as const).map(([clave, nombre]) => (
                              <section key={clave}>
                                <h4 className={cn('mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold tracking-[0.08em] uppercase', clave === 'examen' ? cn(t.barra, 'text-white') : cn(t.fondo, t.texto))}>{nombre}</h4>
                                <ul className="space-y-2.5">
                                  {RECOMENDACIONES[t.tipo][clave].map(r => {
                                    const IconoR = r.icono
                                    return (
                                      <li key={r.titulo}>
                                        <button
                                          type="button"
                                          onClick={() => setAbierta({ tipo: t.tipo, indice: (clave === 'practica' ? 0 : RECOMENDACIONES[t.tipo].practica.length) + RECOMENDACIONES[t.tipo][clave].indexOf(r) })}
                                          className="group relative flex w-full items-center gap-3.5 overflow-hidden rounded-control-lg border-2 border-borde bg-superficie p-2 pr-3 text-left transition-[transform,border-color,box-shadow] hover:-translate-y-0.5 hover:border-marino-200 hover:shadow-[0_6px_14px_-8px_rgb(0_0_0/0.25)]"
                                        >
                                          <span className={cn('grid size-10 shrink-0 place-items-center rounded-control', clave === 'examen' ? cn(t.barra, 'text-white') : cn(t.fondo, t.texto))}><IconoR className="size-5" aria-hidden="true" /></span>
                                          <span className="flex-1 text-base font-bold text-marino-800">{r.titulo}</span>
                                          <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold', clave === 'examen' ? cn(t.barra, 'text-white') : cn(t.fondo, t.texto))}>
                                            Ver más
                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                                          </span>
                                        </button>
                                      </li>
                                    )
                                  })}
                                </ul>
                              </section>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })()}
            {datos.sinClasificar > 0 && <Aviso tono="informacion">{datos.sinClasificar === 1 ? '1 respuesta incorrecta es de antes de que la plataforma clasificara los errores, por eso no entra en los porcentajes.' : `${datos.sinClasificar} respuestas incorrectas son de antes de que la plataforma clasificara los errores, por eso no entran en los porcentajes.`} Puedes verlas en tu <Link to="/historial">historial</Link>.</Aviso>}
          </div>}
        </div>}
      </div>
    </section>

    <Dialog open={abierta !== null} onOpenChange={v => { if (!v) setAbierta(null) }}>
      <DialogContent className="gap-0 p-0 sm:max-w-[500px] sm:p-0 [&>[data-slot=dialog-close]]:text-white">
        {abierta && (() => {
          const t = TIPOS.find(x => x.tipo === abierta.tipo) ?? TIPOS[0]
          const todas = [...RECOMENDACIONES[t.tipo].practica, ...RECOMENDACIONES[t.tipo].examen]
          const total = todas.length
          const indice = ((abierta.indice % total) + total) % total
          const r = todas[indice]
          const enExamen = indice >= RECOMENDACIONES[t.tipo].practica.length
          const momento = enExamen ? 'En el examen' : 'Cuando practicas'
          const ir = (paso: number) => setAbierta({ tipo: t.tipo, indice: (indice + paso + total) % total })
          const flecha = (paso: number, clase: string) => (
            <button
              key={paso}
              type="button"
              onClick={() => ir(paso)}
              aria-label={paso < 0 ? 'Recomendación anterior' : 'Recomendación siguiente'}
              className={cn('grid size-12 place-items-center rounded-full bg-white text-marino-800 shadow-[0_8px_20px_-6px_rgb(0_0_0/0.6)] transition-transform hover:scale-105 active:scale-95', clase)}
            >
              {paso < 0 ? <ChevronLeft className="size-7" aria-hidden="true" /> : <ChevronRight className="size-7" aria-hidden="true" />}
            </button>
          )
          return <div
            className="max-h-[92dvh] overflow-y-auto rounded-[inherit] bg-superficie sm:h-[680px] sm:max-h-none sm:overflow-hidden"
            onKeyDown={e => {
              if (e.key === 'ArrowRight') { e.preventDefault(); ir(1) }
              if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1) }
            }}
          >
            <div className="relative">
              <Ilustracion icono={r.icono} examen={enExamen} colores={(enExamen ? COLORES_DIBUJO_EXAMEN : COLORES_DIBUJO)[t.tipo]} />
            </div>
            {flecha(-1, 'absolute top-1/2 -left-16 hidden -translate-y-1/2 sm:grid')}
            {flecha(1, 'absolute top-1/2 -right-16 hidden -translate-y-1/2 sm:grid')}
            <div className="flex items-center justify-center gap-3 pt-3">
              {flecha(-1, 'size-9 sm:hidden')}
              <div className="flex gap-1.5" aria-hidden="true">
                {todas.map((x, n) => (
                  <span key={x.titulo} className={cn('h-2 rounded-full transition-all', n === indice ? cn('w-5', t.barra) : 'w-2 bg-borde-fuerte')} />
                ))}
              </div>
              {flecha(1, 'size-9 sm:hidden')}
            </div>
            <div className="space-y-5 px-6 pt-3 pb-6 sm:px-7">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase">
                  <span className={cn('rounded-full px-2.5 py-1', enExamen ? cn(t.barra, 'text-white') : cn(t.fondo, t.texto))}>{momento}</span>
                  <span className="text-texto-suave">{t.etiqueta} · {indice + 1} de {total}</span>
                </p>
                <DialogTitle className="mt-2 text-2xl">{r.titulo}</DialogTitle>
                <DialogDescription className="mt-2 text-base leading-relaxed text-marino-800">{r.texto}</DialogDescription>
              </div>
              <div>
                <p className="text-sm font-bold text-marino-800">Cómo hacerlo</p>
                <ol className="mt-2.5 space-y-2.5">
                  {r.pasos.map((paso, n) => (
                    <li key={paso} className="flex items-start gap-3 text-sm leading-relaxed text-marino-800">
                      <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold', enExamen ? cn(t.barra, 'text-white') : cn('border-2 bg-superficie', t.borde, t.texto))}>{n + 1}</span>
                      <span className="pt-0.5">{paso}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className={cn('flex items-start gap-3 rounded-control-lg px-4 py-3.5', t.fondo)}>
                <Lightbulb className={cn('mt-0.5 size-5 shrink-0', t.texto)} aria-hidden="true" />
                <p className="text-sm leading-relaxed text-marino-800"><span className="font-bold">Por ejemplo: </span>{r.ejemplo}</p>
              </div>
            </div>
          </div>
        })()}
      </DialogContent>
    </Dialog>
  </div>
}
