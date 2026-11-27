import { useRef } from 'react'
import { cn } from 'cn'

export const CONFIANZA: { nivel: number; palabra: string }[] = [
  { nivel: 1, palabra: 'Adiviné' },
  { nivel: 2, palabra: 'No sé' },
  { nivel: 3, palabra: 'Más o menos' },
  { nivel: 4, palabra: 'Casi seguro' },
  { nivel: 5, palabra: 'Seguro' },
]

export function palabraDeConfianza(nivel: number | null | undefined): string {
  return CONFIANZA.find(c => c.nivel === nivel)?.palabra ?? ''
}

export function SelectorDeConfianza({
  valor,
  onCambiar,
  disabled,
  etiqueta,
}: {
  valor: number | null
  onCambiar: (n: number) => void
  disabled?: boolean
  etiqueta: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const foco = valor ? CONFIANZA.findIndex(c => c.nivel === valor) : 0

  function alTeclado(e: React.KeyboardEvent, i: number) {
    const total = CONFIANZA.length
    const mapa: Record<string, number> = {
      ArrowRight: (i + 1) % total,
      ArrowDown: (i + 1) % total,
      ArrowLeft: (i + total - 1) % total,
      ArrowUp: (i + total - 1) % total,
      Home: 0,
      End: total - 1,
    }
    const destino = mapa[e.key]
    if (destino === undefined) return
    e.preventDefault()
    onCambiar(CONFIANZA[destino].nivel)
    refs.current[destino]?.focus()
  }

  return (
    <div role="radiogroup" aria-label={etiqueta} className="grid w-full grid-cols-5 gap-1.5 sm:gap-2">
      {CONFIANZA.map(({ nivel, palabra }, i) => {
        const activo = valor === nivel
        return (
          <button
            key={nivel}
            type="button"
            ref={el => { refs.current[i] = el }}
            role="radio"
            aria-checked={activo}
            tabIndex={disabled ? -1 : i === foco ? 0 : -1}
            disabled={disabled}
            onClick={() => onCambiar(nivel)}
            onKeyDown={e => alTeclado(e, i)}
            className={cn(
              'inline-flex min-h-[52px] items-center justify-center rounded-control border-2 px-1 text-center text-xs leading-tight font-bold transition-[transform,box-shadow,background-color,border-color,color] sm:text-sm',
              'disabled:cursor-default disabled:opacity-70',
              activo
                ? 'border-ambar-500 bg-ambar-500 text-marino-800 shadow-[0_3px_0_var(--color-ambar-700)]'
                : 'border-borde-fuerte bg-superficie text-marino-800 hover:border-marino-200',
              !disabled && 'active:translate-y-[2px] active:shadow-none',
            )}
          >
            {palabra}
          </button>
        )
      })}
    </div>
  )
}
