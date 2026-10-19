import { IconoGitHub } from '@/components/IconoGitHub'
import { AUTORES, perfilDeGitHub } from '@/lib/proyecto'

const ENLACE =
  'inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-texto-2 hover:bg-suave hover:text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito'

/** Quiénes hicieron el proyecto, cada uno enlazado a su perfil de GitHub. */
export function Autores() {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold tracking-wide text-apagado uppercase">Hecho por</p>
      {/* Sin separadores entre nombres: al envolverse en el teléfono dejaban un «·» suelto
          al principio de la línea. La separación la da el espacio entre elementos. */}
      <ul className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-5">
        {AUTORES.map((autor) => (
          <li key={autor.usuario}>
            <a href={perfilDeGitHub(autor.usuario)} target="_blank" rel="noreferrer" className={ENLACE}>
              <span className="font-medium">{autor.nombre}</span>
              <IconoGitHub className="size-3.5 shrink-0 text-tenue" />
              <span className="text-apagado">{autor.usuario}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
