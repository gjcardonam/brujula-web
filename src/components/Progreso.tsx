import { useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Award, Lock, Share2 } from 'lucide-react'
import { cn } from 'cn'
import type { Logro, Progreso } from '@/api/types'
import { Button } from '@/components/ui/button'
import { fecha, porcentaje } from '@/utils/formato'

function cifra(valor: number) {
  return `${Math.round(valor)}%`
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
  const margen = { izq: 40, der: 30, arr: 44, aba: 20 }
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
          <path d={linea} fill="none" stroke="var(--color-violeta-600)" strokeWidth="3" strokeDasharray="2 7" strokeLinejoin="round" strokeLinecap="round" />
          {puntos.map((p, i) => (
            <g key={p.id} className="cursor-pointer" tabIndex={0} role="link"
              aria-label={`Simulacro ${i + 1}, ${fecha(p.fecha)}: ${porcentaje(p.porcentaje)}. Ver resultado`}
              onMouseEnter={() => setActivo(i)} onFocus={() => setActivo(i)}
              onClick={() => navigate(`/simulacros/${p.id}/resultado`)}
              onKeyDown={e => { if (e.key === 'Enter') navigate(`/simulacros/${p.id}/resultado`) }}>
              <rect x={x(i) - 20} y={margen.arr - 20} width="40" height={alto - margen.arr - margen.aba + 40} fill="transparent" />
              <circle cx={x(i)} cy={y(p.porcentaje)} r={activo === i ? 14 : 12}
                fill={i === indiceMejor ? 'var(--color-ambar-500)' : 'white'}
                stroke={i === indiceMejor ? 'var(--color-ambar-700)' : 'var(--color-violeta-600)'} strokeWidth="3" />
              <text x={x(i)} y={y(p.porcentaje) + 4} textAnchor="middle" fontSize="11" fontWeight="800"
                fill="var(--color-marino-800)">{i + 1}</text>
              {i === indiceMejor && (
                <path d={`M${x(i)} ${y(p.porcentaje) - 14} v-24 l14 6 l-14 6`} fill="var(--color-ambar-500)"
                  stroke="var(--color-ambar-700)" strokeWidth="1.5" strokeLinejoin="round" />
              )}
              {(i === puntos.length - 1 || i === indiceMejor) && activo !== i && (
                <text x={x(i) + (i === indiceMejor ? 26 : 0)} y={y(p.porcentaje) - (i === indiceMejor ? 26 : 20)} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-marino-800)">
                  {cifra(p.porcentaje)}
                </text>
              )}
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
