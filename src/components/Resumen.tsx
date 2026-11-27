import { Link } from 'react-router-dom'
import { BookOpenText, Check, Hourglass, Sparkles, Trophy, TriangleAlert } from 'lucide-react'
import { cn } from 'cn'
import type { Celda, Item, Progreso } from '@/api/types'
import { IconoComponente, tonoDeComponente } from '@/components/Componente'
import { porcentaje } from '@/utils/formato'

// ---------------------------------------------------------------- mapa componente × competencia

const DESDE = [239, 236, 254]
const HASTA = [59, 45, 168]

function fondoPara(valor: number) {
  const t = Math.min(1, Math.max(0, valor / 100))
  const [r, g, b] = DESDE.map((d, i) => Math.round(d + (HASTA[i] - d) * t))
  return { backgroundColor: `rgb(${r} ${g} ${b})` }
}

export function MapaDeZonas({ celdas, componentes, competencias }: {
  celdas: Celda[]
  componentes: Item[]
  competencias: Item[]
}) {
  const buscar = (c: number, k: number) => celdas.find(x => x.idComponente === c && x.idCompetencia === k)
  const conIntentos = celdas.filter(c => c.intentos > 0)
  const ordenadas = [...conIntentos].sort((a, b) => b.porcentaje - a.porcentaje || b.intentos - a.intentos)
  const mejor = ordenadas.length > 1 ? ordenadas[0] : null
  const peor = ordenadas.length > 1
    ? [...conIntentos].sort((a, b) => a.porcentaje - b.porcentaje || b.intentos - a.intentos)[0]
    : null
  return (
    <div className="mx-auto grid max-w-[980px] grid-cols-[auto_repeat(3,1fr)] gap-1.5 sm:grid-cols-[minmax(150px,190px)_repeat(3,1fr)] sm:gap-2.5">
        <span />
        {competencias.map(k => (
          <span key={k.id} className="self-end px-1 pb-1 text-center text-xs font-bold text-marino-800 sm:text-sm">
            <span className="sm:hidden">{k.nombre.split(' ')[0]}</span>
            <span className="max-sm:hidden">{k.nombre}</span>
          </span>
        ))}
        {componentes.map(c => {
          const tono = tonoDeComponente(c.nombre)
          return [
            <span key={`f-${c.id}`} title={c.nombre} className="flex items-center gap-2.5 text-base font-bold text-marino-800">
              <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-ficha', tono.fondoSuave, tono.icono)}>
                <IconoComponente nombre={c.nombre} className="size-[18px]" />
              </span>
              <span className="max-sm:sr-only">{c.nombre}</span>
            </span>,
            ...competencias.map(k => {
              const celda = buscar(c.id, k.id)
              const esMejor = celda !== undefined && celda === mejor
              const esPeor = celda !== undefined && celda === peor && mejor !== peor
              const oscuro = celda !== undefined && celda.porcentaje >= 60
              return (
                <Link
                  key={`${c.id}-${k.id}`}
                  to={`/banco?componente=${c.id}&competencia=${k.id}`}
                  title={celda ? `${c.nombre} · ${k.nombre}: ${celda.correctas} de ${celda.intentos} correctas` : `${c.nombre} · ${k.nombre}: sin intentos`}
                  aria-label={`${c.nombre}, ${k.nombre}: ${celda ? `${porcentaje(celda.porcentaje)}, ${celda.correctas} de ${celda.intentos}` : 'sin intentos'}${esMejor ? ', tu mejor cruce' : ''}${esPeor ? ', donde más te cuesta' : ''}. Practicar`}
                  style={celda ? fondoPara(celda.porcentaje) : undefined}
                  className={cn(
                    'relative flex h-[68px] flex-col sm:h-[80px] items-center justify-center rounded-[16px] transition-transform hover:-translate-y-0.5',
                    celda ? (oscuro ? 'text-white' : 'text-marino-800') : 'border-2 border-dashed border-borde-fuerte text-texto-tenue',
                  )}
                >
                  {esMejor && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-ambar-500 ring-2 ring-white text-marino-800">
                      <Trophy className="size-3.5" strokeWidth={2.5} />
                    </span>
                  )}
                  {esPeor && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-error-600 ring-2 ring-white text-white">
                      <TriangleAlert className="size-3.5" strokeWidth={2.5} />
                    </span>
                  )}
                  <span className="font-titular text-xl leading-none font-bold sm:text-2xl">{celda ? `${Math.round(celda.porcentaje)}%` : '—'}</span>
                  {celda && <span className="mt-1 text-xs opacity-80">{celda.correctas} de {celda.intentos}</span>}
                </Link>
              )
            }),
          ]
        })}
    </div>
  )
}

