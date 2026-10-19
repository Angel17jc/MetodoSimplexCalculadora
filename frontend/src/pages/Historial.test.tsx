import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Problema, RespuestaResolver } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { Historial } from '@/pages/Historial'
import { useModelo } from '@/stores/modelo'

function problema(coeficientes: string[]): Problema {
  return {
    objetivo: 'max',
    coef_objetivo: coeficientes,
    restricciones: [
      { coeficientes: coeficientes.map(() => '1'), signo: '<=', lado_derecho: '4' },
    ],
  }
}

function respuesta(datos: Problema): RespuestaResolver {
  return {
    version_formato: 1,
    problema: datos,
    clasificacion: { tipo: 'normal', motivo: 'Solo restricciones ≤' },
    estado: 'optimo',
    pasos: [],
    resultado: { variables: { x1: '2' }, holguras: {}, z: '36' },
  }
}

function renderizar() {
  const consultas = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const router = createMemoryRouter(
    [
      { path: '/historial', element: <Historial /> },
      { path: '/solucion', element: <p>Pantalla de solución</p> },
      { path: '/calculadora', element: <p>Pantalla de calculadora</p> },
    ],
    { initialEntries: ['/historial'] },
  )
  render(
    <QueryClientProvider client={consultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('página de historial', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useModelo.getState().limpiarTodo()
    useModelo.setState({ respuesta: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('avisa cuando no hay nada guardado', () => {
    renderizar()

    expect(screen.getByText(/Todavía no has resuelto ningún problema/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a la calculadora' })).toBeInTheDocument()
  })

  it('lista los problemas guardados, del más reciente al más antiguo', () => {
    registrar(respuesta(problema(['3', '5'])))
    registrar(respuesta(problema(['10'])))
    renderizar()

    const titulos = screen.getAllByRole('listitem').map((fila) => fila.textContent)
    expect(titulos[0]).toContain('Max 10x1')
    expect(titulos[1]).toContain('Max 3x1 + 5x2')
    expect(titulos[0]).toContain('Óptimo')
    expect(titulos[0]).toContain('Z = 36')
  })

  it('vuelve a resolver el problema al abrirlo', async () => {
    registrar(respuesta(problema(['3', '5'])))
    const datos = respuesta(problema(['3', '5']))
    const peticion = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(datos), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', peticion)
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }))

    expect(await screen.findByText('Pantalla de solución')).toBeInTheDocument()
    expect(peticion.mock.calls[0][0]).toBe('/api/v1/resolver')
    expect(useModelo.getState().respuesta).toEqual(datos)
  })

  it('quita una entrada', async () => {
    registrar(respuesta(problema(['3', '5'])))
    registrar(respuesta(problema(['10'])))
    renderizar()

    await userEvent.click(screen.getAllByRole('button', { name: 'Quitar' })[0])

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('listitem').textContent).toContain('Max 3x1 + 5x2')
  })

  it('borra todo el historial si se confirma en el aviso', async () => {
    registrar(respuesta(problema(['3', '5'])))
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Borrar historial' }))

    const aviso = screen.getByRole('dialog', { name: '¿Borrar todo el historial?' })
    await userEvent.click(within(aviso).getByRole('button', { name: 'Borrar historial' }))

    expect(screen.getByText(/Todavía no has resuelto ningún problema/)).toBeInTheDocument()
    expect(window.localStorage.getItem('simplex:historial')).toBe('[]')
  })

  it('no borra el historial si se cancela el aviso', async () => {
    registrar(respuesta(problema(['3', '5'])))
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Borrar historial' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })
})
