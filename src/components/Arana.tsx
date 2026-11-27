import { Link } from 'react-router-dom'
import type { AreaDelPerfil, Item } from '@/api/types'

interface Eje { tipo: 'COMPONENTE' | 'COMPETENCIA'; id: number; nombre: string; ahora: number | null; antes: number | null }

const CORTO: Record<string, string> = {
  'Álgebra y cálculo': 'Álgebra',
  'Interpretación y representación': 'Interpretación',
  'Formulación y ejecución': 'Formulación',
}

export function Arana({ perfil, componentes, competencias }: {
  perfil: AreaDelPerfil[]
  componentes: Item[]
  competencias: Item[]
}) {
  const ejes: Eje[] = [
    ...componentes.map(c => ({ tipo: 'COMPONENTE' as const, ...c })),
    ...competencias.map(c => ({ tipo: 'COMPETENCIA' as const, ...c })),
  ].map(e => {
    const a = perfil.find(p => p.tipo === e.tipo && p.id === e.id)
    return { ...e, ahora: a?.ahora ?? null, antes: a?.antes ?? null }
  })
  const hayAntes = ejes.some(e => e.antes !== null)
  const lado = 480
  const centro = lado / 2
  const radio = 178
  const punto = (i: number, valor: number) => {
    const angulo = -Math.PI / 2 + (i * 2 * Math.PI) / ejes.length
    const r = (radio * Math.min(100, Math.max(0, valor))) / 100
    return [centro + r * Math.cos(angulo), centro + r * Math.sin(angulo)] as const
  }
  const poligono = (valores: (number | null)[]) => valores.map((v, i) => punto(i, v ?? 0).join(',')).join(' ')
  const crecimiento = ejes
    .filter(e => e.ahora !== null && e.antes !== null)
    .map(e => ({ e, delta: (e.ahora ?? 0) - (e.antes ?? 0) }))
    .sort((a, b) => b.delta - a.delta)[0]

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-marino-800">
        <span className="inline-flex items-center gap-2 font-bold"><span aria-hidden="true" className="h-3.5 w-6 rounded-full bg-[linear-gradient(90deg,#8b7cf0,var(--color-violeta-600))]" />Esta semana</span>
        {hayAntes && <span className="inline-flex items-center gap-2 font-bold"><span aria-hidden="true" className="h-0 w-6 border-t-[3px] border-dashed border-ambar-500" />Semana pasada</span>}
      </div>
      <svg viewBox={`-95 -10 ${lado + 190} ${lado + 20}`} className="w-full max-w-[640px]" role="img"
        aria-label={ejes.map(e => `${e.nombre}: ${e.ahora === null ? 'sin intentos esta semana' : `${Math.round(e.ahora)}%`}`).join('; ')}>
        <defs>
          <linearGradient id="relleno-arana" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8b7cf0" stopOpacity="0.75" />
            <stop offset="1" stopColor="#3b2fa8" stopOpacity="0.55" />
          </linearGradient>
          <filter id="brillo-arana" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="desenfoque" />
            <feMerge><feMergeNode in="desenfoque" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {[100, 75, 50, 25].map((n, k) => (
          <polygon key={n} points={poligono(ejes.map(() => n))} fill={k % 2 === 0 ? 'var(--color-violeta-50)' : 'var(--color-superficie)'}
            stroke="var(--color-violeta-100)" strokeWidth="1.5" />
        ))}
        {ejes.map((_, i) => {
          const [x, y] = punto(i, 100)
          return <line key={i} x1={centro} y1={centro} x2={x} y2={y} stroke="var(--color-borde)" strokeWidth="1" />
        })}
        <polygon points={poligono(ejes.map(e => e.ahora))} fill="url(#relleno-arana)" stroke="var(--color-violeta-600)" strokeWidth="3" strokeLinejoin="round" filter="url(#brillo-arana)" />
        {hayAntes && (
          <polygon points={poligono(ejes.map(e => e.antes))} fill="none" stroke="var(--color-ambar-500)" strokeWidth="3.5" strokeDasharray="8 6" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {ejes.map((e, i) => {
          const [x, y] = punto(i, e.ahora ?? 0)
          return <circle key={i} cx={x} cy={y} r="6.5" fill="var(--color-violeta-600)" stroke="var(--color-superficie)" strokeWidth="3" />
        })}
        {ejes.map((e, i) => {
          const angulo = -Math.PI / 2 + (i * 2 * Math.PI) / ejes.length
          const x = centro + (radio + 22) * Math.cos(angulo)
          const y = centro + (radio + 24) * Math.sin(angulo)
          const ancla = Math.abs(Math.cos(angulo)) < 0.2 ? 'middle' : Math.cos(angulo) > 0 ? 'start' : 'end'
          const delta = e.ahora !== null && e.antes !== null ? Math.round(e.ahora - e.antes) : null
          return (
            <Link key={i} to={`/banco?${e.tipo === 'COMPONENTE' ? 'componente' : 'competencia'}=${e.id}`}>
              <text x={x} y={y - 6} textAnchor={ancla} fontSize="16" fontWeight="700" fill="var(--color-marino-800)" className="hover:underline">
                {CORTO[e.nombre] ?? e.nombre}
              </text>
              <text x={x} y={y + 13} textAnchor={ancla} fontSize="15" fill="var(--color-texto-suave)">
                {e.ahora === null ? '—' : `${Math.round(e.ahora)}%`}
                {delta !== null && delta !== 0 && (
                  <tspan fontWeight="700" fill={delta > 0 ? 'var(--color-exito-700)' : 'var(--color-error-700)'}>{`  ${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)}`}</tspan>
                )}
              </text>
            </Link>
          )
        })}
      </svg>
      {crecimiento && crecimiento.delta > 0 && (
        <p className="text-center text-base text-marino-800">
          Esta semana subiste más en <strong>{crecimiento.e.nombre}</strong>: {Math.round(crecimiento.delta)} puntos más que la semana pasada.
        </p>
      )}
    </div>
  )
}
