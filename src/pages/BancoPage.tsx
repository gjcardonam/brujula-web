import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LayoutGrid, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { api, mensajeDe } from '@/api/client'
import type { Catalogos, Componentes, Item, Pagina, Sugerencia, Tarjeta } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { Aviso } from '@/components/Aviso'
import { IconoComponente, tonoDeComponente } from '@/components/Componente'
import { EstadoVacio } from '@/components/EstadoVacio'
import { RosaDeLosVientos } from '@/components/Marca'
import { Paginacion } from '@/components/Paginacion'
import { RutaDeComponente, RutaDeComponenteEsqueleto } from '@/components/RutaDeComponente'
import { TarjetaEjercicio, TarjetaEjercicioAdmin, TarjetaEjercicioEsqueleto } from '@/components/TarjetaEjercicio'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { pct } from '@/utils/formato'

const NUMEROS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']

function enPalabras(n: number): string {
  return NUMEROS[n] ?? String(n)
}

function Pildora({
  activo,
  nombre,
  cantidad,
  onClick,
  conIcono,
}: {
  activo: boolean
  nombre: string
  cantidad?: number
  onClick: () => void
  conIcono: boolean
}) {
  const tono = tonoDeComponente(nombre)
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition-colors',
        conIcono
          ? activo
            ? cn(tono.borde, tono.fondoSuave, tono.texto)
            : 'border-borde-fuerte bg-superficie text-marino-800 hover:border-marino-200'
          : activo
            ? 'border-ambar-500 bg-ambar-500 text-marino-800 shadow-[0_3px_0_var(--color-ambar-700)]'
            : 'border-borde-fuerte bg-superficie text-marino-800 hover:border-marino-200',
      )}
    >
      {conIcono && <IconoComponente nombre={nombre} className={cn('size-[17px]', activo ? '' : tono.icono)} />}
      {nombre}
      {cantidad !== undefined && <span className={activo ? 'opacity-70' : 'text-texto-suave'}>{cantidad}</span>}
    </button>
  )
}

function filtroDeLista(componente: number | null, competencia: number | null): string {
  const q = new URLSearchParams()
  if (componente) q.set('componente', String(componente))
  if (competencia) q.set('competencia', String(competencia))
  const texto = q.toString()
  return texto ? `?${texto}` : ''
}

function VolverALaRuta() {
  return (
    <Link
      to="/banco"
      className="inline-flex items-center gap-2 text-sm font-bold text-sobre-fondo-suave transition-colors hover:text-white"
    >
      <ArrowLeft className="size-[17px]" aria-hidden="true" />
      Volver a la ruta
    </Link>
  )
}

function CabeceraDeLista({ nombre, cantidad }: { nombre: string; cantidad: number }) {
  const tono = tonoDeComponente(nombre)
  return (
    <div>
      <VolverALaRuta />
      <div className="mt-4 flex items-center gap-4">
        <span
          aria-hidden="true"
          className={cn('grid size-[58px] shrink-0 place-items-center rounded-[18px]', tono.fondoSuave, tono.icono)}
        >
          <IconoComponente nombre={nombre} className="size-[27px]" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{nombre}</h1>
          <p className="text-base text-sobre-fondo-suave">
            {cantidad} {cantidad === 1 ? 'ejercicio' : 'ejercicios'} para practicar
          </p>
        </div>
      </div>
    </div>
  )
}

function CabeceraTodos({ cantidad }: { cantidad: number }) {
  return (
    <div>
      <VolverALaRuta />
      <div className="mt-4 flex items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-[58px] shrink-0 place-items-center rounded-[18px] bg-white/12 text-white"
        >
          <LayoutGrid className="size-[27px]" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Todos los ejercicios</h1>
          <p className="text-base text-sobre-fondo-suave">
            {cantidad} {cantidad === 1 ? 'ejercicio' : 'ejercicios'} en total
          </p>
        </div>
      </div>
    </div>
  )
}

