import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Minus, X } from 'lucide-react'
import { cn } from 'cn'
import { api, ApiError, mensajeDe, urlDeArchivo } from '@/api/client'
import type { DesempenoArea, IntentoDetalle, Recomendacion, ResultadoSimulacro } from '@/api/types'
import { Aviso } from '@/components/Aviso'
import { BarraDeDesempeno, Cifra } from '@/components/Desempeno'
import { EstadoVacio } from '@/components/EstadoVacio'
import { RosaDeLosVientos } from '@/components/Marca'
import { VOZ } from '@/components/Revision'
import { palabraDeConfianza } from '@/components/SelectorDeConfianza'
import { esTipoConTarjeta, POR_TIPO, rellenar } from '@/retro/mensajes'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { MotivoDeCierre } from '@/pages/SimulacroEnCursoPage'
import { duracion, fecha, fechaHora, porcentaje } from '@/utils/formato'

const AVISO_POR_MOTIVO: Record<MotivoDeCierre, string> = {
  TIEMPO: 'Se acabó el tiempo. Guardamos todas las respuestas que alcanzaste a confirmar.',
  SIN_EJERCICIOS: 'Respondiste todas las preguntas del simulacro.',
}

function VolverASimulacros() {
  return (
    <Link
      to="/simulacros"
      className="inline-flex items-center gap-2 text-sm font-bold text-sobre-fondo-suave transition-colors hover:text-white"
    >
      <ArrowLeft className="size-[17px]" aria-hidden="true" />
      Volver a simulacros
    </Link>
  )
}

