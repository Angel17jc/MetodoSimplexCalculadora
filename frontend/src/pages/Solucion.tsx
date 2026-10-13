import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'

import { mensajeError } from '@/features/modelo/mensajeError'
import { BotonesExportar } from '@/features/solucion/BotonesExportar'
import { CompartirEnlace } from '@/features/solucion/CompartirEnlace'
import { ResumenSolucion } from '@/features/solucion/ResumenSolucion'
import { api } from '@/lib/api/cliente'
import { leerHistorial, tituloDe } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { VistaCompleta } from '@/features/solucion/VistaCompleta'
import { VistaPasoAPaso } from '@/features/solucion/VistaPasoAPaso'
import { useModelo } from '@/stores/modelo'
import { usePasoAPaso } from '@/stores/pasoAPaso'
import { useVista } from '@/stores/vista'

type Modo = 'paso' | 'todo'

const MODOS: { valor: Modo; etiqueta: string }[] = [
  { valor: 'paso', etiqueta: 'Paso a paso' },
  { valor: 'todo', etiqueta: 'Ver todo' },
]

export function Solucion() {
  const { slug } = useParams()
  const respuesta = useModelo((estado) => estado.respuesta)
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const guardarRespuesta = useModelo((estado) => estado.guardarRespuesta)
  const reiniciar = usePasoAPaso((estado) => estado.reiniciar)
  const [modo, setModo] = useState<Modo>('paso')
  const { decimales, alternarDecimales } = useVista()
  useTitulo(respuesta ? tituloDe(respuesta.problema) : 'Solución')

  // Con /solucion/:slug se abre un problema que alguien compartió.
  const compartido = useQuery({
    queryKey: ['problema', slug],
    queryFn: () => api.abrirGuardado(slug ?? ''),
    enabled: Boolean(slug),
  })

  useEffect(() => {
    if (compartido.data) {
      cargarProblema(compartido.data.problema)
      guardarRespuesta(compartido.data.solucion)
    }
  }, [compartido.data, cargarProblema, guardarRespuesta])

  // Al recargar la página se pierde la solución, que vive en memoria. El historial sí sobrevive,
  // así que se ofrece volver a resolver el último problema en vez de dejar la pantalla vacía.
  const ultimo = useMemo(() => leerHistorial()[0], [])
  const reabrir = useMutation({
    mutationFn: api.resolver,
    onSuccess: (datos) => {
      cargarProblema(datos.problema)
      guardarRespuesta(datos)
    },
  })

  // Cada solución nueva empieza en el primer paso.
  useEffect(() => {
    if (respuesta) reiniciar(respuesta.pasos.length)
  }, [respuesta, reiniciar])

  /** Se imprime el desarrollo completo, no solo el paso en pantalla. */
  function imprimir() {
    setModo('todo')
    setTimeout(() => window.print(), 0)
  }

  if (!respuesta) {
    return (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold">Solución</h1>
        {slug && compartido.isPending && <p className="text-slate-600">Abriendo el enlace…</p>}
        {slug && compartido.isError && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
            {mensajeError(compartido.error)}
          </p>
        )}
        {!slug && (
          <>
            <p className="text-slate-600">
              Todavía no hay un problema resuelto.{' '}
              <Link to="/calculadora" className="font-medium text-slate-900 underline">
                Ir a la calculadora
              </Link>
            </p>
            {ultimo && (
              <p className="text-slate-600">
                ¿Recargaste la página?{' '}
                <button
                  type="button"
                  onClick={() => reabrir.mutate(ultimo.problema)}
                  disabled={reabrir.isPending}
                  className="font-medium text-slate-900 underline disabled:no-underline disabled:opacity-60"
                >
                  {reabrir.isPending ? 'Resolviendo…' : `Volver a abrir «${ultimo.titulo}»`}
                </button>
              </p>
            )}
            {reabrir.isError && (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
                {mensajeError(reabrir.error)}
              </p>
            )}
          </>
        )}
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Solución</h1>
        <Link
          to="/calculadora"
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
        >
          Editar datos
        </Link>
      </div>

      <ResumenSolucion respuesta={respuesta} />

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <div
          role="group"
          aria-label="Modo de vista"
          className="inline-flex rounded-md border border-slate-300 bg-white p-0.5"
        >
          {MODOS.map(({ valor, etiqueta }) => (
            <button
              key={valor}
              type="button"
              aria-pressed={modo === valor}
              onClick={() => setModo(valor)}
              className="rounded px-3 py-1 text-sm font-medium text-slate-600 aria-pressed:bg-slate-900 aria-pressed:text-white"
            >
              {etiqueta}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={decimales}
          onClick={alternarDecimales}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50 aria-pressed:bg-slate-900 aria-pressed:text-white"
        >
          Ver decimales
        </button>
        <BotonesExportar problema={respuesta.problema} />
        <CompartirEnlace problema={respuesta.problema} />
        <button
          type="button"
          onClick={imprimir}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Imprimir
        </button>
      </div>

      {modo === 'paso' ? (
        <VistaPasoAPaso pasos={respuesta.pasos} />
      ) : (
        <VistaCompleta pasos={respuesta.pasos} />
      )}
    </section>
  )
}
