import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Paso, Problema } from '@/lib/api/cliente'
import { Solucion } from '@/pages/Solucion'
import { useModelo } from '@/stores/modelo'

const PROBLEMA: Problema = {
  objetivo: 'max',
  coef_objetivo: ['3', '5'],
  restricciones: [{ coeficientes: ['1', '0'], signo: '<=', lado_derecho: '4' }],
}

const PASO: Paso = {
  indice: 0,
  iteracion: null,
  tipo: 'modelo_original',
  titulo: 'Modelo original',
  texto: 'Maximizar Z = 3x1 + 5x2',
  tabla: null,
}

const GUARDADO = {
  slug: 'k7Qm2bXp',
  titulo: 'Max 3x1 + 5x2',
  creado_en: '2026-10-07T12:00:00Z',
  problema: PROBLEMA,
  solucion: {
    version_formato: 1,
    problema: PROBLEMA,
    clasificacion: { tipo: 'normal', motivo: 'Solo restricciones ≤' },
    estado: 'optimo',
    pasos: [PASO],
    resultado: { variables: { x1: '2', x2: '6' }, holguras: {}, z: '36' },
  },
}

function responderCon(datos: unknown, estado = 200) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: { 'content-type': 'application/json' },
  })
}

function renderizar(ruta: string) {
  const consultas = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter([{ path: '/solucion/:slug?', element: <Solucion /> }], {
    initialEntries: [ruta],
  })
  render(
    <QueryClientProvider client={consultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('abrir un problema compartido', () => {
  beforeEach(() => {
    useModelo.getState().limpiarTodo()
    useModelo.setState({ respuesta: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('carga el problema del enlace y muestra su desarrollo', async () => {
    const peticion = vi.fn(async (ruta: string) =>
      ruta.includes('/problemas/')
        ? responderCon(GUARDADO)
        : responderCon({ estado: 'ok', base_de_datos: true }),
    )
    vi.stubGlobal('fetch', peticion)

    renderizar('/solucion/k7Qm2bXp')

    expect(await screen.findByText('Modelo original')).toBeInTheDocument()
    expect(screen.getByLabelText('Resumen de la solución')).toHaveTextContent('Z = 36')
    expect(peticion.mock.calls[0][0]).toBe('/api/v1/problemas/k7Qm2bXp')
    expect(useModelo.getState().modelo?.coef_objetivo).toEqual(['3', '5'])
  })

  it('avisa si el enlace no existe', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(responderCon({ detail: 'No encontramos ese problema' }, 404)),
    )

    renderizar('/solucion/noexiste')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos ese problema')
  })

  it('sin enlace y sin problema resuelto invita a ir a la calculadora', () => {
    vi.stubGlobal('fetch', vi.fn())

    renderizar('/solucion')

    expect(screen.getByText(/Todavía no hay un problema resuelto/)).toBeInTheDocument()
  })
})
