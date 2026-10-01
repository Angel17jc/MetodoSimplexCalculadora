import type { Problema } from '@/lib/api/cliente'

export const MAX_VARIABLES = 20
export const MAX_RESTRICCIONES = 50

export type Objetivo = Problema['objetivo']
export type Signo = Problema['restricciones'][number]['signo']

/** Lo que escribe el usuario en el paso 3: cada número es texto y un campo vacío vale 0. */
export interface ModeloFormulario {
  coef_objetivo: string[]
  restricciones: { coeficientes: string[]; signo: Signo; lado_derecho: string }[]
}

export interface Tamano {
  variables: number
  restricciones: number
}

/** Cuadrícula de n variables × m restricciones; conserva los valores que sigan existiendo. */
export function crearModelo(tamano: Tamano, anterior?: ModeloFormulario): ModeloFormulario {
  const fila = (valores: string[] = []) =>
    Array.from({ length: tamano.variables }, (_, columna) => valores[columna] ?? '')

  return {
    coef_objetivo: fila(anterior?.coef_objetivo),
    restricciones: Array.from({ length: tamano.restricciones }, (_, indice) => {
      const previa = anterior?.restricciones[indice]
      return {
        coeficientes: fila(previa?.coeficientes),
        signo: previa?.signo ?? '<=',
        lado_derecho: previa?.lado_derecho ?? '',
      }
    }),
  }
}

export function tamanoDe(modelo: ModeloFormulario): Tamano {
  return { variables: modelo.coef_objetivo.length, restricciones: modelo.restricciones.length }
}

export function tieneDatos(modelo: ModeloFormulario): boolean {
  return [
    ...modelo.coef_objetivo,
    ...modelo.restricciones.flatMap((r) => [...r.coeficientes, r.lado_derecho]),
  ].some((valor) => valor.trim() !== '')
}

export function aProblema(objetivo: Objetivo, modelo: ModeloFormulario): Problema {
  return { objetivo, ...modelo }
}
