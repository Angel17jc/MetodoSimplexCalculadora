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
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Recuadro } from '@/features/modelo/Recuadro'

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
      <span className="pt-1">
        X<sub>{columna + 1}</sub>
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
    <p className="mt-1 text-sm text-sky-700">
      <span aria-hidden>ⓘ </span>
      {aviso}
    </p>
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
    <Recuadro numero={3} titulo="Función objetivo y restricciones">
      <form onSubmit={handleSubmit(onResolver)} noValidate>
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
                <AvisoArtificial control={control} fila={fila} />
              </fieldset>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-slate-700">
          {Array.from({ length: variables }, (_, columna) => (
            <span key={columna}>
              X<sub>{columna + 1}</sub>
              {columna < variables - 1 && ', '}
            </span>
          ))}{' '}
          ≥ 0
        </p>

        {hayErrores && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            Revisa los campos marcados en rojo antes de resolver.
          </p>
        )}

        <div className="mt-6 flex gap-2">
          <button type="submit" className={BOTON_PRINCIPAL} disabled={resolviendo}>
            {resolviendo ? 'Resolviendo…' : 'Resolver'}
          </button>
          <button type="button" onClick={limpiar} className={BOTON_SECUNDARIO}>
            Limpiar
          </button>
        </div>
      </form>
    </Recuadro>
  )
}
