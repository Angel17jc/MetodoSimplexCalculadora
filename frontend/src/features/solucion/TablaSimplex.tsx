import type { ReactNode } from 'react'

import { Variable } from '@/features/solucion/Variable'
import { mostrarFraccion } from '@/features/modelo/fraccion'
import type { Resaltado, TablaSimplex as Tabla } from '@/lib/api/cliente'

interface Props {
  tabla: Tabla
  /** Columna que entra, fila que sale, pivote… según el paso. "b" es el lado derecho. */
  resaltar?: Resaltado
  /** Descripción para lectores de pantalla, por ejemplo "Tabla después del paso 12". */
  titulo?: string
}

const CELDA = 'border-b border-slate-200 px-3 py-1.5 text-right tabular-nums'
const ENCABEZADO = 'border-b border-slate-300 px-3 py-1.5 font-semibold'

type TipoResaltado = 'pivote' | 'cruce' | 'fila' | 'columna'

const COLOR: Record<TipoResaltado, string> = {
  // El pivote lleva recuadro y negrita además del color, para verlo al imprimir en blanco y negro.
  pivote: 'bg-amber-300 font-bold outline-2 -outline-offset-2 outline-slate-900',
  cruce: 'bg-amber-200',
  fila: 'bg-sky-100',
  columna: 'bg-amber-100',
}

function crearResaltador(resaltar: Resaltado | undefined) {
  const columnas = new Set(resaltar?.columnas ?? [])
  const filas = new Set(resaltar?.filas ?? [])
  const pivotes = new Set((resaltar?.celdas ?? []).map(([fila, columna]) => `${fila}|${columna}`))

  return (fila: string | null, columna: string | null): TipoResaltado | undefined => {
    if (fila !== null && columna !== null && pivotes.has(`${fila}|${columna}`)) return 'pivote'
    const enFila = fila !== null && filas.has(fila)
    const enColumna = columna !== null && columnas.has(columna)
    if (enFila && enColumna) return 'cruce'
    if (enFila) return 'fila'
    if (enColumna) return 'columna'
    return undefined
  }
}

function color(tipo: TipoResaltado | undefined): string {
  return tipo ? COLOR[tipo] : ''
}

interface PropsCelda {
  tipo: TipoResaltado | undefined
  children?: ReactNode
}

function Celda({ tipo, children }: PropsCelda) {
  return (
    <td className={`${CELDA} ${color(tipo)}`} data-resaltado={tipo}>
      {children}
      {tipo === 'pivote' && <span className="sr-only"> (pivote)</span>}
    </td>
  )
}

/** Tabla simplex con Cj, Cb, Base, b, la matriz y la fila Zj − Cj. */
export function TablaSimplex({ tabla, resaltar, titulo }: Props) {
  const nombreFilaZ = tabla.nombre_objetivo === 'Z' ? 'Zj − Cj' : 'W'
  const resaltado = crearResaltador(resaltar)
  const objetivo = tabla.nombre_objetivo

  return (
    <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
      <table className="w-full text-sm">
        {titulo && <caption className="sr-only">{titulo}</caption>}
        <thead className="bg-slate-50">
          <tr>
            <th colSpan={3} scope="row" className={`${ENCABEZADO} text-right text-slate-500`}>
              Cj →
            </th>
            {tabla.cj.map((cj, columna) => (
              <td key={columna} className={`${CELDA} text-slate-500`}>
                {mostrarFraccion(cj)}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="col" className={ENCABEZADO}>
              Cb
            </th>
            <th scope="col" className={ENCABEZADO}>
              Base
            </th>
            <th scope="col" className={`${ENCABEZADO} ${color(resaltado(null, 'b'))}`}>
              b
            </th>
            {tabla.columnas.map((nombre) => (
              <th
                key={nombre}
                scope="col"
                className={`${ENCABEZADO} ${color(resaltado(null, nombre))}`}
                data-resaltado={resaltado(null, nombre)}
              >
                <Variable nombre={nombre} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.base.map((basica, fila) => (
            <tr key={fila}>
              <Celda tipo={resaltado(basica, null)}>{mostrarFraccion(tabla.cb[fila])}</Celda>
              <th
                scope="row"
                className={`${CELDA} text-center font-semibold ${color(resaltado(basica, null))}`}
              >
                <Variable nombre={basica} />
              </th>
              <Celda tipo={resaltado(basica, 'b')}>{mostrarFraccion(tabla.b[fila])}</Celda>
              {tabla.matriz[fila].map((valor, columna) => (
                <Celda key={columna} tipo={resaltado(basica, tabla.columnas[columna])}>
                  {mostrarFraccion(valor)}
                </Celda>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold">
          <tr>
            <Celda tipo={resaltado(objetivo, null)} />
            <th scope="row" className={`${CELDA} text-center ${color(resaltado(objetivo, null))}`}>
              {nombreFilaZ}
            </th>
            <Celda tipo={resaltado(objetivo, 'b')}>{mostrarFraccion(tabla.valor_z)}</Celda>
            {tabla.fila_z.map((valor, columna) => (
              <Celda key={columna} tipo={resaltado(objetivo, tabla.columnas[columna])}>
                {mostrarFraccion(valor)}
              </Celda>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
