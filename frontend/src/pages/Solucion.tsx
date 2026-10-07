import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import { BotonesExportar } from '@/features/solucion/BotonesExportar'
import { ResumenSolucion } from '@/features/solucion/ResumenSolucion'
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
  const reiniciar = usePasoAPaso((estado) => estado.reiniciar)
  const [modo, setModo] = useState<Modo>('paso')
  const { decimales, alternarDecimales } = useVista()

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
        <p className="text-slate-600">
          Todavía no hay un problema resuelto.{' '}
          <Link to="/calculadora" className="font-medium text-slate-900 underline">
            Ir a la calculadora
          </Link>
        </p>
        {slug && <p className="text-sm text-slate-500">Problema compartido: {slug}</p>}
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
