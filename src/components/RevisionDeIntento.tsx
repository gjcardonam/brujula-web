import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Check, ChevronDown, Minus, X } from 'lucide-react'
import { cn } from 'cn'
import { urlDeArchivo } from '@/api/client'
import type { IntentoDetalle } from '@/api/types'
import { VOZ } from '@/components/Revision'
import { Skeleton } from '@/components/ui/skeleton'
import { esTipoConTarjeta, mensajeFijo } from '@/retro/mensajes'
import { fechaHora } from '@/utils/formato'

export type EstadoDeRespuesta = 'correcta' | 'incorrecta' | 'sinResponder'

/** Fila que se despliega para revisar una respuesta (historial y resultado del simulacro). */
export function FilaDeRevision({
  id,
  estado,
  titulo,
  subtitulo,
  tipoError,
  abierto,
  onAlternar,
  children,
}: {
  id: string
  estado: EstadoDeRespuesta
  titulo: string
  subtitulo: string
  tipoError?: string | null
  abierto: boolean
  onAlternar: () => void
  children: ReactNode
}) {
  const Icono = estado === 'sinResponder' ? Minus : estado === 'correcta' ? Check : X
  const voz = estado === 'incorrecta' && esTipoConTarjeta(tipoError ?? null) ? VOZ[tipoError as keyof typeof VOZ] : null
  const IconoVoz = voz?.icono
  const idPanel = `revision-${id}`
  const refBoton = useRef<HTMLButtonElement>(null)
  const posicionAntes = useRef<number | null>(null)

  // Si al abrir esta fila se cierra otra de más arriba, la página se corrige para que esta no salte.
  useLayoutEffect(() => {
    if (posicionAntes.current === null || !refBoton.current) return
    const diferencia = refBoton.current.getBoundingClientRect().top - posicionAntes.current
    posicionAntes.current = null
    if (Math.abs(diferencia) > 1) window.scrollBy({ top: diferencia })
  }, [abierto])

  return (
    <li className="tarjeta overflow-hidden">
      <button
        ref={refBoton}
        type="button"
        aria-expanded={abierto}
        aria-controls={idPanel}
        onClick={() => {
          posicionAntes.current = refBoton.current?.getBoundingClientRect().top ?? null
          onAlternar()
        }}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-hueso/60"
      >
        <span
          aria-hidden="true"
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-full text-white',
            estado === 'sinResponder' ? 'bg-texto-tenue' : estado === 'correcta' ? 'bg-exito-600' : 'bg-error-600',
          )}
        >
          <Icono className="size-[18px]" strokeWidth={3} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-marino-800">
            {titulo}
            <span className="sr-only">, {estado === 'sinResponder' ? 'sin responder' : estado === 'correcta' ? 'correcta' : 'incorrecta'}</span>
          </span>
          <span className="block text-sm text-texto-suave">{subtitulo}</span>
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
          {children}
        </div>
      )}
    </li>
  )
}

export function CuerpoDeRevisionCargando() {
  return (
    <div className="space-y-3" aria-busy="true">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-16 w-full rounded-control" />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-14 rounded-control-lg" />)}
      </div>
    </div>
  )
}

/** Mensaje del tipo de error, enunciado, opciones y explicación de una respuesta. */
export function CuerpoDeRevision({ d, acciones }: { d: IntentoDetalle; acciones?: ReactNode }) {
  const respondida = d.respondida !== false
  const voz = respondida && !d.esCorrecto && esTipoConTarjeta(d.tipoError) ? VOZ[d.tipoError] : null
  const IconoVoz = voz?.icono
  const mensaje = voz && esTipoConTarjeta(d.tipoError)
    ? mensajeFijo(d.tipoError, d.competencia, d.componente, d.id ?? d.idEjercicio)
    : null
  return (
    <>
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
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {respondida ? <p className="text-xs text-texto-suave">Respondida el {fechaHora(d.fechaHora)}</p> : <span />}
        {acciones}
      </div>
    </>
  )
}
