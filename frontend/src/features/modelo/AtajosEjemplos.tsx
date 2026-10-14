import { useQuery } from '@tanstack/react-query'

import { mensajeError } from '@/features/modelo/mensajeError'
import { useResolverYMostrar } from '@/features/modelo/useResolverYMostrar'
import { api } from '@/lib/api/cliente'

/** Ejemplos que se ofrecen en la calculadora, con un nombre corto para el chip. */
const ATAJOS = [
  { id: 'profesor-max', texto: 'Ejemplo del profesor' },
  { id: 'dos-fases-min', texto: 'Dos Fases al minimizar' },
  { id: 'infactible', texto: 'Infactible' },
]

/** «O empieza con»: chips que resuelven un ejemplo y abren su solución. */
export function AtajosEjemplos() {
  const ejemplos = useQuery({ queryKey: ['ejemplos'], queryFn: api.ejemplos })
  const resolucion = useResolverYMostrar()

  // Los atajos son opcionales: con una respuesta inesperada no se muestran, sin romper la página.
  const lista = Array.isArray(ejemplos.data) ? ejemplos.data : []
  const disponibles = ATAJOS.flatMap((atajo) => {
    const ejemplo = lista.find((e) => e.id === atajo.id)
    return ejemplo ? [{ ...atajo, problema: ejemplo.problema }] : []
  })
  // Sin ejemplos (cargando o sin conexión) no se muestra nada: la calculadora sigue sirviendo.
  if (disponibles.length === 0) return null

  return (
    <div className="flex flex-col items-center gap-2">
      <ul
        aria-label="Ejemplos rápidos"
        className="flex flex-wrap items-center justify-center gap-2 pt-1.5"
      >
        <li aria-hidden="true" className="text-sm text-apagado">
          o empieza con
        </li>
        {disponibles.map((atajo) => (
          <li key={atajo.id}>
            <button
              type="button"
              disabled={resolucion.isPending}
              onClick={() => resolucion.mutate(atajo.problema)}
              className="flex min-h-[38px] items-center rounded-full bg-mostaza-suave px-3.5 text-sm font-semibold text-grafito-texto hover:bg-mostaza focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito disabled:opacity-60"
            >
              {atajo.texto}
            </button>
          </li>
        ))}
      </ul>
      {resolucion.isError && (
        <p role="alert" className="rounded-[18px] bg-error-suave p-3 font-medium text-error">
          {mensajeError(resolucion.error)}
        </p>
      )}
    </div>
  )
}
