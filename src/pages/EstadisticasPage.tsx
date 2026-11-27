import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, mensajeDe } from '@/api/client'
import type { Catalogos, ErroresDelEstudiante, Estadisticas, Item } from '@/api/types'
import { Aviso } from '@/components/Aviso'
import { EstadoVacio } from '@/components/EstadoVacio'
import { EvolucionDeSimulacros } from '@/components/Progreso'
import { MapaDeZonas } from '@/components/Resumen'
import { Arana } from '@/components/Arana'
import { VitrinaDeLogros } from '@/components/Medallas'
import { TiposDeError } from '@/components/TiposDeError'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

function Seccion({ id, titulo, descripcion, children }: { id: string; titulo: string; descripcion?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="tarjeta px-6 py-5">
      <h2 id={id} className="text-lg font-bold text-marino-800">{titulo}</h2>
      {descripcion && <p className="text-sm text-texto-suave">{descripcion}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function EstadisticasPage() {
  const [datos, setDatos] = useState<Estadisticas | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reintento, setReintento] = useState(0)
  const [catalogos, setCatalogos] = useState<{ componentes: Item[]; competencias: Item[] }>({ componentes: [], competencias: [] })
  const [errores, setErrores] = useState<ErroresDelEstudiante | null>(null)

  useEffect(() => {
    let vivo = true
    setError(null)
    Promise.all([
      api<Estadisticas>('/estadisticas/mias'),
      api<Catalogos>('/catalogos').catch(() => null),
      api<ErroresDelEstudiante>('/estadisticas/errores').catch(() => null),
    ])
      .then(([d, c, e]) => {
        if (!vivo) return
        if (c) setCatalogos({ componentes: c.componentes, competencias: c.competencias })
        setErrores(e)
        setDatos(d)
      })
      .catch(e => { if (vivo) setError(mensajeDe(e)) })
    return () => { vivo = false }
  }, [reintento])

  const cabecera = <h1 className="text-2xl font-bold text-white sm:text-3xl">Mis estadísticas</h1>

  if (error) {
    return (
      <div className="animate-entrar space-y-6">
        {cabecera}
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

  if (!datos) {
    return (
      <div className="space-y-6">
        {cabecera}
        <div aria-busy="true" aria-live="polite" className="space-y-6">
          <span className="sr-only">Cargando tus estadísticas</span>
          <Skeleton className="h-[330px] w-full rounded-panel" />
          <Skeleton className="h-[330px] w-full rounded-tarjeta-lg" />
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-[480px] rounded-tarjeta-lg" />
            <Skeleton className="h-[480px] rounded-tarjeta-lg" />
          </div>
          <Skeleton className="h-[400px] w-full rounded-panel" />
        </div>
      </div>
    )
  }

  if (datos.sinDatos) {
    return (
      <div className="animate-entrar space-y-6">
        {cabecera}
        <EstadoVacio
          titulo="Todavía no hay nada que medir"
          descripcion="Resuelve ejercicios o haz un simulacro y aquí vas a ver cómo vas en cada tema."
          accion={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild variant="acento"><Link to="/banco">Ir a practicar</Link></Button>
              <Button asChild variant="contorno"><Link to="/simulacros">Hacer un simulacro</Link></Button>
            </div>
          }
        />
      </div>
    )
  }

  const { progreso } = datos
  const ultimos = progreso.simulacros

  return (
    <div className="superficie-oscura animate-entrar space-y-8">
      {cabecera}

      <VitrinaDeLogros logros={progreso.logros} />

      <section aria-labelledby="titulo-simulacros" className="tarjeta px-6 py-5">
        {ultimos.length === 0 ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="titulo-simulacros" className="text-lg font-bold text-marino-800">Simulacros</h2>
              <p className="text-base text-texto-suave">Aún no has terminado ningún simulacro.</p>
            </div>
            <Button asChild variant="contorno" size="sm"><Link to="/simulacros">Hacer un simulacro</Link></Button>
          </div>
        ) : (
          <EvolucionDeSimulacros puntos={ultimos} />
        )}
      </section>




      {catalogos.componentes.length > 0 && (
        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <Seccion id="titulo-mapa" titulo="Componente y competencia">
            <MapaDeZonas celdas={progreso.mapa} componentes={catalogos.componentes} competencias={catalogos.competencias} />
          </Seccion>
          <section aria-label="Esta semana frente a la semana pasada" className="tarjeta flex items-center justify-center px-4 py-5">
            <Arana perfil={progreso.perfil} componentes={catalogos.componentes} competencias={catalogos.competencias} />
          </section>
        </div>
      )}

      <TiposDeError inicial={errores} />
    </div>
  )
}