function Areas({ titulo, areas, esComponente }: { titulo: string; areas: DesempenoArea[]; esComponente?: boolean }) {
  return (
    <section className="tarjeta px-6 py-5">
      <h2 className="mb-4 text-lg font-bold text-marino-800">{titulo}</h2>
      {areas.length === 0 ? (
        <p className="text-sm text-texto-suave">Sin respuestas confirmadas.</p>
      ) : (
        <ul className="divide-y divide-borde">
          {areas.map(a => (
            <BarraDeDesempeno
              key={a.id}
              nombre={a.nombre}
              valor={a.porcentaje}
              esComponente={esComponente}
              detalle={`${a.correctas} de ${a.intentos} ${a.intentos === 1 ? 'correcta' : 'correctas'}`}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function Recomendaciones({ r }: { r: ResultadoSimulacro }) {
  if (r.recomendaciones.length === 0) {
    if (r.respondidos === 0) {
      return (
        <p className="text-base text-texto-suave">
          {r.mensajeRecomendacion ?? 'No confirmaste respuestas en este simulacro, así que no hay nada que recomendar todavía.'}
        </p>
      )
    }
    return (
      <Aviso tono="confirmacion">
        {r.mensajeRecomendacion ?? 'Tienes un buen desempeño general. Sigue practicando para mantenerlo.'}
      </Aviso>
    )
  }
  return (
    <ol className="space-y-3">
      {[...r.recomendaciones].sort((a, b) => a.orden - b.orden).map((rec: Recomendacion) => (
        <li key={rec.orden} className="tarjeta flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:gap-5">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-error-50 font-titular text-sm font-bold text-error-700"
          >
            {rec.orden}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-marino-800">
              {rec.area}{' '}
              <span className="font-normal text-texto-suave">
                · {rec.tipo.toLowerCase()} · {porcentaje(rec.porcentaje)} de aciertos
              </span>
            </p>
            <p className="mt-0.5 text-base text-marino-800">{rec.mensaje}</p>
          </div>
          {(rec.idComponente || rec.idCompetencia) && (
            <Button asChild variant="contorno" size="sm" className="max-sm:w-full">
              <Link to={rec.idComponente ? `/banco?componente=${rec.idComponente}` : `/banco?vista=todos&competencia=${rec.idCompetencia}`}>
                Practicar
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )}
        </li>
      ))}
    </ol>
  )
}

type Filtro = 'incorrectas' | 'sinResponder' | 'todas'

function mensajeDelTipo(d: IntentoDetalle): string | null {
  if (!esTipoConTarjeta(d.tipoError)) return null
  const textos = POR_TIPO[d.tipoError].normales
  return rellenar(textos[(d.id ?? d.idEjercicio) % textos.length], { componente: d.componente, confianza: d.nivelConfianza })
}

function DetalleDeRespuesta({
  d,
  indice,
  abierto,
  onAlternar,
}: {
  d: IntentoDetalle
  indice: number
  abierto: boolean
  onAlternar: () => void
}) {
  const respondida = d.respondida !== false
  const Icono = !respondida ? Minus : d.esCorrecto ? Check : X
  const voz = respondida && !d.esCorrecto && esTipoConTarjeta(d.tipoError) ? VOZ[d.tipoError] : null
  const IconoVoz = voz?.icono
  const mensaje = voz ? mensajeDelTipo(d) : null
  const idPanel = `respuesta-${indice}`
  return (
    <li className="tarjeta overflow-hidden">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idPanel}
        onClick={onAlternar}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-hueso/60"
      >
        <span
          aria-hidden="true"
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-full text-white',
            !respondida ? 'bg-texto-tenue' : d.esCorrecto ? 'bg-exito-600' : 'bg-error-600',
          )}
        >
          <Icono className="size-[18px]" strokeWidth={3} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-marino-800">
            Pregunta {indice}
            <span className="sr-only">, {!respondida ? 'sin responder' : d.esCorrecto ? 'correcta' : 'incorrecta'}</span>
          </span>
          <span className="block text-sm text-texto-suave">
            {d.componente} · {d.competencia}
            {respondida ? ` · marcaste «${palabraDeConfianza(d.nivelConfianza)}»` : ' · sin responder'}
          </span>
        </span>
        {IconoVoz && voz && (
          <span aria-hidden="true" className={cn('grid size-8 shrink-0 place-items-center rounded-full text-white', voz.circulo)}>
            <IconoVoz className="size-4" strokeWidth={2.5} />
          </span>
        )}
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-hueso text-marino-800">
          <ChevronDown className={cn('size-5 transition-transform', abierto && 'rotate-180')} strokeWidth={2.5} />
        </span>
      </button>

      {abierto && (
        <div id={idPanel} className="animate-entrar border-t border-borde px-5 py-5">
          {mensaje && IconoVoz && voz && (
            <div className={cn('mb-4 flex items-start gap-3 rounded-control-lg border-2 px-4 py-3', voz.burbuja)}>
              <IconoVoz aria-hidden="true" className={cn('mt-0.5 size-5 shrink-0', voz.texto)} strokeWidth={2.5} />
              <p className="text-base font-semibold text-marino-800">{mensaje}</p>
            </div>
          )}
          <p className="text-md leading-relaxed whitespace-pre-line text-marino-800">{d.enunciado}</p>
          {d.imagenEnunciado && (
            <img
              src={urlDeArchivo(d.imagenEnunciado)}
              alt="Ilustración del enunciado"
              className="mt-4 max-h-[360px] w-full rounded-tarjeta border border-borde object-contain"
            />
          )}

          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {d.opciones.map(o => (
              <li
                key={o.id}
                className={cn(
                  'flex items-center gap-3 rounded-control-lg border-2 px-4 py-3',
                  o.esCorrecta
                    ? 'border-exito-600 bg-exito-50'
                    : o.seleccionada
                      ? 'border-error-600 bg-error-50'
                      : 'border-borde-fuerte bg-superficie opacity-70',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-ficha font-titular text-xs font-bold',
                    o.esCorrecta ? 'bg-exito-600 text-white' : o.seleccionada ? 'bg-error-600 text-white' : 'bg-hueso text-texto-suave',
                  )}
                >
                  {o.letra}
                </span>
                <span className="min-w-0 flex-1 text-base font-semibold text-marino-800">
                  <span className="sr-only">Opción {o.letra}: </span>
                  {o.descripcion}
                  {o.imagen && (
                    <img
                      src={urlDeArchivo(o.imagen)}
                      alt={`Opción ${o.letra}`}
                      className="mt-2 max-h-[160px] w-full rounded-ficha border border-borde object-contain"
                    />
                  )}
                </span>
                {(o.seleccionada || o.esCorrecta) && (
                  <span
                    className={cn(
                      'shrink-0 text-right text-[11px] leading-[1.25] font-bold tracking-[0.06em] uppercase',
                      o.esCorrecta ? 'text-exito-700' : 'text-error-700',
                    )}
                  >
                    {o.seleccionada ? 'Tu respuesta' : 'Correcta'}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-control-lg border-2 border-borde bg-hueso/50 px-4 py-3.5">
            <p className="text-sm font-bold text-marino-800">¿Por qué?</p>
            <p className="mt-1 text-base leading-relaxed text-marino-800">
              {d.retroalimentacion || 'Todavía no hay una explicación escrita para esta pregunta.'}
            </p>
          </div>
          {respondida && <p className="mt-3 text-xs text-texto-suave">Respondida el {fechaHora(d.fechaHora)}</p>}
        </div>
      )}
    </li>
  )
}

function TusRespuestas({ detalle }: { detalle: IntentoDetalle[] }) {
  const numeradas = useMemo(() => detalle.map((d, i) => ({ d, indice: i + 1 })), [detalle])
  const conteo = {
    incorrectas: numeradas.filter(({ d }) => d.respondida !== false && !d.esCorrecto).length,
    sinResponder: numeradas.filter(({ d }) => d.respondida === false).length,
    todas: numeradas.length,
  }
  const [filtro, setFiltro] = useState<Filtro>(conteo.incorrectas > 0 ? 'incorrectas' : 'todas')
  const [abierta, setAbierta] = useState<number | null>(null)
  const visibles = numeradas.filter(({ d }) =>
    filtro === 'todas' ? true
      : filtro === 'sinResponder' ? d.respondida === false
        : d.respondida !== false && !d.esCorrecto)
  const opciones: { clave: Filtro; nombre: string }[] = [
    { clave: 'incorrectas', nombre: 'Incorrectas' },
    { clave: 'sinResponder', nombre: 'Sin responder' },
    { clave: 'todas', nombre: 'Todas' },
  ]

  return (
    <section aria-labelledby="titulo-detalle" className="space-y-4">
      <h2 id="titulo-detalle" className="text-xl font-bold text-white">Tus respuestas</h2>
      <div role="group" aria-label="Qué respuestas ver" className="flex flex-wrap gap-2">
        {opciones.filter(o => o.clave === 'todas' || conteo[o.clave] > 0).map(o => (
          <button
            key={o.clave}
            type="button"
            aria-pressed={filtro === o.clave}
            onClick={() => { setFiltro(o.clave); setAbierta(null) }}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition-colors',
              filtro === o.clave
                ? 'border-white bg-white text-marino-800'
                : 'border-white/30 text-white hover:border-white/60',
            )}
          >
            {o.nombre}
            <span className={filtro === o.clave ? 'text-texto-suave' : 'text-white/70'}>{conteo[o.clave]}</span>
          </button>
        ))}
      </div>
      <ol className="space-y-3">
        {visibles.map(({ d, indice }) => (
          <DetalleDeRespuesta
            key={`${d.idEjercicio}-${indice}`}
            d={d}
            indice={indice}
            abierto={abierta === indice}
            onAlternar={() => setAbierta(a => (a === indice ? null : indice))}
          />
        ))}
      </ol>
    </section>
  )
}

export function ResultadoSimulacroPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const motivo = (state as { motivo?: MotivoDeCierre } | null)?.motivo
  const [r, setR] = useState<ResultadoSimulacro | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [enCurso, setEnCurso] = useState(false)
  const [reintento, setReintento] = useState(0)

  useEffect(() => {
    let vivo = true
    setError(null)
    api<ResultadoSimulacro>(`/simulacros/${id}/resultado`)
      .then(d => { if (vivo) setR(d) })
      .catch(e => {
        if (!vivo) return
        if (e instanceof ApiError && e.codigo === 'SIMULACRO_EN_CURSO') setEnCurso(true)
        else setError(mensajeDe(e))
      })
    return () => { vivo = false }
  }, [id, reintento])

  if (enCurso) {
    return (
      <div className="animate-entrar space-y-6">
        <VolverASimulacros />
        <EstadoVacio
          titulo="Este simulacro sigue en curso"
          descripcion="El resultado aparece cuando termines o se acabe el tiempo."
          accion={<Button asChild variant="acento"><Link to={`/simulacros/${id}`}>Continuar simulacro</Link></Button>}
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="animate-entrar space-y-6">
        <VolverASimulacros />
        <Aviso>
          <p>{error}</p>
          <button
            type="button"
            className="mt-2 font-bold underline decoration-2 underline-offset-4"
            onClick={() => setReintento(n => n + 1)}
          >
            Reintentar
          </button>
        </Aviso>
      </div>
    )
  }

  if (!r) {
    return (
      <div aria-busy="true" aria-live="polite" className="space-y-6">
        <span className="sr-only">Calculando tu resultado</span>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-[188px] w-full rounded-panel" />
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[92px] rounded-tarjeta-lg" />)}
        </div>
        <Skeleton className="h-[220px] w-full rounded-tarjeta-lg" />
      </div>
    )
  }

  const sinRespuestas = r.respondidos === 0

  return (
    <div className="animate-entrar space-y-8">
      <div className="space-y-5">
        <VolverASimulacros />
        {motivo && AVISO_POR_MOTIVO[motivo] && <Aviso tono="informacion">{AVISO_POR_MOTIVO[motivo]}</Aviso>}

        <section
          data-sobre-marino
          aria-labelledby="titulo-resultado"
          className="relative isolate overflow-hidden rounded-panel bg-[linear-gradient(120deg,#3b2fa8,var(--color-violeta-600)_60%,#8b7cf0)] px-7 py-8 shadow-[0_18px_40px_-18px_rgb(107_92_231/0.8)] sm:px-[34px] sm:py-[30px]"
        >
          <RosaDeLosVientos
            className="pointer-events-none absolute -top-[46px] -right-[34px] -z-10 size-[220px] text-white opacity-[0.16]"
          />
          <p className="text-xs font-bold tracking-[0.1em] text-ambar-200 uppercase">Resultado del simulacro</p>
          <h1 id="titulo-resultado" className="mt-2.5 text-2xl leading-[1.2] font-bold text-white sm:text-3xl">
            {sinRespuestas ? 'No respondiste ninguna pregunta' : `${porcentaje(r.porcentajeAciertos)} de aciertos`}
          </h1>
          <p className="mt-2 text-md leading-relaxed text-violeta-50">
            {r.correctas} de {r.totalPreguntas} correctas · {fecha(r.fechaInicio)} · {r.duracionMinutos} minutos
          </p>
        </section>

        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-5">
          <Cifra valor={`${r.duracionMinutos} min`} etiqueta="Duración configurada" />
          <Cifra valor={duracion(r.tiempoUtilizadoSeg)} etiqueta="Tiempo utilizado" />
          <Cifra valor={r.correctas} etiqueta={r.correctas === 1 ? 'Correcta' : 'Correctas'} />
          <Cifra valor={r.incorrectas} etiqueta={r.incorrectas === 1 ? 'Incorrecta' : 'Incorrectas'} />
          <Cifra valor={r.sinResponder ?? 0} etiqueta="Sin responder" />
        </div>
      </div>

      <section aria-labelledby="titulo-recomendaciones" className="space-y-4">
        <h2 id="titulo-recomendaciones" className="text-xl font-bold text-white">Qué reforzar</h2>
        <Recomendaciones r={r} />
      </section>

      {r.totalPreguntas > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Areas titulo="Por componente" areas={r.porComponente} esComponente />
          <Areas titulo="Por competencia" areas={r.porCompetencia} />
        </div>
      )}

      {r.detalle.length > 0 && <TusRespuestas detalle={r.detalle} />}
    </div>
  )
}