// ---------------------------------------------------------------- cómo respondes

const PERFILES = [
  { clave: 'claro', nombre: 'Lo tienes claro', fila: 'Seguro', col: 'Aciertas', icono: Check, color: 'bg-exito-50 border-exito-200', tinta: 'text-exito-700',
    texto: 'Cuando dices que estás seguro, aciertas. Sigue así.' },
  { clave: 'confias', nombre: 'Te confías', fila: 'Seguro', col: 'Fallas', icono: Hourglass, color: 'bg-ocre-50 border-ocre-200', tinta: 'text-ocre-700',
    texto: 'Muchas veces marcas que estás seguro y la respuesta es otra. Antes de confirmar, revisa por qué descartas las otras opciones.' },
  { clave: 'sabes', nombre: 'Sabes más de lo que crees', fila: 'Dudando', col: 'Aciertas', icono: Sparkles, color: 'bg-teal-50 border-teal-200', tinta: 'text-teal-700',
    texto: 'Dudas, pero aciertas. Lee la explicación de esas preguntas para estar seguro la próxima vez.' },
  { clave: 'aprendiendo', nombre: 'Estás aprendiendo', fila: 'Dudando', col: 'Fallas', icono: BookOpenText, color: 'bg-violeta-50 border-violeta-200', tinta: 'text-violeta-700',
    texto: 'Dudas y fallas: son temas que todavía estás armando. Lee las explicaciones y practica uno parecido.' },
] as const

export function ComoRespondes({ datos }: { datos: Progreso['confianza'] }) {
  const cuentas: Record<string, number> = {
    claro: datos.seguroCorrectas,
    confias: datos.seguro - datos.seguroCorrectas,
    sabes: datos.dudandoCorrectas,
    aprendiendo: datos.dudando - datos.dudandoCorrectas,
  }
  const total = Object.values(cuentas).reduce((a, b) => a + b, 0)
  const tuyo = total > 0 ? PERFILES.reduce((a, b) => (cuentas[b.clave] > cuentas[a.clave] ? b : a)) : null
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <div>
        {tuyo ? (
          <>
            <p className="text-sm font-bold text-texto-suave">Respondes casi siempre así</p>
            <p className={cn('mt-1 font-titular text-3xl font-bold', tuyo.tinta)}>{tuyo.nombre}</p>
            <p className="mt-3 text-base leading-relaxed text-marino-800">{tuyo.texto}</p>
          </>
        ) : (
          <p className="text-base text-texto-suave">Cuando marques «Seguro», «Casi seguro», «No sé» o «Adiviné» en tus respuestas, aquí vas a ver cómo respondes.</p>
        )}
      </div>
      <div className="grid grid-cols-[auto_1fr_1fr] gap-2 text-sm">
        <span />
        <span className="text-center text-xs font-bold text-texto-suave">Aciertas</span>
        <span className="text-center text-xs font-bold text-texto-suave">Fallas</span>
        {(['Seguro', 'Dudando'] as const).map(fila => [
          <span key={fila} className="self-center pr-1 text-xs font-bold text-texto-suave [writing-mode:vertical-rl] rotate-180">{fila}</span>,
          ...PERFILES.filter(p => p.fila === fila).map(p => {
            const Icono = p.icono
            const esTuyo = tuyo?.clave === p.clave
            return (
              <div key={p.clave} className={cn('flex min-h-[110px] flex-col justify-between rounded-[18px] border-2 p-3', p.color, esTuyo && 'ring-4 ring-ambar-500')}>
                <Icono className={cn('size-5', p.tinta)} strokeWidth={2.5} aria-hidden="true" />
                <span>
                  <span className="block font-titular text-2xl font-bold text-marino-800">{cuentas[p.clave]}</span>
                  <span className="block text-xs leading-tight font-bold text-marino-800">{p.nombre}</span>
                </span>
              </div>
            )
          }),
        ])}
      </div>
    </div>
  )
}
