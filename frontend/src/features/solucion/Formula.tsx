import katex from 'katex'
import 'katex/dist/katex.min.css'
import { memo, useMemo } from 'react'

/**
 * Fórmula en LaTeX como en el cuaderno: R₃' = ⅛·R₃.
 *
 * Va memorizada porque un desarrollo largo tiene decenas de fórmulas y miles de nodos: sin esto,
 * pulsar «Ver decimales» —que toca el estado global que leen todas las celdas— rehacía todas.
 */
export const Formula = memo(function Formula({ latex }: { latex: string }) {
  const html = useMemo(
    () => katex.renderToString(latex, { displayMode: true, throwOnError: false }),
    [latex],
  )
  // KaTeX escapa el texto de la fórmula; el LaTeX viene del explicador del backend.
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
})
