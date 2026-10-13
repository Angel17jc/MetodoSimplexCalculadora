import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { mensajeError } from '@/features/modelo/mensajeError'
import { ESTADO } from '@/features/solucion/estado'
import { api } from '@/lib/api/cliente'
import { type EntradaHistorial, leerHistorial, limpiarHistorial, quitar, registrar } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

const BOTON =
  'rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-600 ' +
  'hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60'

function fechaLegible(iso: string): string {
  const fecha = new Date(iso)
  return `${fecha.toLocaleDateString()} ${fecha.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
}

export function Historial() {
  useTitulo('Historial')
  const [entradas, setEntradas] = useState<EntradaHistorial[]>(() => leerHistorial())
  const navegar = useNavigate()
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const guardarRespuesta = useModelo((estado) => estado.guardarRespuesta)

  const apertura = useMutation({
    mutationFn: api.resolver,
    onSuccess: (respuesta) => {
      cargarProblema(respuesta.problema)
      guardarRespuesta(respuesta)
      registrar(respuesta)
      navegar('/solucion')
    },
  })

  if (entradas.length === 0) {
    return (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold">Historial</h1>
        <p className="text-slate-600">
          Todavía no has resuelto ningún problema en este navegador.{' '}
          <Link to="/calculadora" className="font-medium text-slate-900 underline">
            Ir a la calculadora
          </Link>
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Historial</h1>
        <button
          type="button"
          className={BOTON}
          onClick={() => {
            if (window.confirm('¿Borrar todo el historial de este navegador?')) {
              setEntradas(limpiarHistorial())
            }
          }}
        >
          Borrar historial
        </button>
      </div>

      <p className="text-sm text-slate-500">
        Los últimos {entradas.length} problemas resueltos. Se guardan solo en este navegador.
      </p>

      {apertura.isError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
          {mensajeError(apertura.error)}
        </p>
      )}

      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {entradas.map((entrada) => (
          <li key={entrada.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="space-y-1">
              <p className="font-medium">{entrada.titulo}</p>
              <p className="text-sm text-slate-500">
                {fechaLegible(entrada.fecha)} · {ESTADO[entrada.estado]}
                {entrada.z !== null && ` · Z = ${entrada.z}`}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className={BOTON}
                disabled={apertura.isPending}
                onClick={() => apertura.mutate(entrada.problema)}
              >
                Abrir
              </button>
              <button
                type="button"
                className={BOTON}
                onClick={() => setEntradas(quitar(entrada.id))}
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
