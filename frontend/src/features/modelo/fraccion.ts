export const MENSAJE_FRACCION = 'Escribe un número, un decimal (0.5) o una fracción (3/4)'

// Mismo formato que acepta el backend: entero, decimal con punto o coma, o fracción a/b.
const DECIMAL = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/
const FRACCION = /^[+-]?\d+\/\d+$/

/** Un campo vacío vale 0, así que también es válido. */
export function esFraccionValida(texto: string): boolean {
  const limpio = texto.trim()
  if (limpio === '' || DECIMAL.test(limpio)) return true
  return FRACCION.test(limpio) && !/\/0+$/.test(limpio)
}

/** Fracción para leer en pantalla con el signo menos tipográfico: -5/2 → −5/2. */
export function mostrarFraccion(valor: string): string {
  return valor.replace('-', '−')
}

/** Fracción como decimal con hasta 4 cifras: 25/2 → 12.5, 1/3 → 0.3333, −1/6 → −0.1667. */
export function aDecimal(valor: string): string {
  const [numerador, denominador = '1'] = valor.split('/')
  const decimal = Number((Number(numerador) / Number(denominador)).toFixed(4))
  return mostrarFraccion(String(Object.is(decimal, -0) ? 0 : decimal))
}
