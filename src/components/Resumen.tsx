import { Link } from 'react-router-dom'
import { BookOpenText, Check, Compass, Flag, Footprints, Hourglass, Lock, Share2, Sparkles, Target } from 'lucide-react'
import { cn } from 'cn'
import type { Celda, ErroresDelEstudiante, Item, Progreso } from '@/api/types'
import { IconoComponente, tonoDeComponente } from '@/components/Componente'
import { porcentaje } from '@/utils/formato'

// ---------------------------------------------------------------- mapa de zonas

const NIVELES = {
  SIN_EXPLORAR: { nombre: 'Sin explorar', icono: Lock, caja: 'border-2 border-dashed border-white/25 bg-white/5 text-sobre-fondo-suave', marca: 'bg-white/10 text-sobre-fondo-suave' },
  EXPLORANDO: { nombre: 'Explorando', icono: Compass, caja: 'border-2 border-violeta-200 bg-violeta-50 text-marino-800', marca: 'bg-white text-violeta-700' },
  POR_REFORZAR: { nombre: 'Por reforzar', icono: Target, caja: 'border-2 border-error-200 bg-error-50 text-marino-800', marca: 'bg-white text-error-700' },
  EN_CAMINO: { nombre: 'En camino', icono: Footprints, caja: 'border-2 border-violeta-600 bg-violeta-600 text-white', marca: 'bg-white/20 text-white' },
  DOMINADA: { nombre: 'Dominada', icono: Flag, caja: 'border-2 border-ambar-600 bg-ambar-500 text-marino-800 shadow-[0_4px_0_var(--color-ambar-700)]', marca: 'bg-white/40 text-marino-800' },
} as const

type ClaveNivel = keyof typeof NIVELES

