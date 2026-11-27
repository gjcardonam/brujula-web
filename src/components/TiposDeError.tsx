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
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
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

const DEGRADADO: Record<string, string> = {
  'Error cognitivo': 'bg-[linear-gradient(140deg,#3b2fa8,var(--color-violeta-600))]',
  'Error de hábito': 'bg-[linear-gradient(140deg,#0b6b63,var(--color-teal-600))]',
  'Error de ansiedad': 'bg-[linear-gradient(140deg,#8a4b06,var(--color-ocre-600))]',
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
  return <div role="status" className="space-y-5">
    <span className="sr-only">Cargando tus errores</span>
    <Skeleton className="h-72 w-full rounded-panel" />
    <div className="grid gap-4 md:grid-cols-3">{TIPOS.map(t => <Skeleton key={t.tipo} className="h-64 w-full rounded-tarjeta-lg" />)}</div>
  </div>
}

export function TiposDeError({ apilado = false }: { apilado?: boolean }) {
  const [componente, setComponente] = useState('')
  const [datos, setDatos] = useState<ErroresDelEstudiante | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)
  const [reintento, setReintento] = useState(0)
  const [elegido, setElegido] = useState<string | null>(null)
  const [momento, setMomento] = useState<'practica' | 'examen'>('practica')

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
      <div className={cn('flex flex-col justify-between gap-4', !apilado && 'sm:flex-row sm:items-end')}>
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
        {cargando && <CargandoErrores />}
        {!cargando && error && <div className="panel space-y-4 p-6"><Aviso>{error}</Aviso><Button onClick={() => setReintento(n => n + 1)} variant="contorno"><RefreshCw aria-hidden="true" /> Volver a intentar</Button></div>}
        {!cargando && !error && datos && <>
          <p role="status" className="sr-only">{datos.totalIncorrectos} respuestas incorrectas{nombreComponente ? ` en ${nombreComponente}` : ''}; {clasificados} clasificadas.</p>
          {datos.totalIncorrectos === 0 ? <EstadoVacio
            titulo={componente ? `No tienes respuestas incorrectas en ${nombreComponente ?? 'este componente'}` : 'Aún no hay suficiente información'}
            descripcion={componente ? 'Aún no hay suficiente información para mostrar tus errores en este componente.' : 'Cuando respondas mal algún ejercicio, aquí vas a ver por qué pudo pasar y qué puedes hacer.'}
            accion={<div className="flex flex-wrap justify-center gap-3"><Button asChild variant="acento"><Link to={practica}>Ir a practicar <ArrowRight aria-hidden="true" /></Link></Button>{componente && <Button variant="contorno" onClick={() => setComponente('')}>Ver todos</Button>}</div>}
          /> : <div className="space-y-5">
            <div className={cn('grid gap-4', !apilado && 'md:grid-cols-3')}>
              {[...TIPOS].sort((a, b) => (datos.distribucion.find(d => d.tipo === b.tipo)?.cantidad ?? 0) - (datos.distribucion.find(d => d.tipo === a.tipo)?.cantidad ?? 0)).map((t, i) => {
                const d = datos.distribucion.find(d => d.tipo === t.tipo)
                const cantidad = d?.cantidad ?? 0
                const Icono = t.icono
                const primero = i === 0 && cantidad > 0
                return (
                  <button
                    key={t.tipo}
                    type="button"
                    onClick={() => { setMomento('practica'); setElegido(t.tipo) }}
                    className={cn(
                      'group relative flex flex-col overflow-hidden rounded-tarjeta-lg p-5 text-left transition-transform hover:-translate-y-1 active:translate-y-0 xl:p-6',
                      primero
                        ? cn('text-white ring-4 ring-ambar-500/70 shadow-[0_0_34px_-6px_rgb(245_158_11/0.55)]', DEGRADADO[t.tipo])
                        : cn('border-2 border-b-[5px] bg-superficie', t.borde),
                    )}
                  >
                    {primero && <span aria-hidden="true" className="pointer-events-none absolute -top-12 -right-10 size-44 rounded-full bg-white/10" />}
                    <span className="relative flex items-start justify-between gap-3">
                      <span>
                        {primero && <span className="mb-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold">El que más te pasa</span>}
                        <span className={cn('block font-titular leading-none font-bold tracking-[-0.02em]', primero ? 'text-[34px]' : cn('text-[34px]', t.texto))}>{t.etiqueta}</span>
                      </span>
                      <span className={cn('grid shrink-0 place-items-center rounded-full', primero ? 'size-11 bg-white/20' : cn('size-11', t.fondo, t.texto))}>
                        <Icono className="size-6" aria-hidden="true" />
                      </span>
                    </span>
                    <span className={cn('relative mt-3 block text-sm font-semibold', primero ? 'text-white/90' : 'text-marino-800')}>{t.significa}</span>
                    <span className={cn('relative mt-auto flex items-end justify-between gap-3', apilado ? 'pt-4' : 'pt-6')}>
                      <span>
                        <span className={cn('block font-titular leading-none font-bold tabular-nums', primero ? 'text-3xl' : 'text-3xl text-marino-800')}>{cantidad}</span>
                        <span className={cn('block text-xs', primero ? 'text-white/80' : 'text-texto-suave')}>{cantidad === 1 ? 'vez' : 'veces'} · {pct(d?.porcentaje ?? 0)}</span>
                      </span>
                      <span className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-colors', primero ? 'bg-white text-marino-800' : cn(t.fondo, t.texto))}>
                        Qué hacer
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            {datos.sinClasificar > 0 && <Aviso tono="informacion">{datos.sinClasificar === 1 ? '1 respuesta incorrecta es de antes de que la plataforma clasificara los errores, por eso no entra en los porcentajes.' : `${datos.sinClasificar} respuestas incorrectas son de antes de que la plataforma clasificara los errores, por eso no entran en los porcentajes.`} Puedes verlas en tu <Link to="/historial">historial</Link>.</Aviso>}
          </div>}
        </>}
      </div>
    </section>

    <Dialog open={elegido !== null} onOpenChange={abierto => { if (!abierto) setElegido(null) }}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[480px] sm:p-0 [&>[data-slot=dialog-close]]:text-white [&>[data-slot=dialog-close]]:opacity-90">
        {(() => {
          const t = TIPOS.find(x => x.tipo === elegido)
          if (!t) return null
          const Icono = t.icono
          const d = datos?.distribucion.find(x => x.tipo === t.tipo)
          return <>
            <div className={cn('relative px-6 pt-7 pb-6 text-white', DEGRADADO[t.tipo])}>
              <span aria-hidden="true" className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-white/10" />
              <span className="relative grid size-12 place-items-center rounded-full bg-white/20"><Icono className="size-6" aria-hidden="true" /></span>
              <DialogTitle className="relative mt-3 font-titular text-4xl font-bold text-white">{t.etiqueta}</DialogTitle>
              <DialogDescription className="relative mt-1 text-sm text-white/90">
                {t.significa} Te ha pasado {d?.cantidad ?? 0} {(d?.cantidad ?? 0) === 1 ? 'vez' : 'veces'}.
              </DialogDescription>
            </div>
            <div className="max-h-[60dvh] space-y-3 overflow-y-auto px-6 py-5">
              <div role="tablist" aria-label="Cuándo usar estas recomendaciones" className="grid grid-cols-2 gap-1 rounded-full bg-hueso p-1">
                {([['practica', 'Cuando practicas'], ['examen', 'En el examen']] as const).map(([clave, nombre]) => (
                  <button
                    key={clave}
                    type="button"
                    role="tab"
                    aria-selected={momento === clave}
                    onClick={() => setMomento(clave)}
                    className={cn('h-10 rounded-full text-sm font-bold transition-colors', momento === clave ? cn('bg-superficie shadow-[0_2px_0_rgb(0_0_0/0.08)]', t.texto) : 'text-texto-suave hover:text-marino-800')}
                  >
                    {nombre}
                  </button>
                ))}
              </div>
              <ul key={momento} className="space-y-3">
                {RECOMENDACIONES[t.tipo][momento].map((r, n) => {
                  const IconoR = r.icono
                  return (
                    <li key={r.titulo} className="flex items-start gap-3.5 rounded-control-lg border-2 border-borde bg-superficie p-3.5 animate-entrar" style={{ animationDelay: `${n * 70}ms` }}>
                      <span className={cn('grid size-10 shrink-0 place-items-center rounded-control', t.fondo, t.texto)}><IconoR className="size-5" aria-hidden="true" /></span>
                      <span>
                        <span className="block text-base font-bold text-marino-800">{r.titulo}</span>
                        <span className="block text-sm leading-snug text-texto-suave">{r.texto}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
              <Button asChild variant="acento" className="w-full">
                <Link to={practica} onClick={() => setElegido(null)}>Practicar ahora <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
          </>
        })()}
      </DialogContent>
    </Dialog>
  </div>
}
