import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { mensajeError } from '@/features/modelo/mensajeError'
import { api, type Problema } from '@/lib/api/cliente'

/** Solo aparece si el servidor tiene base de datos: sin ella no se puede guardar. */
interface Props {
  problema: Problema
  className: string
}

export function CompartirEnlace({ problema, className }: Props) {
  const [enlace, setEnlace] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)
  const salud = useQuery({ queryKey: ['health'], queryFn: api.health })

  const compartir = useMutation({
    mutationFn: () => api.guardar(problema),
    onSuccess: async (guardado) => {
      const url = `${window.location.origin}/solucion/${guardado.slug}`
      setEnlace(url)
      try {
        await navigator.clipboard.writeText(url)
        setCopiado(true)
      } catch {
        // Sin permiso para el portapapeles: el enlace queda a la vista para copiarlo a mano.
        setCopiado(false)
      }
    },
  })

  if (!salud.data?.base_de_datos) return null

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => compartir.mutate()}
        disabled={compartir.isPending}
        className={className}
      >
        {compartir.isPending ? 'Guardando…' : 'Compartir enlace'}
      </button>
      {enlace && (
        <span className="flex flex-wrap items-center gap-2 text-sm">
          <input
            readOnly
            value={enlace}
            aria-label="Enlace para compartir"
            onFocus={(evento) => evento.target.select()}
            className="min-h-10 w-full max-w-72 rounded-xl border border-borde bg-fondo px-3 font-mono text-xs text-cuerpo"
          />
          {copiado && <span className="font-semibold text-grafito-texto">Copiado</span>}
        </span>
      )}
      {compartir.isError && (
        <p role="alert" className="text-sm font-medium text-error">
          {mensajeError(compartir.error)}
        </p>
      )}
    </div>
  )
}
