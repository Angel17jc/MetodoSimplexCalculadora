import { ChevronRight } from 'lucide-react'

import type { Grupo } from '@/features/solucion/agrupar'
import { usePasoAPaso } from '@/stores/pasoAPaso'

interface Props {
  grupo: Grupo
  abierto: boolean
  onAlternar: () => void
}

/**
 * Una iteración (o fase) plegada: al abrirla se ven sus pasos, y cada uno lleva a ese paso.
 *
 * Quién está abierto lo decide `VistaPasoAPaso`, para que nunca haya dos grupos abiertos.
 */
export function GrupoPlegado({ grupo, abierto, onAlternar }: Props) {
  const irA = usePasoAPaso((estado) => estado.irA)
  const cantidad = grupo.pasos.length
  const idContenido = `grupo-${grupo.pasos[0].indice}`

  return (
    <div className="rounded-md border border-slate-200 bg-white">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idContenido}
        onClick={onAlternar}
        className="flex w-full items-center gap-2 px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-50"
      >
        <ChevronRight
          aria-hidden
          className={`size-4 motion-safe:transition-transform motion-safe:duration-300 ${
            abierto ? 'rotate-90' : ''
          }`}
        />
        {grupo.titulo}
        <span className="text-sm font-normal text-slate-500">
          ({cantidad} {cantidad === 1 ? 'paso' : 'pasos'})
        </span>
      </button>
      {/* Se despliega animando la altura: la fila de la cuadrícula pasa de 0fr a 1fr. El hijo
          lleva overflow-hidden, que es lo que deja encogerla, y va sin relleno ni borde: si los
          llevara, cerrado seguiría ocupando esos píxeles. Cerrado va `inert`: no recibe el foco
          del teclado. Con «reducir movimiento» del sistema cambia sin animación. */}
      <div
        id={idContenido}
        inert={!abierto}
        className={`grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 ${
          abierto ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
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
        </div>
      </div>
    </div>
  )
}
