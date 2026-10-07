import { create } from 'zustand'

import {
  crearModelo,
  type ModeloFormulario,
  type Objetivo,
  type Tamano,
} from '@/features/modelo/modelo'
import type { RespuestaResolver } from '@/lib/api/cliente'

interface EstadoModelo {
  objetivo: Objetivo
  /** Null hasta que se pulsa Generar Modelo en el paso 1. */
  modelo: ModeloFormulario | null
  /** Cambia cada vez que se genera el modelo, para que el formulario del paso 3 se rearme. */
  version: number
  /** Última solución recibida de /resolver; la muestra la página Solución. */
  respuesta: RespuestaResolver | null
  generar: (tamano: Tamano) => void
  cambiarObjetivo: (objetivo: Objetivo) => void
  actualizarModelo: (modelo: ModeloFormulario) => void
  limpiarTodo: () => void
  guardarRespuesta: (respuesta: RespuestaResolver) => void
}

export const useModelo = create<EstadoModelo>()((set) => ({
  objetivo: 'max',
  modelo: null,
  version: 0,
  respuesta: null,
  generar: (tamano) =>
    set((estado) => ({
      modelo: crearModelo(tamano, estado.modelo ?? undefined),
      version: estado.version + 1,
    })),
  cambiarObjetivo: (objetivo) => set({ objetivo }),
  actualizarModelo: (modelo) => set({ modelo }),
  limpiarTodo: () =>
    set((estado) => ({ objetivo: 'max', modelo: null, version: estado.version + 1 })),
  guardarRespuesta: (respuesta) => set({ respuesta }),
}))
