import { ChevronRight } from 'lucide-react'

import type { Grupo } from '@/features/solucion/agrupar'
import { usePasoAPaso } from '@/stores/pasoAPaso'

/** Una iteración (o fase) plegada: al abrirla se ven sus pasos, y cada uno lleva a ese paso. */
export function GrupoPlegado({ grupo }: { grupo: Grupo }) {
  const irA = usePasoAPaso((estado) => estado.irA)
  const cantidad = grupo.pasos.length

  return (
    <details className="group rounded-md border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-4 transition-transform group-open:rotate-90" />
        {grupo.titulo}
        <span className="text-sm font-normal text-slate-500">
          ({cantidad} {cantidad === 1 ? 'paso' : 'pasos'})
        </span>
      </summary>
      <ol className="space-y-1 border-t border-slate-200 px-3 py-2 text-sm">
        {grupo.pasos.map((paso) => (
          <li key={paso.indice}>
            <button
              type="button"
              onClick={() => irA(paso.indice)}
              className="w-full rounded px-1 text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              {paso.indice + 1}. {paso.titulo}
            </button>
          </li>
        ))}
      </ol>
    </details>
  )
}
