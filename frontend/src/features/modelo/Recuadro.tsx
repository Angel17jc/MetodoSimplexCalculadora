import type { ReactNode } from 'react'

interface Props {
  numero: number
  titulo: string
  children: ReactNode
  gris?: boolean
}

/** Recuadro de cada paso del asistente: “Paso 1 · Tamaño del modelo”. */
export function Recuadro({ numero, titulo, children, gris = false }: Props) {
  const idTitulo = `paso-${numero}`
  return (
    <section
      aria-labelledby={idTitulo}
      className={`rounded-lg border border-slate-200 p-5 ${gris ? 'bg-slate-100' : 'bg-white'}`}
    >
      <h2 id={idTitulo} className="mb-4 text-sm font-semibold text-slate-500 uppercase">
        Paso {numero} · {titulo}
      </h2>
      {children}
    </section>
  )
}

export const BOTON_PRINCIPAL =
  'rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-50'

export const BOTON_SECUNDARIO =
  'rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900'
