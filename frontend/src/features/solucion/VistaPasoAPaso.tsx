import { useState } from 'react'

import { ControlesPaso } from '@/features/solucion/ControlesPaso'
import { agruparPasos, type Grupo } from '@/features/solucion/agrupar'
import { GrupoPlegado } from '@/features/solucion/GrupoPlegado'
import { PanelOperacion } from '@/features/solucion/PanelOperacion'
import { Recorrido } from '@/features/solucion/Recorrido'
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
  // Acordeón: qué grupo plegado está abierto, por el índice de su primer paso. Se recuerda junto
  // al grupo actual para que al cambiar de grupo (siguiente iteración, recorrido, flechas o pulsar
  // un paso) deje de coincidir y se cierre solo.
  const [abierto, setAbierto] = useState<{ mientrasEstaba: number; id: number } | null>(null)

  const paso = pasos.length > 0 ? pasos[Math.min(indice, pasos.length - 1)] : undefined
  const grupos = agruparPasos(pasos)
  const actual = paso ? grupos.findIndex((g) => g.pasos.some((p) => p.indice === paso.indice)) : -1

  if (!paso) return <p className="text-cuerpo">La solución no trae pasos.</p>

  const grupo = grupos[actual]
  const conTabla = tablaVisible(pasos, paso.indice)
  // El título del grupo encabeza la tarjeta de la tabla; sin tabla va solo.
  const tituloGrupo = grupo && <h2 className="text-xl font-extrabold">{grupo.titulo}</h2>

  function plegado(otro: Grupo) {
    const id = otro.pasos[0].indice
    const estaAbierto = abierto?.mientrasEstaba === actual && abierto.id === id
    return (
      <GrupoPlegado
        key={id}
        grupo={otro}
        abierto={estaAbierto}
        onAlternar={() => setAbierto(estaAbierto ? null : { mientrasEstaba: actual, id })}
      />
    )
  }

  return (
    <section aria-label="Paso a paso" className="space-y-4">
      <Recorrido grupos={grupos} actual={actual} />
      {actual > 0 && (
        <div className="flex flex-col gap-2">{grupos.slice(0, actual).map(plegado)}</div>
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
            encabezado={tituloGrupo}
          />
        )}
        {!conTabla?.tabla && tituloGrupo}
        <div className="space-y-4">
          <PanelOperacion paso={paso} total={pasos.length} />
          {grupo && grupo.pasos.length > 1 && <RegistroIteracion grupo={grupo} />}
        </div>
      </div>
      {actual < grupos.length - 1 && (
        <div className="flex flex-col gap-2">{grupos.slice(actual + 1).map(plegado)}</div>
      )}
      <ControlesPaso pasos={pasos} />
    </section>
  )
}
