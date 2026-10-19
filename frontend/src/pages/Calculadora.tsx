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
    // contenido (1240 px) para que quepan los laterales: «Cómo se usa» y los conceptos a la
    // izquierda; el cubo y el carrusel de pasos a la derecha. Más angosta, no se muestran.
    <div
      data-pausado={animacionPausada}
      className="pt-6 min-[1360px]:mx-[calc((100%-min(1376px,100vw-64px))/2)] min-[1360px]:grid min-[1360px]:grid-cols-[minmax(0,1fr)_minmax(0,820px)_minmax(0,1fr)] min-[1360px]:items-start min-[1360px]:gap-8"
    >
      <aside aria-label="Ayuda" className="mt-[220px] hidden flex-col gap-10 min-[1360px]:flex">
        <ComoSeUsa />
        <TarjetasConceptos />
      </aside>

      <section className="mx-auto flex w-full max-w-[880px] flex-col gap-[18px]">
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
        className="mt-[200px] hidden flex-col gap-8 min-[1360px]:flex"
      >
        <CaminoVertices />
        <CarruselPasos />
        <button
          type="button"
          aria-pressed={animacionPausada}
          onClick={() => setAnimacionPausada(!animacionPausada)}
          className={`${BOTON_SECUNDARIO} self-start text-sm`}
        >
          {animacionPausada ? 'Reanudar animaciones' : 'Pausar animaciones'}
        </button>
      </aside>
    </div>
  )
}
