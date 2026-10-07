import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { rutas } from '@/router.tsx'
import { useModelo } from '@/stores/modelo'

/** Max 3x1 + 5x2; x1 ≤ 4; 2x2 ≤ 12; 3x1 + 2x2 ≤ 18. Cada restricción termina con su b. */
const OBJETIVO_CASO_3 = ['3', '5']
const RESTRICCIONES_CASO_3 = [
  ['1', '', '4'],
  ['', '2', '12'],
  ['3', '2', '18'],
]

const RESPUESTA = {
  version_formato: 1,
  problema: { objetivo: 'max', coef_objetivo: ['3', '5'], restricciones: [] },
  clasificacion: { tipo: 'normal', motivo: 'Solo restricciones ≤' },
  estado: 'optimo',
  pasos: [],
  resultado: { variables: { x1: '2', x2: '6' }, holguras: {}, z: '36' },
}

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'Content-Type': 'application/json' },
  })
}

function renderizar() {
  const router = createMemoryRouter(rutas, { initialEntries: ['/calculadora'] })
  const clienteConsultas = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={clienteConsultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

function campo(nombre: string) {
  return screen.getByRole('textbox', { name: nombre })
}

async function escribirCaso3() {
  await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))
  for (const [columna, valor] of OBJETIVO_CASO_3.entries()) {
    await userEvent.type(campo(`Coeficiente de X${columna + 1} en la función objetivo`), valor)
  }
  for (const [fila, valores] of RESTRICCIONES_CASO_3.entries()) {
    for (const [columna, valor] of valores.slice(0, -1).entries()) {
      if (valor === '') continue
      await userEvent.type(
        campo(`Coeficiente de X${columna + 1} en la restricción ${fila + 1}`),
        valor,
      )
    }
    await userEvent.type(campo(`Lado derecho de la restricción ${fila + 1}`), valores.at(-1)!)
  }
}

describe('Calculadora', () => {
  const fetchSimulado = vi.fn<typeof fetch>()

  function responderResolver(cuerpo: unknown, estado = 200) {
    fetchSimulado.mockImplementation((url) =>
      Promise.resolve(
        String(url).endsWith('/health')
          ? respuestaJson({ estado: 'ok' })
          : respuestaJson(cuerpo, estado),
      ),
    )
  }

  beforeEach(() => {
    useModelo.setState({ objetivo: 'max', modelo: null, version: 0, respuesta: null })
    fetchSimulado.mockReset()
    responderResolver(RESPUESTA)
    vi.stubGlobal('fetch', fetchSimulado)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('genera la cuadrícula con el tamaño elegido', async () => {
    renderizar()

    await userEvent.click(await screen.findByRole('button', { name: 'Generar Modelo' }))

    expect(screen.getAllByRole('textbox', { name: /función objetivo/ })).toHaveLength(2)
    expect(screen.getAllByRole('combobox', { name: /Signo de la restricción/ })).toHaveLength(3)
    expect(screen.getByRole('combobox', { name: 'Objetivo:' })).toHaveValue('max')
  })

  it('acepta hasta 6 variables y 6 restricciones', async () => {
    renderizar()
    const variables = await screen.findByLabelText('Cantidad de Variables:')
    const restricciones = screen.getByLabelText('Cantidad de Restricciones:')

    await userEvent.clear(variables)
    await userEvent.type(variables, '7')
    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Escribe entre 1 y 6 variables y entre 1 y 6 restricciones.',
    )

    await userEvent.clear(variables)
    await userEvent.type(variables, '6')
    await userEvent.clear(restricciones)
    await userEvent.type(restricciones, '6')
    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getAllByRole('textbox', { name: /función objetivo/ })).toHaveLength(6)
    expect(screen.getAllByRole('combobox', { name: /Signo de la restricción/ })).toHaveLength(6)
  })

  it('avisa la variable artificial al elegir ≥ o =', async () => {
    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Generar Modelo' }))
    const aviso = 'Esta restricción usará variable artificial (Dos Fases).'
    expect(screen.queryByText(aviso)).not.toBeInTheDocument()

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Signo de la restricción 2' }),
      '>=',
    )
    expect(screen.getByText(aviso)).toBeInTheDocument()

    await userEvent.type(campo('Lado derecho de la restricción 2'), '-5')
    expect(screen.queryByText(aviso)).not.toBeInTheDocument()
    expect(screen.getByText(/pasará a ≤ \(sin variable artificial\)/)).toBeInTheDocument()
  })

  it('conserva los valores al volver a generar con otro tamaño', async () => {
    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Generar Modelo' }))
    await userEvent.type(campo('Coeficiente de X1 en la función objetivo'), '10')

    await userEvent.clear(screen.getByLabelText('Cantidad de Variables:'))
    await userEvent.type(screen.getByLabelText('Cantidad de Variables:'), '3')
    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.getAllByRole('textbox', { name: /función objetivo/ })).toHaveLength(3)
    expect(campo('Coeficiente de X1 en la función objetivo')).toHaveValue('10')
  })

  it('no envía el modelo si una celda no es un número', async () => {
    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Generar Modelo' }))
    await userEvent.type(campo('Coeficiente de X1 en la función objetivo'), 'abc')

    await userEvent.click(screen.getByRole('button', { name: 'Resolver' }))

    expect(await screen.findByText(/Revisa los campos marcados/)).toBeInTheDocument()
    expect(fetchSimulado).not.toHaveBeenCalledWith('/api/v1/resolver', expect.anything())
  })

  it('envía el caso 3 a /resolver y abre la solución', async () => {
    renderizar()
    await screen.findByRole('button', { name: 'Generar Modelo' })
    await escribirCaso3()

    await userEvent.click(screen.getByRole('button', { name: 'Resolver' }))

    expect(await screen.findByRole('heading', { name: 'Solución' })).toBeInTheDocument()
    const llamada = fetchSimulado.mock.calls.find(([url]) => url === '/api/v1/resolver')
    expect(JSON.parse(String(llamada?.[1]?.body))).toEqual({
      objetivo: 'max',
      coef_objetivo: ['3', '5'],
      restricciones: [
        { coeficientes: ['1', ''], signo: '<=', lado_derecho: '4' },
        { coeficientes: ['', '2'], signo: '<=', lado_derecho: '12' },
        { coeficientes: ['3', '2'], signo: '<=', lado_derecho: '18' },
      ],
    })
    expect(useModelo.getState().respuesta).toMatchObject({ estado: 'optimo' })
  })

  it('muestra el mensaje del backend si no puede resolver', async () => {
    responderResolver({ detail: 'Hay restricciones ≥: se usarán Dos Fases' }, 501)
    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Generar Modelo' }))

    await userEvent.click(screen.getByRole('button', { name: 'Resolver' }))

    expect(await screen.findByText('Hay restricciones ≥: se usarán Dos Fases')).toBeInTheDocument()
  })
})
