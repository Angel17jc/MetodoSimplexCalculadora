import { Link, NavLink, Outlet } from 'react-router'

import { Autores, ENLACE_PIE, TITULO_PIE } from '@/components/layout/Autores.tsx'
import { EstadoApi } from '@/components/layout/EstadoApi.tsx'
import {
  ASIGNATURA,
  SIN_LUCRO,
  CARRERA,
  CIUDAD,
  DOCENTE,
  UNIVERSIDAD,
  UNIVERSIDAD_CORTA,
} from '@/lib/proyecto'

const ENLACES = [
  { a: '/calculadora', texto: 'Calculadora' },
  { a: '/solucion', texto: 'Solución' },
  { a: '/ejemplos', texto: 'Ejemplos' },
  { a: '/historial', texto: 'Historial' },
  { a: '/nosotros', texto: 'Nosotros' },
]

export function Layout() {
  return (
    <div className="flex min-h-svh flex-col bg-fondo text-tinta">
      {/* Encabezado oscuro: hace marco con el pie. El logo de la Uleam va en una pastilla blanca
          para que se lea sobre el fondo, y la franja de abajo lleva los colores de su logo. */}
      <header className="bg-tinta text-white print:hidden">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <span className="inline-flex shrink-0 rounded-xl bg-white px-2 py-1.5">
              <img
                src="/uleam.png"
                alt="Universidad Laica Eloy Alfaro de Manabí"
                width={39}
                height={32}
                className="h-8 w-auto"
              />
            </span>
            <span aria-hidden="true" className="h-8 w-px bg-white/20" />
            <NavLink
              to="/calculadora"
              className="flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mostaza"
            >
              <span
                aria-hidden="true"
                className="hidden size-[38px] items-center justify-center rounded-xl bg-mostaza text-xl font-extrabold text-tinta min-[380px]:flex"
              >
                Σ
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-lg font-extrabold sm:text-[19px]">Simplex Paso a Paso</span>
                <span className="hidden text-[13px] text-white/70 sm:block">
                  {CARRERA} · {UNIVERSIDAD_CORTA}
                </span>
              </span>
            </NavLink>
          </div>
          <nav aria-label="Principal" className="w-full sm:w-auto">
            {/* En teléfono, cinco columnas iguales: el menú cabe en una sola línea. */}
            <ul className="grid grid-cols-5 gap-0.5 rounded-full bg-white/[0.06] p-1 sm:flex sm:gap-1 sm:p-[5px]">
              {ENLACES.map((enlace) => (
                <li key={enlace.a}>
                  <NavLink
                    to={enlace.a}
                    className={({ isActive }) =>
                      `flex min-h-10 items-center justify-center rounded-full px-1 text-[12px] transition-colors min-[420px]:text-[13px] sm:px-4 sm:text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mostaza ${
                        isActive
                          ? 'bg-mostaza font-bold text-tinta'
                          : 'font-medium text-white/80 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    {enlace.texto}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* Franja con los colores de la Uleam, los mismos de su logo. */}
        <div aria-hidden="true" className="flex h-[3px]">
          <div className="w-2/3 bg-uleam-rojo" />
          <div className="w-1/3 bg-uleam-verde" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-4 pb-12 sm:px-8">
        <Outlet />
      </main>

      {/* Pie oscuro en cuatro columnas: la app, la universidad, el equipo y los enlaces. */}
      <footer className="mt-8 bg-tinta text-white/80 print:hidden">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-4 pt-11 pb-7 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.1fr_1.3fr_1.4fr_0.7fr]">
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-[11px] bg-mostaza text-[19px] font-extrabold text-tinta"
              >
                Σ
              </span>
              <span className="text-[17px] font-bold text-white">Simplex Paso a Paso</span>
            </div>
            <p className="text-sm leading-relaxed">
              Calculadora del método simplex y de Dos Fases que explica cada operación con
              fracciones exactas.
            </p>
          </section>
          <section aria-labelledby="pie-universidad" className="flex flex-col gap-3">
            <h2 id="pie-universidad" className={TITULO_PIE}>
              Universidad
            </h2>
            <div className="flex items-center gap-3">
              <span className="inline-flex shrink-0 rounded-[14px] bg-white px-2.5 py-2">
                <img src="/uleam.png" alt="" width={49} height={40} className="h-10 w-auto" />
              </span>
              <p className="text-sm leading-snug">
                <span className="block font-semibold text-white">{UNIVERSIDAD}</span>
                {CIUDAD}
              </p>
            </div>
            <p className="text-sm">{ASIGNATURA} · Método simplex y Dos Fases</p>
            <p className="flex flex-col gap-0.5 text-sm">
              <span className="text-xs font-semibold text-white/70">Docente</span>
              <span className="font-semibold text-white">{DOCENTE}</span>
            </p>
          </section>
          <Autores />
          <nav aria-labelledby="pie-explorar" className="flex flex-col gap-3">
            <h2 id="pie-explorar" className={TITULO_PIE}>
              Explorar
            </h2>
            <ul className="flex flex-col gap-2 text-sm">
              {ENLACES.map((enlace) => (
                <li key={enlace.a}>
                  <Link to={enlace.a} className={ENLACE_PIE}>
                    {enlace.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div aria-hidden="true" className="flex h-[3px]">
          <div className="w-2/3 bg-uleam-rojo" />
          <div className="w-1/3 bg-uleam-verde" />
        </div>
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[13px] text-white/70 sm:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center rounded-full border border-white/25 px-3.5 py-1.5 font-semibold text-white">
              {SIN_LUCRO.corto}
            </span>
            <Link to="/privacidad" className={ENLACE_PIE}>
              Privacidad
            </Link>
          </div>
          <EstadoApi />
        </div>
      </footer>
    </div>
  )
}
