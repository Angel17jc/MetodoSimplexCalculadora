import { agruparPasos } from '@/features/solucion/agrupar'
import { PanelOperacion } from '@/features/solucion/PanelOperacion'
import { TablaSimplex } from '@/features/solucion/TablaSimplex'
import type { Paso } from '@/lib/api/cliente'

/** «Ver todo»: todos los pasos seguidos, agrupados por fase e iteración. */
export function VistaCompleta({ pasos }: { pasos: Paso[] }) {
  const total = pasos.length

  return (
    <div className="flex flex-col gap-10">
      {agruparPasos(pasos).map((grupo) => (
        <section
          key={`${grupo.titulo}-${grupo.pasos[0].indice}`}
          className="flex flex-col gap-4"
        >
          <h2 className="text-2xl font-extrabold">{grupo.titulo}</h2>
          <ol className="flex flex-col gap-6">
            {grupo.pasos.map((paso) => (
              <li
                key={paso.indice}
                className="flex flex-col gap-4"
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
