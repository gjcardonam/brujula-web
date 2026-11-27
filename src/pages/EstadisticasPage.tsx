import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, mensajeDe } from '@/api/client'
import type { Catalogos, Estadisticas, Item, PorArea } from '@/api/types'
import { Aviso } from '@/components/Aviso'
import { Cabecera } from '@/components/Cabecera'
import { BarraDeDesempeno, Cifra } from '@/components/Desempeno'
import { EstadoVacio } from '@/components/EstadoVacio'
import { Confianza, EvolucionDeSimulacros, Logros, MapaDeAreas } from '@/components/Progreso'
import { TiposDeError } from '@/components/TiposDeError'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { porcentaje } from '@/utils/formato'

function Seccion({ id, titulo, descripcion, children }: { id: string; titulo: string; descripcion?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="tarjeta px-6 py-5">
      <h2 id={id} className="text-lg font-bold text-marino-800">{titulo}</h2>
      {descripcion && <p className="text-sm text-texto-suave">{descripcion}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function ListaDeAreas({ areas, esComponente }: { areas: PorArea[]; esComponente?: boolean }) {
  const conIntentos = areas.filter(a => a.intentados > 0)
  if (conIntentos.length === 0) return <p className="text-sm text-texto-suave">Todavía no hay intentos.</p>
  return (
    <ul className="divide-y divide-borde">
      {conIntentos.map(a => (
        <BarraDeDesempeno
          key={a.id}
          nombre={a.nombre}
          valor={a.porcentajeAciertos}
          esComponente={esComponente}
          detalle={
            esComponente
              ? `${a.intentados} ${a.intentados === 1 ? 'intento' : 'intentos'} · ${a.correctas} ${a.correctas === 1 ? 'correcta' : 'correctas'} · ${a.incorrectas} ${a.incorrectas === 1 ? 'incorrecta' : 'incorrectas'} (${porcentaje(a.porcentajeDesaciertos)})`
              : `${a.intentados} ${a.intentados === 1 ? 'intento' : 'intentos'}`
          }
        />
      ))}
    </ul>
  )
}

export function EstadisticasPage() {
  const [datos, setDatos] = useState<Estadisticas | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reintento, setReintento] = useState(0)
  const [catalogos, setCatalogos] = useState<{ componentes: Item[]; competencias: Item[] }>({ componentes: [], competencias: [] })

  useEffect(() => {
    let vivo = true
    api<Catalogos>('/catalogos')
      .then(c => { if (vivo) setCatalogos({ componentes: c.componentes, competencias: c.competencias }) })
      .catch(() => undefined)
    return () => { vivo = false }
  }, [])

  useEffect(() => {
    let vivo = true
    setError(null)
    api<Estadisticas>('/estadisticas/mias')
      .then(d => { if (vivo) setDatos(d) })
      .catch(e => { if (vivo) setError(mensajeDe(e)) })
    return () => { vivo = false }
  }, [reintento])

  const cabecera = (
    <Cabecera
      tono="ambar"
      etiqueta="Tu progreso"
      titulo="Mis estadísticas"
      descripcion="Tus números en la práctica y en los simulacros. La meta es llegar al 100 % en todo."
      accion={<Button asChild variant="contorno" className="border-white/40 bg-white text-marino-800"><Link to="/banco">Seguir practicando</Link></Button>}
    />
  )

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
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[92px] rounded-tarjeta-lg" />)}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-[260px] rounded-tarjeta-lg" />
            <Skeleton className="h-[260px] rounded-tarjeta-lg" />
          </div>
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

  const { resumen, progreso } = datos
  const { actividad } = progreso
  const ultimos = progreso.simulacros
  const ultimo = ultimos.length > 0 ? ultimos[ultimos.length - 1] : null
  const anterior = ultimos.length > 1 ? ultimos[ultimos.length - 2] : null
  const cambio = ultimo && anterior ? ultimo.porcentaje - anterior.porcentaje : null

  return (
    <div className="animate-entrar space-y-8">
      {cabecera}

      <section aria-label="Resumen" className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Cifra
          valor={resumen.intentados > 0 ? porcentaje(resumen.porcentajeAciertos) : '—'}
          etiqueta="De aciertos"
          detalle={`${resumen.correctas} de ${resumen.intentados} respuestas`}
        />
        <Cifra
          valor={`${actividad.rachaActual} ${actividad.rachaActual === 1 ? 'día' : 'días'}`}
          etiqueta="Seguidos practicando"
          detalle={`Tu mejor racha: ${actividad.mejorRacha} ${actividad.mejorRacha === 1 ? 'día' : 'días'}`}
        />
        <Cifra
          valor={actividad.ejerciciosEstaSemana}
          etiqueta="Respuestas esta semana"
          detalle={`${actividad.diasEstaSemana} de 7 días`}
        />
        <Cifra
          valor={ultimo ? porcentaje(ultimo.porcentaje) : '—'}
          etiqueta="Último simulacro"
          detalle={cambio === null ? (ultimo ? `${ultimo.correctas} de ${ultimo.totalPreguntas}` : 'Todavía no has hecho uno')
            : `${cambio >= 0 ? '+' : ''}${porcentaje(cambio)} frente al anterior`}
        />
      </section>

      {catalogos.componentes.length > 0 && (
        <Seccion id="titulo-mapa" titulo="Componente y competencia">
          <MapaDeAreas celdas={progreso.mapa} componentes={catalogos.componentes} competencias={catalogos.competencias} />
        </Seccion>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Seccion id="titulo-componentes" titulo="Por componente">
          <ListaDeAreas areas={datos.porComponente} esComponente />
        </Seccion>
        <Seccion id="titulo-competencias" titulo="Por competencia">
          <ListaDeAreas areas={datos.porCompetencia} />
        </Seccion>
      </div>

      <Seccion id="titulo-confianza" titulo="Tu confianza">
        <Confianza datos={progreso.confianza} />
      </Seccion>

      <Seccion id="titulo-simulacros" titulo="Simulacros">
        {ultimos.length === 0 ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-texto-suave">Aún no has terminado ningún simulacro.</p>
            <Button asChild variant="contorno" size="sm"><Link to="/simulacros">Hacer un simulacro</Link></Button>
          </div>
        ) : (
          <EvolucionDeSimulacros puntos={ultimos} />
        )}
      </Seccion>

      <Seccion id="titulo-logros" titulo="Logros">
        <Logros logros={progreso.logros} nombre={null} />
      </Seccion>

      <TiposDeError />
    </div>
  )
}
