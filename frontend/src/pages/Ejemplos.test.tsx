import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Ejemplo, RespuestaResolver } from '@/lib/api/cliente'
import { Ejemplos } from '@/pages/Ejemplos'
import { useModelo } from '@/stores/modelo'

const PROBLEMA = {
  objetivo: 'max' as const,
  coef_objetivo: ['10', '15'],
  restricciones: [{ coeficientes: ['1', '0'], signo: '<=' as const, lado_derecho: '400' }],
}

const EJEMPLOS: Ejemplo[] = [
  {
    id: 'profesor-max',
    titulo: 'Ejemplo del profesor (maximizar)',
    descripcion: 'Dos Fases con restricciones ≤, ≥ y =.',
    problema: PROBLEMA,
  },
  { id: 'simplex-normal', titulo: 'Simplex normal', descripcion: null, problema: PROBLEMA },
]

const RESPUESTA: RespuestaResolver = {
  version_formato: 1,
  problema: PROBLEMA,
  clasificacion: { tipo: 'extendido', motivo: 'Hay restricciones ≥ y =' },
  estado: 'optimo',
  pasos: [],
  resultado: { variables: { x1: '400' }, holguras: {}, z: '8375/2' },
}

function responderCon(datos: unknown, estado = 200) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: { 'content-type': 'application/json' },
  })
}

function renderizar() {
  const consultas = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter(
    [
      { path: '/ejemplos', element: <Ejemplos /> },
      { path: '/solucion', element: <p>Pantalla de solución</p> },
      { path: '/calculadora', element: <p>Pantalla de calculadora</p> },
    ],
    { initialEntries: ['/ejemplos'] },
  )
  render(
    <QueryClientProvider client={consultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('página de ejemplos', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useModelo.getState().limpiarTodo()
    useModelo.setState({ respuesta: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('muestra los ejemplos que trae la API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responderCon(EJEMPLOS)))
    renderizar()

    expect(await screen.findByText('Ejemplo del profesor (maximizar)')).toBeInTheDocument()
    expect(screen.getByText('Dos Fases con restricciones ≤, ≥ y =.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Resolver' })).toHaveLength(2)
  })

  it('resuelve un ejemplo y abre la solución', async () => {
    const peticion = vi
      .fn()
      .mockResolvedValueOnce(responderCon(EJEMPLOS))
      .mockResolvedValueOnce(responderCon(RESPUESTA))
    vi.stubGlobal('fetch', peticion)
    renderizar()

    await userEvent.click((await screen.findAllByRole('button', { name: 'Resolver' }))[0])

    expect(await screen.findByText('Pantalla de solución')).toBeInTheDocument()
    expect(peticion.mock.calls[1][0]).toBe('/api/v1/resolver')
    expect(useModelo.getState().respuesta).toEqual(RESPUESTA)
    expect(window.localStorage.getItem('simplex:historial')).toContain('Max 10x1 + 15x2')
  })

  it('lleva el ejemplo a la calculadora para editarlo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responderCon(EJEMPLOS)))
    renderizar()

    await userEvent.click((await screen.findAllByRole('button', { name: 'Editar datos' }))[0])

    expect(await screen.findByText('Pantalla de calculadora')).toBeInTheDocument()
    expect(useModelo.getState().modelo?.coef_objetivo).toEqual(['10', '15'])
  })

  it('avisa si la API no responde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responderCon({ detail: 'sin ejemplos' }, 500)))
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('sin ejemplos')
  })
})
