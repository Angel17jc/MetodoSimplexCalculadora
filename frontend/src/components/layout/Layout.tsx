import { NavLink, Outlet } from 'react-router'

import { Autores } from '@/components/layout/Autores.tsx'
import { EstadoApi } from '@/components/layout/EstadoApi.tsx'

const ENLACES = [
  { a: '/calculadora', texto: 'Calculadora' },
  { a: '/solucion', texto: 'Solución' },
  { a: '/ejemplos', texto: 'Ejemplos' },
  { a: '/historial', texto: 'Historial' },
]

export function Layout() {
  return (
    <div className="flex min-h-svh flex-col bg-fondo text-tinta">
      <header className="print:hidden">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-[22px] sm:px-8">
          <NavLink
            to="/calculadora"
            className="flex items-center gap-2.5 rounded-xl text-[19px] font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito"
          >
            <span
              aria-hidden="true"
              className="flex size-[38px] items-center justify-center rounded-xl bg-mostaza text-xl text-tinta"
            >
              Σ
            </span>
            Simplex Paso a Paso
          </NavLink>
          <nav aria-label="Principal" className="w-full sm:w-auto">
            {/* En teléfono, cuatro columnas iguales: el menú cabe en una sola línea. */}
            <ul className="grid grid-cols-4 gap-1 rounded-full bg-tarjeta p-[5px] shadow-pildora sm:flex">
              {ENLACES.map((enlace) => (
                <li key={enlace.a}>
                  <NavLink
                    to={enlace.a}
                    className={({ isActive }) =>
                      `flex min-h-10 items-center justify-center rounded-full px-1.5 text-[13px] min-[400px]:text-sm sm:px-4 sm:text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito ${
                        isActive
                          ? 'bg-tinta font-semibold text-white'
                          : 'font-medium text-texto-2 hover:bg-suave hover:text-tinta'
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
      </header>

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-2 pb-12 sm:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-linea bg-fondo print:hidden">
        <div className="mx-auto max-w-[1240px] space-y-2 px-4 py-5 text-sm text-apagado sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Método simplex y Dos Fases · Investigación de Operaciones</span>
            <EstadoApi />
          </div>
          <Autores />
        </div>
      </footer>
    </div>
  )
}
