import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { ErrorInesperado } from '@/components/ErrorInesperado'
import { rutas } from '@/router'

function Rompe(): never {
  throw new Error('fallo de prueba')
}

describe('ErrorInesperado', () => {
  it('muestra un aviso en español en vez de la pantalla de React Router', () => {
    const router = createMemoryRouter([
      { path: '/', element: <Rompe />, errorElement: <ErrorInesperado /> },
    ])

    render(<RouterProvider router={router} />)

    expect(screen.getByRole('heading', { name: 'Algo salió mal' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a la calculadora' })).toHaveAttribute(
      'href',
      '/calculadora',
    )
    expect(screen.getByRole('button', { name: 'Recargar la página' })).toBeInTheDocument()
  })

  it('cada página tiene su pantalla de error, para no perder el encabezado ni el menú', () => {
    const raiz = rutas[0]

    expect(raiz.errorElement).toBeDefined()
    expect(raiz.children.length).toBeGreaterThan(0)
    for (const pagina of raiz.children) {
      expect(pagina.errorElement).toBeDefined()
    }
  })
})
