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

const ENLACE =
  'rounded-sm underline-offset-2 hover:text-tinta hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito'

/** Pie de página: quiénes hicieron el proyecto, con su usuario de GitHub. */
export function Autores() {
  return (
    // Sin separadores entre nombres: al envolverse en el teléfono dejaban un «·» suelto
    // al principio de la línea. La separación la da el espacio entre elementos.
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <span>Hecho por</span>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {AUTORES.map((autor) => (
          <li key={autor.usuario}>
            <a
              href={`https://github.com/${autor.usuario}`}
              target="_blank"
              rel="noreferrer"
              className={ENLACE}
            >
              {autor.nombre} <span className="text-apagado">@{autor.usuario}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
