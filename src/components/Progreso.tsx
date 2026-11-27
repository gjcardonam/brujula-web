import { useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from 'cn'
import type { Progreso } from '@/api/types'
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
  const margen = { izq: 40, der: 30, arr: 56, aba: 20 }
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
  const cambio = puntos.length > 1 ? ultimo.porcentaje - puntos[puntos.length - 2].porcentaje : null
  const indiceMejor = puntos.indexOf(mejor)

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <h2 id="titulo-simulacros" className="text-lg font-bold text-marino-800">Simulacros</h2>
        <div className="text-right">
          <p className="text-xs font-bold text-texto-suave">Último resultado</p>
          <p className="flex items-center justify-end gap-2">
            {cambio !== null && (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold',
                  cambio > 0 ? 'bg-exito-50 text-exito-700' : cambio < 0 ? 'bg-error-50 text-error-700' : 'bg-hueso text-texto-suave',
                )}
                title="Frente al simulacro anterior"
              >
                {cambio > 0 ? <TrendingUp className="size-3.5" aria-hidden="true" />
                  : cambio < 0 ? <TrendingDown className="size-3.5" aria-hidden="true" />
                    : <Minus className="size-3.5" aria-hidden="true" />}
                {cambio > 0 ? '+' : ''}{Math.round(cambio)}
                <span className="sr-only"> puntos frente al anterior</span>
              </span>
            )}
            <span className="font-titular text-4xl leading-none font-bold text-marino-800">{cifra(ultimo.porcentaje)}</span>
          </p>
        </div>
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
                fill={i === indiceMejor ? 'var(--color-ambar-500)' : 'var(--color-superficie)'}
                stroke={i === indiceMejor ? 'var(--color-ambar-700)' : 'var(--color-violeta-600)'} strokeWidth="3" />
              <text x={x(i)} y={y(p.porcentaje) + 4} textAnchor="middle" fontSize="11" fontWeight="800"
                fill="var(--color-marino-800)">{i + 1}</text>
              {i === indiceMejor && (
                <path d={`M${x(i)} ${y(p.porcentaje) - 14} v-24 l14 6 l-14 6`} fill="var(--color-ambar-500)"
                  stroke="var(--color-ambar-700)" strokeWidth="1.5" strokeLinejoin="round" />
              )}
              {(i === puntos.length - 1 || i === indiceMejor) && activo !== i && (
                <text x={x(i)} y={y(p.porcentaje) - (i === indiceMejor ? 44 : 20)} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-marino-800)">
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
