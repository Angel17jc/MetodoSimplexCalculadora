import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Confirmacion } from '@/components/Confirmacion'
import { mensajeError } from '@/features/modelo/mensajeError'
import { BOTON_SECUNDARIO } from '@/features/modelo/Recuadro'
import { ESTADO } from '@/features/solucion/estado'
import { api } from '@/lib/api/cliente'
import { type EntradaHistorial, leerHistorial, limpiarHistorial, quitar, registrar } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

const BOTON = `${BOTON_SECUNDARIO} min-h-10 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-60`

function fechaLegible(iso: string): string {
  const fecha = new Date(iso)
  return `${fecha.toLocaleDateString()} ${fecha.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
}

export function Historial() {
  useTitulo('Historial')
  const [entradas, setEntradas] = useState<EntradaHistorial[]>(() => leerHistorial())
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)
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
      <section className="mx-auto flex max-w-[880px] flex-col gap-4 pt-6">
        <h1 className="text-[32px] leading-tight font-extrabold">Historial</h1>
        <p className="text-cuerpo">
          Todavía no has resuelto ningún problema en este navegador.{' '}
          <Link to="/calculadora" className="font-semibold text-tinta underline">
            Ir a la calculadora
          </Link>
        </p>
      </section>
    )
  }

  return (
    <section className="mx-auto flex max-w-[880px] flex-col gap-4 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[32px] leading-tight font-extrabold">Historial</h1>
        <button
          type="button"
          className={BOTON}
          onClick={() => setConfirmarBorrado(true)}
        >
          Borrar historial
        </button>
      </div>

      <p className="text-cuerpo">
        Los últimos {entradas.length} problemas resueltos. Se guardan solo en este navegador.
      </p>

      {apertura.isError && (
        <p role="alert" className="rounded-[18px] bg-error-suave p-4 font-medium text-error">
          {mensajeError(apertura.error)}
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {entradas.map((entrada) => (
          <li
            key={entrada.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-tarjeta px-5 py-4 sm:px-6"
          >
            <div className="space-y-1">
              <p className="font-mono font-bold">{entrada.titulo}</p>
              <p className="text-sm text-texto-2">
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
      <Confirmacion
        abierto={confirmarBorrado}
        titulo="¿Borrar todo el historial?"
        detalle="Se quitan los problemas guardados en este navegador. No afecta a los enlaces compartidos."
        textoConfirmar="Borrar historial"
        onConfirmar={() => {
          setEntradas(limpiarHistorial())
          setConfirmarBorrado(false)
        }}
        onCancelar={() => setConfirmarBorrado(false)}
      />
    </section>
  )
}
