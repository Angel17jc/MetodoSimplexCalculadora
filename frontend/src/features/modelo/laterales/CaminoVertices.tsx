import type { CSSProperties } from 'react'

/** Las seis caras del cubo, cada una a 70 px del centro. */
const CARAS = [
  'translateZ(70px)',
  'rotateY(180deg) translateZ(70px)',
  'rotateY(90deg) translateZ(70px)',
  'rotateY(-90deg) translateZ(70px)',
  'rotateX(90deg) translateZ(70px)',
  'rotateX(-90deg) translateZ(70px)',
]

/** Cada línea se ilumina cuando el punto llega a su vértice (ciclo de 8 s, 2 s por vértice). */
const VERTICES = [
  { texto: 'Empieza en el origen', retraso: 0 },
  { texto: 'Iteración 1: entra una variable', retraso: -6 },
  { texto: 'Iteración 2: Z mejora', retraso: -4 },
  { texto: 'Óptimo: ya no mejora', retraso: -2 },
]

/**
 * Cubo en 3D: el punto salta de esquina en esquina como lo hace el simplex, de una solución
 * básica a otra mejor, hasta el óptimo. Es decorativo; la lista de abajo dice lo mismo en texto.
 */
export function CaminoVertices() {
  return (
    <section aria-labelledby="camino-vertices" className="flex flex-col gap-4">
      <div aria-hidden="true" className="cubo-escena flex h-[230px] items-center justify-center">
        <div className="cubo lateral-anim">
          {CARAS.map((transformacion) => (
            <div key={transformacion} className="cubo-cara" style={{ transform: transformacion }} />
          ))}
          <div className="cubo-arista cubo-arista-1 lateral-anim" />
          <div className="cubo-arista cubo-arista-2 lateral-anim" />
          <div className="cubo-arista cubo-arista-3 lateral-anim" />
          <div className="cubo-punto lateral-anim" />
        </div>
      </div>
      <h2
        id="camino-vertices"
        className="text-[13px] font-bold tracking-wider text-apagado uppercase"
      >
        El simplex salta de esquina en esquina
      </h2>
      <ol className="flex flex-col gap-1 text-sm text-apagado">
        {VERTICES.map(({ texto, retraso }) => (
          <li
            key={texto}
            className="vertice-paso lateral-anim rounded-xl px-3 py-2"
            style={{ '--retraso': `${retraso}s` } as CSSProperties}
          >
            {texto}
          </li>
        ))}
      </ol>
    </section>
  )
}
