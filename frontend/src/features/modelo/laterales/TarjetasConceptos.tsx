import type { CSSProperties } from 'react'

const CONCEPTOS = [
  {
    simbolo: 'H',
    nombre: 'Holgura',
    texto: 'Lo que sobra en una restricción ≤. En una ≥ resta: es el exceso.',
    frente: 'bg-suave text-tinta',
  },
  {
    simbolo: 'A',
    nombre: 'Artificial',
    texto: 'Apoyo para ≥ y =. La Fase 1 la lleva a 0.',
    frente: 'bg-mostaza-suave text-tinta',
  },
  {
    simbolo: '÷',
    nombre: 'Prueba de razón',
    texto: 'b entre la columna que entra: la menor positiva dice qué fila sale.',
    frente: 'bg-grafito text-white',
  },
  {
    simbolo: 'Z',
    nombre: 'Óptimo',
    texto: 'Al maximizar, sin negativos en Zj − Cj ya no se puede mejorar.',
    frente: 'bg-tinta text-white',
  },
]

/** Conceptos del método en tarjetas que se voltean solas; se detienen al pasar el ratón. */
export function TarjetasConceptos() {
  return (
    <section aria-labelledby="conceptos-clave" className="lateral-pila flex flex-col gap-3">
      <h2
        id="conceptos-clave"
        className="text-[13px] font-bold tracking-wider text-apagado uppercase"
      >
        Conceptos clave
      </h2>
      <ul className="flex flex-col gap-3">
        {CONCEPTOS.map((concepto, indice) => (
          <li key={concepto.nombre} className="h-[92px] perspective-[900px] motion-reduce:h-auto">
            <div
              className="tarjeta-giro lateral-anim"
              style={{ '--retraso': `${-indice * 2.5}s` } as CSSProperties}
            >
              <div
                className={`tarjeta-cara flex items-center gap-4 rounded-[20px] px-5 shadow-tabla ${concepto.frente}`}
              >
                <span aria-hidden="true" className="font-mono text-[28px] font-bold">
                  {concepto.simbolo}
                </span>
                <strong className="text-base">{concepto.nombre}</strong>
              </div>
              <p className="tarjeta-cara tarjeta-reverso flex items-center rounded-[20px] bg-tarjeta px-5 text-sm leading-snug text-tinta shadow-tabla">
                {concepto.texto}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
