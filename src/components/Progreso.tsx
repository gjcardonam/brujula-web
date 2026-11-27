import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Award, Lock, Share2 } from 'lucide-react'
import { cn } from 'cn'
import type { Celda, Item, Logro, PorArea, PorConfianza, Progreso } from '@/api/types'
import { CONFIANZA } from '@/components/SelectorDeConfianza'
import { IconoComponente, tonoDeComponente } from '@/components/Componente'
import { Button } from '@/components/ui/button'
import { fecha, porcentaje } from '@/utils/formato'

/** Anillo de progreso hacia el 100 %. */
export function Anillo({ valor, color, tamano = 64, grosor = 7, children }: {
  valor: number | null
  color: string
  tamano?: number
  grosor?: number
  children?: React.ReactNode
}) {
  const radio = (tamano - grosor) / 2
  const lleno = valor === null ? 0 : Math.min(100, Math.max(0, valor))
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: tamano, height: tamano }}>
      <svg width={tamano} height={tamano} className="-rotate-90" aria-hidden="true">
        <circle cx={tamano / 2} cy={tamano / 2} r={radio} fill="none" stroke="var(--color-hueso)" strokeWidth={grosor} />
        {lleno > 0 && (
          <circle cx={tamano / 2} cy={tamano / 2} r={radio} fill="none" stroke={color} strokeWidth={grosor}
            strokeLinecap="round" pathLength={100} strokeDasharray={`${lleno} 100`} />
        )}
      </svg>
      <span className="absolute inset-0 grid place-items-center">{children}</span>
    </span>
  )
}

function cifra(valor: number) {
  return `${Math.round(valor)}%`
}

