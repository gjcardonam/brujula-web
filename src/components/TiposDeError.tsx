import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, BookOpenText, ChevronDown, Hourglass, RefreshCw, ScanSearch } from 'lucide-react'
import { cn } from 'cn'
import { api, mensajeDe } from '@/api/client'
import type { ErroresDelEstudiante } from '@/api/types'
import { Aviso } from '@/components/Aviso'
import { Campo } from '@/components/Campo'
import { EstadoVacio } from '@/components/EstadoVacio'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { pct } from '@/utils/formato'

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

const TODOS = 'todos'

function CargandoErrores() {
  return <div role="status" className="space-y-5">
    <span className="sr-only">Cargando tus errores</span>
    <Skeleton className="h-72 w-full rounded-panel" />
    <div className="grid gap-4 md:grid-cols-3">{TIPOS.map(t => <Skeleton key={t.tipo} className="h-64 w-full rounded-tarjeta-lg" />)}</div>
  </div>
}

export function TiposDeError() {
  const [componente, setComponente] = useState('')
  const [datos, setDatos] = useState<ErroresDelEstudiante | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)
  const [reintento, setReintento] = useState(0)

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
        <Campo etiqueta={<span className="text-white">Componente</span>} className="w-full sm:w-60">
          {p => (
            <Select value={componente || TODOS} onValueChange={v => setComponente(v === TODOS ? '' : v)}>
              <SelectTrigger {...p} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODOS}>Todos los componentes</SelectItem>
                {datos?.componentesConIntentos.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </Campo>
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
            <div className="grid gap-x-4 gap-y-6 pt-2 md:grid-cols-3">
              {[...TIPOS].sort((a, b) => (datos.distribucion.find(d => d.tipo === b.tipo)?.cantidad ?? 0) - (datos.distribucion.find(d => d.tipo === a.tipo)?.cantidad ?? 0)).map((t, i) => {
                const d = datos.distribucion.find(d => d.tipo === t.tipo)
                const cantidad = d?.cantidad ?? 0
                const Icono = t.icono
                const primero = i === 0 && cantidad > 0
                const enlace = t.tipo === 'Error de hábito' ? practica : '/historial'
                return <article key={t.tipo} className={cn('relative flex flex-col rounded-tarjeta-lg border-2 border-b-[5px] p-5 xl:p-6', t.borde, primero ? t.fondo : 'bg-superficie')}>
                  {primero && <span className={cn('absolute -top-3 left-5 rounded-full border-2 bg-superficie px-3 py-0.5 text-xs font-bold', t.borde, t.texto)}>El que más te pasa</span>}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className={cn('font-titular text-[34px] leading-none font-bold tracking-[-0.02em]', t.texto)}>{t.etiqueta}</h3>
                    <span className={cn('grid size-11 shrink-0 place-items-center rounded-control', primero ? 'bg-superficie' : t.fondo, t.texto)}><Icono className="size-6" aria-hidden="true" /></span>
                  </div>
                  <p className="mt-2 text-base font-semibold text-marino-800">{t.significa}</p>

                  <div className="mt-5">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-titular text-3xl font-bold text-marino-800 tabular-nums">{cantidad}</span>
                      <span className="text-sm text-texto-suave">{cantidad === 1 ? 'vez' : 'veces'} · {pct(d?.porcentaje ?? 0)} de tus errores</span>
                    </p>
                    <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-hueso">
                      <div className={cn('h-full rounded-full', t.barra)} style={{ width: `${Math.min(100, d?.porcentaje ?? 0)}%` }} />
                    </div>
                  </div>

                  <div className="mt-5 flex-1 border-t border-borde pt-4">
                    <p className="text-xs font-bold tracking-wide text-texto-suave uppercase">Qué hacer</p>
                    <ol className="mt-2.5 space-y-2.5">{t.pasos.map((paso, n) => <li key={paso} className="flex gap-2.5 text-sm leading-relaxed text-marino-800"><span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold', primero ? 'bg-superficie' : t.fondo, t.texto)}>{n + 1}</span><span>{paso}</span></li>)}</ol>
                  </div>
                  <Link to={enlace} className={cn('mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-bold underline-offset-4 hover:underline', t.texto)}>
                    {t.tipo === 'Error de hábito' ? 'Practicar' : 'Ver mis explicaciones'}<ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              })}
            </div>
            {datos.sinClasificar > 0 && <Aviso tono="informacion">{datos.sinClasificar === 1 ? '1 respuesta incorrecta es de antes de que la plataforma clasificara los errores, por eso no entra en los porcentajes.' : `${datos.sinClasificar} respuestas incorrectas son de antes de que la plataforma clasificara los errores, por eso no entran en los porcentajes.`} Puedes verlas en tu <Link to="/historial">historial</Link>.</Aviso>}
          </div>}
        </>}
      </div>
    </section>

    <details className="group text-sm text-sobre-fondo-suave">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-2 py-1 font-bold text-white [&::-webkit-details-marker]:hidden"><BookOpen className="size-4" aria-hidden="true" /> ¿Cómo se clasifica cada error? <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
      <p className="mt-3 max-w-3xl leading-relaxed">Solo se clasifican las respuestas incorrectas. Si marcaste «Casi seguro» o «Seguro», cuenta como error de ansiedad. Si venías acertando el 70 % o más de tus últimos ejercicios en ese componente o competencia, cuenta como error de hábito. En los demás casos cuenta como error cognitivo.</p>
    </details>
  </div>
}
