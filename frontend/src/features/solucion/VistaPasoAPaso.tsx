import { ControlesPaso } from '@/features/solucion/ControlesPaso'
import { agruparPasos } from '@/features/solucion/agrupar'
import { GrupoPlegado } from '@/features/solucion/GrupoPlegado'
import { PanelOperacion } from '@/features/solucion/PanelOperacion'
import { PestanasFase } from '@/features/solucion/PestanasFase'
import { RegistroIteracion } from '@/features/solucion/RegistroIteracion'
import { TablaSimplex } from '@/features/solucion/TablaSimplex'
import type { Paso } from '@/lib/api/cliente'
import { usePasoAPaso } from '@/stores/pasoAPaso'

/** La tabla que se ve en el paso: la suya o, si no tiene, la del último paso que tuvo tabla. */
function tablaVisible(pasos: Paso[], indice: number): Paso | undefined {
  return pasos
    .slice(0, indice + 1)
    .reverse()
    .find((paso) => paso.tabla)
}

/** Tabla del paso con tabla anterior a `paso` (para marcar las celdas que cambiaron). */
function tablaAnterior(pasos: Paso[], paso: Paso): Paso['tabla'] {
  return tablaVisible(pasos, paso.indice - 1)?.tabla
}

/** «Paso a paso»: una operación a la vez, con la tabla y el panel de la operación. */
export function VistaPasoAPaso({ pasos }: { pasos: Paso[] }) {
  const indice = usePasoAPaso((estado) => estado.indice)
  if (pasos.length === 0) return <p className="text-slate-600">La solución no trae pasos.</p>

  const paso = pasos[Math.min(indice, pasos.length - 1)]
  const grupos = agruparPasos(pasos)
  const actual = grupos.findIndex((g) => g.pasos.some((p) => p.indice === paso.indice))
  const grupo = grupos[actual]
  const conTabla = tablaVisible(pasos, paso.indice)

  return (
    <section aria-label="Paso a paso" className="space-y-4">
      <PestanasFase pasos={pasos} />
      {grupos.slice(0, actual).map((anterior) => (
        <GrupoPlegado key={anterior.pasos[0].indice} grupo={anterior} />
      ))}
      {grupo && (
        <h2 className="border-b border-slate-200 pb-1 text-xl font-semibold">{grupo.titulo}</h2>
      )}
      <div
        className={
          conTabla ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]' : ''
        }
      >
        {conTabla?.tabla && (
          <TablaSimplex
            key={conTabla.indice}
            tabla={conTabla.tabla}
            anterior={conTabla === paso ? (tablaAnterior(pasos, paso) ?? undefined) : undefined}
            resaltar={conTabla === paso ? paso.resaltar : undefined}
            titulo={`Tabla del paso ${conTabla.indice + 1}`}
          />
        )}
        <div className="space-y-4">
          <PanelOperacion paso={paso} total={pasos.length} />
          {grupo && grupo.pasos.length > 1 && <RegistroIteracion grupo={grupo} />}
        </div>
      </div>
      {grupos.slice(actual + 1).map((siguiente) => (
        <GrupoPlegado key={siguiente.pasos[0].indice} grupo={siguiente} />
      ))}
      <ControlesPaso pasos={pasos} />
    </section>
  )
}
