import { ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

import { inicioDelSiguienteGrupo } from '@/features/solucion/agrupar'
import type { Paso } from '@/lib/api/cliente'
import { MS_POR_PASO, usePasoAPaso } from '@/stores/pasoAPaso'

const VELOCIDADES = [0.5, 1, 2]

const BOTON =
  'inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-40'

function Boton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void
  disabled: boolean
  children: ReactNode
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={BOTON}>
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
      className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur"
    >
      {/* Cuánto queda del desarrollo. El dato en palabras ya lo da «Paso X de Y». */}
      <div aria-hidden="true" className="h-1 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-slate-900 motion-safe:transition-[width]"
          style={{ width: `${total > 0 ? ((indice + 1) / total) * 100 : 0}%` }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Boton onClick={inicio} disabled={alInicio}>
          <SkipBack aria-hidden className="size-4" /> Inicio
        </Boton>
        <Boton onClick={anterior} disabled={alInicio}>
          <ChevronLeft aria-hidden className="size-4" /> Anterior
        </Boton>
        <Boton onClick={siguiente} disabled={alFinal}>
          Siguiente <ChevronRight aria-hidden className="size-4" />
        </Boton>
        <Boton
          onClick={() => proximoGrupo !== undefined && irA(proximoGrupo)}
          disabled={proximoGrupo === undefined}
        >
          Siguiente iteración <SkipForward aria-hidden className="size-4" />
        </Boton>
        <Boton onClick={alternarReproduccion} disabled={total < 2}>
          {reproduciendo ? (
            <>
              <Pause aria-hidden className="size-4" /> Pausar
            </>
          ) : (
            <>
              <Play aria-hidden className="size-4" /> Reproducir
            </>
          )}
        </Boton>
        <label className="inline-flex items-center gap-1 text-sm text-slate-600">
          Velocidad
          <select
            value={velocidad}
            onChange={(evento) => cambiarVelocidad(Number(evento.target.value))}
            className="rounded-md border border-slate-300 bg-white px-1 py-1"
          >
            {VELOCIDADES.map((valor) => (
              <option key={valor} value={valor}>
                {valor}x
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <p className="hidden sm:block">
          Atajos: <kbd className="rounded border border-slate-300 px-1">←</kbd>{' '}
          <kbd className="rounded border border-slate-300 px-1">→</kbd>
        </p>
        <p aria-live="polite" className="tabular-nums">
          Paso {indice + 1} de {total}
        </p>
      </div>
    </nav>
  )
}
