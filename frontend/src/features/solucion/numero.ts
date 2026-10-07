import { aDecimal, mostrarFraccion } from '@/features/modelo/fraccion'
import { useVista } from '@/stores/vista'

/** Función para mostrar un valor de la solución como fracción o como decimal, según la vista. */
export function useMostrarNumero(): (valor: string) => string {
  const decimales = useVista((estado) => estado.decimales)
  return decimales ? aDecimal : mostrarFraccion
}
