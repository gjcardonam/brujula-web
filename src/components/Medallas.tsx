import { useId, useRef, useState } from 'react'
import {
  CalendarCheck, CalendarHeart, ChevronDown, Crown, Download, Flame, Footprints, Lock, RotateCcw, Share2, ShieldCheck,
  Target, Timer, Trophy, Zap, type LucideIcon,
} from 'lucide-react'
import { cn } from 'cn'
import type { Logro } from '@/api/types'
import { IconoComponente } from '@/components/Componente'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { fecha } from '@/utils/formato'

type Forma = 'escudo' | 'hexagono' | 'circulo' | 'octagono' | 'estrella' | 'rombo'

interface Diseno { forma: Forma; claro: string; oscuro: string; cinta: [string, string, string]; icono?: LucideIcon; componente?: string }

const DISENOS: Record<string, Diseno> = {
  'primer-ejercicio': { forma: 'circulo', claro: '#5cb8ff', oscuro: '#1f6fe0', cinta: ['#7c5cff', '#3fd0ff', '#7c5cff'], icono: Footprints },
  'ejercicios-50': { forma: 'hexagono', claro: '#7be05a', oscuro: '#2f9e2a', cinta: ['#2f7df6', '#7be05a', '#2f7df6'], icono: Target },
  'ejercicios-100': { forma: 'octagono', claro: '#ffae4d', oscuro: '#e0621c', cinta: ['#ff5d8f', '#ffd23f', '#3ccf6e'], icono: Trophy },
  'seguidas-5': { forma: 'escudo', claro: '#ffd84d', oscuro: '#f29a12', cinta: ['#ff5d5d', '#ffb13f', '#ff5d5d'], icono: Flame },
  'seguidas-10': { forma: 'estrella', claro: '#ff7cc0', oscuro: '#d6338a', cinta: ['#8a5cff', '#ff7cc0', '#8a5cff'], icono: Zap },
  'dias-3': { forma: 'rombo', claro: '#4fe0e0', oscuro: '#119aa8', cinta: ['#2f7df6', '#4fe0e0', '#ff9f43'], icono: CalendarCheck },
  'dias-7': { forma: 'escudo', claro: '#a98bff', oscuro: '#6a3fe0', cinta: ['#3fd0ff', '#a98bff', '#3fd0ff'], icono: CalendarHeart },
  'segunda-oportunidad': { forma: 'circulo', claro: '#6be0a0', oscuro: '#1e9e63', cinta: ['#ffd23f', '#6be0a0', '#ffd23f'], icono: RotateCcw },
  'seguro-y-bien': { forma: 'hexagono', claro: '#7aa6ff', oscuro: '#3456d6', cinta: ['#ff9f43', '#7aa6ff', '#ff9f43'], icono: ShieldCheck },
  'primer-simulacro': { forma: 'octagono', claro: '#b18cff', oscuro: '#6b3fd6', cinta: ['#3ccf6e', '#b18cff', '#3ccf6e'], icono: Timer },
  'simulacro-60': { forma: 'estrella', claro: '#ffb057', oscuro: '#e06a10', cinta: ['#ff5d8f', '#ffb057', '#ff5d8f'], icono: Target },
  'simulacro-100': { forma: 'escudo', claro: '#ffe27a', oscuro: '#d9a10f', cinta: ['#ff5d5d', '#ffe27a', '#3fd0ff'], icono: Crown },
}

const POR_COMPONENTE: Diseno[] = [
  { forma: 'circulo', claro: '#a493ff', oscuro: '#5a45d6', cinta: ['#ffd23f', '#a493ff', '#ffd23f'] },
  { forma: 'hexagono', claro: '#4fd6c4', oscuro: '#0f8a7d', cinta: ['#ff9f43', '#4fd6c4', '#ff9f43'] },
  { forma: 'rombo', claro: '#ffbf5a', oscuro: '#c2770e', cinta: ['#7c5cff', '#ffbf5a', '#7c5cff'] },
]

function disenoDe(logro: Logro, indiceComponente: number): Diseno {
  if (logro.clave.startsWith('componente-')) {
    return { ...POR_COMPONENTE[indiceComponente % POR_COMPONENTE.length], componente: logro.nombre }
  }
  return DISENOS[logro.clave] ?? DISENOS['primer-ejercicio']
}

