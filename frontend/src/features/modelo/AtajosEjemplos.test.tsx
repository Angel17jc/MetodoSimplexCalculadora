import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AtajosEjemplos } from '@/features/modelo/AtajosEjemplos'
import { useModelo } from '@/stores/modelo'

const PROBLEMA = {
  objetivo: 'max',
  coef_objetivo: ['10', '15'],
  restricciones: [{ coeficientes: ['1', ''], signo: '<=', lado_derecho: '400' }],
}

const EJEMPLOS = [
  { id: 'profesor-max', titulo: 'Ejemplo del profesor (maximizar)', problema: PROBLEMA },
  { id: 'infactible', titulo: 'Problema infactible', problema: PROBLEMA },
  { id: 'no-acotado', titulo: 'Problema no acotado', problema: PROBLEMA },
]

const RESPUESTA = {
  version_formato: 1,
  problema: PROBLEMA,
  clasificacion: { tipo: 'normal', motivo: 'Solo restricciones ≤' },
  estado: 'optimo',
  pasos: [],
  resultado: { variables: { x1: '400', x2: '0' }, holguras: {}, z: '4000' },
}

function json(cuerpo: unknown): Promise<Response> {
  return Promise.resolve(new Response(JSON.stringify(cuerpo), { status: 200 }))
}

function renderizar() {
  const router = createMemoryRouter(
    [
      { path: '/calculadora', element: <AtajosEjemplos /> },
      { path: '/solucion', element: <h1>Solución</h1> },
    ],
    { initialEntries: ['/calculadora'] },
  )
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('AtajosEjemplos', () => {
  const fetchSimulado = vi.fn((url: string) =>
    String(url).endsWith('/ejemplos') ? json(EJEMPLOS) : json(RESPUESTA),
  )

  beforeEach(() => {
    fetchSimulado.mockClear()
    vi.stubGlobal('fetch', fetchSimulado)
    useModelo.setState({ respuesta: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('ofrece solo los ejemplos elegidos que existen, con nombre corto', async () => {
    renderizar()

    const lista = await screen.findByRole('list', { name: 'Ejemplos rápidos' })
    expect(within(lista).getAllByRole('button').map((boton) => boton.textContent)).toEqual([
      'Ejemplo del profesor',
      'Infactible',
    ])
  })

  it('resuelve el ejemplo y abre la solución', async () => {
    renderizar()

    await userEvent.click(await screen.findByRole('button', { name: 'Ejemplo del profesor' }))

    expect(await screen.findByRole('heading', { name: 'Solución' })).toBeInTheDocument()
    expect(fetchSimulado.mock.calls.some(([url]) => String(url).endsWith('/resolver'))).toBe(true)
    expect(useModelo.getState().respuesta).toMatchObject({ estado: 'optimo' })
  })

  it('sin ejemplos no muestra nada', async () => {
    fetchSimulado.mockImplementation(() => json([]))
    renderizar()

    await vi.waitFor(() => expect(fetchSimulado).toHaveBeenCalled())
    expect(screen.queryByRole('list', { name: 'Ejemplos rápidos' })).not.toBeInTheDocument()
  })
})
