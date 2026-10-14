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
  /** Encabezado de la tarjeta, a la izquierda de la leyenda (por ejemplo, el título del grupo). */
  encabezado?: ReactNode
}

const CELDA = 'h-[52px] border-b border-linea px-3 text-center font-mono tabular-nums'
const ENCABEZADO = 'h-11 border-b-2 border-borde px-3 font-extrabold'
/** Línea a la izquierda de b(X₀) y de la primera variable, como en el cuaderno. */
const SEPARA = 'border-l border-l-borde'

type TipoResaltado = 'pivote' | 'cruce' | 'fila' | 'columna'

const COLOR: Record<TipoResaltado, string> = {
  // El pivote va en un círculo dentro de la celda (ver Celda); la celda lleva el color de la fila.
  pivote: 'bg-suave',
  cruce: 'bg-mostaza-suave font-bold',
  fila: 'bg-suave',
  columna: 'bg-mostaza-suave',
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
  /** Clases extra: separación, negrita o esquinas redondeadas. */
  className?: string
  children?: ReactNode
}

function Celda({ tipo, cambio = false, className = '', children }: PropsCelda) {
  return (
    <td
      className={`${CELDA} ${color(tipo)} ${className} ${cambio ? CAMBIO : ''}`}
      data-resaltado={tipo}
      data-cambio={cambio || undefined}
    >
      {tipo === 'pivote' ? (
        // Con borde además del fondo, para verlo también al imprimir en blanco y negro.
        <span className="inline-flex size-10 items-center justify-center rounded-full border-2 border-grafito bg-grafito font-bold text-white print:bg-transparent print:text-tinta">
          {children}
        </span>
      ) : (
        children
      )}
      {tipo === 'pivote' && <span className="sr-only"> (pivote)</span>}
    </td>
  )
}

const MARCA = 'flex items-center gap-1.5'

/** «entra x₂ · sale A₂ · pivote»: solo cuando el paso marca el pivote. */
function Leyenda({ resaltar }: { resaltar: Resaltado | undefined }) {
  const [pivote] = resaltar?.celdas ?? []
  if (!pivote) return null
  const [fila, columna] = pivote
  // Después de pivotear, la fila ya lleva el nombre de la variable que entró: solo hay pivote.
  const conEntraYSale = fila !== columna && (resaltar?.columnas ?? []).includes(columna)
  return (
    <p className="flex flex-wrap gap-3.5 text-[13px] text-texto-2">
      {conEntraYSale && (
        <>
          <span className={MARCA}>
            <span aria-hidden="true" className="size-3.5 rounded bg-mostaza-suave" />
            entra <Variable nombre={columna} />
          </span>
          <span className={MARCA}>
            <span aria-hidden="true" className="size-3.5 rounded bg-suave" />
            sale <Variable nombre={fila} />
          </span>
        </>
      )}
      <span className={MARCA}>
        <span aria-hidden="true" className="size-3.5 rounded-full bg-grafito" />
        pivote
      </span>
    </p>
  )
}

