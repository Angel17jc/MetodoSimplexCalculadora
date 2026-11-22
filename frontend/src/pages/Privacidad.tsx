import type { ReactNode } from 'react'

import { UNIVERSIDAD_CORTA } from '@/lib/proyecto'
import { useTitulo } from '@/lib/titulo'

const REPOSITORIO = 'https://github.com/Angel17jc/MetodoSimplexCalculadora'

const SE_MIDE = [
  'La fecha y la hora de la visita.',
  'Qué página se abrió: la calculadora, los ejemplos, la solución, esta misma.',
  'Desde dónde se llegó, si fue siguiendo un enlace de otro sitio.',
  'El país, la provincia y la ciudad aproximados.',
  'El navegador, el sistema operativo y si es teléfono, tableta o computadora.',
]

const NO_SE_MIDE = [
  'No hay cookies: no se guarda nada en tu navegador para reconocerte.',
  'No se guarda tu dirección IP ni ningún dato que diga quién eres.',
  'De un día para otro no se te reconoce: el visitante se cuenta con un código que se borra ' +
    'cada 24 horas.',
  'No se mide qué problema escribiste, ni sus números, ni su resultado.',
  'Si abres un enlace compartido, en el panel aparece como «/solucion/[enlace]»: se cuenta la ' +
    'visita, no cuál era el problema.',
]

const LO_QUE_ESCRIBES = [
  'El modelo que escribes vive en tu navegador. Para resolverlo se envía al servidor, se calcula ' +
    'y se devuelve; no se guarda.',
  'El Historial está solo en tu navegador. Si borras los datos de navegación, se va con ellos.',
  'Lo único que se guarda es lo que compartes a propósito: al pulsar «Compartir enlace», el ' +
    'problema y su desarrollo quedan guardados para que ese enlace funcione, y quien lo tenga ' +
    'podrá abrirlo.',
]

const QUIEN_LO_VE = [
  'El panel lo ve el equipo que hizo la calculadora. Está dentro de una cuenta con contraseña y ' +
    'no es público.',
  'No se vende, no se le entrega a nadie y no se usa para publicidad. Esta calculadora no tiene ' +
    'publicidad.',
  'Las visitas se guardan durante un mes; lo anterior deja de estar disponible.',
]

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-[26px] border border-borde bg-fondo p-6 sm:p-[26px]">
      <h2 className="text-xl font-bold">{titulo}</h2>
      {children}
    </section>
  )
}

function Lista({ puntos }: { puntos: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] text-cuerpo">
      {puntos.map((punto) => (
        <li key={punto}>{punto}</li>
      ))}
    </ul>
  )
}

/** Qué se mide en la calculadora, qué no y quién lo ve. Se enlaza desde el pie de página. */
export function Privacidad() {
  useTitulo('Privacidad')

  return (
    <section className="mx-auto flex max-w-[880px] flex-col gap-5 pt-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-[32px] leading-tight font-extrabold">Privacidad</h1>
        <p className="text-[17px] text-cuerpo">
          Contamos cuántas visitas tiene la calculadora para saber si sirve y qué conviene
          mejorar. Nada más. Aquí está en claro qué se mide, qué no y quién lo ve.
        </p>
      </header>

      <Bloque titulo="Qué se mide">
        <Lista puntos={SE_MIDE} />
        <p className="text-[15px] text-apagado">
          Lo mide Vercel, la empresa donde está alojada la calculadora, con su herramienta Web
          Analytics.
        </p>
      </Bloque>

      <Bloque titulo="Qué no se mide">
        <Lista puntos={NO_SE_MIDE} />
      </Bloque>

      <Bloque titulo="Lo que escribes en la calculadora">
        <Lista puntos={LO_QUE_ESCRIBES} />
      </Bloque>

      <Bloque titulo="Quién lo ve y cuánto dura">
        <Lista puntos={QUIEN_LO_VE} />
      </Bloque>

      <Bloque titulo="Si prefieres que no te cuenten">
        <p className="text-[15px] text-cuerpo">
          Cualquier bloqueador de anuncios o de rastreadores impide la medición. La calculadora
          sigue funcionando igual: no se pierde ninguna función ni aparece ningún aviso.
        </p>
      </Bloque>

      <Bloque titulo="Por qué te contamos esto">
        <p className="text-[15px] text-cuerpo">
          Porque la Ley Orgánica de Protección de Datos Personales del Ecuador reconoce el derecho
          a saber qué se hace con los datos de uno, aunque aquí no se guarde ninguno que permita
          identificarte. Esta calculadora es un trabajo estudiantil de la {UNIVERSIDAD_CORTA} sin
          fines de lucro: se mide para mejorarla, y para nada más.
        </p>
        <p className="text-[15px] text-cuerpo">
          Si tienes dudas o quieres pedir algo, escríbenos en{' '}
          <a
            href={REPOSITORIO}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-tinta underline"
          >
            el repositorio del proyecto
          </a>
          .
        </p>
      </Bloque>
    </section>
  )
}
