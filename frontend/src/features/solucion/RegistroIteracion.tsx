import type { Grupo } from '@/features/solucion/agrupar'
import { usePasoAPaso } from '@/stores/pasoAPaso'

const CIRCULO = 'flex size-[26px] shrink-0 items-center justify-center rounded-full text-[13px] font-bold'

/** «Esta iteración»: todos los pasos del grupo, con ✓ los hechos y el número del actual. */
export function RegistroIteracion({ grupo }: { grupo: Grupo }) {
  const indice = usePasoAPaso((estado) => estado.indice)
  const irA = usePasoAPaso((estado) => estado.irA)

  return (
    <section
      aria-label={`Registro de ${grupo.titulo}`}
      className="flex min-w-0 flex-col gap-3 rounded-[28px] bg-tarjeta px-5 py-6 sm:px-7"
    >
      <h3 className="text-[17px] font-extrabold">Esta iteración</h3>
      <ol className="flex flex-col gap-1">
        {grupo.pasos.map((paso, posicion) => {
          const actual = paso.indice === indice
          const hecho = paso.indice < indice
          return (
            <li key={paso.indice}>
              <button
                type="button"
                onClick={() => irA(paso.indice)}
                aria-current={actual ? 'step' : undefined}
                className={`flex min-h-10 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-suave focus-visible:outline-2 focus-visible:outline-grafito ${
                  actual ? 'font-bold text-tinta' : hecho ? 'text-texto-2' : 'text-apagado'
                }`}
              >
                <span
                  aria-hidden
                  className={`${CIRCULO} ${
                    actual
                      ? 'bg-grafito text-white'
                      : hecho
                        ? 'bg-suave text-grafito-texto'
                        : 'border border-dashed border-tenue'
                  }`}
                >
                  {hecho ? '✓' : posicion + 1}
                </span>
                {paso.titulo}
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
