import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm, useWatch, type Control, type FieldPath } from 'react-hook-form'

import { CampoFraccion } from '@/features/modelo/CampoFraccion'
import { esquemaModelo } from '@/features/modelo/esquema'
import {
  avisoRestriccion,
  crearModelo,
  type ModeloFormulario,
  type Signo,
  tamanoDe,
  tieneDatos,
} from '@/features/modelo/modelo'
import { Recuadro } from '@/features/modelo/Recuadro'

const SIGNOS: [Signo, string][] = [
  ['<=', '≤'],
  ['>=', '≥'],
  ['=', '='],
]

interface Props {
  modeloInicial: ModeloFormulario
  /** Recibe el modelo cada vez que el usuario cambia un valor. */
  onCambio: (modelo: ModeloFormulario) => void
  onResolver: (modelo: ModeloFormulario) => void
  resolviendo?: boolean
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
      <span className="pt-3 font-mono">
        x<sub>{columna + 1}</sub>
        {!ultima && ' +'}
      </span>
    </span>
  )
}

function AvisoArtificial({ control, fila }: { control: Control<ModeloFormulario>; fila: number }) {
  const [signo, ladoDerecho] = useWatch({
    control,
    name: [`restricciones.${fila}.signo`, `restricciones.${fila}.lado_derecho`],
  })
  const aviso = avisoRestriccion(signo, String(ladoDerecho ?? ''))
  if (!aviso) return null
  return (
    <p className="mt-2 text-[13px] font-semibold text-grafito-texto sm:ml-11">{aviso}</p>
  )
}

/** Paso 3: función objetivo y restricciones. */
export function EditorModelo({ modeloInicial, onCambio, onResolver, resolviendo = false }: Props) {
  const {
    control,
    handleSubmit,
    getValues,
    reset,
    subscribe,
    formState: { errors },
  } = useForm<ModeloFormulario>({
    defaultValues: modeloInicial,
    resolver: zodResolver(esquemaModelo),
  })
  const hayErrores = Object.keys(errors).length > 0

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => onCambio(values),
      }),
    [subscribe, onCambio],
  )
  const variables = modeloInicial.coef_objetivo.length

  /** Borra los coeficientes y conserva el tamaño; pide confirmación si hay datos. */
  function limpiar() {
    const actual = getValues()
    if (tieneDatos(actual) && !window.confirm('¿Borrar todos los coeficientes del modelo?')) {
      return
    }
    reset(crearModelo(tamanoDe(actual)))
  }

  return (
    <form onSubmit={handleSubmit(onResolver)} noValidate className="flex flex-col gap-[18px]">
      <Recuadro titulo="Función objetivo">
        <fieldset className="flex flex-wrap items-start gap-x-2.5 gap-y-2">
          <legend className="sr-only">Función objetivo</legend>
          <span className="pt-3 font-mono text-[17px] font-bold text-grafito-texto">Z =</span>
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
        </fieldset>
      </Recuadro>

      <Recuadro titulo="Restricciones">
        <ol className="flex flex-col gap-3">
          {modeloInicial.restricciones.map((_, fila) => (
            <li key={fila}>
              <fieldset className="rounded-[18px] bg-fondo p-3.5">
                <legend className="sr-only">Restricción {fila + 1}</legend>
                <div className="flex flex-wrap items-start gap-x-2.5 gap-y-2">
                  <span aria-hidden="true" className="w-[34px] pt-3 font-bold text-apagado">
                    R{fila + 1}
                  </span>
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
                  <span className="inline-flex items-start gap-2.5 whitespace-nowrap">
                    <Controller
                      control={control}
                      name={`restricciones.${fila}.signo`}
                      render={({ field }) => (
                        <select
                          {...field}
                          aria-label={`Signo de la restricción ${fila + 1}`}
                          className="min-h-12 rounded-[14px] border-2 border-borde bg-fondo px-3 font-mono focus-visible:border-grafito focus-visible:outline-none"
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
                          className="w-[92px]"
                        />
                      )}
                    />
                  </span>
                </div>
                <AvisoArtificial control={control} fila={fila} />
              </fieldset>
            </li>
          ))}
        </ol>

        <p className="mt-3.5 text-sm text-apagado">
          {Array.from({ length: variables }, (_, columna) => (
            <span key={columna}>
              x<sub>{columna + 1}</sub>
              {columna < variables - 1 && ', '}
            </span>
          ))}{' '}
          ≥ 0 · un campo vacío vale 0 · acepta 0.5 y 3/4
        </p>
      </Recuadro>

      {hayErrores && (
        <p role="alert" className="text-sm font-medium text-error">
          Revisa los campos marcados en rojo antes de resolver.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3.5 rounded-[28px] bg-tinta py-3.5 pr-3.5 pl-6 sm:rounded-full">
        <button
          type="button"
          onClick={limpiar}
          className="min-h-12 rounded-full px-[18px] font-semibold text-suave hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mostaza"
        >
          Limpiar
        </button>
        <button
          type="submit"
          disabled={resolviendo}
          className="min-h-12 rounded-full bg-mostaza px-[26px] text-base font-extrabold text-tinta hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mostaza disabled:opacity-60"
        >
          {resolviendo ? 'Resolviendo…' : 'Resolver'}
        </button>
      </div>
    </form>
  )
}
