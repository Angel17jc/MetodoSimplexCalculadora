import { Variable } from '@/features/solucion/Variable'
import { useMostrarNumero } from '@/features/solucion/numero'
import type { RespuestaResolver } from '@/lib/api/cliente'

export const ESTADO: Record<RespuestaResolver['estado'], string> = {
  optimo: 'Óptimo',
  multiples_optimos: 'Óptimos múltiples',
  no_acotado: 'No acotado',
  infactible: 'Infactible',
}

/** Tipo de método, estado, Z y valores de las variables (sin artificiales). */
export function ResumenSolucion({ respuesta }: { respuesta: RespuestaResolver }) {
  const mostrar = useMostrarNumero()
  const { clasificacion, estado, resultado, problema } = respuesta
  const metodo =
    clasificacion.tipo === 'normal' ? 'Simplex normal' : 'Simplex extendido · Dos Fases'
  const objetivo = problema.objetivo === 'max' ? 'Maximizar' : 'Minimizar'

  return (
    <section
      aria-label="Resumen de la solución"
      className="space-y-2 rounded-lg border border-slate-200 bg-white p-5"
    >
      <p className="text-sm text-slate-500">
        {objetivo} · {metodo}
      </p>
      <p className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-lg">
        <span>
          Estado: <strong>{ESTADO[estado]}</strong>
        </span>
        {resultado && (
          <span>
            Z = <strong>{mostrar(resultado.z)}</strong>
          </span>
        )}
      </p>
      {resultado && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
          {Object.entries({ ...resultado.variables, ...resultado.holguras }).map(
            ([nombre, valor]) => (
              <span key={nombre}>
                <Variable nombre={nombre} /> = {mostrar(valor)}
              </span>
            ),
          )}
        </p>
      )}
    </section>
  )
}
