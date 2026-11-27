import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { cn } from 'cn'
import { api, mensajeDe } from '@/api/client'
import type { IntentoDetalle, IntentoResumen, Pagina, ResumenSimulacro } from '@/api/types'
import { Aviso } from '@/components/Aviso'
import { Cabecera } from '@/components/Cabecera'
import { EstadoVacio } from '@/components/EstadoVacio'
import { Paginacion } from '@/components/Paginacion'
import { CuerpoDeRevision, CuerpoDeRevisionCargando, FilaDeRevision } from '@/components/RevisionDeIntento'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fechaHora } from '@/utils/formato'
import { FilaSimulacro } from '@/pages/SimulacrosPage'

function DetalleDelIntento({ id, desactivado }: { id: number; desactivado: boolean }) {
  const [detalle, setDetalle] = useState<IntentoDetalle | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let vivo = true
    api<IntentoDetalle>(`/intentos/${id}`)
      .then(d => { if (vivo) setDetalle(d) })
      .catch(e => { if (vivo) setError(mensajeDe(e)) })
    return () => { vivo = false }
  }, [id])

  if (error) return <Aviso>{error}</Aviso>
  if (!detalle) return <CuerpoDeRevisionCargando />
  return (
    <CuerpoDeRevision
      d={detalle}
      acciones={desactivado
        ? <span className="text-xs text-texto-suave">Este ejercicio ya no está en el banco.</span>
        : (
          <Button asChild variant="contorno" size="sm">
            <Link to={`/ejercicios/${detalle.idEjercicio}`}>Practicar este ejercicio</Link>
          </Button>
        )}
    />
  )
}

export function HistorialPage() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const pagina = Number(params.get('pagina') ?? 0)
  const verSimulacros = params.get('ver') === 'simulacros'

  const [datos, setDatos] = useState<Pagina<IntentoResumen> | null>(null)
  const [cargandoLista, setCargandoLista] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [abierto, setAbierto] = useState<number | null>(id ? Number(id) : null)

  useEffect(() => {
    let vivo = true
    setCargandoLista(true)
    if (verSimulacros) return
    api<Pagina<IntentoResumen>>(`/intentos/mios?pagina=${pagina}`)
      .then(d => { if (vivo) { setDatos(d); setError(null) } })
      .catch(e => { if (vivo) { setDatos(null); setError(mensajeDe(e)) } })
      .finally(() => { if (vivo) setCargandoLista(false) })
    return () => { vivo = false }
  }, [pagina, verSimulacros])

  return (
    <div className="animate-entrar space-y-6">
      <Cabecera
        tono="teal"
        etiqueta="Tu recorrido"
        titulo="Historial"
        descripcion="Lo que has respondido, del más reciente al más antiguo."
      />

      <div role="tablist" aria-label="Qué historial ver" className="flex gap-2">
        {[{ clave: false, nombre: 'Ejercicios' }, { clave: true, nombre: 'Simulacros' }].map(p => (
          <button
            key={p.nombre}
            type="button"
            role="tab"
            aria-selected={verSimulacros === p.clave}
            onClick={() => setParams(p.clave ? { ver: 'simulacros' } : {})}
            className={cn(
              'inline-flex h-11 items-center rounded-full border-2 px-5 text-sm font-bold transition-colors',
              verSimulacros === p.clave
                ? 'border-ambar-500 bg-ambar-500 text-marino-800'
                : 'border-white/30 text-white hover:border-white/60',
            )}
          >
            {p.nombre}
          </button>
        ))}
      </div>

      {error && <Aviso>{error}</Aviso>}

      {verSimulacros ? <HistorialDeSimulacros /> : (
        <section aria-label="Ejercicios respondidos" aria-busy={cargandoLista} className="space-y-3">
          {cargandoLista && Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[72px] w-full rounded-tarjeta-lg" />)}

          {!cargandoLista && datos && datos.contenido.length === 0 && (
            <EstadoVacio
              titulo="Aún no has resuelto ningún ejercicio"
              descripcion="Cuando practiques, aquí vas a poder volver a cada respuesta con su explicación."
              accion={<Button asChild variant="acento"><Link to="/banco">Ir a practicar</Link></Button>}
            />
          )}

          {!cargandoLista && datos && datos.contenido.length > 0 && (
            <ul className="space-y-3">
              {datos.contenido.map(i => {
                const desactivado = i.estadoEjercicio === 'Desactivado'
                return (
                  <FilaDeRevision
                    key={i.id}
                    id={String(i.id)}
                    estado={i.esCorrecto ? 'correcta' : 'incorrecta'}
                    titulo={`Ejercicio ${i.numeroEjercicio}`}
                    subtitulo={`${i.componente} · ${i.competencia} · ${fechaHora(i.fechaHora)}`}
                    abierto={abierto === i.id}
                    onAlternar={() => setAbierto(a => (a === i.id ? null : i.id))}
                  >
                    <DetalleDelIntento id={i.id} desactivado={desactivado} />
                  </FilaDeRevision>
                )
              })}
            </ul>
          )}

          {!cargandoLista && datos && datos.totalPaginas > 1 && (
            <Paginacion
              pagina={datos.pagina}
              totalPaginas={datos.totalPaginas}
              onCambiar={p => { setAbierto(null); setParams({ pagina: String(p) }) }}
              etiqueta="Paginación del historial"
            />
          )}
        </section>
      )}
    </div>
  )
}

function HistorialDeSimulacros() {
  const [params, setParams] = useSearchParams()
  const pagina = Number(params.get('pagina') ?? 0)
  const [datos, setDatos] = useState<Pagina<ResumenSimulacro> | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let vivo = true
    setCargando(true)
    api<Pagina<ResumenSimulacro>>(`/simulacros/mios?pagina=${pagina}`)
      .then(d => { if (vivo) { setDatos(d); setError(null) } })
      .catch(e => { if (vivo) { setDatos(null); setError(mensajeDe(e)) } })
      .finally(() => { if (vivo) setCargando(false) })
    return () => { vivo = false }
  }, [pagina])

  return (
    <section aria-label="Simulacros terminados" aria-busy={cargando} className="space-y-3">
      {error && <Aviso>{error}</Aviso>}
      {cargando && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[76px] w-full rounded-tarjeta-lg" />)}
      {!cargando && datos && datos.contenido.length === 0 && (
        <EstadoVacio
          titulo="Aún no has terminado ningún simulacro"
          descripcion="Cuando termines uno, aquí vas a ver su resultado."
          accion={<Button asChild variant="acento"><Link to="/simulacros">Hacer un simulacro</Link></Button>}
        />
      )}
      {!cargando && datos && datos.contenido.length > 0 && (
        <ul className="space-y-3">
          {datos.contenido.map(s => <FilaSimulacro key={s.id} s={s} />)}
        </ul>
      )}
      {!cargando && datos && datos.totalPaginas > 1 && (
        <Paginacion
          pagina={datos.pagina}
          totalPaginas={datos.totalPaginas}
          onCambiar={p => setParams({ ver: 'simulacros', pagina: String(p) })}
          etiqueta="Paginación de tus simulacros"
        />
      )}
    </section>
  )
}
