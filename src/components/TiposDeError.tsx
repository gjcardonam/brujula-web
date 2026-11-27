import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpen, BookOpenText, CheckCheck, CircleHelp, ClipboardList, Coffee, Hand, Highlighter, Hourglass,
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
      { icono: BookOpen, titulo: 'Repasa el tema desde la base', texto: 'Busca la definición o la fórmula y copia en tu cuaderno un ejemplo resuelto paso a paso.' },
      { icono: PenLine, titulo: 'Aprende de cada error', texto: 'Lee la explicación de la opción correcta y anota en una frase qué idea te faltó.' },
      { icono: Repeat, titulo: 'Practica en bloque', texto: 'Haz ejercicios seguidos del mismo componente hasta acertar 4 de 5.' },
      { icono: MessageCircle, titulo: 'Explícaselo a alguien', texto: 'Si puedes explicar el tema en voz alta sin mirar, ya lo entendiste.' },
    ],
    examen: [
      { icono: SkipForward, titulo: 'Empieza por lo que sabes', texto: 'Si una pregunta te bloquea, déjala para el final y sigue con las demás.' },
      { icono: ListX, titulo: 'Descarta lo imposible', texto: 'Elimina las opciones que no cumplen los datos; así aumentas la probabilidad de acertar.' },
      { icono: Table, titulo: 'Usa lo que te dan', texto: 'Muchas veces la tabla, la gráfica o el texto traen el dato que necesitas.' },
    ],
  },
  'Error de hábito': {
    practica: [
      { icono: ClipboardList, titulo: 'Lleva la cuenta de tus descuidos', texto: 'Anota cada error por descuido: signo, unidad, porcentaje. Vas a ver cuál se repite.' },
      { icono: Target, titulo: 'Una revisión fija', texto: 'Antes de confirmar cada ejercicio, revisa siempre lo mismo: qué te están preguntando.' },
      { icono: Coffee, titulo: 'No practiques cansado', texto: 'Si empiezas a fallar cosas que sabes, descansa cinco minutos y vuelve.' },
    ],
    examen: [
      { icono: Highlighter, titulo: 'Subraya qué te piden', texto: 'Marca la palabra clave: total, diferencia, porcentaje, mayor o menor.' },
      { icono: Search, titulo: 'Ojo con las palabras pequeñas', texto: '«No», «excepto», «a lo sumo» y «por lo menos» cambian la respuesta.' },
      { icono: Ruler, titulo: 'Revisa las unidades', texto: 'Mira si tu resultado está en las unidades que piden: cm, m, minutos o %.' },
      { icono: CheckCheck, titulo: '¿Tiene sentido?', texto: 'Un precio negativo o un 150 % te avisan que algo falló. Compara con los datos.' },
    ],
  },
  'Error de ansiedad': {
    practica: [
      { icono: Lightbulb, titulo: 'Corrige la idea equivocada', texto: 'Cuando falles estando seguro, escribe la regla que creías cierta y cómo es en realidad.' },
      { icono: CircleHelp, titulo: 'Marca tu confianza con honestidad', texto: 'Usa «Seguro» solo si podrías explicar por qué. Así tus estadísticas muestran lo que de verdad sabes.' },
      { icono: Timer, titulo: 'Haz simulacros', texto: 'Responder con tiempo te acostumbra a decidir sin precipitarte.' },
    ],
    examen: [
      { icono: Hand, titulo: 'Frena cuando parezca obvio', texto: 'Si la respuesta te salió en segundos, léela una vez más antes de marcar.' },
      { icono: ListX, titulo: 'Descarta con razones', texto: 'Antes de marcar, di por qué cada una de las otras opciones es falsa.' },
      { icono: Wind, titulo: 'Respira y sigue', texto: 'Si una pregunta te pone nervioso, respira hondo, pasa a la siguiente y vuelve después.' },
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
      <div className="flex items-center gap-3"><Skeleton className="size-12 rounded-full" /><div className="space-y-2"><Skeleton className="h-8 w-40" /><Skeleton className="h-4 w-72" /></div></div>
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

export function TiposDeError() {
  const [componente, setComponente] = useState('')
  const [datos, setDatos] = useState<ErroresDelEstudiante | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)
  const [reintento, setReintento] = useState(0)
  const [elegido, setElegido] = useState<string | null>(null)

  useEffect(() => {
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
        <div><h2 id="patrones-titulo" className="text-xl font-bold text-white sm:text-2xl">Tipos de error</h2><p className="mt-1 text-sm text-sobre-fondo-suave">Cómo se reparten tus respuestas incorrectas.</p></div>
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
        {!error && datos && <div className={cn('transition-opacity', cargando && 'opacity-60')}>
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
                  <div role="tablist" aria-label="Tipos de error" className="flex bg-hueso lg:flex-col">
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
                      const IconoT = t.icono
                      const dato = datos.distribucion.find(x => x.tipo === t.tipo)
                      return (
                        <div
                          key={t.tipo}
                          id={visible ? 'panel-tipo-error' : undefined}
                          role="tabpanel"
                          aria-labelledby={`pestana-${t.etiqueta}`}
                          aria-hidden={!visible}
                          className={cn('flex flex-col [grid-area:1/1]', !visible && 'invisible')}
                        >
                          <div className="px-6 pt-6 sm:px-8 sm:pt-7">
                            <div className="flex items-center gap-3">
                              <span className={cn('grid size-12 place-items-center rounded-full', t.fondo, t.texto)}><IconoT className="size-6" aria-hidden="true" /></span>
                              <div>
                                <h3 className={cn('font-titular text-3xl font-bold', t.texto)}>{t.etiqueta}</h3>
                                <p className="text-sm text-texto-suave">{t.significa} Te ha pasado {dato?.cantidad ?? 0} {(dato?.cantidad ?? 0) === 1 ? 'vez' : 'veces'}.</p>
                              </div>
                            </div>
                          </div>
                          <div className="grid flex-1 gap-6 px-6 pt-6 pb-7 sm:px-8 xl:grid-cols-2">
                            {([['practica', 'Cuando practicas'], ['examen', 'En el examen']] as const).map(([clave, nombre]) => (
                              <section key={clave}>
                                <h4 className={cn('mb-3 text-xs font-bold tracking-[0.08em] uppercase', t.texto)}>{nombre}</h4>
                                <ul className="space-y-3">
                                  {RECOMENDACIONES[t.tipo][clave].map(r => {
                                    const IconoR = r.icono
                                    return (
                                      <li key={r.titulo} className={cn('flex items-start gap-3.5', visible && 'animate-entrar')}>
                                        <span className={cn('grid size-10 shrink-0 place-items-center rounded-control', t.fondo, t.texto)}><IconoR className="size-5" aria-hidden="true" /></span>
                                        <span>
                                          <span className="block text-base font-bold text-marino-800">{r.titulo}</span>
                                          <span className="block text-sm leading-snug text-texto-suave">{r.texto}</span>
                                        </span>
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
