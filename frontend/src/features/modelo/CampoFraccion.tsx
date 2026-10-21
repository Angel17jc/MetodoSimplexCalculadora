import { useId } from 'react'

import { motivoInvalido, sePuedeEscribir } from '@/features/modelo/fraccion'
import { CAMPO } from '@/features/modelo/Recuadro'

interface Props {
  value: string
  onChange: (valor: string) => void
  onBlur?: () => void
  /** Nombre accesible del campo, por ejemplo "Coeficiente de X1 en la restricción 2". */
  etiqueta: string
  className?: string
}

/** Campo numérico que acepta blanco (= 0), enteros, decimales (0.5) y fracciones (3/4). */
export function CampoFraccion({ value, onChange, onBlur, etiqueta, className = 'w-[76px]' }: Props) {
  const idError = useId()
  const motivo = motivoInvalido(value)
  const invalido = motivo !== undefined

  return (
    <span className="inline-flex flex-col">
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        aria-label={etiqueta}
        aria-invalid={invalido}
        aria-describedby={invalido ? idError : undefined}
        value={value}
        onChange={(evento) => {
          // Las letras no entran: el valor solo cambia si todavía puede llegar a ser un número.
          if (sePuedeEscribir(evento.target.value)) onChange(evento.target.value)
        }}
        onBlur={onBlur}
        className={`${className} ${CAMPO}`}
      />
      {invalido && (
        <span id={idError} role="alert" className="mt-1 max-w-48 text-xs font-medium text-error">
          {motivo}
        </span>
      )}
    </span>
  )
}
