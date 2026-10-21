import { Check } from 'lucide-react'

import { TarjetaIntegrante } from '@/features/nosotros/TarjetaIntegrante'
import {
  AUTORES,
  CARRERA,
  CIUDAD,
  DOCENTE,
  PERIODO,
  SIN_LUCRO,
  UNIVERSIDAD,
  UNIVERSIDAD_CORTA,
} from '@/lib/proyecto'
import { useTitulo } from '@/lib/titulo'

/** Las seis caras del cubo de la portada, cada una a 70 px del centro. */
const CARAS = [
  'translateZ(70px)',
  'rotateY(180deg) translateZ(70px)',
  'rotateY(90deg) translateZ(70px)',
  'rotateY(-90deg) translateZ(70px)',
  'rotateX(90deg) translateZ(70px)',
  'rotateX(-90deg) translateZ(70px)',
]

/** Quiénes hicimos la calculadora: el equipo, el docente y la universidad. */
export function Nosotros() {
  useTitulo('Nosotros')

  return (
    <section className="flex flex-col gap-8 pt-2">
      <header className="flex flex-wrap items-center gap-6 overflow-hidden rounded-[32px] bg-tinta px-6 py-8 text-white sm:px-10 sm:py-10">
        <div className="flex min-w-0 flex-[2_1_420px] flex-col gap-3.5">
          <span className="self-start rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-mostaza">
            {CARRERA} · {UNIVERSIDAD_CORTA}
          </span>
          <h1 className="text-[40px] leading-none font-extrabold sm:text-[52px]">Nosotros</h1>
          <p className="max-w-[600px] text-[17px] leading-relaxed text-white/80 sm:text-lg">
            Somos tres estudiantes de octavo nivel que queríamos ver de dónde sale cada número del
            método simplex. Esta calculadora explica cada operación, con fracciones exactas, como
            en el cuaderno.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="cubo-escena hidden h-[240px] flex-[1_1_220px] items-center justify-center sm:flex"
        >
          <div className="cubo cubo-claro">
            {CARAS.map((transformacion) => (
              <div key={transformacion} className="cubo-cara" style={{ transform: transformacion }} />
            ))}
            <span className="absolute -top-10 -left-6 flex h-20 w-12 items-center justify-center text-[64px] font-extrabold text-mostaza">
              Σ
            </span>
          </div>
        </div>
      </header>

      <section aria-labelledby="titulo-equipo" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="titulo-equipo" className="text-[26px] font-extrabold">
            El equipo
          </h2>
          <p className="text-sm text-apagado">Pulsa «Ver aporte» para ver todo lo que hizo cada quien.</p>
        </div>
        <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {AUTORES.map((autor, posicion) => (
            <TarjetaIntegrante key={autor.usuario} autor={autor} posicion={posicion} />
          ))}
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section
          aria-labelledby="titulo-docente"
          className="flex flex-col gap-2 rounded-[26px] bg-suave p-6 sm:p-[26px]"
        >
          <h2
            id="titulo-docente"
            className="text-[13px] font-bold tracking-wider text-grafito-texto uppercase"
          >
            Docente
          </h2>
          <p className="text-xl font-bold">{DOCENTE}</p>
          <p className="text-[15px] text-cuerpo">
            Revisó cada entrega y pidió la tabla como se escribe en clase: Base, Cb y b(X₀).
          </p>
        </section>
        <section
          aria-labelledby="titulo-universidad"
          className="flex items-center gap-4 rounded-[26px] bg-tarjeta p-6 sm:p-[26px]"
        >
          <img src="/uleam.png" alt="" width={73} height={60} className="h-[60px] w-auto shrink-0" />
          <div className="flex flex-col gap-1">
            <h2 id="titulo-universidad" className="text-[17px] font-extrabold">
              {UNIVERSIDAD}
            </h2>
            <p className="text-sm text-apagado">
              {CIUDAD} · {PERIODO}
            </p>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="titulo-sin-lucro"
        className="flex flex-col gap-3 rounded-[26px] border border-borde bg-fondo p-6 sm:p-[26px]"
      >
        <h2
          id="titulo-sin-lucro"
          className="text-[13px] font-bold tracking-wider text-grafito-texto uppercase"
        >
          Proyecto académico
        </h2>
        <p className="text-xl font-bold">{SIN_LUCRO.titulo}</p>
        <p className="max-w-[70ch] text-[15px] text-cuerpo">{SIN_LUCRO.texto}</p>
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-7">
          {SIN_LUCRO.puntos.map((punto) => (
            <li key={punto} className="flex items-center gap-2 text-[15px] font-medium">
              <Check aria-hidden className="size-[18px] shrink-0 text-mostaza" />
              {punto}
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}