function contorno(forma: Forma): string {
  const poligono = (lados: number, radio: number, giro: number) => Array.from({ length: lados }, (_, i) => {
    const a = giro + (i * 2 * Math.PI) / lados
    return `${(60 + radio * Math.cos(a)).toFixed(1)},${(56 + radio * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  switch (forma) {
    case 'hexagono': return poligono(6, 50, -Math.PI / 2)
    case 'octagono': return poligono(8, 50, Math.PI / 8)
    case 'rombo': return '60,4 110,56 60,108 10,56'
    case 'estrella': return Array.from({ length: 24 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 12
      const r = i % 2 === 0 ? 52 : 43
      return `${(60 + r * Math.cos(a)).toFixed(1)},${(56 + r * Math.sin(a)).toFixed(1)}`
    }).join(' ')
    default: return ''
  }
}

function Figura({ forma, ...props }: { forma: Forma } & React.SVGProps<SVGPathElement & SVGCircleElement & SVGPolygonElement>) {
  if (forma === 'circulo') return <circle cx="60" cy="56" r="50" {...props} />
  if (forma === 'escudo') return <path d="M60 4 L106 18 V54 C106 84 86 102 60 110 C34 102 14 84 14 54 V18 Z" strokeLinejoin="round" {...props} />
  return <polygon points={contorno(forma)} strokeLinejoin="round" {...props} />
}

export function Medalla({ logro, indiceComponente = 0, tamano = 104 }: { logro: Logro; indiceComponente?: number; tamano?: number }) {
  const d = disenoDe(logro, indiceComponente)
  const id = useId().replace(/:/g, '')
  const lograda = !!logro.obtenidoEn
  const Icono = d.icono
  return (
    <span data-medalla className={cn('relative inline-block', !lograda && 'grayscale opacity-55')} style={{ width: tamano, height: tamano * 1.25 }}>
      <svg viewBox="0 0 120 150" width={tamano} height={tamano * 1.25} aria-hidden="true" className="drop-shadow-[0_8px_10px_rgb(0_0_0/0.35)]">
        <defs>
          <linearGradient id={`c${id}`} x1="0" x2="1">
            <stop offset="0" stopColor={d.cinta[0]} /><stop offset="0.33" stopColor={d.cinta[0]} />
            <stop offset="0.33" stopColor={d.cinta[1]} /><stop offset="0.66" stopColor={d.cinta[1]} />
            <stop offset="0.66" stopColor={d.cinta[2]} /><stop offset="1" stopColor={d.cinta[2]} />
          </linearGradient>
          <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={d.claro} /><stop offset="1" stopColor={d.oscuro} />
          </linearGradient>
          <linearGradient id={`i${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={d.oscuro} /><stop offset="1" stopColor={d.claro} />
          </linearGradient>
        </defs>
        <polygon points="34,86 58,86 58,148 46,138 34,148" fill={`url(#c${id})`} />
        <polygon points="62,86 86,86 86,148 74,138 62,148" fill={`url(#c${id})`} />
        <Figura forma={d.forma} fill={`url(#f${id})`} stroke="rgb(255 255 255 / 0.35)" strokeWidth="2" />
        <g transform="translate(60 56) scale(0.74) translate(-60 -56)">
          <Figura forma={d.forma} fill={`url(#i${id})`} stroke="rgb(255 255 255 / 0.55)" strokeWidth="3" />
        </g>
        <ellipse cx="46" cy="26" rx="22" ry="9" fill="white" opacity="0.28" transform="rotate(-20 46 26)" />
      </svg>
      <span data-icono-medalla className="absolute inset-x-0 top-0 grid place-items-center text-white" style={{ height: tamano * 0.93 }}>
        {d.componente
          ? <IconoComponente nombre={d.componente} className="size-[34%] drop-shadow-[0_2px_0_rgb(0_0_0/0.25)]" />
          : Icono && <Icono className="size-[34%] drop-shadow-[0_2px_0_rgb(0_0_0/0.25)]" strokeWidth={2.5} />}
      </span>
      {!lograda && (
        <span className="absolute right-[6%] bottom-[22%] grid size-7 place-items-center rounded-full bg-marino-800 text-white ring-2 ring-white">
          <Lock className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      )}
    </span>
  )
}

function cargarSvg(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const copia = svg.cloneNode(true) as SVGSVGElement
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  const texto = new XMLSerializer().serializeToString(copia).split('currentColor').join('#ffffff')
  return new Promise((resolver, rechazar) => {
    const imagen = new Image()
    imagen.onload = () => resolver(imagen)
    imagen.onerror = rechazar
    imagen.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(texto)}`
  })
}

function partirEnLineas(c: CanvasRenderingContext2D, texto: string, ancho: number): string[] {
  const lineas: string[] = []
  let linea = ''
  for (const palabra of texto.split(' ')) {
    const prueba = linea ? `${linea} ${palabra}` : palabra
    if (c.measureText(prueba).width > ancho && linea) { lineas.push(linea); linea = palabra } else linea = prueba
  }
  if (linea) lineas.push(linea)
  return lineas
}

async function imagenDelLogro(logro: Logro, medalla: HTMLElement): Promise<Blob | null> {
  const ancho = 1080
  const alto = 1350
  const lienzo = document.createElement('canvas')
  lienzo.width = ancho
  lienzo.height = alto
  const c = lienzo.getContext('2d')
  if (!c) return null
  await document.fonts?.ready
  const fondo = c.createRadialGradient(ancho / 2, 380, 40, ancho / 2, 520, 900)
  fondo.addColorStop(0, '#4b3cc9')
  fondo.addColorStop(1, '#140f3d')
  c.fillStyle = fondo
  c.fillRect(0, 0, ancho, alto)
  const brillo = c.createRadialGradient(ancho / 2, 420, 0, ancho / 2, 420, 380)
  brillo.addColorStop(0, 'rgba(255, 216, 77, 0.35)')
  brillo.addColorStop(1, 'rgba(255, 216, 77, 0)')
  c.fillStyle = brillo
  c.fillRect(0, 0, ancho, alto)

  const svgMedalla = medalla.querySelector('svg')
  const svgIcono = medalla.querySelector('[data-icono-medalla] svg')
  const anchoMedalla = 440
  const altoMedalla = anchoMedalla * 1.25
  const izquierda = (ancho - anchoMedalla) / 2
  const arriba = 130
  if (svgMedalla instanceof SVGSVGElement) {
    c.save()
    c.shadowColor = 'rgba(0, 0, 0, 0.45)'
    c.shadowBlur = 40
    c.shadowOffsetY = 18
    c.drawImage(await cargarSvg(svgMedalla), izquierda, arriba, anchoMedalla, altoMedalla)
    c.restore()
  }
  if (svgIcono instanceof SVGSVGElement) {
    const lado = anchoMedalla * 0.34
    const centroX = izquierda + anchoMedalla / 2
    const centroY = arriba + (56 / 150) * altoMedalla
    c.drawImage(await cargarSvg(svgIcono), centroX - lado / 2, centroY - lado / 2, lado, lado)
  }

  const titular = '"Outfit Variable", "Outfit", sans-serif'
  const texto = '"Nunito Sans Variable", "Nunito Sans", sans-serif'
  c.textAlign = 'center'
  c.fillStyle = '#ffd84d'
  c.font = `800 40px ${texto}`
  c.fillText('LOGRO GANADO', ancho / 2, 760)
  c.fillStyle = '#ffffff'
  c.font = `700 92px ${titular}`
  let y = 860
  for (const linea of partirEnLineas(c, logro.nombre, ancho - 160)) { c.fillText(linea, ancho / 2, y); y += 96 }
  c.fillStyle = 'rgba(230, 226, 248, 0.92)'
  c.font = `500 44px ${texto}`
  y += 4
  for (const linea of partirEnLineas(c, logro.descripcion, ancho - 200)) { c.fillText(linea, ancho / 2, y); y += 58 }
  c.font = `600 36px ${texto}`
  c.fillStyle = 'rgba(230, 226, 248, 0.7)'
  c.fillText(fecha(logro.obtenidoEn), ancho / 2, y + 30)
  c.fillStyle = '#f5b841'
  c.font = `700 46px ${titular}`
  c.fillText('Brújula · Saber 11', ancho / 2, alto - 90)
  return new Promise(resolver => lienzo.toBlob(resolver, 'image/png'))
}

interface Compartido { logro: Logro; url: string; archivo: File }

function cuantoFalta(l: Logro): string {
  const falta = Math.max(0, l.meta - l.progreso)
  if (l.clave.startsWith('simulacro-')) return `Tu mejor simulacro: ${l.progreso} %`
  const unidad = l.clave.startsWith('ejercicios-') ? ['respuesta', 'respuestas']
    : l.clave.startsWith('dias-') ? ['día', 'días']
      : l.clave.startsWith('seguidas-') ? ['acierto seguido', 'aciertos seguidos']
        : l.meta === 1 ? null : ['acierto', 'aciertos']
  if (!unidad) return 'Todavía no'
  return `Te ${falta === 1 ? 'falta' : 'faltan'} ${falta} ${falta === 1 ? unidad[0] : unidad[1]}`
}

function ordenar(logros: Logro[]): Logro[] {
  const ganados = logros.filter(l => l.obtenidoEn).sort((a, b) => (b.obtenidoEn ?? '').localeCompare(a.obtenidoEn ?? ''))
  const pendientes = logros.filter(l => !l.obtenidoEn).sort((a, b) => b.progreso / b.meta - a.progreso / a.meta)
  return [...ganados, ...pendientes]
}

export function VitrinaDeLogros({ logros }: { logros: Logro[] }) {
  const [todos, setTodos] = useState(false)
  const [compartido, setCompartido] = useState<Compartido | null>(null)
  const medallas = useRef<Record<string, HTMLLIElement | null>>({})

  async function prepararImagen(logro: Logro) {
    const nodo = medallas.current[logro.clave]?.querySelector<HTMLElement>('[data-medalla]')
    if (!nodo) return
    const blob = await imagenDelLogro(logro, nodo)
    if (!blob) return
    const archivo = new File([blob], `logro-${logro.clave}.png`, { type: 'image/png' })
    setCompartido({ logro, url: URL.createObjectURL(blob), archivo })
  }

  function cerrar() {
    if (compartido) URL.revokeObjectURL(compartido.url)
    setCompartido(null)
  }

  const sePuedeCompartir = compartido !== null && typeof navigator.canShare === 'function'
    && navigator.canShare({ files: [compartido.archivo] })
  const componentes = logros.filter(l => l.clave.startsWith('componente-')).map(l => l.clave)
  const ordenados = ordenar(logros)
  const visibles = todos ? ordenados : ordenados.slice(0, 4)
  const ganados = logros.filter(l => l.obtenidoEn).length
  return (
    <section aria-labelledby="titulo-logros" className="rounded-panel bg-[radial-gradient(circle_at_50%_0%,#3b2fa8,#1a1450_70%)] px-5 py-7 sm:px-8">
      <div className="mx-auto max-w-[920px]">
        <div className="text-center">
          <h2 id="titulo-logros" className="font-titular text-2xl font-bold text-white sm:text-3xl">Tus logros</h2>
          <p className="mt-1 text-sm text-violeta-100">{ganados} de {logros.length}</p>
        </div>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-7">
          {visibles.map(l => {
            const lograda = !!l.obtenidoEn
            return (
              <li key={l.clave} ref={el => { medallas.current[l.clave] = el }} className="flex w-[calc(50%-8px)] max-w-[190px] flex-col items-center text-center sm:w-[calc(25%-12px)]">
                <Medalla logro={l} indiceComponente={Math.max(0, componentes.indexOf(l.clave))} />
                <p className="mt-2 text-base leading-tight font-bold text-white">{l.nombre}</p>
                <p className="mt-0.5 text-xs leading-snug text-violeta-100">{l.descripcion}</p>
                {lograda ? (
                  <button
                    type="button"
                    onClick={() => void prepararImagen(l)}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/25"
                  >
                    <Share2 className="size-3.5" aria-hidden="true" />
                    {fecha(l.obtenidoEn)}
                  </button>
                ) : (
                  <div className="mt-2.5 w-full max-w-[150px]">
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-white/15">
                      <div className="h-full rounded-full bg-ambar-500" style={{ width: `${Math.min(100, (l.progreso * 100) / l.meta)}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-violeta-100">{cuantoFalta(l)}</p>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {logros.length > 4 && (
          <div className="mt-7 text-center">
            <button
              type="button"
              aria-expanded={todos}
              onClick={() => setTodos(v => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-marino-800 shadow-[0_4px_0_rgb(0_0_0/0.25)] transition-transform active:translate-y-[2px] active:shadow-none"
            >
              {todos ? 'Ver menos' : `Ver los ${logros.length}`}
              <ChevronDown className={cn('size-4 transition-transform', todos && 'rotate-180')} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <Dialog open={compartido !== null} onOpenChange={abierto => { if (!abierto) cerrar() }}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>{compartido?.logro.nombre}</DialogTitle>
            <DialogDescription>Descarga la imagen o envíala desde aquí.</DialogDescription>
          </DialogHeader>
          {compartido && (
            <img src={compartido.url} alt={`Imagen del logro ${compartido.logro.nombre}`} className="w-full rounded-tarjeta" />
          )}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            {compartido && (
              <Button asChild variant="acento" className="flex-1">
                <a href={compartido.url} download={compartido.archivo.name}>
                  <Download aria-hidden="true" />
                  Descargar
                </a>
              </Button>
            )}
            {sePuedeCompartir && compartido && (
              <Button
                variant="contorno"
                className="flex-1"
                onClick={() => { void navigator.share({ files: [compartido.archivo], title: compartido.logro.nombre }).catch(() => undefined) }}
              >
                <Share2 aria-hidden="true" />
                Compartir
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
