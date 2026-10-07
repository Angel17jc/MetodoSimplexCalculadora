import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ImportarArchivo } from '@/features/modelo/ImportarArchivo'
import type { RespuestaResolver } from '@/lib/api/cliente'
import { useModelo } from '@/stores/modelo'

const PROBLEMA = {
  objetivo: 'max' as const,
  coef_objetivo: ['3', '5'],
  restricciones: [
    { coeficientes: ['1', '0'], signo: '<=' as const, lado_derecho: '4' },
    { coeficientes: ['3', '2'], signo: '>=' as const, lado_derecho: '18' },
  ],
}

const RESPUESTA: RespuestaResolver = {
  version_formato: 1,
  problema: PROBLEMA,
  clasificacion: { tipo: 'extendido', motivo: 'Hay restricciones ≥' },
  estado: 'optimo',
  pasos: [],
  resultado: { variables: { x1: '2' }, holguras: {}, z: '6' },
}

function archivoCon(contenido: string): File {
  return new File([contenido], 'tarea.simplex.json', { type: 'application/json' })
}

function renderizar() {
  const consultas = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const router = createMemoryRouter(
    [
      { path: '/calculadora', element: <ImportarArchivo /> },
      { path: '/solucion', element: <p>Pantalla de solución</p> },
    ],
    { initialEntries: ['/calculadora'] },
  )
  render(
    <QueryClientProvider client={consultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('importar un archivo', () => {
  beforeEach(() => {
    useModelo.getState().limpiarTodo()
    useModelo.setState({ respuesta: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('carga el problema del archivo y abre la solución', async () => {
    const peticion = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(RESPUESTA), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', peticion)
    renderizar()

    const archivo = archivoCon(
      JSON.stringify({ formato: 'simplex-paso-a-paso', version_formato: 1, problema: PROBLEMA }),
    )
    await userEvent.upload(screen.getByLabelText('Archivo .simplex.json'), archivo)

    expect(await screen.findByText('Pantalla de solución')).toBeInTheDocument()
    expect(peticion.mock.calls[0][0]).toBe('/api/v1/importar')
    const estado = useModelo.getState()
    expect(estado.objetivo).toBe('max')
    expect(estado.modelo?.restricciones[1]).toEqual({
      coeficientes: ['3', '2'],
      signo: '>=',
      lado_derecho: '18',
    })
    expect(estado.respuesta).toEqual(RESPUESTA)
  })

  it('avisa si el archivo no es JSON', async () => {
    vi.stubGlobal('fetch', vi.fn())
    renderizar()

    await userEvent.upload(screen.getByLabelText('Archivo .simplex.json'), archivoCon('esto no'))

    expect(await screen.findByRole('alert')).toHaveTextContent('no es un JSON válido')
  })

  it('avisa si el archivo es de otro programa', async () => {
    const error = new Response(JSON.stringify({ detail: [{ msg: 'formato inválido' }] }), {
      status: 422,
      headers: { 'content-type': 'application/json' },
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(error))
    renderizar()

    await userEvent.upload(
      screen.getByLabelText('Archivo .simplex.json'),
      archivoCon(JSON.stringify({ formato: 'otra-calculadora' })),
    )

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(useModelo.getState().respuesta).toBeNull()
  })
})
