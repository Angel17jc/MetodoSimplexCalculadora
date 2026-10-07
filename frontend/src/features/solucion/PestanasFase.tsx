import type { Paso } from '@/lib/api/cliente'
import { usePasoAPaso } from '@/stores/pasoAPaso'

/** Fase 1 y Fase 2 (solo en Dos Fases): llevan al primer paso de cada fase. */
export function PestanasFase({ pasos }: { pasos: Paso[] }) {
  const indice = usePasoAPaso((estado) => estado.indice)
  const irA = usePasoAPaso((estado) => estado.irA)
  const inicios = new Map<number, number>()
  for (const paso of pasos) {
    if (paso.fase && !inicios.has(paso.fase)) inicios.set(paso.fase, paso.indice)
  }
  if (inicios.size < 2) return null

  const faseActual = pasos[indice]?.fase

  return (
    <div role="group" aria-label="Fases" className="flex gap-1 border-b border-slate-200">
      {[...inicios].map(([fase, inicio]) => (
        <button
          key={fase}
          type="button"
          aria-pressed={faseActual === fase}
          onClick={() => irA(inicio)}
          className="-mb-px rounded-t-md border border-transparent px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 aria-pressed:border-slate-200 aria-pressed:border-b-white aria-pressed:bg-white aria-pressed:text-slate-900"
        >
          Fase {fase}
        </button>
      ))}
    </div>
  )
}