export function MapaDeZonas({ celdas, componentes, competencias }: {
  celdas: Celda[]
  componentes: Item[]
  competencias: Item[]
}) {
  const buscar = (c: number, k: number) => celdas.find(x => x.idComponente === c && x.idCompetencia === k)
  const total = componentes.length * competencias.length
  const dominadas = celdas.filter(c => c.nivel === 'DOMINADA').length
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="font-titular text-2xl font-bold text-white sm:text-3xl">
          Dominas {dominadas} de {total} zonas
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Qué significa cada color">
          {(Object.keys(NIVELES) as ClaveNivel[]).map(k => {
            const n = NIVELES[k]
            const Icono = n.icono
            return (
              <li key={k} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-white">
                <Icono className="size-3.5" aria-hidden="true" />
                {n.nombre}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="-mx-5 overflow-x-auto px-5 pb-2">
        <div className="grid min-w-[620px] grid-cols-[130px_repeat(3,1fr)] gap-2.5">
          <span />
          {competencias.map(k => (
            <span key={k.id} className="px-1 text-xs font-bold text-sobre-fondo-suave">{k.nombre}</span>
          ))}
          {componentes.map(c => {
            const tono = tonoDeComponente(c.nombre)
            return [
              <span key={`f-${c.id}`} className="flex items-center gap-2 text-sm font-bold text-white">
                <span aria-hidden="true" className={cn('grid size-8 shrink-0 place-items-center rounded-ficha', tono.fondoSuave, tono.icono)}>
                  <IconoComponente nombre={c.nombre} className="size-4" />
                </span>
                {c.nombre}
              </span>,
              ...competencias.map(k => {
                const celda = buscar(c.id, k.id)
                const clave: ClaveNivel = celda ? celda.nivel : 'SIN_EXPLORAR'
                const nivel = NIVELES[clave]
                const Icono = nivel.icono
                return (
                  <Link
                    key={`${c.id}-${k.id}`}
                    to={`/banco?componente=${c.id}&competencia=${k.id}`}
                    aria-label={`${c.nombre}, ${k.nombre}: ${nivel.nombre}${celda ? `, ${celda.correctas} de ${celda.intentos} correctas` : ''}. Practicar`}
                    className={cn(
                      'group flex min-h-[96px] flex-col justify-between rounded-[18px] p-3 transition-transform hover:-translate-y-1 active:translate-y-0',
                      nivel.caja,
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn('grid size-8 place-items-center rounded-full', nivel.marca)}>
                        <Icono className="size-4" strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      <span className="text-xs font-bold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Practicar →</span>
                    </span>
                    <span>
                      <span className="block text-sm font-bold">{nivel.nombre}</span>
                      <span className="block text-xs opacity-80">
                        {celda ? `${celda.correctas} de ${celda.intentos} · ${porcentaje(celda.porcentaje)}` : 'Toca para empezar'}
                      </span>
                    </span>
                  </Link>
                )
              }),
            ]
          })}
        </div>
      </div>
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

// ---------------------------------------------------------------- tu resumen

const NOMBRE_DEL_ERROR: Record<string, string> = {
  'Error cognitivo': 'Ideas por aclarar',
  'Error de hábito': 'Descuidos',
  'Error de ansiedad': 'Confiarte',
}

interface TarjetaDeResumen { clave: string; etiqueta: string; cifra: string; frase: string; fondo: string; colores: [string, string] }

async function imagenDeTarjeta(t: TarjetaDeResumen): Promise<Blob | null> {
  const ancho = 1080
  const alto = 1350
  const lienzo = document.createElement('canvas')
  lienzo.width = ancho
  lienzo.height = alto
  const c = lienzo.getContext('2d')
  if (!c) return null
  const fondo = c.createLinearGradient(0, 0, ancho, alto)
  fondo.addColorStop(0, t.colores[0])
  fondo.addColorStop(1, t.colores[1])
  c.fillStyle = fondo
  c.fillRect(0, 0, ancho, alto)
  c.fillStyle = 'rgba(255,255,255,0.85)'
  c.font = 'bold 52px sans-serif'
  c.fillText(t.etiqueta.toUpperCase(), 90, 220)
  c.fillStyle = '#ffffff'
  c.font = 'bold 170px sans-serif'
  const palabras = t.cifra.split(' ')
  let y = 480
  let linea = ''
  for (const p of palabras) {
    const prueba = linea ? `${linea} ${p}` : p
    if (c.measureText(prueba).width > ancho - 180 && linea) { c.fillText(linea, 90, y); y += 180; linea = p } else linea = prueba
  }
  c.fillText(linea, 90, y)
  c.font = '56px sans-serif'
  c.fillStyle = 'rgba(255,255,255,0.9)'
  c.fillText(t.frase, 90, y + 120)
  c.font = 'bold 48px sans-serif'
  c.fillStyle = '#f5b841'
  c.fillText('Brújula · Saber 11', 90, alto - 110)
  return new Promise(resolve => lienzo.toBlob(resolve, 'image/png'))
}

async function compartirTarjeta(t: TarjetaDeResumen) {
  const blob = await imagenDeTarjeta(t)
  if (!blob) return
  const archivo = new File([blob], `brujula-${t.clave}.png`, { type: 'image/png' })
  const datos = { files: [archivo], title: t.etiqueta }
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

export function TuResumen({ progreso, errores }: { progreso: Progreso; errores: ErroresDelEstudiante | null }) {
  const { actividad } = progreso
  const fuerte = progreso.mapa.filter(c => c.intentos >= 3).sort((a, b) => b.porcentaje - a.porcentaje)[0]
  const error = errores?.tipoPredominante ? errores.distribucion.find(d => d.tipo === errores.tipoPredominante) : null
  const tarjetas: TarjetaDeResumen[] = [
    { clave: 'semana', etiqueta: 'Esta semana', cifra: String(actividad.ejerciciosEstaSemana),
      frase: `respuestas en ${actividad.diasEstaSemana} ${actividad.diasEstaSemana === 1 ? 'día' : 'días'}`,
      fondo: 'bg-[linear-gradient(150deg,#3b2fa8,var(--color-violeta-600))]', colores: ['#3b2fa8', '#6b5ce7'] },
    ...(fuerte ? [{ clave: 'fuerte', etiqueta: 'Tu zona más fuerte', cifra: porcentaje(fuerte.porcentaje),
      frase: `${fuerte.componente} · ${fuerte.competencia}`,
      fondo: 'bg-[linear-gradient(150deg,#0b6b63,var(--color-teal-600))]', colores: ['#0b6b63', '#0d9488'] as [string, string] }] : []),
    ...(error && errores?.tipoPredominante ? [{ clave: 'error', etiqueta: 'Lo que más te pasa', cifra: NOMBRE_DEL_ERROR[errores.tipoPredominante] ?? errores.tipoPredominante,
      frase: `${porcentaje(error.porcentaje)} de tus errores`,
      fondo: 'bg-[linear-gradient(150deg,#8a4b06,var(--color-ocre-600))]', colores: ['#8a4b06', '#c2770e'] as [string, string] }] : []),
    { clave: 'racha', etiqueta: 'Tu racha', cifra: `${actividad.rachaActual} ${actividad.rachaActual === 1 ? 'día' : 'días'}`,
      frase: `Tu mejor racha: ${actividad.mejorRacha} ${actividad.mejorRacha === 1 ? 'día' : 'días'}`,
      fondo: 'bg-[linear-gradient(150deg,#0f1a36,#24346b)]', colores: ['#0f1a36', '#24346b'] },
  ]
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
      {tarjetas.map(t => (
        <li key={t.clave} className={cn('relative flex h-[250px] w-[230px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[24px] p-5 text-white shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] sm:w-[260px]', t.fondo)}>
          <span aria-hidden="true" className="absolute -top-10 -right-10 size-36 rounded-full bg-white/10" />
          <span aria-hidden="true" className="absolute -bottom-14 -left-8 size-32 rounded-full bg-white/5" />
          <span className="relative text-xs font-bold tracking-[0.1em] uppercase opacity-85">{t.etiqueta}</span>
          <span className="relative">
            <span className="block font-titular text-[40px] leading-[1.05] font-bold tracking-[-0.02em]">{t.cifra}</span>
            <span className="mt-1.5 block text-sm leading-snug opacity-90">{t.frase}</span>
          </span>
          <button
            type="button"
            onClick={() => void compartirTarjeta(t)}
            className="relative inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold transition-colors hover:bg-white/25"
          >
            <Share2 className="size-3.5" aria-hidden="true" />
            Compartir
          </button>
        </li>
      ))}
    </ul>
  )
}
