import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from 'lucide-react'
import type { ReactNode } from 'react'

import { inicioDelSiguienteGrupo } from '@/features/solucion/agrupar'
import type { Paso } from '@/lib/api/cliente'
import { usePasoAPaso } from '@/stores/pasoAPaso'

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
  const { indice, total, inicio, anterior, siguiente, irA } = usePasoAPaso()
  const alInicio = indice === 0
  const alFinal = indice >= total - 1
  const proximoGrupo = inicioDelSiguienteGrupo(pasos, indice)

  return (
    <nav
      aria-label="Controles del paso a paso"
      className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur"
    >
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
      </div>
      <p aria-live="polite" className="text-sm text-slate-600 tabular-nums">
        Paso {indice + 1} de {total}
      </p>
    </nav>
  )
}
