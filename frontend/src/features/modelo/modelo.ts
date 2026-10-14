import type { Problema } from '@/lib/api/cliente'

export const MAX_VARIABLES = 6
export const MAX_RESTRICCIONES = 6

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

/** Lo contrario de `aProblema`: lleva un problema importado a los campos del formulario. */
export function aFormulario(problema: Problema): { objetivo: Objetivo; modelo: ModeloFormulario } {
  return {
    objetivo: problema.objetivo,
    modelo: {
      coef_objetivo: [...problema.coef_objetivo],
      restricciones: problema.restricciones.map((restriccion) => ({
        coeficientes: [...restriccion.coeficientes],
        signo: restriccion.signo,
        lado_derecho: restriccion.lado_derecho,
      })),
    },
  }
}

/** Signo con el que el motor tratará la restricción: con b < 0 la multiplica por −1 (≤ ↔ ≥). */
export function signoEfectivo(signo: Signo, ladoDerecho: string): Signo {
  const negativo = /^\s*-/.test(ladoDerecho) && /[1-9]/.test(ladoDerecho)
  if (!negativo || signo === '=') return signo
  return signo === '<=' ? '>=' : '<='
}

/** Dos Fases si alguna restricción, ya con su signo efectivo, es ≥ o =. */
export function usaDosFases(restricciones: { signo: Signo; lado_derecho: string }[]): boolean {
  return restricciones.some((r) => signoEfectivo(r.signo, r.lado_derecho) !== '<=')
}

/** Aviso según cómo quedará la restricción: con b < 0 el motor la multiplica por −1 (≤ ↔ ≥). */
export function avisoRestriccion(signo: Signo, ladoDerecho: string): string | null {
  const efectivo = signoEfectivo(signo, ladoDerecho)
  if (efectivo !== signo && efectivo === '>=') {
    return (
      'Su lado derecho es negativo: se multiplicará por −1, pasará a ≥ y usará variable ' +
      'artificial (Dos Fases).'
    )
  }
  if (efectivo !== signo) {
    return 'Su lado derecho es negativo: se multiplicará por −1 y pasará a ≤ (sin variable artificial).'
  }
  if (signo === '>=' || signo === '=') {
    return 'Esta restricción usará variable artificial (Dos Fases).'
  }
  return null
}
