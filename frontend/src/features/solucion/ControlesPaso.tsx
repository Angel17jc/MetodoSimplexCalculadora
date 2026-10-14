import { ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

import { inicioDelSiguienteGrupo } from '@/features/solucion/agrupar'
import type { Paso } from '@/lib/api/cliente'
import { MS_POR_PASO, usePasoAPaso } from '@/stores/pasoAPaso'

const VELOCIDADES = [0.5, 1, 2]

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mostaza'
const DESACTIVADO = 'disabled:cursor-not-allowed disabled:opacity-40'

const ESTILO = {
  /** Botón de texto, sin fondo: Inicio, Sig. iteración. */
  texto: `min-h-11 rounded-full px-4 text-suave hover:bg-white/10 hover:text-white ${FOCO} ${DESACTIVADO}`,
  /** Botón redondo de solo icono: Anterior, Reproducir. */
  icono: `size-11 justify-center rounded-full bg-white/10 text-white hover:bg-white/20 ${FOCO} ${DESACTIVADO}`,
  /** El botón principal: Siguiente. */
  principal: `min-h-11 rounded-full bg-mostaza px-[22px] font-bold text-tinta hover:bg-mostaza-suave ${FOCO} ${DESACTIVADO}`,
}

interface PropsBoton {
  onClick: () => void
  disabled: boolean
  estilo: keyof typeof ESTILO
  /** Nombre accesible si el texto visible es un icono o una abreviatura. */
  etiqueta?: string
  children: ReactNode
}

function Boton({ onClick, disabled, estilo, etiqueta, children }: PropsBoton) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={etiqueta}
      className={`inline-flex shrink-0 items-center gap-1.5 ${ESTILO[estilo]}`}
    >
      {children}
    </button>
  )
}

/** Barra del depurador: inicio, anterior, siguiente y siguiente iteración. */
export function ControlesPaso({ pasos }: { pasos: Paso[] }) {
  const {
    indice,
    total,
    reproduciendo,
    velocidad,
    inicio,
    anterior,
    siguiente,
    irA,
    alternarReproduccion,
    detener,
    cambiarVelocidad,
  } = usePasoAPaso()
  const alInicio = indice === 0
  const alFinal = indice >= total - 1
  const proximoGrupo = inicioDelSiguienteGrupo(pasos, indice)

  // Reproducción automática: avanza un paso cada cierto tiempo y se detiene en el último.
  useEffect(() => {
    if (!reproduciendo) return
    if (alFinal) {
      detener()
      return
    }
    const temporizador = setTimeout(siguiente, MS_POR_PASO / velocidad)
    return () => clearTimeout(temporizador)
  }, [reproduciendo, alFinal, indice, velocidad, siguiente, detener])

  // Atajos: → siguiente, ← anterior (salvo mientras se escribe en un campo).
  useEffect(() => {
    function alPulsar(evento: KeyboardEvent) {
      if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return
      const destino = evento.target
      if (destino instanceof HTMLElement && destino.closest('input, select, textarea')) return
      if (evento.key === 'ArrowRight') siguiente()
      else if (evento.key === 'ArrowLeft') anterior()
      else return
      evento.preventDefault()
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [siguiente, anterior])

  return (
    <nav
      aria-label="Controles del paso a paso"
      className="sticky bottom-4 z-10 flex w-full flex-col gap-2.5 self-center rounded-[28px] bg-tinta px-3 pt-2.5 pb-3 text-white shadow-flotante sm:w-auto sm:rounded-[32px] sm:px-4 print:hidden"
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Boton onClick={inicio} disabled={alInicio} estilo="texto">
          <SkipBack aria-hidden className="size-4" /> Inicio
        </Boton>
        <Boton onClick={anterior} disabled={alInicio} estilo="icono" etiqueta="Anterior">
          <ChevronLeft aria-hidden className="size-[18px]" />
        </Boton>
        <p aria-live="polite" className="min-w-[110px] text-center font-mono text-sm tabular-nums">
          Paso {indice + 1} de {total}
        </p>
        <Boton onClick={siguiente} disabled={alFinal} estilo="principal">
          Siguiente <ChevronRight aria-hidden className="size-[18px]" />
        </Boton>
        <Boton
          onClick={() => proximoGrupo !== undefined && irA(proximoGrupo)}
          disabled={proximoGrupo === undefined}
          estilo="texto"
          etiqueta="Siguiente iteración"
        >
          Sig. iteración <SkipForward aria-hidden className="size-4" />
        </Boton>
        <Boton
          onClick={alternarReproduccion}
          disabled={total < 2}
          estilo="icono"
          etiqueta={reproduciendo ? 'Pausar' : 'Reproducir'}
        >
          {reproduciendo ? (
            <Pause aria-hidden className="size-[18px]" />
          ) : (
            <Play aria-hidden className="size-[18px]" />
          )}
        </Boton>
        <label className="inline-flex items-center gap-1.5 text-sm text-suave">
          Velocidad
          <select
            value={velocidad}
            onChange={(evento) => cambiarVelocidad(Number(evento.target.value))}
            className={`min-h-9 rounded-full bg-white/10 px-2 text-white [&>option]:text-tinta ${FOCO}`}
          >
            {VELOCIDADES.map((valor) => (
              <option key={valor} value={valor}>
                {valor}x
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center gap-3 px-2">
        {/* Cuánto queda del desarrollo. El dato en palabras ya lo da «Paso X de Y». */}
        <div aria-hidden="true" className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-mostaza motion-safe:transition-[width]"
            style={{ width: `${total > 0 ? ((indice + 1) / total) * 100 : 0}%` }}
          />
        </div>
        <p className="hidden text-xs text-tenue lg:block">
          Atajos: <kbd className="rounded border border-white/25 px-1">←</kbd>{' '}
          <kbd className="rounded border border-white/25 px-1">→</kbd>
        </p>
      </div>
    </nav>
  )
}
