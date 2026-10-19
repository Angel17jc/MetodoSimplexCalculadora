import { IconoGitHub } from '@/components/IconoGitHub'
import { AUTORES, perfilDeGitHub } from '@/lib/proyecto'

/** Título de cada columna del pie (fondo oscuro). */
export const TITULO_PIE = 'text-xs font-bold tracking-widest text-mostaza uppercase'

/** Enlace sobre el pie oscuro: claro, y blanco subrayado al pasar el ratón o con el foco. */
export const ENLACE_PIE =
  'rounded-sm text-white/80 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mostaza'

/** «Angel Conforme Anchundia» → «AC»: las iniciales del nombre y del primer apellido. */
function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
}

/** Quiénes hicieron el proyecto, con sus iniciales y el enlace a su perfil de GitHub. */
export function Autores() {
  return (
    <section aria-labelledby="pie-autores" className="flex flex-col gap-3">
      <h2 id="pie-autores" className={TITULO_PIE}>
        Hecho por
      </h2>
      <ul className="flex flex-col gap-2.5">
        {AUTORES.map((autor) => (
          <li key={autor.usuario} className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-grafito-texto text-xs font-bold text-white"
            >
              {iniciales(autor.nombre)}
            </span>
            <a
              href={perfilDeGitHub(autor.usuario)}
              target="_blank"
              rel="noreferrer"
              className={`flex flex-col text-sm leading-snug ${ENLACE_PIE}`}
            >
              <span className="text-white">{autor.nombre}</span>
              <span className="inline-flex items-center gap-1.5 text-[13px]">
                <IconoGitHub className="size-3.5 shrink-0" />
                {autor.usuario}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
