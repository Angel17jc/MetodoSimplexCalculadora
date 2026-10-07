import type { Grupo } from '@/features/solucion/agrupar'
import { usePasoAPaso } from '@/stores/pasoAPaso'

/** Operaciones ya hechas de la iteración actual, en cascada: ✓ hechas, ● la actual. */
export function RegistroIteracion({ grupo }: { grupo: Grupo }) {
  const indice = usePasoAPaso((estado) => estado.indice)
  const irA = usePasoAPaso((estado) => estado.irA)
  const hechos = grupo.pasos.filter((paso) => paso.indice <= indice)

  return (
    <section
      aria-label={`Registro de ${grupo.titulo}`}
      className="rounded-md border border-slate-200 bg-white p-4"
    >
      <h3 className="mb-2 text-sm font-semibold text-slate-500">Registro de {grupo.titulo}</h3>
      <ol className="space-y-1 text-sm">
        {hechos.map((paso) => {
          const actual = paso.indice === indice
          return (
            <li key={paso.indice}>
              <button
                type="button"
                onClick={() => irA(paso.indice)}
                aria-current={actual ? 'step' : undefined}
                className="flex w-full gap-2 rounded px-1 text-left hover:bg-slate-50 aria-[current=step]:font-semibold aria-[current=step]:text-slate-900"
              >
                <span aria-hidden className={actual ? 'text-sky-600' : 'text-emerald-600'}>
                  {actual ? '●' : '✓'}
                </span>
                <span className={actual ? '' : 'text-slate-600'}>{paso.titulo}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
