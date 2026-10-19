/** Quiénes hacen el proyecto y para qué. Lo usan el encabezado, el pie y la vista de impresión. */

export const UNIVERSIDAD = 'Universidad Laica Eloy Alfaro de Manabí'
export const UNIVERSIDAD_CORTA = 'Uleam'
export const CIUDAD = 'Manta · Manabí · Ecuador'
export const ASIGNATURA = 'Investigación de Operaciones'
export const CARRERA = 'Ingeniería de Software'

export interface Autor {
  nombre: string
  /** Usuario de GitHub; es el mismo que firma los commits. */
  usuario: string
}

export const AUTORES: Autor[] = [
  { nombre: 'Angel Conforme Anchundia', usuario: 'Angel17jc' },
  { nombre: 'Antonio Medranda Flores', usuario: 'AntonioMedranda10' },
  { nombre: 'Yeiker López Pachay', usuario: 'Yeiker-Lopez' },
]

export function perfilDeGitHub(usuario: string): string {
  return `https://github.com/${usuario}`
}