export function BancoPage() {
  const { esAdmin } = useAuth()
  const [params, setParams] = useSearchParams()
  const componente = params.get('componente') ? Number(params.get('componente')) : null
  const competencia = params.get('competencia') ? Number(params.get('competencia')) : null
  const verTodos = params.get('vista') === 'todos' || competencia !== null
  const pagina = Number(params.get('pagina') ?? 0)
  const modoRuta = !esAdmin && componente === null && !verTodos

  const [componentes, setComponentes] = useState<Componentes | null>(null)
  const [cargandoComponentes, setCargandoComponentes] = useState(true)
  const [destacado, setDestacado] = useState<Sugerencia | null>(null)
  const [competencias, setCompetencias] = useState<Item[]>([])
  const [porComponente, setPorComponente] = useState<Record<number, Tarjeta[]>>({})
  const [cargandoRuta, setCargandoRuta] = useState(true)
  const [datos, setDatos] = useState<Pagina<Tarjeta> | null>(null)
  const [cargandoLista, setCargandoLista] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reintento, setReintento] = useState(0)
  const [cambiandoEstado, setCambiandoEstado] = useState<number | null>(null)

  useEffect(() => {
    let vivo = true
    setCargandoComponentes(true)
    api<Componentes>('/ejercicios/componentes')
      .then(c => { if (vivo) { setComponentes(c); setError(null) } })
      .catch(e => { if (vivo) { setComponentes(null); setError(mensajeDe(e)) } })
      .finally(() => { if (vivo) setCargandoComponentes(false) })
    return () => { vivo = false }
  }, [reintento])

  const listaComponentes = useMemo(() => componentes?.componentes ?? [], [componentes])

  useEffect(() => {
    if (esAdmin) return
    let vivo = true
    api<Catalogos>('/catalogos')
      .then(c => { if (vivo) setCompetencias(c.competencias) })
      .catch(() => { if (vivo) setCompetencias([]) })
    return () => { vivo = false }
  }, [esAdmin])

  useEffect(() => {
    if (!modoRuta || !componentes) return
    let vivo = true
    setCargandoRuta(true)
    Promise.all([
      api<Sugerencia | undefined>('/ejercicios/sugerido'),
      ...listaComponentes.map(c => api<Pagina<Tarjeta>>(`/ejercicios?componente=${c.id}&pagina=0`)),
    ])
      .then(([sugerencia, ...listas]) => {
        if (!vivo) return
        const mapa: Record<number, Tarjeta[]> = {}
        listaComponentes.forEach((c, i) => { mapa[c.id] = (listas[i] as Pagina<Tarjeta> | undefined)?.contenido ?? [] })
        setPorComponente(mapa)
        setDestacado((sugerencia as Sugerencia | undefined) ?? null)
        setError(null)
      })
      .catch(e => { if (vivo) { setPorComponente({}); setDestacado(null); setError(mensajeDe(e)) } })
      .finally(() => { if (vivo) setCargandoRuta(false) })
    return () => { vivo = false }
  }, [modoRuta, componentes, listaComponentes, reintento])

  useEffect(() => {
    if (modoRuta) return
    let vivo = true
    setCargandoLista(true)
    const q = new URLSearchParams()
    if (componente) q.set('componente', String(componente))
    if (competencia) q.set('competencia', String(competencia))
    q.set('pagina', String(pagina))
    api<Pagina<Tarjeta>>(`/ejercicios?${q}`)
      .then(d => { if (vivo) { setDatos(d); setError(null) } })
      .catch(e => { if (vivo) { setDatos(null); setError(mensajeDe(e)) } })
      .finally(() => { if (vivo) setCargandoLista(false) })
    return () => { vivo = false }
  }, [modoRuta, componente, competencia, pagina, reintento])

  const filtrar = useCallback((idComponente: number | null, idCompetencia: number | null = null) => {
    const q = new URLSearchParams()
    if (idComponente) q.set('componente', String(idComponente))
    if (idCompetencia) q.set('competencia', String(idCompetencia))
    if (!esAdmin && !idComponente && !idCompetencia) q.set('vista', 'todos')
    q.set('pagina', '0')
    setParams(q)
  }, [setParams, esAdmin])

  const irALaRuta = useCallback(() => setParams(new URLSearchParams()), [setParams])

  const irPagina = useCallback((p: number) => {
    const q = new URLSearchParams(params)
    q.set('pagina', String(p))
    setParams(q)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [params, setParams])

  const nombreComponente = listaComponentes.find(c => c.id === componente)?.nombre
  const cantidadComponente = listaComponentes.find(c => c.id === componente)?.cantidad ?? 0

  const [porConfirmar, setPorConfirmar] = useState<Tarjeta | null>(null)

  const cambiarEstado = useCallback(async (tarjeta: Tarjeta) => {
    const nuevo = tarjeta.estado === 'Activo' ? 'Desactivado' : 'Activo'
    setPorConfirmar(null)
    setCambiandoEstado(tarjeta.id)
    try {
      await api(`/ejercicios/${tarjeta.id}/estado`, { method: 'PATCH', body: { estado: nuevo } })
      toast(nuevo === 'Activo' ? `Activamos el ejercicio ${tarjeta.numero}` : `Desactivamos el ejercicio ${tarjeta.numero}`, {
        description: nuevo === 'Activo'
          ? 'Ya está disponible para los estudiantes.'
          : 'Deja de estar disponible, pero conserva sus intentos.',
      })
      setReintento(n => n + 1)
    } catch (e) {
      setError(mensajeDe(e))
    } finally {
      setCambiandoEstado(null)
    }
  }, [])

  const avisoDeError = error && (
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
  )

  if (modoRuta) {
    const cargando = cargandoComponentes || (componentes !== null && cargandoRuta)
    const vacio = !cargando && !error && componentes !== null && componentes.total === 0

    return (
      <div className="superficie-oscura animate-entrar space-y-6">
        {avisoDeError}

        {cargando && (
          <div aria-busy="true" aria-live="polite" className="space-y-6">
            <span className="sr-only">Cargando tu ruta de práctica</span>
            <Skeleton className="h-[164px] w-full rounded-panel" />
            <Skeleton className="h-6 w-64" />
            <div className="space-y-3.5">
              {Array.from({ length: 3 }, (_, i) => <RutaDeComponenteEsqueleto key={i} />)}
            </div>
          </div>
        )}

        {vacio && (
          <EstadoVacio
            titulo="Aún no hay ejercicios disponibles"
            descripcion="Vuelve más tarde: tu profesor aún no ha publicado ejercicios para practicar."
          />
        )}

        {!cargando && !vacio && componentes && (
          <>
            {destacado && (
              <section
                data-sobre-marino
                className="relative isolate overflow-hidden rounded-panel bg-[linear-gradient(120deg,#3b2fa8,var(--color-violeta-600)_60%,#8b7cf0)] px-7 py-9 shadow-[0_18px_40px_-18px_rgb(107_92_231/0.8)] sm:px-10 sm:py-11"
              >
                <RosaDeLosVientos
                  className="pointer-events-none absolute -top-[46px] -right-[34px] -z-10 size-[220px] text-white opacity-[0.16]"
                />
                <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:gap-[34px]">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold tracking-[0.1em] text-ambar-200 uppercase">Empieza por aquí</p>
                    <h2 className="mt-2.5 max-w-[620px] text-2xl leading-[1.2] font-bold text-white sm:text-3xl">
                      {destacado.ejercicio.componente} · Ejercicio {destacado.ejercicio.numero}
                    </h2>
                    <p className="mt-2 max-w-[560px] text-md leading-relaxed text-white/85">
                      {destacado.primeraVez
                        ? `${destacado.ejercicio.competencia} · Nivel ${destacado.ejercicio.nivel.toLowerCase()}`
                        : destacado.porcentajeDelComponente === null
                          ? `Todavía no has practicado ${destacado.ejercicio.componente}.`
                          : `Es donde más te está costando: llevas ${pct(destacado.porcentajeDelComponente)} de aciertos.`}
                    </p>
                  </div>
                  <Button asChild variant="acento" size="lg" className="max-sm:w-full">
                    <Link to={`/ejercicios/${destacado.ejercicio.id}?componente=${destacado.ejercicio.idComponente}`}>
                      Empezar
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </section>
            )}

            <div className="flex flex-wrap items-baseline justify-between gap-x-3.5 gap-y-1">
              <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <h1 className="text-xl font-bold text-white">Tu ruta de práctica</h1>
                <p className="text-base text-sobre-fondo-suave">
                  {componentes.total} ejercicios en {enPalabras(listaComponentes.length)} componentes
                </p>
              </div>
              <Link
                to="/banco?vista=todos"
                className="text-sm font-bold text-sobre-fondo-suave underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Ver todos los ejercicios
              </Link>
            </div>

            <div className="space-y-4">
              {listaComponentes.map(c => (
                <RutaDeComponente key={c.id} componente={c} ejercicios={porComponente[c.id] ?? []} />
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  const cargando = cargandoLista
  const vacio = !cargando && !error && datos !== null && datos.contenido.length === 0

  return (
    <div className="animate-entrar space-y-6">
      {esAdmin ? (
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Banco de ejercicios</h1>
            <p className="mt-1.5 text-base text-sobre-fondo-suave">Revisa lo publicado y agrega ejercicios nuevos.</p>
          </div>
          <Button asChild variant="acento">
            <Link to="/admin/ejercicios/nuevo">
              <Plus aria-hidden="true" />
              Crear ejercicio
            </Link>
          </Button>
        </header>
      ) : nombreComponente ? (
        <CabeceraDeLista nombre={nombreComponente} cantidad={competencia ? datos?.totalElementos ?? cantidadComponente : cantidadComponente} />
      ) : verTodos ? (
        <CabeceraTodos cantidad={competencia ? datos?.totalElementos ?? 0 : componentes?.total ?? 0} />
      ) : null}

      {componentes ? (
        <div role="group" aria-label="Filtrar por componente" className="flex flex-wrap gap-2.5">
          <Pildora
            activo={componente === null}
            nombre={esAdmin ? 'Todos' : 'Todos los componentes'}
            cantidad={componentes.total}
            conIcono={false}
            onClick={() => filtrar(null, competencia)}
          />
          {listaComponentes.map(c => (
            <Pildora
              key={c.id}
              activo={componente === c.id}
              nombre={c.nombre}
              cantidad={c.cantidad}
              conIcono
              onClick={() => filtrar(c.id, competencia)}
            />
          ))}
        </div>
      ) : null}

      {!esAdmin && competencias.length > 0 && (
        <div role="group" aria-label="Filtrar por competencia" className="flex flex-wrap gap-2.5">
          <Pildora
            activo={competencia === null}
            nombre="Todas las competencias"
            conIcono={false}
            onClick={() => filtrar(componente, null)}
          />
          {competencias.map(c => (
            <Pildora
              key={c.id}
              activo={competencia === c.id}
              nombre={c.nombre}
              conIcono={false}
              onClick={() => filtrar(componente, c.id)}
            />
          ))}
        </div>
      )}

      {!componentes && cargandoComponentes ? (
        <div className="flex flex-wrap gap-2.5" aria-hidden="true">
          {[92, 168, 132, 140].map((w, i) => <Skeleton key={i} className="h-11 rounded-full" style={{ width: w }} />)}
        </div>
      ) : null}

      {avisoDeError}

      <div aria-busy={cargando} aria-live="polite">
        {cargando && (
          <>
            <span className="sr-only">Cargando ejercicios</span>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => <TarjetaEjercicioEsqueleto key={i} />)}
            </div>
          </>
        )}

        {vacio && (competencia ? (
          <EstadoVacio
            titulo="No hay ejercicios con estos filtros"
            descripcion="Prueba con otra competencia u otro componente."
            accion={<Button variant="contorno" onClick={() => filtrar(componente, null)}>Quitar el filtro de competencia</Button>}
          />
          ) : (
          <EstadoVacio
            titulo={componente
              ? 'Aún no hay ejercicios disponibles para este componente'
              : esAdmin ? 'Aún no hay ejercicios registrados' : 'Aún no hay ejercicios disponibles'}
            descripcion={
              componente
                ? `Aún no hay ejercicios de ${nombreComponente ?? 'este componente'}. Prueba con otro.`
                : esAdmin
                  ? 'Crea el primer ejercicio para que los estudiantes puedan practicar.'
                  : 'Vuelve más tarde: tu profesor aún no ha publicado ejercicios.'
            }
            accion={
              componente
                ? <Button variant="contorno" onClick={esAdmin ? () => filtrar(null) : irALaRuta}>{esAdmin ? 'Ver todo el banco' : 'Volver a la ruta'}</Button>
                : esAdmin
                  ? <Button asChild variant="acento"><Link to="/admin/ejercicios/nuevo">Crear ejercicio</Link></Button>
                  : undefined
            }
          />
        ))}

        {!cargando && datos && datos.contenido.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {datos.contenido.map(t =>
              esAdmin
                ? (
                    <TarjetaEjercicioAdmin
                      key={t.id}
                      tarjeta={t}
                      mostrarComponente={componente === null}
                      cambiandoEstado={cambiandoEstado === t.id}
                      onCambiarEstado={setPorConfirmar}
                    />
                  )
                : (
                    <TarjetaEjercicio
                      key={t.id}
                      tarjeta={t}
                      mostrarComponente={componente === null}
                      destino={`/ejercicios/${t.id}${filtroDeLista(componente, competencia)}`}
                    />
                  ),
            )}
          </div>
        )}
      </div>

      {!cargando && datos && datos.totalPaginas > 1 && (
        <div className="pt-2">
          <Paginacion pagina={datos.pagina} totalPaginas={datos.totalPaginas} onCambiar={irPagina} />
        </div>
      )}
      <Dialog open={porConfirmar !== null} onOpenChange={abierto => { if (!abierto) setPorConfirmar(null) }}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>
              {porConfirmar?.estado === 'Activo'
                ? `¿Desactivar el ejercicio ${porConfirmar?.numero}?`
                : `¿Activar el ejercicio ${porConfirmar?.numero}?`}
            </DialogTitle>
            <DialogDescription>
              {porConfirmar?.estado === 'Activo'
                ? 'Dejará de estar disponible para los estudiantes. No se elimina y conserva sus intentos.'
                : 'Volverá a estar disponible para los estudiantes en el banco y en los filtros.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant={porConfirmar?.estado === 'Activo' ? 'principal' : 'acento'}
              onClick={() => { if (porConfirmar) void cambiarEstado(porConfirmar) }}
            >
              {porConfirmar?.estado === 'Activo' ? 'Desactivar' : 'Activar'}
            </Button>
            <Button type="button" variant="contorno" onClick={() => setPorConfirmar(null)}>Cancelar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
