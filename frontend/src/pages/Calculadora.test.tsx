import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { crearModelo } from '@/features/modelo/modelo'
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

/**
 * Paso 1: los campos empiezan vacíos, así que hay que escribir el tamaño antes de generar.
 * Se rellenan con `fireEvent` porque el tamaño no es lo que prueba cada caso y teclear es lento.
 */
async function generarModelo(variables = '2', restricciones = '3') {
  fireEvent.change(await screen.findByLabelText('Cantidad de variables'), {
    target: { value: variables },
  })
  fireEvent.change(screen.getByLabelText('Cantidad de restricciones'), {
    target: { value: restricciones },
  })
  await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))
}

async function escribirCaso3() {
  await generarModelo()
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

  it('muestra los laterales de ayuda y deja pausar sus animaciones', async () => {
    renderizar()

    const ayuda = await screen.findByRole('complementary', { name: 'Ayuda' })
    expect(within(ayuda).getByRole('heading', { name: 'Cómo se usa' })).toBeInTheDocument()
    expect(within(ayuda).getAllByRole('listitem')[0]).toHaveTextContent('Elige el tamaño')
    expect(within(ayuda).getByRole('heading', { name: 'Conceptos clave' })).toBeInTheDocument()
    expect(within(ayuda).getByText('Holgura')).toBeInTheDocument()
    const metodo = screen.getByRole('complementary', { name: 'Cómo avanza el método' })
    expect(within(metodo).getByText('Óptimo: ya no mejora')).toBeInTheDocument()
    const carrusel = within(metodo).getByRole('region', { name: 'Los pasos de cada iteración' })
    expect(within(carrusel).getAllByRole('listitem')).toHaveLength(6)

    const pausa = within(metodo).getByRole('button', { name: 'Pausar animaciones' })
    await userEvent.click(pausa)

    expect(pausa).toHaveAttribute('aria-pressed', 'true')
    expect(pausa).toHaveTextContent('Reanudar animaciones')
    expect(metodo.closest('[data-pausado]')).toHaveAttribute('data-pausado', 'true')
  })

  it('empieza con los campos de tamaño vacíos', async () => {
    renderizar()

    expect(await screen.findByLabelText('Cantidad de variables')).toHaveValue(null)
    expect(screen.getByLabelText('Cantidad de restricciones')).toHaveValue(null)

    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Escribe entre 1 y 6 variables y entre 1 y 6 restricciones.',
    )
    expect(screen.queryByRole('textbox', { name: /función objetivo/ })).not.toBeInTheDocument()
  })

  it('elige el signo de cada restricción con botones', async () => {
    renderizar()
    await generarModelo('2', '2')
    const signo1 = screen.getByRole('group', { name: 'Signo de la restricción 1' })

    expect(within(signo1).getByRole('radio', { name: '≤' })).toBeChecked()
    await userEvent.click(within(signo1).getByRole('radio', { name: '=' }))

    expect(within(signo1).getByRole('radio', { name: '=' })).toBeChecked()
    expect(within(signo1).getByRole('radio', { name: '≤' })).not.toBeChecked()
  })

  it('elige Maximizar o Minimizar con el interruptor', async () => {
    renderizar()
    const minimizar = await screen.findByRole('radio', { name: 'Minimizar' })

    expect(screen.getByRole('radio', { name: 'Maximizar' })).toBeChecked()
    await userEvent.click(minimizar)

    expect(minimizar).toBeChecked()
    expect(useModelo.getState().objetivo).toBe('min')
  })

  it('muestra el tamaño del modelo que ya está cargado', async () => {
    useModelo.setState({ modelo: crearModelo({ variables: 4, restricciones: 2 }), version: 1 })
    renderizar()

    expect(await screen.findByLabelText('Cantidad de variables')).toHaveValue(4)
    expect(screen.getByLabelText('Cantidad de restricciones')).toHaveValue(2)
  })

  it('genera la cuadrícula con el tamaño elegido', async () => {
    renderizar()

    await generarModelo()

    expect(screen.getAllByRole('textbox', { name: /función objetivo/ })).toHaveLength(2)
    expect(screen.getAllByRole('group', { name: /Signo de la restricción/ })).toHaveLength(3)
    expect(screen.getByRole('radio', { name: 'Maximizar' })).toBeChecked()
  })

  it('acepta hasta 6 variables y 6 restricciones', async () => {
    renderizar()
    const variables = await screen.findByLabelText('Cantidad de variables')
    const restricciones = screen.getByLabelText('Cantidad de restricciones')

    await userEvent.type(variables, '7')
    await userEvent.type(restricciones, '6')
    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Escribe entre 1 y 6 variables y entre 1 y 6 restricciones.',
    )

    await userEvent.clear(variables)
    await userEvent.type(variables, '6')
    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getAllByRole('textbox', { name: /función objetivo/ })).toHaveLength(6)
    expect(screen.getAllByRole('group', { name: /Signo de la restricción/ })).toHaveLength(6)
  })

  it('avisa la variable artificial al elegir ≥ o =', async () => {
    renderizar()
    await generarModelo()
    const aviso = 'Esta restricción usará variable artificial (Dos Fases).'
    expect(screen.queryByText(aviso)).not.toBeInTheDocument()

    const signo2 = screen.getByRole('group', { name: 'Signo de la restricción 2' })
    await userEvent.click(within(signo2).getByRole('radio', { name: '≥' }))
    expect(screen.getByText(aviso)).toBeInTheDocument()

    await userEvent.type(campo('Lado derecho de la restricción 2'), '-5')
    expect(screen.queryByText(aviso)).not.toBeInTheDocument()
    expect(screen.getByText(/pasará a ≤ \(sin variable artificial\)/)).toBeInTheDocument()
  })

  it('conserva los valores al volver a generar con otro tamaño', async () => {
    renderizar()
    await generarModelo()
    await userEvent.type(campo('Coeficiente de X1 en la función objetivo'), '10')

    await userEvent.clear(screen.getByLabelText('Cantidad de variables'))
    await userEvent.type(screen.getByLabelText('Cantidad de variables'), '3')
    await userEvent.click(screen.getByRole('button', { name: 'Generar Modelo' }))

    expect(screen.getAllByRole('textbox', { name: /función objetivo/ })).toHaveLength(3)
    expect(campo('Coeficiente de X1 en la función objetivo')).toHaveValue('10')
  })

  it('no deja escribir letras en el tamaño del modelo', async () => {
    renderizar()
    const variables = await screen.findByLabelText('Cantidad de variables')

    await userEvent.type(variables, 'e3x')

    expect(variables).toHaveValue(3)
  })

  it('no envía el modelo si una celda no es un número', async () => {
    renderizar()
    // El resto del modelo tiene datos: lo único que falla es la celda.
    await escribirCaso3()
    await userEvent.type(campo('Coeficiente de X1 en la función objetivo'), '/0')

    await userEvent.click(screen.getByRole('button', { name: 'Resolver paso a paso' }))

    expect(await screen.findByText(/Revisa los campos marcados/)).toBeInTheDocument()
    expect(fetchSimulado).not.toHaveBeenCalledWith('/api/v1/resolver', expect.anything())
  })

  it('no envía un modelo con todo en cero y dice por qué', async () => {
    renderizar()
    await generarModelo()

    await userEvent.click(screen.getByRole('button', { name: 'Resolver paso a paso' }))

    expect(await screen.findByText(/La función objetivo no puede ser toda cero/)).toBeInTheDocument()
    expect(fetchSimulado).not.toHaveBeenCalledWith('/api/v1/resolver', expect.anything())
  })

  it('no envía el modelo si una restricción quedó en cero', async () => {
    renderizar()
    await generarModelo('2', '2')
    await userEvent.type(campo('Coeficiente de X1 en la función objetivo'), '3')
    await userEvent.type(campo('Coeficiente de X1 en la restricción 1'), '1')
    await userEvent.type(campo('Lado derecho de la restricción 1'), '4')

    await userEvent.click(screen.getByRole('button', { name: 'Resolver paso a paso' }))

    expect(
      await screen.findByText(/La restricción 2 tiene todos los coeficientes en 0/),
    ).toBeInTheDocument()
    expect(fetchSimulado).not.toHaveBeenCalledWith('/api/v1/resolver', expect.anything())
  })

  it('envía el caso 3 a /resolver y abre la solución', async () => {
    renderizar()
    await escribirCaso3()

    await userEvent.click(screen.getByRole('button', { name: 'Resolver paso a paso' }))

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
    await escribirCaso3()

    await userEvent.click(screen.getByRole('button', { name: 'Resolver paso a paso' }))

    expect(await screen.findByText('Hay restricciones ≥: se usarán Dos Fases')).toBeInTheDocument()
  })
})
