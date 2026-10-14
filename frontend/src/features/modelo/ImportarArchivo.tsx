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
    <div className="flex flex-col items-center gap-2">
      <p className="text-sm text-texto-2">
        ¿Ya tienes un problema guardado?{' '}
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={importacion.isPending}
          className="rounded-sm font-semibold text-tinta underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito disabled:no-underline disabled:opacity-60"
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
        <p role="alert" className="rounded-[18px] bg-error-suave p-3 font-medium text-error">
          {mensajeImportacion(importacion.error)}
        </p>
      )}
    </div>
  )
}
