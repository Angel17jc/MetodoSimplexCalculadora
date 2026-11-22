import { createBrowserRouter, Navigate } from 'react-router'

import { ErrorInesperado } from '@/components/ErrorInesperado.tsx'
import { Layout } from '@/components/layout/Layout.tsx'
import { Calculadora } from '@/pages/Calculadora.tsx'
import { Ejemplos } from '@/pages/Ejemplos.tsx'
import { Historial } from '@/pages/Historial.tsx'
import { NoEncontrada } from '@/pages/NoEncontrada.tsx'
import { Nosotros } from '@/pages/Nosotros.tsx'
import { Privacidad } from '@/pages/Privacidad.tsx'
import { Solucion } from '@/pages/Solucion.tsx'

const paginas = [
  { index: true, element: <Navigate to="/calculadora" replace /> },
  { path: 'calculadora', element: <Calculadora /> },
  { path: 'solucion/:slug?', element: <Solucion /> },
  { path: 'historial', element: <Historial /> },
  { path: 'ejemplos', element: <Ejemplos /> },
  { path: 'nosotros', element: <Nosotros /> },
  { path: 'privacidad', element: <Privacidad /> },
  { path: '*', element: <NoEncontrada /> },
]

// El errorElement va en cada página para que, si una falla, el encabezado y el menú sigan en
// pantalla y se pueda salir de ahí. En la raíz cubre el caso de que falle el propio Layout.
export const rutas = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorInesperado />,
    children: paginas.map((pagina) => ({ ...pagina, errorElement: <ErrorInesperado /> })),
  },
]

export const router = createBrowserRouter(rutas)
