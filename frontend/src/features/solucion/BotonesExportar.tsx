import { useMutation } from '@tanstack/react-query'

import { mensajeError } from '@/features/modelo/mensajeError'
import { api, type Problema } from '@/lib/api/cliente'
import { guardarArchivo } from '@/lib/descargar'

const FORMATOS = {
  json: {
    exportar: api.exportarJson,
    texto: 'Exportar JSON',
    ocupado: 'Preparando…',
    titulo: undefined,
  },
  pdf: {
    exportar: api.exportarPdf,
    texto: 'Exportar PDF',
    ocupado: 'Generando PDF…',
    titulo: 'Todo el desarrollo: tablas, operaciones y resultado',
  },
}

interface Props {
  problema: Problema
  formato: keyof typeof FORMATOS
  className: string
}

/** Descarga el problema como JSON o PDF; si la API falla, avisa al lado del botón. */
export function BotonExportar({ problema, formato, className }: Props) {
  const { exportar, texto, ocupado, titulo } = FORMATOS[formato]
  const descarga = useMutation({
    mutationFn: () => exportar(problema),
    onSuccess: guardarArchivo,
  })

  return (
    <>
      <button
        type="button"
        onClick={() => descarga.mutate()}
        disabled={descarga.isPending}
        className={className}
        title={titulo}
      >
        {descarga.isPending ? ocupado : texto}
      </button>
      {descarga.isError && (
        <p role="alert" className="text-sm font-medium text-error">
          {mensajeError(descarga.error)}
        </p>
      )}
    </>
  )
}
