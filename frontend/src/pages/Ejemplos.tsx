import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { mensajeError } from '@/features/modelo/mensajeError'
import { api, type Ejemplo, type Problema } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

const BOTON =
  'rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-600 ' +
  'hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60'

export function Ejemplos() {
  useTitulo('Ejemplos')
  const navegar = useNavigate()
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const guardarRespuesta = useModelo((estado) => estado.guardarRespuesta)
  const ejemplos = useQuery({ queryKey: ['ejemplos'], queryFn: api.ejemplos })

  const resolucion = useMutation({
    mutationFn: api.resolver,
    onSuccess: (respuesta) => {
      cargarProblema(respuesta.problema)
      guardarRespuesta(respuesta)
      registrar(respuesta)
      navegar('/solucion')
    },
  })

  function editar(problema: Problema) {
    cargarProblema(problema)
    navegar('/calculadora')
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Ejemplos</h1>
      <p className="text-slate-600">
        Problemas listos para resolver, incluidos los que dictó el profesor en clase.
      </p>

      {ejemplos.isPending && <p className="text-slate-500">Cargando ejemplos…</p>}
      {ejemplos.isError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
          {mensajeError(ejemplos.error)}
        </p>
      )}
      {resolucion.isError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
          {mensajeError(resolucion.error)}
        </p>
      )}

      {ejemplos.data && (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {ejemplos.data.map((ejemplo: Ejemplo) => (
            <li
              key={ejemplo.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="max-w-xl space-y-1">
                <p className="font-medium">{ejemplo.titulo}</p>
                {ejemplo.descripcion && (
                  <p className="text-sm text-slate-500">{ejemplo.descripcion}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={BOTON}
                  disabled={resolucion.isPending}
                  onClick={() => resolucion.mutate(ejemplo.problema)}
                >
                  Resolver
                </button>
                <button type="button" className={BOTON} onClick={() => editar(ejemplo.problema)}>
                  Editar datos
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
