import { useState } from 'react'
import { useNavigate } from 'react-router'

import { AtajosEjemplos } from '@/features/modelo/AtajosEjemplos'
import { FormularioModelo } from '@/features/modelo/FormularioModelo'
import { ImportarArchivo } from '@/features/modelo/ImportarArchivo'
import { CaminoVertices } from '@/features/modelo/laterales/CaminoVertices'
import { CarruselPasos } from '@/features/modelo/laterales/CarruselPasos'
import { ComoSeUsa } from '@/features/modelo/laterales/ComoSeUsa'
import { TarjetasConceptos } from '@/features/modelo/laterales/TarjetasConceptos'
import { BOTON_SECUNDARIO } from '@/features/modelo/Recuadro'
import { useTitulo } from '@/lib/titulo'

export function Calculadora() {
  useTitulo('Calculadora')
  const [animacionPausada, setAnimacionPausada] = useState(false)
  const navegar = useNavigate()

  return (
    // Desde 1360 px la calculadora se abre a tres columnas y ocupa más que el ancho normal del
    // contenido (1240 px) para que los laterales queden separados de ella: «Cómo se usa» y los
    // conceptos a la izquierda; el cubo y el carrusel de pasos a la derecha. Los laterales usan
    // las dos filas de esta cuadrícula (subgrid), así que lo de arriba queda a la misma altura en
    // los dos lados, y lo de abajo también. Más angosta, no se muestran.
    <div
      data-pausado={animacionPausada}
      className="pt-6 min-[1360px]:mx-[calc((100%-min(1480px,100vw-64px))/2)] min-[1360px]:grid min-[1360px]:grid-cols-[minmax(0,1fr)_minmax(0,820px)_minmax(0,1fr)] min-[1360px]:grid-rows-[auto_1fr] min-[1360px]:items-start min-[1360px]:gap-x-12 min-[1360px]:gap-y-16 min-[1500px]:gap-x-[72px]"
    >
      <aside
        aria-label="Ayuda"
        className="row-span-2 hidden self-stretch min-[1360px]:grid min-[1360px]:grid-rows-subgrid"
      >
        <div className="mt-[220px]">
          <ComoSeUsa />
        </div>
        <TarjetasConceptos />
      </aside>

      <section className="mx-auto flex w-full max-w-[880px] flex-col gap-[18px] min-[1360px]:row-span-2">
        <header className="flex flex-col items-center gap-2.5 pb-1 text-center">
          <h1 className="text-[32px] leading-tight font-extrabold sm:text-[40px]">
            ¿Qué quieres resolver hoy?
          </h1>
          <p className="max-w-[560px] text-[17px] text-cuerpo">
            Escribe tu modelo y te explicamos cada operación del método simplex, una por una.
          </p>
          <AtajosEjemplos />
          <ImportarArchivo />
        </header>
        <FormularioModelo onResuelto={() => navegar('/solucion')} />
      </section>

      <aside
        aria-label="Cómo avanza el método"
        className="row-span-2 hidden self-stretch min-[1360px]:grid min-[1360px]:grid-rows-subgrid"
      >
        <div className="mt-[220px]">
          <CaminoVertices />
        </div>
        <div className="flex flex-col gap-6">
          <CarruselPasos />
          <button
            type="button"
            aria-pressed={animacionPausada}
            onClick={() => setAnimacionPausada(!animacionPausada)}
            className={`${BOTON_SECUNDARIO} self-start text-sm`}
          >
            {animacionPausada ? 'Reanudar animaciones' : 'Pausar animaciones'}
          </button>
        </div>
      </aside>
    </div>
  )
}
