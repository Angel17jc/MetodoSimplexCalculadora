import type { CSSProperties } from 'react'

const PASOS = [
  {
    titulo: 'Elige el tamaño',
    texto: 'Cuántas variables y restricciones tiene tu problema.',
  },
  {
    titulo: 'Escribe los coeficientes',
    texto: 'Con su signo ≤, ≥ o = y el lado derecho.',
  },
  {
    titulo: 'Resuelve y avanza',
    texto: 'Recorre cada operación con Siguiente o con las flechas.',
  },
]

const FORMATOS = ['3/4', '0.5', '−2', 'vacío = 0']

/** Pausa de cada paso en el ciclo de 9 s: el número activo va pasando del 1 al 3. */
function retraso(segundos: number): CSSProperties {
  return { '--retraso': `${segundos}s` } as CSSProperties
}

/** Lateral izquierdo de la calculadora: los tres pasos, los formatos aceptados y los atajos. */
export function ComoSeUsa() {
  return (
    <section aria-labelledby="como-se-usa" className="flex flex-col gap-5">
      <h2
        id="como-se-usa"
        className="text-[13px] font-bold tracking-wider text-apagado uppercase"
      >
        Cómo se usa
      </h2>
      <ol className="relative flex flex-col gap-5">
        {/* Línea que une los números y se va llenando en mostaza. */}
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-[13px] w-0.5 rounded-full bg-suave"
        >
          <span className="lateral-linea lateral-anim block h-full w-full rounded-full bg-mostaza" />
        </span>
        {PASOS.map((paso, indice) => (
          <li
            key={paso.titulo}
            className="lateral-entrar relative flex gap-3"
            style={retraso(0.1 + indice * 0.12)}
          >
            <span
              aria-hidden="true"
              className="lateral-paso-numero lateral-anim flex size-7 shrink-0 items-center justify-center rounded-full bg-suave text-[13px] font-bold text-grafito-texto"
              style={retraso(-((9 - indice * 3) % 9))}
            >
              {indice + 1}
            </span>
            <p className="text-[15px] leading-snug text-cuerpo">
              <strong className="block text-tinta">{paso.titulo}</strong>
              {paso.texto}
            </p>
          </li>
        ))}
      </ol>
      <div
        className="lateral-entrar flex flex-col gap-2.5 rounded-[20px] bg-tarjeta p-4"
        style={retraso(0.5)}
      >
        <p className="text-sm font-bold">Se aceptan</p>
        <ul className="flex flex-wrap gap-1.5 font-mono text-sm">
          {FORMATOS.map((formato) => (
            <li key={formato} className="rounded-full bg-fondo px-2.5 py-1">
              {formato}
            </li>
          ))}
        </ul>
      </div>
      <p className="lateral-entrar text-sm text-cuerpo" style={retraso(0.6)}>
        Atajos en la solución:{' '}
        <kbd className="rounded-md border border-borde px-1.5 font-mono">←</kbd>{' '}
        <kbd className="rounded-md border border-borde px-1.5 font-mono">→</kbd>
      </p>
    </section>
  )
}
