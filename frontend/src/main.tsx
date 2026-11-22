import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'

import '@/index.css'
import { antesDeEnviar } from '@/lib/analitica'
import { ErrorApi } from '@/lib/api/cliente'
import { router } from '@/router.tsx'

// Sin esto, TanStack Query reintenta tres veces con espera creciente: un enlace compartido que
// no existe tarda siete segundos en avisar. Un 4xx no mejora reintentando; un 5xx o un corte de
// red, a veces sí, y para eso basta un intento más.
const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (intentos, error) =>
        !(error instanceof ErrorApi && error.estado < 500) && intentos < 1,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={clienteConsultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>
    {/* Cuenta las visitas sin cookies y sin saber quién es nadie; fuera de Vercel no hace nada.
        Va aquí, en la raíz, para que no entre en las pruebas de las pantallas. */}
    <Analytics beforeSend={antesDeEnviar} />
  </StrictMode>,
)
