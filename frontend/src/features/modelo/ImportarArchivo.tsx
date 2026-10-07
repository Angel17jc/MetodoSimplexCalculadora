import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { useNavigate } from 'react-router'

import { mensajeError } from '@/features/modelo/mensajeError'
import { api, ErrorApi } from '@/lib/api/cliente'
import { leerJson } from '@/lib/descargar'
import { registrar } from '@/lib/historial'
import { useModelo } from '@/stores/modelo'

/** El archivo puede fallar antes de llegar a la API (por ejemplo, si no es JSON). */
function mensajeImportacion(error: unknown): string {
  if (error instanceof Error && !(error instanceof ErrorApi)) return error.message
  return mensajeError(error)
}

export function ImportarArchivo() {
  const entrada = useRef<HTMLInputElement>(null)
  const navegar = useNavigate()
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const guardarRespuesta = useModelo((estado) => estado.guardarRespuesta)

  const importacion = useMutation({
    mutationFn: async (archivo: File) => api.importar(await leerJson(archivo)),
    onSuccess: (respuesta) => {
      // El backend vuelve a resolver: se carga el modelo y se muestra el desarrollo.
      cargarProblema(respuesta.problema)
      guardarRespuesta(respuesta)
      registrar(respuesta)
      navegar('/solucion')
    },
  })

  function elegido(evento: React.ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    evento.target.value = '' // permite volver a elegir el mismo archivo
    if (archivo) importacion.mutate(archivo)
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-600">
        ¿Ya tienes un problema guardado?{' '}
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={importacion.isPending}
          className="font-medium text-slate-900 underline disabled:no-underline disabled:opacity-60"
        >
          {importacion.isPending ? 'Importando…' : 'Importar JSON'}
        </button>
      </p>
      <input
        ref={entrada}
        type="file"
        accept=".json,application/json"
        onChange={elegido}
        className="hidden"
        aria-label="Archivo .simplex.json"
      />
      {importacion.isError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">
          {mensajeImportacion(importacion.error)}
        </p>
      )}
    </div>
  )
}
