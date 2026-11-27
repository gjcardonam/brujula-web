import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpen, ChevronDown, BookOpenText, CheckCheck, CircleHelp, ClipboardList, Coffee, Hand, Highlighter, Hourglass,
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
import { Skeleton } from '@/components/ui/skeleton'
import { pct } from '@/utils/formato'

interface Recomendacion { icono: LucideIcon; titulo: string; texto: string }

const RECOMENDACIONES: Record<string, { practica: Recomendacion[]; examen: Recomendacion[] }> = {
  'Error cognitivo': {
    practica: [
      { icono: BookOpen, titulo: 'Repasa el tema desde la base', texto: 'Cuando una idea no está clara, practicar más ejercicios no ayuda mucho. Busca la definición o la fórmula del tema, mira un ejemplo resuelto y cópialo paso a paso en tu cuaderno, diciendo en voz baja qué haces en cada paso.' },
      { icono: PenLine, titulo: 'Aprende de cada error', texto: 'Después de fallar, lee la explicación completa de la opción correcta y escribe en una frase qué idea te faltó, por ejemplo: «el área se multiplica, no se suma». Ese cuaderno de errores es lo mejor para repasar antes del examen.' },
      { icono: Repeat, titulo: 'Practica en bloque', texto: 'Elige un componente y haz ejercicios seguidos de ese mismo tema. Cuando aciertes 4 de 5 seguidos, cambia de tema. Así la idea se fija antes de mezclarla con otras.' },
      { icono: MessageCircle, titulo: 'Explícaselo a alguien', texto: 'Intenta explicarle el tema a un compañero o a alguien de tu casa sin mirar el cuaderno. Si te trabas, ahí está lo que te falta repasar.' },
    ],
    examen: [
      { icono: SkipForward, titulo: 'Empieza por lo que sabes', texto: 'En el examen todas las preguntas valen lo mismo. Si una te bloquea más de un par de minutos, márcala, sigue con las que sí sabes y vuelve a ella al final con más calma.' },
      { icono: ListX, titulo: 'Descarta lo imposible', texto: 'Aunque no sepas el procedimiento, casi siempre puedes descartar opciones que no tienen sentido con los datos: un valor negativo, un porcentaje mayor a 100 o una unidad que no corresponde. Entre dos opciones tienes más probabilidad que entre cuatro.' },
      { icono: Table, titulo: 'Usa lo que te dan', texto: 'Antes de pensar en fórmulas, mira bien la tabla, la gráfica o el texto. Muchas preguntas del Saber traen ahí el dato o la pista que necesitas.' },
    ],
  },
  'Error de hábito': {
    practica: [
      { icono: ClipboardList, titulo: 'Lleva la cuenta de tus descuidos', texto: 'Cada vez que falles por un descuido, anota cuál fue: un signo, una unidad, un porcentaje mal leído. En una semana vas a ver cuál se te repite, y ese es el que debes revisar siempre.' },
      { icono: Target, titulo: 'Una revisión fija', texto: 'Crea una costumbre: antes de confirmar cualquier respuesta, vuelve a leer la última línea de la pregunta. Si haces siempre lo mismo, en el examen te sale sin pensarlo.' },
      { icono: Coffee, titulo: 'No practiques cansado', texto: 'Los descuidos aumentan con el cansancio. Si empiezas a fallar cosas que sabes, para cinco minutos, toma agua y vuelve. Rinde más practicar 30 minutos concentrado que una hora cansado.' },
    ],
    examen: [
      { icono: Highlighter, titulo: 'Subraya qué te piden', texto: 'Antes de resolver, subraya lo que te piden: un total, una diferencia, un porcentaje, el mayor o el menor. Muchos descuidos vienen de responder bien otra pregunta.' },
      { icono: Search, titulo: 'Ojo con las palabras pequeñas', texto: 'Palabras como «no», «excepto», «a lo sumo» o «por lo menos» cambian por completo la respuesta. Cuando las veas, enciérralas para no pasarlas por alto.' },
      { icono: Ruler, titulo: 'Revisa las unidades', texto: 'Antes de marcar, mira en qué unidades te piden el resultado: centímetros o metros, minutos u horas, número o porcentaje. Varias opciones incorrectas son la respuesta correcta en otra unidad.' },
      { icono: CheckCheck, titulo: '¿Tiene sentido?', texto: 'Compara tu resultado con los datos: un precio negativo, una edad de 200 años o un porcentaje de 150 te avisan que algo falló en el camino.' },
    ],
  },
  'Error de ansiedad': {
    practica: [
      { icono: Lightbulb, titulo: 'Corrige la idea equivocada', texto: 'Cuando falles estando seguro, no basta con ver la respuesta correcta. Escribe la regla que creías cierta y, al lado, cómo es en realidad. Así esa idea equivocada no vuelve a aparecer.' },
      { icono: CircleHelp, titulo: 'Marca tu confianza con honestidad', texto: 'Marca «Seguro» solo si podrías explicar por qué esa es la respuesta. Si marcas con honestidad, tus estadísticas te muestran lo que de verdad sabes y lo que todavía no.' },
      { icono: Timer, titulo: 'Haz simulacros', texto: 'Los simulacros te acostumbran a responder con el reloj encima sin precipitarte. Empieza con uno corto de 30 minutos y aumenta el tiempo cuando te sientas cómodo.' },
    ],
    examen: [
      { icono: Hand, titulo: 'Frena cuando parezca obvio', texto: 'Si una respuesta te salió en segundos, sospecha un poco. Lee la pregunta otra vez completa antes de marcar: a veces la trampa está en una palabra.' },
      { icono: ListX, titulo: 'Descarta con razones', texto: 'Antes de marcar, di por qué cada una de las otras opciones es falsa. Si no puedes descartar alguna, todavía no estás tan seguro como crees.' },
      { icono: Wind, titulo: 'Respira y sigue', texto: 'Si una pregunta te pone nervioso, respira hondo un par de veces, pasa a la siguiente y vuelve después. Una pregunta difícil no debe dañar las que siguen.' },
    ],
  },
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
  const [abiertas, setAbiertas] = useState<Record<string, string | null>>({})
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
                          <span className={cn('grid size-10 shrink-0 place-items-center rounded-full sm:size-12', seleccionado ? cn(t.fondo, t.texto) : 'bg-white/70')}>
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
                                <h4 className={cn('mb-3 text-xs font-bold tracking-[0.08em] uppercase', t.texto)}>{nombre}</h4>
                                <ul className="space-y-1.5">
                                  {RECOMENDACIONES[t.tipo][clave].map(r => {
                                    const IconoR = r.icono
                                    const llave = `${t.tipo}-${r.titulo}`
                                    const abierta = abiertas[t.tipo] === llave
                                    return (
                                      <li key={r.titulo} className={cn('rounded-control-lg border-2 transition-colors', abierta ? t.borde : 'border-transparent')}>
                                        <button
                                          type="button"
                                          aria-expanded={abierta}
                                          onClick={() => setAbiertas(a => ({ ...a, [t.tipo]: abierta ? null : llave }))}
                                          className="flex w-full items-center gap-3.5 rounded-control-lg p-1.5 text-left transition-colors hover:bg-hueso/70"
                                        >
                                          <span className={cn('grid size-10 shrink-0 place-items-center rounded-control', t.fondo, t.texto)}><IconoR className="size-5" aria-hidden="true" /></span>
                                          <span className="flex-1 text-base font-bold text-marino-800">{r.titulo}</span>
                                          <ChevronDown className={cn('size-4 shrink-0 text-texto-suave transition-transform', abierta && 'rotate-180')} aria-hidden="true" />
                                        </button>
                                        {abierta && <p className="animate-entrar px-3 pt-1 pb-3 pl-[62px] text-sm leading-relaxed text-texto-suave">{r.texto}</p>}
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

  </div>
}
