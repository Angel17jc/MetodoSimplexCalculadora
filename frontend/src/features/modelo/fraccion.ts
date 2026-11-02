export const MENSAJE_FRACCION = 'Escribe un número, un decimal (0.5) o una fracción (3/4)'

/**
 * Cuántas cifras seguidas se admiten. Es un límite de presentación, no del cálculo: el motor
 * usa fracciones exactas y aguantaría cualquier tamaño, pero con más cifras la tabla no entra
 * en la hoja del PDF y esta vista de decimales empieza a redondear. El backend tiene el mismo
 * límite en `schemas/fraccion.py`.
 */
export const MAX_CIFRAS = 9

export const MENSAJE_DEMASIADO_LARGO = `No uses más de ${MAX_CIFRAS} cifras en un número (hasta 999 999 999)`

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

function tieneFormato(texto: string): boolean {
  if (DECIMAL.test(texto)) return true
  return FRACCION.test(texto) && !/\/0+$/.test(texto)
}

/** Los grupos de cifras de lo escrito: «12.34» → [12, 34]; «3/4» → [3, 4]. */
function gruposDeCifras(texto: string): string[] {
  return texto.match(/\d+/g) ?? []
}

/**
 * Por qué no sirve lo escrito, o `undefined` si está bien.
 *
 * Es lo que se muestra debajo de la celda: así el aviso dice si el problema es el formato o
 * el tamaño, en vez de un mensaje único para los dos casos.
 */
export function motivoInvalido(texto: string): string | undefined {
  const limpio = texto.trim()
  if (limpio === '') return undefined
  if (!tieneFormato(limpio)) return MENSAJE_FRACCION
  if (gruposDeCifras(limpio).some((grupo) => grupo.length > MAX_CIFRAS)) {
    return MENSAJE_DEMASIADO_LARGO
  }
  return undefined
}

/** Un campo vacío vale 0, así que también es válido. */
export function esFraccionValida(texto: string): boolean {
  return motivoInvalido(texto) === undefined
}

/** Fracción para leer en pantalla con el signo menos tipográfico: -5/2 → −5/2. */
export function mostrarFraccion(valor: string): string {
  return valor.replace('-', '−')
}

const DECIMALES = 4

/**
 * Fracción como decimal con hasta 4 cifras: 25/2 → 12.5, 1/3 → 0.3333, −1/6 → −0.1667.
 *
 * Va con BigInt y no con `Number` porque el motor produce fracciones exactas enormes: con 6×6 y
 * coeficientes de 9 cifras se han visto numeradores de 633 cifras, y `Number` de un entero de
 * más de 308 cifras es `Infinity`, así que la pantalla mostraba «NaN».
 */
export function aDecimal(valor: string): string {
  const partes = valor.match(/^([+-]?\d+)(?:\/(\d+))?$/)
  if (!partes) return mostrarFraccion(valor)
  const denominador = BigInt(partes[2] ?? '1')
  if (denominador === 0n) return mostrarFraccion(valor)

  const numerador = BigInt(partes[1])
  const negativo = numerador < 0n
  const absoluto = negativo ? -numerador : numerador
  const escala = 10n ** BigInt(DECIMALES)
  // Al más cercano, con el medio hacia arriba, sobre el valor absoluto.
  const escalado = (absoluto * escala * 2n + denominador) / (denominador * 2n)
  if (escalado === 0n) return '0'

  const decimales = (escalado % escala).toString().padStart(DECIMALES, '0').replace(/0+$/, '')
  const texto = decimales ? `${escalado / escala}.${decimales}` : `${escalado / escala}`
  return mostrarFraccion(negativo ? `-${texto}` : texto)
}
