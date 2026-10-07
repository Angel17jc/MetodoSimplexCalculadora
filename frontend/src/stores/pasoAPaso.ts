import { create } from 'zustand'

interface EstadoPasoAPaso {
  /** Paso que se muestra (0 es el modelo original). Siempre está entre 0 y total − 1. */
  indice: number
  total: number
  /** Vuelve al primer paso de una solución nueva con `total` pasos. */
  reiniciar: (total: number) => void
  irA: (indice: number) => void
  inicio: () => void
  anterior: () => void
  siguiente: () => void
}

function limitar(indice: number, total: number): number {
  return Math.min(Math.max(indice, 0), Math.max(total - 1, 0))
}

/** Puntero del modo paso a paso: como un depurador, avanza una operación a la vez. */
export const usePasoAPaso = create<EstadoPasoAPaso>()((set) => ({
  indice: 0,
  total: 0,
  reiniciar: (total) => set({ indice: 0, total }),
  irA: (indice) => set((estado) => ({ indice: limitar(indice, estado.total) })),
  inicio: () => set({ indice: 0 }),
  anterior: () => set((estado) => ({ indice: limitar(estado.indice - 1, estado.total) })),
  siguiente: () => set((estado) => ({ indice: limitar(estado.indice + 1, estado.total) })),
}))
