import type { Paso } from '@/lib/api/cliente'

export interface Grupo {
  titulo: string
  pasos: Paso[]
}

function tituloDe(paso: Paso, despuesDeIterar: boolean): string {
  const { iteracion, fase } = paso
  if (iteracion === null || iteracion === undefined) {
    if (fase === 1) return 'Fase 1 · Conclusión'
    return despuesDeIterar ? 'Resultado' : 'Planteamiento'
  }
  const titulo = iteracion === 0 ? 'Tabla inicial' : `Iteración ${iteracion}`
  return fase ? `Fase ${fase} · ${titulo}` : titulo
}

/**
 * Junta los pasos seguidos de la misma iteración: planteamiento, tabla inicial, 1, 2… y
 * resultado. Con Dos Fases cada grupo lleva su fase: «Fase 1 · Iteración 2».
 */
export function agruparPasos(pasos: Paso[]): Grupo[] {
  const grupos: Grupo[] = []
  let despuesDeIterar = false
  for (const paso of pasos) {
    if (paso.iteracion !== null && paso.iteracion !== undefined) despuesDeIterar = true
    const titulo = tituloDe(paso, despuesDeIterar)
    const ultimo = grupos.at(-1)
    if (ultimo?.titulo === titulo) {
      ultimo.pasos.push(paso)
    } else {
      grupos.push({ titulo, pasos: [paso] })
    }
  }
  return grupos
}

/** Primer paso del grupo siguiente (iteración, fase o resultado), o undefined si no hay. */
export function inicioDelSiguienteGrupo(pasos: Paso[], indice: number): number | undefined {
  return agruparPasos(pasos)
    .map((grupo) => grupo.pasos[0].indice)
    .find((inicioGrupo) => inicioGrupo > indice)
}
