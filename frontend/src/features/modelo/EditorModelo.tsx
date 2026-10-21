import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch, type Control, type FieldPath } from 'react-hook-form'

import { Confirmacion } from '@/components/Confirmacion'
import { CampoFraccion } from '@/features/modelo/CampoFraccion'
import { esquemaModelo } from '@/features/modelo/esquema'
import {
  avisoRestriccion,
  usaDosFases,
  crearModelo,
  type ModeloFormulario,
  type Signo,
  tamanoDe,
  tieneDatos,
} from '@/features/modelo/modelo'
import { Recuadro } from '@/features/modelo/Recuadro'
import { motivoDelModelo } from '@/features/modelo/reglas'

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
  /** Texto del botón de resolver; en la solución dice «Volver a resolver paso a paso». */
  textoResolver?: string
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

interface PropsSigno {
  fila: number
  valor: Signo
  onCambiar: (signo: Signo) => void
}

/**
 * Signo de la restricción con tres botones (≤ ≥ =). Son radios nativos con forma de botón: las
 * flechas del teclado cambian de signo y el grupo se anuncia como «Signo de la restricción N».
 */
function SelectorSigno({ fila, valor, onCambiar }: PropsSigno) {
  return (
    <fieldset className="flex gap-1 rounded-[14px] bg-tarjeta p-1">
      <legend className="sr-only">Signo de la restricción {fila + 1}</legend>
      {SIGNOS.map(([signo, texto]) => (
        <label key={signo} className="cursor-pointer">
          <input
            type="radio"
            name={`signo-${fila}`}
            value={signo}
            checked={valor === signo}
            onChange={() => onCambiar(signo)}
            className="peer sr-only"
          />
          <span className="flex h-10 w-11 items-center justify-center rounded-[10px] font-mono text-cuerpo peer-checked:bg-tinta peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-grafito">
            {texto}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

/** «Se resolverá con Dos Fases» o «con simplex normal», según los signos de las restricciones. */
function MetodoPrevisto({ control }: { control: Control<ModeloFormulario> }) {
  const restricciones = useWatch({ control, name: 'restricciones' })
  return (
    <span aria-live="polite" className="mr-auto text-[15px] text-suave">
      Se resolverá con{' '}
      <strong className="text-white">
        {usaDosFases(restricciones) ? 'Dos Fases' : 'simplex normal'}
      </strong>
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
export function EditorModelo({
  modeloInicial,
  onCambio,
  onResolver,
  resolviendo = false,
  textoResolver = 'Resolver paso a paso',
}: Props) {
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

  const [confirmarBorrado, setConfirmarBorrado] = useState(false)

  /** Borra los coeficientes y conserva el tamaño; pide confirmación si hay datos. */
  function limpiar() {
    if (tieneDatos(getValues())) {
      setConfirmarBorrado(true)
      return
    }
    borrarCoeficientes()
  }

  function borrarCoeficientes() {
    setConfirmarBorrado(false)
    reset(crearModelo(tamanoDe(getValues())))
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
                        <SelectorSigno fila={fila} valor={field.value} onCambiar={field.onChange} />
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
          {/* Si lo que falla es una regla del modelo se dice cuál: no hay ninguna celda en rojo
              que mirar. */}
          {motivoDelModelo(getValues()) ?? 'Revisa los campos marcados en rojo antes de resolver.'}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3.5 rounded-[28px] bg-tinta py-3.5 pr-3.5 pl-6 sm:rounded-full">
        <MetodoPrevisto control={control} />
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
          {resolviendo ? 'Resolviendo…' : textoResolver}
        </button>
      </div>
      <Confirmacion
        abierto={confirmarBorrado}
        titulo="¿Borrar todos los coeficientes?"
        detalle="El tamaño del modelo y el objetivo se conservan."
        textoConfirmar="Borrar"
        onConfirmar={borrarCoeficientes}
        onCancelar={() => setConfirmarBorrado(false)}
      />
    </form>
  )
}
