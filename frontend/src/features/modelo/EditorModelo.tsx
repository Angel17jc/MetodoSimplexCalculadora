import { Controller, useForm, type Control, type FieldPath } from 'react-hook-form'

import { CampoFraccion } from '@/features/modelo/CampoFraccion'
import type { ModeloFormulario, Signo } from '@/features/modelo/modelo'
import { Recuadro } from '@/features/modelo/Recuadro'

const SIGNOS: [Signo, string][] = [
  ['<=', '≤'],
  ['>=', '≥'],
  ['=', '='],
]

interface Props {
  modeloInicial: ModeloFormulario
}

interface PropsTermino {
  control: Control<ModeloFormulario>
  nombre: FieldPath<ModeloFormulario>
  columna: number
  ultima: boolean
  etiqueta: string
}

/** `[campo] X₃ +`: el campo, la variable y el signo + no se separan al saltar de línea. */
function Termino({ control, nombre, columna, ultima, etiqueta }: PropsTermino) {
  return (
    <span className="inline-flex items-start gap-1.5 whitespace-nowrap">
      <Controller
        control={control}
        name={nombre}
        render={({ field }) => (
          <CampoFraccion
            value={String(field.value ?? '')}
            onChange={field.onChange}
            onBlur={field.onBlur}
            etiqueta={etiqueta}
          />
        )}
      />
      <span className="pt-1">
        X<sub>{columna + 1}</sub>
        {!ultima && ' +'}
      </span>
    </span>
  )
}

/** Paso 3: función objetivo y restricciones. */
export function EditorModelo({ modeloInicial }: Props) {
  const { control } = useForm<ModeloFormulario>({ defaultValues: modeloInicial })
  const variables = modeloInicial.coef_objetivo.length

  return (
    <Recuadro numero={3} titulo="Función objetivo y restricciones">
      <fieldset>
        <legend className="mb-2 font-medium">Función Objetivo:</legend>
        <div className="flex flex-wrap gap-x-3 gap-y-2">
          {Array.from({ length: variables }, (_, columna) => (
            <Termino
              key={columna}
              control={control}
              nombre={`coef_objetivo.${columna}`}
              columna={columna}
              ultima={columna === variables - 1}
              etiqueta={`Coeficiente de X${columna + 1} en la función objetivo`}
            />
          ))}
        </div>
      </fieldset>

      <h3 className="mt-6 mb-2 font-medium">Restricciones</h3>
      <ol className="space-y-4">
        {modeloInicial.restricciones.map((_, fila) => (
          <li key={fila}>
            <fieldset>
              <legend className="mb-1 text-sm text-slate-600">Restricción {fila + 1}:</legend>
              <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                {Array.from({ length: variables }, (_, columna) => (
                  <Termino
                    key={columna}
                    control={control}
                    nombre={`restricciones.${fila}.coeficientes.${columna}`}
                    columna={columna}
                    ultima={columna === variables - 1}
                    etiqueta={`Coeficiente de X${columna + 1} en la restricción ${fila + 1}`}
                  />
                ))}
                <span className="inline-flex items-start gap-2 whitespace-nowrap">
                  <Controller
                    control={control}
                    name={`restricciones.${fila}.signo`}
                    render={({ field }) => (
                      <select
                        {...field}
                        aria-label={`Signo de la restricción ${fila + 1}`}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 focus-visible:border-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900/30"
                      >
                        {SIGNOS.map(([valor, texto]) => (
                          <option key={valor} value={valor}>
                            {texto}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                  <Controller
                    control={control}
                    name={`restricciones.${fila}.lado_derecho`}
                    render={({ field }) => (
                      <CampoFraccion
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        etiqueta={`Lado derecho de la restricción ${fila + 1}`}
                      />
                    )}
                  />
                </span>
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
    </Recuadro>
  )
}
