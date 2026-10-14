import type { ReactNode } from 'react'

import { Variable } from '@/features/solucion/Variable'
import { useMostrarNumero } from '@/features/solucion/numero'
import type { Resaltado, TablaSimplex as Tabla } from '@/lib/api/cliente'

interface Props {
  tabla: Tabla
  /** Columna que entra, fila que sale, pivote… según el paso. "b" es el lado derecho. */
  resaltar?: Resaltado
  /** Descripción para lectores de pantalla, por ejemplo "Tabla después del paso 12". */
  titulo?: string
  /** Tabla del paso anterior: las celdas que cambiaron destellan un momento. */
  anterior?: Tabla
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

/** Dice si un valor cambió respecto a la tabla anterior (solo si tienen la misma forma). */
function crearComparador(tabla: Tabla, anterior: Tabla | undefined) {
  const comparable =
    anterior !== undefined &&
    anterior.columnas.join() === tabla.columnas.join() &&
    anterior.base.length === tabla.base.length
  return {
    b: (fila: number) => comparable && anterior.b[fila] !== tabla.b[fila],
    cb: (fila: number) => comparable && anterior.cb[fila] !== tabla.cb[fila],
    base: (fila: number) => comparable && anterior.base[fila] !== tabla.base[fila],
    celda: (fila: number, columna: number) =>
      comparable && anterior.matriz[fila][columna] !== tabla.matriz[fila][columna],
    filaZ: (columna: number) => comparable && anterior.fila_z[columna] !== tabla.fila_z[columna],
    valorZ: () => comparable && anterior.valor_z !== tabla.valor_z,
  }
}

const CAMBIO = 'motion-safe:animate-cambio'

interface PropsCelda {
  tipo: TipoResaltado | undefined
  cambio?: boolean
  children?: ReactNode
}

function Celda({ tipo, cambio = false, children }: PropsCelda) {
  return (
    <td
      className={`${CELDA} ${color(tipo)} ${cambio ? CAMBIO : ''}`}
      data-resaltado={tipo}
      data-cambio={cambio || undefined}
    >
      {children}
      {tipo === 'pivote' && <span className="sr-only"> (pivote)</span>}
    </td>
  )
}

/** Tabla simplex con Cj, Base, Cb, b, la matriz y la fila Zj − Cj. */
export function TablaSimplex({ tabla, resaltar, titulo, anterior }: Props) {
  const nombreFilaZ = tabla.nombre_objetivo === 'Z' ? 'Zj − Cj' : 'W'
  const resaltado = crearResaltador(resaltar)
  const cambio = crearComparador(tabla, anterior)
  const mostrar = useMostrarNumero()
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
                {mostrar(cj)}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="col" className={ENCABEZADO}>
              Base
            </th>
            <th scope="col" className={ENCABEZADO}>
              Cb
            </th>
            <th scope="col" className={`${ENCABEZADO} ${color(resaltado(null, 'b'))}`}>
              {/* El profesor escribe así el lado derecho; «b» sigue siendo su nombre interno. */}
              b(X<sub>0</sub>)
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
              <th
                scope="row"
                className={[
                  CELDA,
                  'text-center font-semibold',
                  color(resaltado(basica, null)),
                  cambio.base(fila) ? CAMBIO : '',
                ].join(' ')}
              >
                <Variable nombre={basica} />
              </th>
              <Celda tipo={resaltado(basica, null)} cambio={cambio.cb(fila)}>
                {mostrar(tabla.cb[fila])}
              </Celda>
              <Celda tipo={resaltado(basica, 'b')} cambio={cambio.b(fila)}>
                {mostrar(tabla.b[fila])}
              </Celda>
              {tabla.matriz[fila].map((valor, columna) => (
                <Celda
                  key={columna}
                  tipo={resaltado(basica, tabla.columnas[columna])}
                  cambio={cambio.celda(fila, columna)}
                >
                  {mostrar(valor)}
                </Celda>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold">
          <tr>
            <th scope="row" className={`${CELDA} text-center ${color(resaltado(objetivo, null))}`}>
              {nombreFilaZ}
            </th>
            <Celda tipo={resaltado(objetivo, null)} />
            <Celda tipo={resaltado(objetivo, 'b')} cambio={cambio.valorZ()}>
              {mostrar(tabla.valor_z)}
            </Celda>
            {tabla.fila_z.map((valor, columna) => (
              <Celda
                key={columna}
                tipo={resaltado(objetivo, tabla.columnas[columna])}
                cambio={cambio.filaZ(columna)}
              >
                {mostrar(valor)}
              </Celda>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
