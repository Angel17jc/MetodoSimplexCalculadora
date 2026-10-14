import type { ReactNode } from 'react'

import { ESTADO } from '@/features/solucion/estado'
import { Variable } from '@/features/solucion/Variable'
import { useMostrarNumero } from '@/features/solucion/numero'
import type { Problema, RespuestaResolver } from '@/lib/api/cliente'

const SIMBOLO = { '<=': '≤', '>=': '≥', '=': '=' }
const SUBINDICE = '₀₁₂₃₄₅₆₇₈₉'

/** «3x1 − x2» con subíndices; los coeficientes vacíos o en 0 no se escriben. */
function expresion(coeficientes: string[]): string {
  const partes: string[] = []
  coeficientes.forEach((coeficiente, indice) => {
    if (coeficiente.trim() === '' || Number(coeficiente) === 0) return
    const negativo = /^\s*[-−]/.test(coeficiente)
    const valor = coeficiente.trim().replace(/^[-−]\s*/, '')
    const signo = negativo ? (partes.length ? ' − ' : '−') : partes.length ? ' + ' : ''
    const variable = `x${String(indice + 1).replace(/\d/g, (d) => SUBINDICE[Number(d)])}`
    partes.push(`${signo}${valor === '1' ? '' : valor}${variable}`)
  })
  return partes.join('') || '0'
}

/** El modelo en una línea: «Max Z = 10x₁ + 15x₂ · x₁ ≤ 400 · …». */
function textoModelo(problema: Problema): string {
  const sentido = problema.objetivo === 'max' ? 'Max' : 'Min'
  const objetivo = `${sentido} Z = ${expresion(problema.coef_objetivo)}`
  const restricciones = problema.restricciones.map(
    (r) => `${expresion(r.coeficientes)} ${SIMBOLO[r.signo]} ${r.lado_derecho.trim() || '0'}`,
  )
  return [objetivo, ...restricciones].join(' · ')
}

interface Props {
  respuesta: RespuestaResolver
  /** Botones de la derecha (Exportar PDF, Compartir enlace). */
  acciones?: ReactNode
}

/** Método, modelo, estado, Z y valores de las variables (sin artificiales). */
export function ResumenSolucion({ respuesta, acciones }: Props) {
  const mostrar = useMostrarNumero()
  const { clasificacion, estado, resultado, problema } = respuesta
  const metodo =
    clasificacion.tipo === 'normal' ? 'Simplex normal' : 'Simplex extendido · Dos Fases'
  const objetivo = problema.objetivo === 'max' ? 'Maximizar' : 'Minimizar'

  return (
    <section
      aria-label="Resumen de la solución"
      className="flex flex-wrap items-stretch gap-6 rounded-[28px] bg-suave px-5 py-6 sm:px-8 sm:py-7"
    >
      <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-2">
        <span className="self-start rounded-full bg-tarjeta px-3 py-1 text-[13px] font-semibold text-grafito-texto">
          {objetivo} · {metodo}
        </span>
        <h1 className="text-[30px] leading-tight font-extrabold sm:text-4xl">Solución</h1>
        <p className="font-mono text-sm break-words text-cuerpo">{textoModelo(problema)}</p>
      </div>
      <div className="flex min-w-0 flex-[1_1_240px] flex-col justify-center gap-1 rounded-[20px] bg-tarjeta px-6 py-5">
        <span className="text-[13px] text-texto-2">
          Estado: <strong className="font-semibold text-tinta">{ESTADO[estado]}</strong>
        </span>
        {resultado ? (
          <>
            <strong className="font-mono text-[28px] font-extrabold break-all text-grafito-texto sm:text-[34px]">
              Z = {mostrar(resultado.z)}
            </strong>
            <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm text-tinta">
              {Object.entries({ ...resultado.variables, ...resultado.holguras }).map(
                ([nombre, valor]) => (
                  <span key={nombre}>
                    <Variable nombre={nombre} /> = {mostrar(valor)}
                  </span>
                ),
              )}
            </p>
          </>
        ) : (
          <strong className="text-2xl font-extrabold text-grafito-texto">
            Sin solución óptima
          </strong>
        )}
      </div>
      {acciones && (
        <div className="flex flex-[1_1_100%] flex-col justify-center gap-2 sm:flex-none print:hidden">
          {acciones}
        </div>
      )}
    </section>
  )
}