/** Tarjetas por componente o por competencia: anillo, aciertos y acceso directo a practicar. */
export function TarjetasDeArea({ areas, todas, tipo }: { areas: PorArea[]; todas: Item[]; tipo: 'componente' | 'competencia' }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {todas.map(item => {
        const area = areas.find(a => a.id === item.id && a.intentados > 0) ?? null
        const tono = tonoDeComponente(item.nombre)
        const color = tipo === 'componente' ? `var(--color-${tono.clave}-600)` : 'var(--color-marino-700)'
        return (
          <li key={item.id}>
            <Link
              to={`/banco?${tipo}=${item.id}`}
              className="group flex h-full items-center gap-4 rounded-tarjeta-lg border-2 border-b-[5px] border-borde-fuerte bg-superficie px-4 py-4 transition-[transform,border-color] hover:-translate-y-0.5 hover:border-marino-200 active:translate-y-[3px] active:border-b-2"
            >
              <Anillo valor={area?.porcentajeAciertos ?? null} color={color} tamano={72} grosor={8}>
                {tipo === 'componente'
                  ? <IconoComponente nombre={item.nombre} className={cn('size-6', tono.icono)} />
                  : <span className="font-titular text-sm font-bold text-marino-800">{area ? cifra(area.porcentajeAciertos) : '—'}</span>}
              </Anillo>
              <span className="min-w-0 flex-1">
                <span className="block text-base leading-tight font-bold text-marino-800">{item.nombre}</span>
                {tipo === 'componente' && (
                  <span className="mt-1 block font-titular text-2xl leading-none font-bold text-marino-800">
                    {area ? porcentaje(area.porcentajeAciertos) : '—'}
                  </span>
                )}
                <span className="mt-1 block text-xs text-texto-suave">
                  {area ? `${area.correctas} de ${area.intentados} correctas` : 'Sin intentos'}
                </span>
                <span className={cn('mt-1.5 inline-flex items-center gap-1 text-sm font-bold', tipo === 'componente' ? tono.texto : 'text-marino-700')}>
                  Practicar
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function MapaDeAreas({ celdas, componentes, competencias }: {
  celdas: Celda[]
  componentes: Item[]
  competencias: Item[]
}) {
  const buscar = (c: number, k: number) => celdas.find(x => x.idComponente === c && x.idCompetencia === k)
  const conIntentos = celdas.filter(c => c.intentos > 0)
  const masBajo = conIntentos.length > 1
    ? conIntentos.reduce((a, b) => (b.porcentaje < a.porcentaje ? b : a))
    : null
  return (
    <div className="-mx-6 overflow-x-auto px-6">
      <table className="w-full min-w-[600px] table-fixed border-separate border-spacing-2 text-sm">
        <colgroup>
          <col className="w-[150px]" />
          {competencias.map(k => <col key={k.id} />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" />
            {competencias.map(k => (
              <th key={k.id} scope="col" className="px-1 pb-1 text-left align-bottom text-xs font-bold text-texto-suave">{k.nombre}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {componentes.map(c => {
            const tono = tonoDeComponente(c.nombre)
            return (
              <tr key={c.id}>
                <th scope="row" className="pr-2 text-left">
                  <span className="flex items-center gap-2 text-sm font-bold text-marino-800">
                    <span aria-hidden="true" className={cn('grid size-7 shrink-0 place-items-center rounded-ficha', tono.fondoSuave, tono.icono)}>
                      <IconoComponente nombre={c.nombre} className="size-4" />
                    </span>
                    {c.nombre}
                  </span>
                </th>
                {competencias.map(k => {
                  const celda = buscar(c.id, k.id)
                  const esElMasBajo = masBajo !== null && celda === masBajo
                  return (
                    <td key={k.id} className="p-0">
                      <Link
                        to={`/banco?componente=${c.id}&competencia=${k.id}`}
                        aria-label={`${c.nombre}, ${k.nombre}: ${celda ? `${celda.correctas} de ${celda.intentos} correctas` : 'sin intentos'}. Practicar`}
                        className={cn(
                          'group flex h-[76px] items-center gap-3 rounded-control-lg border-2 px-3 transition-[transform,border-color,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_4px_0_rgb(0_0_0/0.10)]',
                          celda ? 'border-borde bg-superficie hover:border-marino-200' : 'border-dashed border-borde-fuerte',
                          esElMasBajo && 'border-ambar-500 bg-ambar-50 hover:border-ambar-600',
                        )}
                      >
                        <Anillo valor={celda?.porcentaje ?? null} color={`var(--color-${tono.clave}-600)`} tamano={50} grosor={6}>
                          <span className="font-titular text-[12px] font-bold text-marino-800">{celda ? cifra(celda.porcentaje) : '—'}</span>
                        </Anillo>
                        <span className="min-w-0 flex-1 leading-tight">
                          <span className="block text-xs text-texto-suave">{celda ? `${celda.correctas} de ${celda.intentos}` : 'Sin intentos'}</span>
                          {esElMasBajo
                            ? <span className="block text-xs font-bold text-ambar-700">Lo más bajo</span>
                            : <span className="block text-xs font-bold text-marino-700 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Practicar</span>}
                        </span>
                      </Link>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function aciertoDe(niveles: PorConfianza[], incluidos: number[]) {
  const grupo = niveles.filter(n => incluidos.includes(n.nivel))
  const total = grupo.reduce((a, n) => a + n.intentados, 0)
  const bien = grupo.reduce((a, n) => a + n.correctas, 0)
  return { total, valor: total ? (bien * 100) / total : 0 }
}

function lecturaDeConfianza(niveles: PorConfianza[]): string {
  const seguro = aciertoDe(niveles, [4, 5])
  const dudando = aciertoDe(niveles, [1, 2])
  if (seguro.total < 3 || dudando.total < 3) {
    return 'Todavía hay pocas respuestas para comparar cuándo estás seguro y cuándo dudas.'
  }
  const s = cifra(seguro.valor)
  const d = cifra(dudando.valor)
  if (seguro.valor - dudando.valor >= 15) return `Te conoces bien: cuando estás seguro aciertas ${s} y cuando dudas, ${d}.`
  if (seguro.valor <= dudando.valor) {
    return `Cuando estás seguro aciertas ${s}, igual o menos que cuando dudas (${d}). Antes de marcar «Seguro», revisa por qué descartas las otras opciones.`
  }
  return `Cuando estás seguro aciertas ${s} y cuando dudas, ${d}. La diferencia es poca: revisa un poco más antes de marcar «Seguro».`
}

export function Confianza({ niveles }: { niveles: PorConfianza[] }) {
  const alto = 150
  return (
    <div className="space-y-5">
      <p className="text-base font-semibold text-marino-800">{lecturaDeConfianza(niveles)}</p>
      <ul className="grid grid-cols-5 gap-2 sm:gap-4" aria-label="Aciertos según qué tan seguro estabas">
        {CONFIANZA.map(({ nivel, palabra }) => {
          const n = niveles.find(x => x.nivel === nivel && x.intentados > 0)
          const valor = n ? n.porcentajeCorrectas : 0
          return (
            <li key={nivel} className="flex flex-col items-center gap-2 text-center">
              <span className="font-titular text-sm font-bold text-marino-800 sm:text-base">{n ? cifra(valor) : '—'}</span>
              <span className="relative w-full max-w-[64px] overflow-hidden rounded-t-[10px] rounded-b-[4px] bg-hueso" style={{ height: alto }}>
                <span
                  className="absolute inset-x-0 bottom-0 rounded-t-[10px] bg-[linear-gradient(180deg,var(--color-ambar-500),var(--color-ambar-600))]"
                  style={{ height: `${n ? Math.max(4, valor) : 0}%` }}
                />
              </span>
              <span className="text-xs leading-tight font-bold text-marino-800 sm:text-sm">{palabra}</span>
              <span className="-mt-1.5 text-[11px] text-texto-suave">{n ? `${n.correctas} de ${n.intentados}` : 'sin marcar'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function EvolucionDeSimulacros({ puntos }: { puntos: Progreso['simulacros'] }) {
  const navigate = useNavigate()
  const [activo, setActivo] = useState<number | null>(null)
  const contenedor = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(600)
  useLayoutEffect(() => {
    const el = contenedor.current
    if (!el) return
    const medir = () => setAncho(Math.max(280, el.clientWidth))
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    return () => observador.disconnect()
  }, [])
  const alto = 240
  const margen = { izq: 40, der: 24, arr: 30, aba: 34 }
  const x = (i: number) => margen.izq + (puntos.length === 1 ? (ancho - margen.izq - margen.der) / 2
    : (i * (ancho - margen.izq - margen.der)) / (puntos.length - 1))
  const y = (v: number) => margen.arr + ((100 - v) * (alto - margen.arr - margen.aba)) / 100
  const linea = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.porcentaje)}`).join(' ')
  const area = puntos.length > 1
    ? `${linea} L${x(puntos.length - 1)},${y(0)} L${x(0)},${y(0)} Z`
    : ''
  const punto = activo === null ? null : puntos[activo]
  const ultimo = puntos[puntos.length - 1]
  const mejor = puntos.reduce((a, b) => (b.porcentaje > a.porcentaje ? b : a))
  const promedio = puntos.reduce((a, b) => a + b.porcentaje, 0) / puntos.length
  const indiceMejor = puntos.indexOf(mejor)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5">
        {[
          { etiqueta: 'Último', valor: porcentaje(ultimo.porcentaje) },
          { etiqueta: 'Mejor', valor: porcentaje(mejor.porcentaje) },
          { etiqueta: 'Promedio', valor: porcentaje(promedio) },
          { etiqueta: 'Simulacros', valor: String(puntos.length) },
        ].map(c => (
          <span key={c.etiqueta} className="inline-flex items-baseline gap-2 rounded-full bg-violeta-50 px-4 py-2">
            <span className="text-xs font-bold text-violeta-700">{c.etiqueta}</span>
            <span className="font-titular text-base font-bold text-marino-800">{c.valor}</span>
          </span>
        ))}
      </div>
      <div ref={contenedor} className="relative">
        <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} className="block max-w-full" role="img"
          aria-label={`Porcentaje de aciertos en tus ${puntos.length} simulacros`}
          onMouseLeave={() => setActivo(null)}>
          <defs>
            <linearGradient id="relleno-simulacros" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-violeta-600)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--color-violeta-600)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 25, 50, 75, 100].map(v => (
            <g key={v}>
              <line x1={margen.izq} x2={ancho - margen.der} y1={y(v)} y2={y(v)} stroke="var(--color-borde)"
                strokeWidth="1" strokeDasharray={v === 100 ? '5 5' : undefined} />
              <text x={margen.izq - 10} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-texto-suave)">{v}</text>
            </g>
          ))}
          <text x={ancho - margen.der} y={y(100) - 8} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--color-violeta-700)">Meta 100 %</text>
          {area && <path d={area} fill="url(#relleno-simulacros)" />}
          {activo !== null && (
            <line x1={x(activo)} x2={x(activo)} y1={margen.arr} y2={alto - margen.aba} stroke="var(--color-texto-tenue)" strokeWidth="1" />
          )}
          <path d={linea} fill="none" stroke="var(--color-violeta-600)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {puntos.map((p, i) => (
            <g key={p.id} className="cursor-pointer" tabIndex={0} role="link"
              aria-label={`Simulacro ${i + 1}, ${fecha(p.fecha)}: ${porcentaje(p.porcentaje)}. Ver resultado`}
              onMouseEnter={() => setActivo(i)} onFocus={() => setActivo(i)}
              onClick={() => navigate(`/simulacros/${p.id}/resultado`)}
              onKeyDown={e => { if (e.key === 'Enter') navigate(`/simulacros/${p.id}/resultado`) }}>
              <rect x={x(i) - 20} y={margen.arr - 20} width="40" height={alto - margen.arr - margen.aba + 40} fill="transparent" />
              <circle cx={x(i)} cy={y(p.porcentaje)} r={activo === i ? 8 : 6}
                fill={i === indiceMejor ? 'var(--color-ambar-500)' : 'var(--color-violeta-600)'} stroke="white" strokeWidth="2.5" />
              {(i === puntos.length - 1 || i === indiceMejor) && activo !== i && (
                <text x={x(i)} y={y(p.porcentaje) - 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-marino-800)">
                  {cifra(p.porcentaje)}
                </text>
              )}
              <text x={x(i)} y={alto - 10} textAnchor="middle" fontSize="11" fill="var(--color-texto-suave)">{i + 1}</text>
            </g>
          ))}
        </svg>
        {punto && activo !== null && (
          <div
            className="pointer-events-none absolute rounded-control bg-marino-800 px-3 py-2 text-xs text-white shadow-lg"
            style={{ left: Math.min(Math.max(x(activo), 80), ancho - 80), top: Math.max(0, y(punto.porcentaje) - 70), transform: 'translateX(-50%)' }}
          >
            <p className="font-bold">Simulacro {activo + 1} · {porcentaje(punto.porcentaje)}</p>
            <p className="whitespace-nowrap opacity-80">{punto.correctas} de {punto.totalPreguntas} · {fecha(punto.fecha)}</p>
          </div>
        )}
      </div>
    </div>
  )
}

async function imagenDelLogro(logro: Logro, nombre: string | null): Promise<Blob | null> {
  const lado = 1080
  const lienzo = document.createElement('canvas')
  lienzo.width = lado
  lienzo.height = lado
  const c = lienzo.getContext('2d')
  if (!c) return null
  const fondo = c.createLinearGradient(0, 0, lado, lado)
  fondo.addColorStop(0, '#0f1a36')
  fondo.addColorStop(1, '#3b2fa8')
  c.fillStyle = fondo
  c.fillRect(0, 0, lado, lado)
  c.fillStyle = '#f5b841'
  c.beginPath()
  c.arc(lado / 2, 380, 150, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#0f1a36'
  c.font = 'bold 150px sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('★', lado / 2, 390)
  c.fillStyle = '#ffffff'
  c.font = 'bold 76px sans-serif'
  c.fillText(logro.nombre, lado / 2, 640)
  c.font = '40px sans-serif'
  c.fillStyle = '#d7d2f8'
  c.fillText(logro.descripcion, lado / 2, 720)
  if (nombre) c.fillText(nombre, lado / 2, 800)
  c.font = 'bold 44px sans-serif'
  c.fillStyle = '#f5b841'
  c.fillText('Brújula · preparación Saber 11', lado / 2, 960)
  return new Promise(resolve => lienzo.toBlob(resolve, 'image/png'))
}

async function compartir(logro: Logro, nombre: string | null) {
  const blob = await imagenDelLogro(logro, nombre)
  if (!blob) return
  const archivo = new File([blob], `logro-${logro.clave}.png`, { type: 'image/png' })
  const datos = { files: [archivo], title: logro.nombre, text: `${logro.nombre} en Brújula` }
  if (navigator.canShare?.(datos)) {
    try { await navigator.share(datos) } catch { void 0 }
    return
  }
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = archivo.name
  enlace.click()
  URL.revokeObjectURL(url)
}

export function Logros({ logros, nombre }: { logros: Logro[]; nombre: string | null }) {
  const obtenidos = logros.filter(l => l.obtenidoEn)
  const pendientes = logros.filter(l => !l.obtenidoEn).sort((a, b) => b.progreso / b.meta - a.progreso / a.meta)
  return (
    <div className="space-y-4">
      <p className="text-sm text-texto-suave">{obtenidos.length} de {logros.length}</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[...obtenidos, ...pendientes].map(l => {
          const listo = !!l.obtenidoEn
          return (
            <li key={l.clave} className={cn('flex items-start gap-3.5 rounded-control-lg border-2 px-4 py-3.5', listo ? 'border-ambar-500 bg-ambar-50' : 'border-borde')}>
              <span aria-hidden="true" className={cn('grid size-11 shrink-0 place-items-center rounded-full', listo ? 'bg-ambar-500 text-marino-800' : 'bg-hueso text-texto-tenue')}>
                {listo ? <Award className="size-6" strokeWidth={2.2} /> : <Lock className="size-5" strokeWidth={2.2} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-marino-800">{l.nombre}</p>
                <p className="text-sm text-texto-suave">{l.descripcion}</p>
                {listo ? (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-texto-suave">{fecha(l.obtenidoEn)}</span>
                    <Button type="button" variant="contorno" size="sm" onClick={() => void compartir(l, nombre)}>
                      <Share2 aria-hidden="true" />
                      Compartir
                    </Button>
                  </div>
                ) : (
                  <div className="mt-2">
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-hueso">
                      <div className="h-full rounded-full bg-marino-700" style={{ width: `${Math.min(100, (l.progreso * 100) / l.meta)}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-texto-suave">{l.progreso} de {l.meta}</p>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
