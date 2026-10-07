import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { mensajeError } from '@/features/modelo/mensajeError'
import { api, type Problema } from '@/lib/api/cliente'

const BOTON =
  'rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-600 ' +
  'hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60'

/** Solo aparece si el servidor tiene base de datos: sin ella no se puede guardar. */
export function CompartirEnlace({ problema }: { problema: Problema }) {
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
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => compartir.mutate()}
        disabled={compartir.isPending}
        className={BOTON}
      >
        {compartir.isPending ? 'Guardando…' : 'Compartir enlace'}
      </button>
      {enlace && (
        <span className="flex items-center gap-2 text-sm">
          <input
            readOnly
            value={enlace}
            aria-label="Enlace para compartir"
            onFocus={(evento) => evento.target.select()}
            className="w-72 rounded-md border border-slate-300 px-2 py-1 text-slate-600"
          />
          {copiado && <span className="text-emerald-700">Copiado</span>}
        </span>
      )}
      {compartir.isError && (
        <p role="alert" className="text-sm text-red-700">
          {mensajeError(compartir.error)}
        </p>
      )}
    </div>
  )
}
