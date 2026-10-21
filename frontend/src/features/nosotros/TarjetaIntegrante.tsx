import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'

import { IconoGitHub } from '@/components/IconoGitHub'
import { type Autor, perfilDeGitHub } from '@/lib/proyecto'

/** Colores del avatar de cada integrante, en el orden de AUTORES. */
const AVATARES = ['bg-grafito text-white', 'bg-mostaza text-tinta', 'bg-fondo text-tinta']

const CARA = 'flex flex-col gap-3.5 rounded-[26px] p-6 shadow-tabla backface-hidden sm:p-[26px]'

// La tarjeta es alta y fija mientras se ve el frente. Al voltearla, el reverso pasa al flujo y
// la estira: así cabe toda la lista de lo que hizo esa persona, sin recortarla ni hacer scroll.
const FRENTE = `${CARA} absolute inset-0`
const REVERSO_QUIETO = `${CARA} absolute inset-0 overflow-hidden`
const REVERSO_ABIERTO = `${CARA} relative`

const BOTON =
  'min-h-11 rounded-full bg-tinta px-4 text-sm font-semibold text-white hover:bg-grafito-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito'

/** «Angel Josué Conforme Anchundia» → «AC»: el primer nombre y el primer apellido. */
function iniciales(autor: Autor): string {
  return autor.nombre
    .split(' ')
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
}

function sinMovimiento(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

interface Props {
  autor: Autor
  posicion: number
}

/**
 * Tarjeta 3D de un integrante: se inclina hacia el puntero y, con «Ver aporte», se voltea para
 * mostrar lo que hizo. La cara oculta queda `inert`, y el foco pasa al botón de la otra cara.
 */
export function TarjetaIntegrante({ autor, posicion }: Props) {
  const [volteada, setVolteada] = useState(false)
  const [inclinacion, setInclinacion] = useState({ x: 0, y: 0 })
  const botonFrente = useRef<HTMLButtonElement>(null)
  const botonReverso = useRef<HTMLButtonElement>(null)

  function inclinar(evento: PointerEvent<HTMLDivElement>) {
    if (evento.pointerType !== 'mouse' || sinMovimiento()) return
    const caja = evento.currentTarget.getBoundingClientRect()
    const x = (evento.clientX - caja.left) / caja.width - 0.5
    const y = (evento.clientY - caja.top) / caja.height - 0.5
    setInclinacion({ x: Math.round(-y * 12), y: Math.round(x * 14) })
  }

  function voltear() {
    const nueva = !volteada
    setVolteada(nueva)
    // La cara que se oculta queda inert: el foco pasa al botón de la que aparece.
    requestAnimationFrame(() => (nueva ? botonReverso : botonFrente).current?.focus())
  }

  const giro = (volteada ? 180 : 0) + inclinacion.y * (volteada ? -1 : 1)
  const entrada = { '--retraso': `${0.1 + posicion * 0.12}s` } as CSSProperties

  return (
    <li className="lateral-entrar perspective-[1000px]" style={entrada}>
      <div
        onPointerMove={inclinar}
        onPointerLeave={() => setInclinacion({ x: 0, y: 0 })}
        className={`relative transition-transform duration-500 ease-out transform-3d motion-reduce:transition-none ${volteada ? '' : 'h-[300px]'}`}
        style={{ transform: `rotateX(${inclinacion.x}deg) rotateY(${giro}deg)` }}
      >
        <article
          aria-labelledby={`integrante-${autor.usuario}`}
          inert={volteada}
          className={`${FRENTE} bg-tarjeta`}
        >
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className={`flex size-[60px] shrink-0 items-center justify-center rounded-[18px] text-xl font-extrabold shadow-tabla ${AVATARES[posicion % AVATARES.length]}`}
            >
              {iniciales(autor)}
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 id={`integrante-${autor.usuario}`} className="text-lg leading-tight font-bold">
                {autor.nombreCompleto}
              </h3>
              <p className="text-sm font-semibold text-grafito-texto">{autor.rol}</p>
            </div>
          </div>
          <p className="text-[15px] leading-relaxed text-cuerpo">{autor.resumen}</p>
          <ul aria-label="Temas" className="flex flex-wrap gap-1.5">
            {autor.temas.map((tema) => (
              <li key={tema} className="rounded-full bg-fondo px-2.5 py-1 text-[13px] text-cuerpo">
                {tema}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-2">
            <button ref={botonFrente} type="button" onClick={voltear} className={BOTON}>
              Ver aporte
            </button>
            <a
              href={perfilDeGitHub(autor.usuario)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fondo px-4 text-sm font-semibold text-tinta hover:bg-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito"
            >
              <IconoGitHub className="size-4" />
              {autor.usuario}
            </a>
          </div>
        </article>

        <article
          aria-label={`Aporte de ${autor.nombreCompleto}`}
          inert={!volteada}
          className={`${volteada ? REVERSO_ABIERTO : REVERSO_QUIETO} rotate-y-180 bg-mostaza-suave`}
        >
          <div className="flex flex-col gap-1">
            <p className="text-[13px] font-bold tracking-wider text-grafito-texto uppercase">
              Su aporte
            </p>
            <p className="text-lg leading-tight font-bold">{autor.nombre}</p>
          </div>
          <ul
            aria-label={`Lo que hizo ${autor.nombreCompleto}`}
            className="flex flex-col gap-2.5 text-sm leading-relaxed text-tinta"
          >
            {autor.aportes.map((aporte) => (
              <li key={aporte} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-tinta" />
                <span>{aporte}</span>
              </li>
            ))}
          </ul>
          <button
            ref={botonReverso}
            type="button"
            onClick={voltear}
            className={`${BOTON} self-start`}
          >
            Volver
          </button>
        </article>
      </div>
    </li>
  )
}
