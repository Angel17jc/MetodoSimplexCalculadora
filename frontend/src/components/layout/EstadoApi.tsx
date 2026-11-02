import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api/cliente'

/**
 * Cada cuánto se vuelve a preguntar. Con 30 s, un aula de 50 personas durante una hora gasta
 * ~6000 invocaciones del plan gratuito solo en este puntito; con 5 minutos, 600.
 */
const CADA_MS = 5 * 60 * 1000

export function EstadoApi() {
  const { isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: api.health,
    refetchInterval: CADA_MS,
    retry: false,
  })

  const [color, texto] = isPending
    ? ['bg-tenue', 'Conectando con la API…']
    : isError
      ? ['bg-error', 'API sin conexión']
      : ['bg-uleam-verde', 'API conectada']

  return (
    <span className="inline-flex items-center gap-2" role="status">
      <span className={`size-2 rounded-full ${color}`} aria-hidden="true" />
      {texto}
    </span>
  )
}
