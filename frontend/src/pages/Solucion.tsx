import { Link, useParams } from 'react-router'

import { agruparPasos } from '@/features/solucion/agrupar'
import { PanelOperacion } from '@/features/solucion/PanelOperacion'
import { ResumenSolucion } from '@/features/solucion/ResumenSolucion'
import { TablaSimplex } from '@/features/solucion/TablaSimplex'
import { useModelo } from '@/stores/modelo'

export function Solucion() {
  const { slug } = useParams()
  const respuesta = useModelo((estado) => estado.respuesta)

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

  const total = respuesta.pasos.length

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

      {agruparPasos(respuesta.pasos).map((grupo) => (
        <section key={`${grupo.titulo}-${grupo.pasos[0].indice}`} className="space-y-4">
          <h2 className="border-b border-slate-200 pb-1 text-xl font-semibold">{grupo.titulo}</h2>
          <ol className="space-y-6">
            {grupo.pasos.map((paso) => (
              <li
                key={paso.indice}
                className={
                  paso.tabla
                    ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
                    : ''
                }
              >
                {paso.tabla && (
                  <TablaSimplex
                    tabla={paso.tabla}
                    resaltar={paso.resaltar}
                    titulo={`Tabla del paso ${paso.indice + 1}`}
                  />
                )}
                <PanelOperacion paso={paso} total={total} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </section>
  )
}
