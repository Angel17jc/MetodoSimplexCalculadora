import { useId } from 'react'

import { esFraccionValida, MENSAJE_FRACCION } from '@/features/modelo/fraccion'

interface Props {
  value: string
  onChange: (valor: string) => void
  onBlur?: () => void
  /** Nombre accesible del campo, por ejemplo "Coeficiente de X1 en la restricción 2". */
  etiqueta: string
  className?: string
}

/** Campo numérico que acepta blanco (= 0), enteros, decimales (0.5) y fracciones (3/4). */
export function CampoFraccion({ value, onChange, onBlur, etiqueta, className = 'w-20' }: Props) {
  const idError = useId()
  const invalido = !esFraccionValida(value)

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
        onChange={(evento) => onChange(evento.target.value)}
        onBlur={onBlur}
        className={`${className} rounded-md border border-slate-300 bg-white px-2 py-1 text-right tabular-nums placeholder:text-slate-400 focus-visible:border-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900/30 aria-invalid:border-red-500 aria-invalid:bg-red-50`}
      />
      {invalido && (
        <span id={idError} role="alert" className="mt-1 max-w-48 text-xs text-red-600">
          {MENSAJE_FRACCION}
        </span>
      )}
    </span>
  )
}
