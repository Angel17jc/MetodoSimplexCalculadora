import { Controller, useForm, type Control, type FieldPath } from 'react-hook-form'

import { CampoFraccion } from '@/features/modelo/CampoFraccion'
import type { ModeloFormulario } from '@/features/modelo/modelo'
import { Recuadro } from '@/features/modelo/Recuadro'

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
    </Recuadro>
  )
}
