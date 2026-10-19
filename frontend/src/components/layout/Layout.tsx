import { NavLink, Outlet } from 'react-router'

import { Autores } from '@/components/layout/Autores.tsx'
import { EstadoApi } from '@/components/layout/EstadoApi.tsx'
import {
  ASIGNATURA,
  CARRERA,
  CIUDAD,
  UNIVERSIDAD,
  UNIVERSIDAD_CORTA,
} from '@/lib/proyecto'

const ENLACES = [
  { a: '/calculadora', texto: 'Calculadora' },
  { a: '/solucion', texto: 'Solución' },
  { a: '/ejemplos', texto: 'Ejemplos' },
  { a: '/historial', texto: 'Historial' },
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
            {/* En teléfono, cuatro columnas iguales: el menú cabe en una sola línea. */}
            <ul className="grid grid-cols-4 gap-1 rounded-full bg-white/[0.06] p-[5px] sm:flex">
              {ENLACES.map((enlace) => (
                <li key={enlace.a}>
                  <NavLink
                    to={enlace.a}
                    className={({ isActive }) =>
                      `flex min-h-10 items-center justify-center rounded-full px-1.5 text-[13px] transition-colors min-[400px]:text-sm sm:px-4 sm:text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mostaza ${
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

      <footer className="mt-8 border-t border-linea bg-tarjeta print:hidden">
        <div className="mx-auto max-w-[1240px] px-4 py-7 text-sm text-apagado sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:justify-between">
            <div className="flex items-start gap-3">
              <img
                src="/uleam.png"
                alt=""
                width={66}
                height={54}
                className="h-[54px] w-auto shrink-0 rounded-md bg-white p-1"
              />
              <div>
                <p className="font-semibold text-tinta">{UNIVERSIDAD}</p>
                <p>{CIUDAD}</p>
                <p className="mt-1">{ASIGNATURA} · Método simplex y Dos Fases</p>
              </div>
            </div>
            <Autores />
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-borde pt-4">
            <span>Proyecto estudiantil, sin relación oficial con la universidad.</span>
            <EstadoApi />
          </div>
        </div>
      </footer>
    </div>
  )
}
