import type { RespuestaResolver } from '@/lib/api/cliente'

/** Cómo se llama cada estado en pantalla. */
export const ESTADO: Record<RespuestaResolver['estado'], string> = {
  optimo: 'Óptimo',
  multiples_optimos: 'Óptimos múltiples',
  no_acotado: 'No acotado',
  infactible: 'Infactible',
}
