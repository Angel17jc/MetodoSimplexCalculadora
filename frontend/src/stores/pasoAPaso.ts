import { create } from 'zustand'

interface EstadoPasoAPaso {
  /** Paso que se muestra (0 es el modelo original). Siempre está entre 0 y total − 1. */
  indice: number
  total: number
  /** Si avanza solo; se detiene al llegar al último paso. */
  reproduciendo: boolean
  /** Multiplicador de la velocidad: 1 es un paso cada `MS_POR_PASO` milisegundos. */
  velocidad: number
  alternarReproduccion: () => void
  detener: () => void
  cambiarVelocidad: (velocidad: number) => void
  /** Vuelve al primer paso de una solución nueva con `total` pasos. */
  reiniciar: (total: number) => void
  irA: (indice: number) => void
  inicio: () => void
  anterior: () => void
  siguiente: () => void
}

/** Milisegundos entre pasos a velocidad 1x. */
export const MS_POR_PASO = 2000

function limitar(indice: number, total: number): number {
  return Math.min(Math.max(indice, 0), Math.max(total - 1, 0))
}

/** Puntero del modo paso a paso: como un depurador, avanza una operación a la vez. */
export const usePasoAPaso = create<EstadoPasoAPaso>()((set) => ({
  indice: 0,
  total: 0,
  reproduciendo: false,
  velocidad: 1,
  reiniciar: (total) => set({ indice: 0, total, reproduciendo: false }),
  alternarReproduccion: () =>
    set((estado) => {
      if (estado.reproduciendo) return { reproduciendo: false }
      // Si ya está en el último paso, vuelve a empezar desde el principio.
      const alFinal = estado.indice >= estado.total - 1
      return { reproduciendo: estado.total > 1, indice: alFinal ? 0 : estado.indice }
    }),
  detener: () => set({ reproduciendo: false }),
  cambiarVelocidad: (velocidad) => set({ velocidad }),
  irA: (indice) => set((estado) => ({ indice: limitar(indice, estado.total) })),
  inicio: () => set({ indice: 0 }),
  anterior: () => set((estado) => ({ indice: limitar(estado.indice - 1, estado.total) })),
  siguiente: () => set((estado) => ({ indice: limitar(estado.indice + 1, estado.total) })),
}))
