import katex from 'katex'
import 'katex/dist/katex.min.css'

/** Fórmula en LaTeX como en el cuaderno: R₃' = ⅛·R₃. */
export function Formula({ latex }: { latex: string }) {
  const html = katex.renderToString(latex, { displayMode: true, throwOnError: false })
  // KaTeX escapa el texto de la fórmula; el LaTeX viene del explicador del backend.
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
}
