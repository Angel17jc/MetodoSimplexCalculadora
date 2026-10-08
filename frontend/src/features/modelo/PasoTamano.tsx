import { useState, type FormEvent } from 'react'

import { MAX_RESTRICCIONES, MAX_VARIABLES, type Tamano } from '@/features/modelo/modelo'
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Recuadro } from '@/features/modelo/Recuadro'

interface Props {
  tamano: Tamano | null
  onGenerar: (tamano: Tamano) => void
  onLimpiar: () => void
}

function leerCantidad(texto: string, maximo: number): number | null {
  const numero = Number(texto)
  return Number.isInteger(numero) && numero >= 1 && numero <= maximo ? numero : null
}

/**
 * Paso 1: cantidad de variables y de restricciones. Se rearma (con `key`) al limpiar.
 *
 * Los campos empiezan vacíos: el tamaño lo elige la persona, no la aplicación. Solo traen
 * valores cuando ya hay un modelo (al volver al paso 1, importar un archivo o abrir un ejemplo).
 */
export function PasoTamano({ tamano, onGenerar, onLimpiar }: Props) {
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

  const campo =
    'w-20 rounded-md border border-slate-300 px-2 py-1 text-right tabular-nums focus-visible:border-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900/30'

  return (
    <Recuadro numero={1} titulo="Tamaño del modelo">
      <form onSubmit={generar} noValidate className="space-y-3">
        <div className="grid max-w-md grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-2">
          <label htmlFor="cantidad-variables">Cantidad de Variables:</label>
          <input
            id="cantidad-variables"
            type="number"
            min={1}
            max={MAX_VARIABLES}
            placeholder="0"
            value={variables}
            onChange={(evento) => setVariables(evento.target.value)}
            className={campo}
          />
          <span className="text-sm text-slate-500">Máx. {MAX_VARIABLES}</span>

          <label htmlFor="cantidad-restricciones">Cantidad de Restricciones:</label>
          <input
            id="cantidad-restricciones"
            type="number"
            min={1}
            max={MAX_RESTRICCIONES}
            placeholder="0"
            value={restricciones}
            onChange={(evento) => setRestricciones(evento.target.value)}
            className={campo}
          />
          <span className="text-sm text-slate-500">Máx. {MAX_RESTRICCIONES}</span>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button type="submit" className={BOTON_PRINCIPAL}>
            Generar Modelo
          </button>
          <button type="button" onClick={onLimpiar} className={BOTON_SECUNDARIO}>
            Limpiar
          </button>
        </div>
      </form>
    </Recuadro>
  )
}
