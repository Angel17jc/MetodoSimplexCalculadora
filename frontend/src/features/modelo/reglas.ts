import type { ModeloFormulario } from '@/features/modelo/modelo'

export const MENSAJE_OBJETIVO_CERO =
  'La función objetivo no puede ser toda cero: escribe al menos un coeficiente distinto de 0.'

export function mensajeRestriccionCero(fila: number): string {
  return `La restricción ${fila} tiene todos los coeficientes en 0: escribe al menos uno distinto de 0.`
}

/** Si el campo vale 0: vacío, «0», «0.0», «0,0», «+0», «−0» o «0/5». */
export function esCero(texto: string): boolean {
  const limpio = texto.trim().replace(',', '.')
  if (limpio === '') return true
  const [numerador, denominador = '1'] = limpio.split('/')
  return Number(numerador) === 0 && Number(denominador) !== 0
}

/**
 * Por qué el modelo no se puede resolver, o `undefined` si está bien.
 *
 * Son las mismas reglas que valida el backend en `schemas/problema.py`: un modelo con todo en
 * cero no es un problema, porque Z vale 0 y las filas no dicen nada.
 */
export function motivoDelModelo(modelo: ModeloFormulario): string | undefined {
  if (modelo.coef_objetivo.every(esCero)) return MENSAJE_OBJETIVO_CERO
  const fila = modelo.restricciones.findIndex((restriccion) =>
    restriccion.coeficientes.every(esCero),
  )
  return fila === -1 ? undefined : mensajeRestriccionCero(fila + 1)
}
