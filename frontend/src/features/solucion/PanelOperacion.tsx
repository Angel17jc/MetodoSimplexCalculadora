import { Formula } from '@/features/solucion/Formula'
import { useMostrarNumero } from '@/features/solucion/numero'
import type { Paso } from '@/lib/api/cliente'

const ETIQUETA: Record<Paso['tipo'], string> = {
  modelo_original: 'Modelo original',
  clasificacion: 'Clasificación',
  forma_extendida: 'Forma extendida',
  tabla_inicial: 'Tabla inicial',
  fila_z_inicial: 'Fila Z inicial',
  anular_basica_en_z: 'Preparar fila Z',
  prueba_optimalidad: 'Prueba de optimalidad',
  variable_entra: 'Variable que entra',
  prueba_razon: 'Prueba de razón',
  variable_sale: 'Variable que sale',
  fila_pivote: 'Fila pivote',
  operacion_fila: 'Operación de fila',
  fila_sin_cambio: 'Fila sin cambio',
  operacion_fila_z: 'Operación en la fila Z',
  comprobacion_zj: 'Comprobación',
  solucion_actual: 'Solución actual',
  fin_fase_1: 'Fin de la Fase 1',
  inicio_fase_2: 'Inicio de la Fase 2',
  lectura_resultado: 'Lectura del resultado',
  caso_especial: 'Caso especial',
}

function Vector({ etiqueta, valores }: { etiqueta: string; valores: string[] }) {
  const mostrar = useMostrarNumero()
  const coeficientes = valores.slice(0, -1)
  const ladoDerecho = valores.at(-1) ?? ''
  return (
    <tr>
      <th scope="row" className="pr-3 text-left font-normal text-slate-500">
        {etiqueta}
      </th>
      {coeficientes.map((valor, indice) => (
        <td key={indice} className="px-2 text-right tabular-nums">
          {mostrar(valor)}
        </td>
      ))}
      <td className="border-l border-slate-300 px-2 text-right tabular-nums">
        {mostrar(ladoDerecho)}
      </td>
    </tr>
  )
}

/** Lo que pasa en un paso: texto, fórmula, prueba de razón y la operación valor por valor. */
export function PanelOperacion({ paso, total }: { paso: Paso; total?: number }) {
  const mostrar = useMostrarNumero()
  const { operacion, razones } = paso

  return (
    <article
      aria-labelledby={`paso-${paso.indice}-titulo`}
      className="space-y-3 rounded-md border border-slate-200 bg-white p-4"
    >
      <header>
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Paso {paso.indice + 1}
          {total !== undefined && ` de ${total}`} · {ETIQUETA[paso.tipo]}
        </p>
        <h3 id={`paso-${paso.indice}-titulo`} className="text-lg font-semibold">
          {paso.titulo}
        </h3>
      </header>

      <p className="whitespace-pre-line text-slate-700">{paso.texto}</p>

      {paso.latex && <Formula latex={paso.latex} />}

      {razones && (
        <ul className="space-y-1 font-mono text-sm">
          {razones.map((razon) => (
            <li
              key={razon.fila}
              className={razon.menor ? 'font-bold text-slate-900' : 'text-slate-700'}
            >
              {razon.fila}: {razon.calculo}
              {razon.participa && razon.resultado
                ? ` = ${mostrar(razon.resultado)}`
                : ` → ${razon.motivo}`}
              {razon.menor && ' ← menor'}
            </li>
          ))}
        </ul>
      )}

      {operacion && (
        <div className="overflow-x-auto">
          <table className="text-sm" aria-label={`Operación ${operacion.fila}`}>
            <tbody>
              <Vector etiqueta="antes" valores={operacion.antes} />
              {operacion.suma && <Vector etiqueta="suma" valores={operacion.suma} />}
              <Vector etiqueta="después" valores={operacion.despues} />
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
}
