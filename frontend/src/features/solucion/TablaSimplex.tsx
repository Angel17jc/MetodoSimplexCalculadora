import { Variable } from '@/features/solucion/Variable'
import { mostrarFraccion } from '@/features/modelo/fraccion'
import type { TablaSimplex as Tabla } from '@/lib/api/cliente'

interface Props {
  tabla: Tabla
  /** Descripción para lectores de pantalla, por ejemplo "Tabla después del paso 12". */
  titulo?: string
}

const CELDA = 'border-b border-slate-200 px-3 py-1.5 text-right tabular-nums'
const ENCABEZADO = 'border-b border-slate-300 px-3 py-1.5 font-semibold'

/** Tabla simplex con Cj, Cb, Base, b, la matriz y la fila Zj − Cj. */
export function TablaSimplex({ tabla, titulo }: Props) {
  const nombreFilaZ = tabla.nombre_objetivo === 'Z' ? 'Zj − Cj' : 'W'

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
            <th scope="col" className={ENCABEZADO}>
              b
            </th>
            {tabla.columnas.map((nombre) => (
              <th key={nombre} scope="col" className={ENCABEZADO}>
                <Variable nombre={nombre} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.base.map((basica, fila) => (
            <tr key={fila}>
              <td className={CELDA}>{mostrarFraccion(tabla.cb[fila])}</td>
              <th scope="row" className={`${CELDA} text-center font-semibold`}>
                <Variable nombre={basica} />
              </th>
              <td className={CELDA}>{mostrarFraccion(tabla.b[fila])}</td>
              {tabla.matriz[fila].map((valor, columna) => (
                <td key={columna} className={CELDA}>
                  {mostrarFraccion(valor)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold">
          <tr>
            <td className={CELDA} />
            <th scope="row" className={`${CELDA} text-center`}>
              {nombreFilaZ}
            </th>
            <td className={CELDA}>{mostrarFraccion(tabla.valor_z)}</td>
            {tabla.fila_z.map((valor, columna) => (
              <td key={columna} className={CELDA}>
                {mostrarFraccion(valor)}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
