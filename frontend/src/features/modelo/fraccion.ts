export const MENSAJE_FRACCION = 'Escribe un número, un decimal (0.5) o una fracción (3/4)'

// Mismo formato que acepta el backend: entero, decimal con punto o coma, o fracción a/b.
const DECIMAL = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/
const FRACCION = /^[+-]?\d+\/\d+$/

// Lo que puede llegar a ser una fracción mientras se escribe: cifras, un signo delante, un
// punto o una coma, y una barra. Deja pasar estados a medias como «-», «3.», «3/» o «,».
const EN_ESCRITURA = /^[+-]?\d*([.,]\d*)?(\/\d*)?$/

/**
 * Si este texto se puede dejar escribir en el campo.
 *
 * Es más permisivo que `esFraccionValida`: aquí solo se filtran las teclas que nunca van a
 * formar un número, para que no entren letras. Lo que quede a medias lo avisa la validación.
 */
export function sePuedeEscribir(texto: string): boolean {
  return EN_ESCRITURA.test(texto)
}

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
