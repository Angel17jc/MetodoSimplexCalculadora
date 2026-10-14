import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { mensajeError } from '@/features/modelo/mensajeError'
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO } from '@/features/modelo/Recuadro'
import { useResolverYMostrar } from '@/features/modelo/useResolverYMostrar'
import { api, type Ejemplo, type Problema } from '@/lib/api/cliente'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

const BOTON = `${BOTON_SECUNDARIO} min-h-10 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-60`
const BOTON_FUERTE = `${BOTON_PRINCIPAL} min-h-10 px-4 text-sm disabled:cursor-not-allowed`

export function Ejemplos() {
  useTitulo('Ejemplos')
  const navegar = useNavigate()
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const ejemplos = useQuery({ queryKey: ['ejemplos'], queryFn: api.ejemplos })

  const resolucion = useResolverYMostrar()

  function editar(problema: Problema) {
    cargarProblema(problema)
    navegar('/calculadora')
  }

  return (
    <section className="mx-auto flex max-w-[880px] flex-col gap-4 pt-6">
      <h1 className="text-[32px] leading-tight font-extrabold">Ejemplos</h1>
      <p className="text-[17px] text-cuerpo">
        Problemas listos para resolver, incluidos los que dictó el profesor en clase.
      </p>

      {ejemplos.isPending && <p className="text-apagado">Cargando ejemplos…</p>}
      {ejemplos.isError && (
        <p role="alert" className="rounded-[18px] bg-error-suave p-4 font-medium text-error">
          {mensajeError(ejemplos.error)}
        </p>
      )}
      {resolucion.isError && (
        <p role="alert" className="rounded-[18px] bg-error-suave p-4 font-medium text-error">
          {mensajeError(resolucion.error)}
        </p>
      )}

      {ejemplos.data && (
        <ul className="flex flex-col gap-2">
          {ejemplos.data.map((ejemplo: Ejemplo) => (
            <li
              key={ejemplo.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-tarjeta px-5 py-4 sm:px-6"
            >
              <div className="max-w-xl space-y-1">
                <p className="font-bold">{ejemplo.titulo}</p>
                {ejemplo.descripcion && (
                  <p className="text-sm text-texto-2">{ejemplo.descripcion}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={BOTON_FUERTE}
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
