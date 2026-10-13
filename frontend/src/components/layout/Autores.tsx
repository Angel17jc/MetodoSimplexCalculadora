const REPOSITORIO = 'https://github.com/Angel17jc/MetodoSimplexCalculadora'

interface Autor {
  nombre: string
  /** Usuario de GitHub; es el mismo que firma los commits. */
  usuario: string
}

const AUTORES: Autor[] = [
  { nombre: 'Angel Conforme Anchundia', usuario: 'Angel17jc' },
  { nombre: 'Antonio Medranda Flores', usuario: 'AntonioMedranda10' },
  { nombre: 'Yeiker López Pachay', usuario: 'Yeiker-Lopez' },
]

const ENLACE = 'rounded-sm underline-offset-2 hover:text-slate-900 hover:underline'

/** Pie de página: quiénes hicieron el proyecto y dónde está el código. */
export function Autores() {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span>Hecho por</span>
      <ul className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {AUTORES.map((autor, indice) => (
          <li key={autor.usuario} className="flex items-center gap-2">
            {indice > 0 && <span aria-hidden="true">·</span>}
            <a
              href={`https://github.com/${autor.usuario}`}
              target="_blank"
              rel="noreferrer"
              className={ENLACE}
            >
              {autor.nombre} <span className="text-slate-400">@{autor.usuario}</span>
            </a>
          </li>
        ))}
      </ul>
      <span aria-hidden="true">·</span>
      <a href={REPOSITORIO} target="_blank" rel="noreferrer" className={ENLACE}>
        Código en GitHub
      </a>
    </div>
  )
}
