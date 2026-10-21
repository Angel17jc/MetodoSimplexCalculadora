import { useState, type FormEvent, type KeyboardEvent } from 'react'

import { MAX_RESTRICCIONES, MAX_VARIABLES, type Objetivo, type Tamano } from '@/features/modelo/modelo'
import { PasoObjetivo } from '@/features/modelo/PasoObjetivo'
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, CAMPO, Recuadro } from '@/features/modelo/Recuadro'

interface Props {
  tamano: Tamano | null
  objetivo: Objetivo
  onCambiarObjetivo: (objetivo: Objetivo) => void
  onGenerar: (tamano: Tamano) => void
  onLimpiar: () => void
}

/**
 * En un `<input type="number">` el navegador deja escribir «e», «+», «-» y el punto decimal.
 * Aquí el tamaño del modelo es un número entero de una cifra, así que solo pasan cifras.
 */
function soloCifras(evento: KeyboardEvent<HTMLInputElement>) {
  const esTecla = evento.key.length === 1 && !evento.ctrlKey && !evento.metaKey && !evento.altKey
  if (esTecla && !/\d/.test(evento.key)) evento.preventDefault()
}

function leerCantidad(texto: string, maximo: number): number | null {
  const numero = Number(texto)
  return Number.isInteger(numero) && numero >= 1 && numero <= maximo ? numero : null
}

/**
 * Tamaño del modelo y objetivo (Maximizar o Minimizar). Se rearma (con `key`) al limpiar.
 *
 * Los campos empiezan vacíos: el tamaño lo elige la persona, no la aplicación. Solo traen
 * valores cuando ya hay un modelo (al volver a la calculadora, importar un archivo o abrir un
 * ejemplo).
 */
export function PasoTamano({ tamano, objetivo, onCambiarObjetivo, onGenerar, onLimpiar }: Props) {
  const [variables, setVariables] = useState(tamano ? String(tamano.variables) : '')
  const [restricciones, setRestricciones] = useState(tamano ? String(tamano.restricciones) : '')
  const [error, setError] = useState<string | null>(null)

  function generar(evento: FormEvent) {
    evento.preventDefault()
    const n = leerCantidad(variables, MAX_VARIABLES)
    const m = leerCantidad(restricciones, MAX_RESTRICCIONES)
    if (n === null || m === null) {
      setError(
        `Escribe entre 1 y ${MAX_VARIABLES} variables y entre 1 y ${MAX_RESTRICCIONES} restricciones.`,
      )
      return
    }
    setError(null)
    onGenerar({ variables: n, restricciones: m })
  }

  return (
    <Recuadro>
      <form onSubmit={generar} noValidate className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <label className="flex items-center gap-2.5 font-semibold">
              Variables
              <input
                type="number"
                min={1}
                max={MAX_VARIABLES}
                aria-label="Cantidad de variables"
                placeholder="0"
                value={variables}
                onKeyDown={soloCifras}
                onChange={(evento) => {
                  if (/^\d*$/.test(evento.target.value)) setVariables(evento.target.value)
                }}
                className={`${CAMPO} w-[70px]`}
              />
            </label>
            <label className="flex items-center gap-2.5 font-semibold">
              Restricciones
              <input
                type="number"
                min={1}
                max={MAX_RESTRICCIONES}
                aria-label="Cantidad de restricciones"
                placeholder="0"
                value={restricciones}
                onKeyDown={soloCifras}
                onChange={(evento) => {
                  if (/^\d*$/.test(evento.target.value)) setRestricciones(evento.target.value)
                }}
                className={`${CAMPO} w-[70px]`}
              />
            </label>
            <span className="text-sm text-apagado">
              Máx. {MAX_VARIABLES} y {MAX_RESTRICCIONES}
            </span>
          </div>
          <PasoObjetivo objetivo={objetivo} onCambiar={onCambiarObjetivo} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={BOTON_PRINCIPAL}>
            Generar Modelo
          </button>
          <button type="button" onClick={onLimpiar} className={BOTON_SECUNDARIO}>
            Limpiar
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm font-medium text-error">
            {error}
          </p>
        )}
      </form>
    </Recuadro>
  )
}
