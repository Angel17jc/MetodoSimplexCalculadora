import { useMutation } from '@tanstack/react-query'

import { mensajeError } from '@/features/modelo/mensajeError'
import { api, type Problema } from '@/lib/api/cliente'
import { guardarArchivo } from '@/lib/descargar'

const BOTON =
  'rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-600 ' +
  'hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60'

export function BotonesExportar({ problema }: { problema: Problema }) {
  const json = useMutation({
    mutationFn: () => api.exportarJson(problema),
    onSuccess: guardarArchivo,
  })

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => json.mutate()} disabled={json.isPending} className={BOTON}>
        {json.isPending ? 'Preparando…' : 'Exportar JSON'}
      </button>
      {json.isError && (
        <p role="alert" className="text-sm text-red-700">
          {mensajeError(json.error)}
        </p>
      )}
    </div>
  )
}