/** Tabla simplex con Cj, Base, Cb, b, la matriz y la fila Zj − Cj. */
export function TablaSimplex({ tabla, resaltar, titulo, anterior, encabezado }: Props) {
  const nombreFilaZ = tabla.nombre_objetivo === 'Z' ? 'Zj − Cj' : 'W'
  const resaltado = crearResaltador(resaltar)
  const cambio = crearComparador(tabla, anterior)
  const mostrar = useMostrarNumero()
  const objetivo = tabla.nombre_objetivo
  const conLeyenda = (resaltar?.celdas ?? []).length > 0

  /** La columna que entra se ve como una franja con las esquinas redondeadas arriba y abajo. */
  function franja(columna: string, extremo: 'arriba' | 'abajo'): string {
    if (resaltado(null, columna) !== 'columna') return ''
    return extremo === 'arriba' ? 'rounded-t-[14px]' : 'rounded-b-[14px]'
  }

  /** Separación y resaltado de una columna de variable (encabezado, Cj o celda). */
  function deVariable(columna: number, tipo: TipoResaltado | undefined): string {
    return `${columna === 0 ? SEPARA : ''} ${color(tipo)}`
  }

  return (
    <section className="flex flex-col gap-3.5 rounded-[28px] bg-tarjeta px-3 py-5 shadow-tabla sm:px-5 sm:py-6">
      {(encabezado || conLeyenda) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-2 sm:px-3">
          {encabezado}
          <Leyenda resaltar={resaltar} />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px]">
          {titulo && <caption className="sr-only">{titulo}</caption>}
          <thead>
            <tr className="text-[13px] text-apagado">
              <th colSpan={3} scope="row" className="h-9 px-3 text-right font-semibold">
                Cj →
              </th>
              {tabla.cj.map((cj, columna) => {
                const nombre = tabla.columnas[columna]
                return (
                  <td
                    key={columna}
                    className={`h-9 px-3 text-center font-mono ${deVariable(columna, resaltado(null, nombre))} ${franja(nombre, 'arriba')}`}
                  >
                    {mostrar(cj)}
                  </td>
                )
              })}
            </tr>
            <tr>
              <th scope="col" className={`${ENCABEZADO} text-left`}>
                Base
              </th>
              <th scope="col" className={ENCABEZADO}>
                Cb
              </th>
              <th scope="col" className={`${ENCABEZADO} ${SEPARA} ${color(resaltado(null, 'b'))}`}>
                {/* El profesor escribe así el lado derecho; «b» sigue siendo su nombre interno. */}
                b(X<sub>0</sub>)
              </th>
              {tabla.columnas.map((nombre, columna) => (
                <th
                  key={nombre}
                  scope="col"
                  className={`${ENCABEZADO} ${deVariable(columna, resaltado(null, nombre))}`}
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
                    'text-left font-sans font-extrabold',
                    color(resaltado(basica, null)),
                    cambio.base(fila) ? CAMBIO : '',
                  ].join(' ')}
                >
                  <Variable nombre={basica} />
                </th>
                <Celda
                  tipo={resaltado(basica, null)}
                  cambio={cambio.cb(fila)}
                  className="text-apagado"
                >
                  {mostrar(tabla.cb[fila])}
                </Celda>
                <Celda
                  tipo={resaltado(basica, 'b')}
                  cambio={cambio.b(fila)}
                  className={`${SEPARA} font-bold`}
                >
                  {mostrar(tabla.b[fila])}
                </Celda>
                {tabla.matriz[fila].map((valor, columna) => (
                  <Celda
                    key={columna}
                    tipo={resaltado(basica, tabla.columnas[columna])}
                    cambio={cambio.celda(fila, columna)}
                    className={columna === 0 ? SEPARA : ''}
                  >
                    {mostrar(valor)}
                  </Celda>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="font-bold text-grafito-texto">
            <tr>
              <th
                scope="row"
                className={`${CELDA} border-b-0 text-left font-sans ${color(resaltado(objetivo, null))}`}
              >
                {nombreFilaZ}
              </th>
              <Celda tipo={resaltado(objetivo, null)} className="border-b-0" />
              <Celda
                tipo={resaltado(objetivo, 'b')}
                cambio={cambio.valorZ()}
                className={`border-b-0 ${SEPARA}`}
              >
                {mostrar(tabla.valor_z)}
              </Celda>
              {tabla.fila_z.map((valor, columna) => (
                <Celda
                  key={columna}
                  tipo={resaltado(objetivo, tabla.columnas[columna])}
                  cambio={cambio.filaZ(columna)}
                  className={`border-b-0 ${columna === 0 ? SEPARA : ''} ${franja(tabla.columnas[columna], 'abajo')}`}
                >
                  {mostrar(valor)}
                </Celda>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
