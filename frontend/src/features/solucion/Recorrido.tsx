import { Fragment } from 'react'

import type { Grupo } from '@/features/solucion/agrupar'
import { usePasoAPaso } from '@/stores/pasoAPaso'

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito'

const CHIP = {
  pasado: 'bg-suave text-texto-2 hover:text-tinta',
  actual: 'bg-grafito font-bold text-white',
  siguiente: 'border border-dashed border-tenue text-texto-2 hover:bg-tarjeta hover:text-tinta',
}

interface Props {
  grupos: Grupo[]
  /** Posición del grupo del paso actual en `grupos`. */
  actual: number
}

/**
 * Fila de chips con los grupos (planteamiento, tabla inicial, iteraciones, resultado). Con Dos
 * Fases, «FASE 1» y «FASE 2» separan los de cada fase. Pulsar un chip lleva a su primer paso.
 */
export function Recorrido({ grupos, actual }: Props) {
  const irA = usePasoAPaso((estado) => estado.irA)
  const dosFases = new Set(grupos.map((g) => g.pasos[0].fase).filter(Boolean)).size > 1
  let faseAnterior: number | null | undefined = null

  return (
    <nav aria-label="Recorrido" className="print:hidden">
      <ol className="flex flex-wrap items-center gap-2">
        {grupos.map((grupo, posicion) => {
          const fase = grupo.pasos[0].fase
          const nuevaFase = dosFases && fase && fase !== faseAnterior
          const separar = nuevaFase && faseAnterior
          if (fase) faseAnterior = fase
          const estado =
            posicion < actual ? 'pasado' : posicion === actual ? 'actual' : 'siguiente'
          // «Fase 2 · Iteración 1» se ve como «Iteración 1» (la fase ya la dice la etiqueta), pero el
          // nombre accesible es «Ir a Fase 2 · Iteración 1»: así tampoco choca con el acordeón.
          const texto = grupo.titulo.replace(/^Fase \d+ · /, '')
          return (
            <Fragment key={grupo.pasos[0].indice}>
              {separar && <li aria-hidden="true" className="h-px w-6 bg-tenue" />}
              {nuevaFase && (
                <li
                  aria-hidden="true"
                  className="mr-1.5 text-[13px] font-bold text-texto-2 uppercase"
                >
                  Fase {fase}
                </li>
              )}
              <li>
                <button
                  type="button"
                  aria-label={`Ir a ${grupo.titulo}`}
                  aria-current={estado === 'actual' ? 'step' : undefined}
                  onClick={() => irA(grupo.pasos[0].indice)}
                  className={`flex min-h-10 items-center gap-2 rounded-full px-3.5 text-sm ${CHIP[estado]} ${FOCO}`}
                >
                  {estado !== 'siguiente' && (
                    <span
                      aria-hidden="true"
                      className={`size-2 rounded-full ${estado === 'actual' ? 'bg-white' : 'bg-grafito'}`}
                    />
                  )}
                  {texto}
                </button>
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
