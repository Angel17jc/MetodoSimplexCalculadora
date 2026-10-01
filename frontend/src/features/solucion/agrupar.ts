import type { Paso } from '@/lib/api/cliente'

export interface Grupo {
  titulo: string
  pasos: Paso[]
}

function tituloDe(iteracion: number | null | undefined, despuesDeIterar: boolean): string {
  if (iteracion === null || iteracion === undefined) {
    return despuesDeIterar ? 'Resultado' : 'Planteamiento'
  }
  return iteracion === 0 ? 'Tabla inicial' : `Iteración ${iteracion}`
}

/** Junta los pasos seguidos de la misma iteración: planteamiento, tabla inicial, 1, 2… y resultado. */
export function agruparPasos(pasos: Paso[]): Grupo[] {
  const grupos: Grupo[] = []
  let despuesDeIterar = false
  for (const paso of pasos) {
    if (paso.iteracion !== null && paso.iteracion !== undefined) despuesDeIterar = true
    const titulo = tituloDe(paso.iteracion, despuesDeIterar)
    const ultimo = grupos.at(-1)
    if (ultimo?.titulo === titulo) {
      ultimo.pasos.push(paso)
    } else {
      grupos.push({ titulo, pasos: [paso] })
    }
  }
  return grupos
}
