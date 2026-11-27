import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Lock, Share2 } from 'lucide-react'
import { cn } from 'cn'
import type { Celda, Item, Logro, Progreso } from '@/api/types'
import { Button } from '@/components/ui/button'
import { fecha, porcentaje } from '@/utils/formato'

const ESCALA = [
  { desde: 80, fondo: 'bg-violeta-700', texto: 'text-white' },
  { desde: 60, fondo: 'bg-violeta-600', texto: 'text-white' },
  { desde: 40, fondo: 'bg-violeta-200', texto: 'text-marino-800' },
  { desde: 20, fondo: 'bg-violeta-100', texto: 'text-marino-800' },
  { desde: 0, fondo: 'bg-violeta-50', texto: 'text-marino-800' },
]

function tonoDe(valor: number) {
  return ESCALA.find(e => valor >= e.desde) ?? ESCALA[ESCALA.length - 1]
}

export function MapaDeAreas({ celdas, componentes, competencias }: {
  celdas: Celda[]
  componentes: Item[]
  competencias: Item[]
}) {
  const buscar = (c: number, k: number) => celdas.find(x => x.idComponente === c && x.idCompetencia === k)
  return (
    <div className="-mx-6 overflow-x-auto px-6">
      <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-sm">
        <thead>
          <tr>
            <th scope="col" className="w-[150px]" />
            {competencias.map(k => (
              <th key={k.id} scope="col" className="px-1 pb-1 text-left text-xs font-bold text-texto-suave">{k.nombre}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {componentes.map(c => (
            <tr key={c.id}>
              <th scope="row" className="pr-2 text-left text-sm font-bold text-marino-800">{c.nombre}</th>
              {competencias.map(k => {
                const celda = buscar(c.id, k.id)
                const tono = celda ? tonoDe(celda.porcentaje) : null
                return (
                  <td key={k.id} className="p-0">
                    <Link
                      to={`/banco?componente=${c.id}&competencia=${k.id}`}
                      title={celda ? `${c.nombre} · ${k.nombre}: ${celda.correctas} de ${celda.intentos} correctas` : `${c.nombre} · ${k.nombre}: sin intentos`}
                      className={cn(
                        'flex h-[68px] flex-col justify-center rounded-control px-3 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_4px_0_rgb(0_0_0/0.12)]',
                        tono ? cn(tono.fondo, tono.texto) : 'border-2 border-dashed border-borde-fuerte text-texto-suave',
                      )}
                    >
                      <span className="font-titular text-lg leading-none font-bold">{celda ? porcentaje(celda.porcentaje) : '—'}</span>
                      <span className="mt-1 text-xs opacity-80">{celda ? `${celda.correctas} de ${celda.intentos}` : 'Sin intentos'}</span>
                    </Link>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center gap-2 text-xs text-texto-suave" aria-hidden="true">
        <span>0 %</span>
        {[...ESCALA].reverse().map(e => <span key={e.desde} className={cn('h-3 w-8 rounded-sm', e.fondo)} />)}
        <span>100 %</span>
      </div>
    </div>
  )
}

export function Confianza({ datos }: { datos: Progreso['confianza'] }) {
  const filas = [
    { titulo: 'Cuando marcas «Seguro» o «Casi seguro»', total: datos.seguro, bien: datos.seguroCorrectas },
    { titulo: 'Cuando marcas «Adiviné» o «No sé»', total: datos.dudando, bien: datos.dudandoCorrectas },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {filas.map(f => (
        <div key={f.titulo} className="rounded-control-lg border-2 border-borde px-4 py-3.5">
          <p className="text-sm font-bold text-texto-suave">{f.titulo}</p>
          <p className="mt-1 font-titular text-2xl font-bold text-marino-800">
            {f.total ? porcentaje((f.bien * 100) / f.total) : '—'}
          </p>
          <p className="text-xs text-texto-suave">
            {f.total ? `aciertas ${f.bien} de ${f.total}` : 'todavía no has marcado esto'}
          </p>
        </div>
      ))}
    </div>
  )
}

export function EvolucionDeSimulacros({ puntos }: { puntos: Progreso['simulacros'] }) {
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
  const alto = 220
  const margen = { izq: 36, der: 16, arr: 14, aba: 24 }
  const x = (i: number) => margen.izq + (puntos.length === 1 ? (ancho - margen.izq - margen.der) / 2
    : (i * (ancho - margen.izq - margen.der)) / (puntos.length - 1))
  const y = (v: number) => margen.arr + ((100 - v) * (alto - margen.arr - margen.aba)) / 100
  const linea = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.porcentaje)}`).join(' ')
  const punto = activo === null ? null : puntos[activo]

  return (
    <div ref={contenedor} className="relative">
      <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} className="block max-w-full" role="img"
        aria-label={`Porcentaje de aciertos en tus ${puntos.length} simulacros`}
        onMouseLeave={() => setActivo(null)}>
        {[0, 50, 100].map(v => (
          <g key={v}>
            <line x1={margen.izq} x2={ancho - margen.der} y1={y(v)} y2={y(v)} stroke="var(--color-borde)" strokeWidth="1" />
            <text x={margen.izq - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-texto-suave)">{v}</text>
          </g>
        ))}
        {activo !== null && (
          <line x1={x(activo)} x2={x(activo)} y1={margen.arr} y2={alto - margen.aba} stroke="var(--color-texto-tenue)" strokeWidth="1" />
        )}
        <path d={linea} fill="none" stroke="var(--color-violeta-600)" strokeWidth="2" strokeLinejoin="round" />
        {puntos.map((p, i) => (
          <g key={p.id} onMouseEnter={() => setActivo(i)} onFocus={() => setActivo(i)} tabIndex={0}
            aria-label={`${fecha(p.fecha)}: ${porcentaje(p.porcentaje)}`}>
            <rect x={x(i) - 16} y={margen.arr} width="32" height={alto - margen.arr - margen.aba} fill="transparent" />
            <circle cx={x(i)} cy={y(p.porcentaje)} r="5" fill="var(--color-violeta-600)" stroke="white" strokeWidth="2" />
          </g>
        ))}
      </svg>
      {punto && activo !== null && (
        <div
          className="pointer-events-none absolute top-0 rounded-control bg-marino-800 px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${(x(activo) / ancho) * 100}%`, transform: 'translateX(-50%)' }}
        >
          <p className="font-bold">{porcentaje(punto.porcentaje)}</p>
          <p className="whitespace-nowrap opacity-80">{punto.correctas} de {punto.totalPreguntas} · {fecha(punto.fecha)}</p>
        </div>
      )}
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
