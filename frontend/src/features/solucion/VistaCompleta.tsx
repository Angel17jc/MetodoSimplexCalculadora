import { agruparPasos } from '@/features/solucion/agrupar'
import { PanelOperacion } from '@/features/solucion/PanelOperacion'
import { TablaSimplex } from '@/features/solucion/TablaSimplex'
import type { Paso } from '@/lib/api/cliente'

/** «Ver todo»: todos los pasos seguidos, agrupados por fase e iteración. */
export function VistaCompleta({ pasos }: { pasos: Paso[] }) {
  const total = pasos.length

  return (
    <div className="space-y-6">
      {agruparPasos(pasos).map((grupo) => (
        <section key={`${grupo.titulo}-${grupo.pasos[0].indice}`} className="space-y-4">
          <h2 className="border-b border-slate-200 pb-1 text-xl font-semibold">{grupo.titulo}</h2>
          <ol className="space-y-6">
            {grupo.pasos.map((paso) => (
              <li
                key={paso.indice}
                className={
                  paso.tabla
                    ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
                    : ''
                }
              >
                {paso.tabla && (
                  <TablaSimplex
                    tabla={paso.tabla}
                    resaltar={paso.resaltar}
                    titulo={`Tabla del paso ${paso.indice + 1}`}
                  />
                )}
                <PanelOperacion paso={paso} total={total} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
