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
    <div className="rounded-[18px] bg-tarjeta">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idContenido}
        onClick={onAlternar}
        className="flex min-h-[52px] w-full items-center gap-2.5 rounded-[18px] px-[18px] text-left font-bold text-tinta hover:bg-suave/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito"
      >
        <ChevronRight
          aria-hidden
          className={`size-[18px] shrink-0 motion-safe:transition-transform motion-safe:duration-300 ${
            abierto ? 'rotate-90 text-grafito' : 'text-apagado'
          }`}
        />
        {grupo.titulo}
        <span className="text-sm font-medium text-apagado">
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
          <ol className="flex flex-col gap-0.5 border-t border-linea pt-2 pr-2.5 pb-3 pl-[34px]">
            {grupo.pasos.map((paso) => (
              <li key={paso.indice}>
                <button
                  type="button"
                  onClick={() => irA(paso.indice)}
                  className="min-h-10 w-full rounded-xl px-3 text-left text-texto-2 hover:bg-suave hover:text-tinta focus-visible:outline-2 focus-visible:outline-grafito"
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
