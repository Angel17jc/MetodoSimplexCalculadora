import { useEffect, useId, useRef } from 'react'

interface Props {
  abierto: boolean
  titulo: string
  /** Qué pasa si se confirma. Una frase corta. */
  detalle?: string
  textoConfirmar: string
  onConfirmar: () => void
  onCancelar: () => void
}

const BOTON =
  'min-h-11 rounded-full px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito'

/**
 * Aviso de «¿seguro?» en una tarjeta, en vez del cuadro gris del navegador.
 *
 * No usa `<dialog>` porque jsdom no trae `showModal()` y las pruebas no podrían abrirlo: el
 * foco, la tecla Esc y el ciclo del tabulador se manejan aquí.
 */
export function Confirmacion({
  abierto,
  titulo,
  detalle,
  textoConfirmar,
  onConfirmar,
  onCancelar,
}: Props) {
  const id = useId()
  const caja = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const anterior = document.activeElement as HTMLElement | null
    const botones = () => [...(caja.current?.querySelectorAll<HTMLElement>('button') ?? [])]
    botones().at(-1)?.focus()

    function alPulsar(evento: KeyboardEvent) {
      if (evento.key === 'Escape') {
        evento.preventDefault()
        onCancelar()
        return
      }
      if (evento.key !== 'Tab') return
      // El foco no sale de la tarjeta mientras está abierta.
      const foco = botones()
      if (foco.length === 0) return
      const indice = foco.indexOf(document.activeElement as HTMLElement)
      const siguiente = evento.shiftKey ? indice - 1 : indice + 1
      if (siguiente < 0 || siguiente >= foco.length || indice === -1) {
        evento.preventDefault()
        foco[evento.shiftKey ? foco.length - 1 : 0].focus()
      }
    }

    document.addEventListener('keydown', alPulsar)
    return () => {
      document.removeEventListener('keydown', alPulsar)
      anterior?.focus()
    }
  }, [abierto, onCancelar])

  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onCancelar}
        className="absolute inset-0 cursor-default bg-tinta/45 motion-safe:animate-in motion-safe:fade-in"
      />
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-titulo`}
        aria-describedby={detalle ? `${id}-detalle` : undefined}
        className="relative w-full max-w-[420px] rounded-[22px] bg-fondo p-6 shadow-flotante motion-safe:animate-in motion-safe:zoom-in-95"
      >
        <h2 id={`${id}-titulo`} className="text-[21px] leading-tight font-extrabold text-tinta">
          {titulo}
        </h2>
        {detalle && (
          <p id={`${id}-detalle`} className="mt-2 text-[15px] text-cuerpo">
            {detalle}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            className={`${BOTON} bg-suave text-tinta hover:bg-borde`}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            className={`${BOTON} bg-error text-white hover:brightness-110`}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}
