import { create } from 'zustand'

interface EstadoVista {
  /** Mostrar las tablas en decimales. El motor siempre calcula con fracciones exactas. */
  decimales: boolean
  alternarDecimales: () => void
}

/** Preferencias de cómo se ve la solución; no cambian ningún cálculo. */
export const useVista = create<EstadoVista>()((set) => ({
  decimales: false,
  alternarDecimales: () => set((estado) => ({ decimales: !estado.decimales })),
}))
