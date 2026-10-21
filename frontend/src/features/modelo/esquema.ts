import { z } from 'zod'

import { motivoInvalido } from '@/features/modelo/fraccion'
import { MAX_RESTRICCIONES, MAX_VARIABLES } from '@/features/modelo/modelo'
import { motivoDelModelo } from '@/features/modelo/reglas'

const campoFraccion = z.string().superRefine((texto, ctx) => {
  const motivo = motivoInvalido(texto)
  if (motivo) ctx.addIssue({ code: 'custom', message: motivo })
})

/** Las mismas reglas que valida el backend (schemas/problema.py), antes de enviar. */
export const esquemaModelo = z
  .object({
    coef_objetivo: z.array(campoFraccion).min(1).max(MAX_VARIABLES),
    restricciones: z
      .array(
        z.object({
          coeficientes: z.array(campoFraccion).min(1).max(MAX_VARIABLES),
          signo: z.enum(['<=', '>=', '=']),
          lado_derecho: campoFraccion,
        }),
      )
      .min(1)
      .max(MAX_RESTRICCIONES),
  })
  .refine(
    (modelo) =>
      modelo.restricciones.every((r) => r.coeficientes.length === modelo.coef_objetivo.length),
    { message: 'Cada restricción debe tener un coeficiente por variable' },
  )
  // Un modelo con todo en cero no se envía: la API lo rechazaría igual.
  .superRefine((modelo, ctx) => {
    const motivo = motivoDelModelo(modelo)
    if (motivo) ctx.addIssue({ code: 'custom', message: motivo })
  })
