import { useId, type ReactNode } from 'react'

interface Props {
  /** Título de la tarjeta («Función objetivo», «Restricciones»); sin título, solo el contenido. */
  titulo?: string
  children: ReactNode
}

/** Tarjeta de la calculadora: fondo gris muy claro y esquinas redondeadas (rediseño Grafito). */
export function Recuadro({ titulo, children }: Props) {
  const idTitulo = useId()
  return (
    <section
      aria-labelledby={titulo ? idTitulo : undefined}
      className="rounded-[26px] bg-tarjeta px-5 py-6 sm:px-[26px]"
    >
      {titulo && (
        <h2 id={idTitulo} className="mb-3.5 text-lg font-extrabold">
          {titulo}
        </h2>
      )}
      {children}
    </section>
  )
}

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito'

export const BOTON_PRINCIPAL = `min-h-11 rounded-full bg-tinta px-5 font-semibold text-white hover:bg-grafito-oscuro disabled:opacity-50 ${FOCO}`

export const BOTON_SECUNDARIO = `min-h-11 rounded-full border border-borde bg-fondo px-5 font-medium text-tinta hover:bg-suave ${FOCO}`

/** Campo numérico de la calculadora: mono, alineado a la derecha y con borde de 2 px. */
export const CAMPO =
  'min-h-12 rounded-[14px] border-2 border-borde bg-fondo px-3 text-right font-mono text-base text-tinta tabular-nums placeholder:text-apagado focus-visible:border-grafito focus-visible:outline-none aria-invalid:border-error aria-invalid:bg-error-suave'

/** Botón píldora de las barras de opciones (Ver decimales, Exportar JSON…); admite aria-pressed. */
export const BOTON_PILDORA = `inline-flex min-h-10 items-center rounded-full bg-tarjeta px-4 text-sm font-medium text-texto-2 hover:bg-suave hover:text-tinta disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:bg-grafito aria-pressed:text-white ${FOCO}`
