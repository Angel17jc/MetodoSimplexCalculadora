import type { CSSProperties } from 'react'

const PASOS = [
  'Tabla inicial',
  'Optimalidad',
  'Entra una variable',
  'Prueba de razón',
  'Sale una variable',
  'Pivote',
]

/** Colores de cada tarjeta: alternan gris y mostaza, y la última (el pivote) va oscura. */
function estilo(indice: number): string {
  if (indice === PASOS.length - 1) return 'bg-tinta text-white'
  return indice % 2 ? 'bg-mostaza-suave text-tinta' : 'bg-tarjeta text-tinta'
}

/**
 * Anillo 3D con los seis pasos que repite cada iteración; gira despacio y se detiene al pasar
 * el ratón. Las tarjetas son una lista ordenada, así que también se leen en orden sin verlas.
 */
export function CarruselPasos() {
  return (
    <section aria-labelledby="carrusel-pasos" className="lateral-pila flex flex-col gap-2">
      <h2
        id="carrusel-pasos"
        className="text-[13px] font-bold tracking-wider text-apagado uppercase"
      >
        Los pasos de cada iteración
      </h2>
      <div className="carrusel-escena">
        <ol className="carrusel-anillo lateral-anim">
          {PASOS.map((paso, indice) => (
            <li
              key={paso}
              className={`carrusel-carta flex flex-col justify-center gap-0.5 rounded-2xl px-3.5 shadow-tabla ${estilo(indice)}`}
              style={{ '--posicion': indice } as CSSProperties}
            >
              <span
                className={`text-[11px] font-bold ${indice === PASOS.length - 1 ? 'text-mostaza' : 'text-apagado'}`}
              >
                PASO {indice + 1}
              </span>
              <strong className="text-sm leading-tight">{paso}</strong>
            </li>
          ))}
        </ol>
      </div>
      <p className="text-center text-sm text-cuerpo">
        Cada iteración repite estos seis pasos hasta llegar al óptimo.
      </p>
    </section>
  )
}
